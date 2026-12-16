import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json" },
});
const normalizeRole = (value: unknown) => {
  const role = String(value || "").toLowerCase().replace(/_/g, " ").trim();
  if (role === "super admin") return "Super Admin";
  if (role === "admin") return "Admin";
  if (role === "staff") return "Staff";
  return "";
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const authHeader = req.headers.get("Authorization");
    if (!url || !anonKey || !serviceKey || !authHeader) return respond({ error: "Server authentication is not configured." }, 500);

    const token = authHeader.replace(/^Bearer\s+/i, "");
    const authClient = createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) return respond({ error: "A valid staff session is required." }, 401);
    const caller = authData.user;
    if (normalizeRole(caller.app_metadata?.role) !== "Super Admin") return respond({ error: "Only a Super Admin can manage staff accounts." }, 403);

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: callerProfile, error: profileError } = await admin
      .from("profiles").select("role,is_active").eq("id", caller.id).maybeSingle();
    if (profileError || !callerProfile?.is_active || callerProfile.role !== "Super Admin") {
      return respond({ error: "Your staff profile is not authorised for this operation." }, 403);
    }

    const body = await req.json();
    if (body.action === "list") {
      const [{ data: profiles, error: profilesError }, { data: users, error: usersError }] = await Promise.all([
        admin.from("profiles").select("id,full_name,role,is_active,created_at").order("created_at", { ascending: true }),
        admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      ]);
      if (profilesError || usersError) return respond({ error: profilesError?.message || usersError?.message }, 500);
      const emailById = new Map((users?.users || []).map((u: any) => [u.id, u.email || ""]));
      return respond({ profiles: (profiles || []).map((p: any) => ({ ...p, email: emailById.get(p.id) || "" })) });
    }

    if (body.action === "invite") {
      const email = String(body.email || "").trim().toLowerCase();
      const fullName = String(body.full_name || "").trim();
      const role = normalizeRole(body.role);
      if (!/^\S+@\S+\.\S+$/.test(email) || !fullName || !["Staff", "Admin"].includes(role)) {
        return respond({ error: "Provide a valid email, full name and Staff or Admin role." }, 400);
      }

      // Find an existing Auth identity before attempting to send an invite.
      // This avoids email_exists failures and never grants Super Admin access.
      const { data: userPage, error: listError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (listError) return respond({ error: "Could not verify the account. Please try again." }, 500);
      const existingUser = (userPage?.users || []).find((u: any) => String(u.email || "").toLowerCase() === email);

      if (existingUser) {
        if (existingUser.id === caller.id) return respond({ error: "You cannot add your own account as another staff member." }, 400);
        const { data: existingProfile, error: existingProfileError } = await admin.from("profiles")
          .select("id,role,is_active").eq("id", existingUser.id).maybeSingle();
        if (existingProfileError) return respond({ error: "The existing account could not be checked safely." }, 500);
        if (existingProfile?.role === "Super Admin" || normalizeRole(existingUser.app_metadata?.role) === "Super Admin") {
          return respond({ error: "That account is protected and cannot be added or changed through staff invitations." }, 403);
        }
        if (existingProfile?.is_active && ["Staff", "Admin"].includes(existingProfile.role)) {
          return respond({ error: "This account is already listed as active staff." }, 409);
        }

        const { error: metadataError } = await admin.auth.admin.updateUserById(existingUser.id, {
          app_metadata: { ...(existingUser.app_metadata || {}), role: role.toLowerCase() },
          user_metadata: { ...(existingUser.user_metadata || {}), full_name: fullName },
        });
        if (metadataError) return respond({ error: "The existing account's access could not be updated: " + metadataError.message }, 500);

        const { data: savedProfile, error: upsertError } = await admin.from("profiles").upsert({
          id: existingUser.id, full_name: fullName, role, is_active: true, updated_at: new Date().toISOString(),
        }, { onConflict: "id" }).select("id,full_name,role,is_active,created_at").single();
        if (upsertError) return respond({ error: "Account access was updated, but the staff profile could not be saved: " + upsertError.message }, 500);

        return respond({
          success: true,
          existing_account: true,
          message: "Existing account added to the staff directory. They can sign in with their current account.",
          profile: { ...savedProfile, email },
        });
      }

      const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, { data: { full_name: fullName } });
      if (inviteError || !invited.user) return respond({ error: inviteError?.message || "Invitation could not be created." }, 400);
      const { error: metadataError } = await admin.auth.admin.updateUserById(invited.user.id, {
        app_metadata: { ...(invited.user.app_metadata || {}), role: role.toLowerCase() },
      });
      if (metadataError) return respond({ error: "Invitation created, but role assignment failed: " + metadataError.message }, 500);
      const { data: savedProfile, error: upsertError } = await admin.from("profiles").upsert({
        id: invited.user.id, full_name: fullName, role, is_active: true, updated_at: new Date().toISOString(),
      }, { onConflict: "id" }).select("id,full_name,role,is_active,created_at").single();
      if (upsertError) return respond({ error: "Invitation created, but staff profile could not be saved: " + upsertError.message }, 500);
      return respond({
        success: true,
        existing_account: false,
        message: "Staff invitation sent.",
        profile: { ...savedProfile, email },
      });
    }

    if (body.action === "change_role") {
      const targetId = String(body.user_id || "");
      const role = normalizeRole(body.role);
      if (!targetId || !["Staff", "Admin"].includes(role)) return respond({ error: "Choose a valid staff account and Staff or Admin role." }, 400);
      if (targetId === caller.id) return respond({ error: "You cannot change your own access role." }, 400);
      const { data: target, error: targetError } = await admin.from("profiles").select("id,role").eq("id", targetId).maybeSingle();
      if (targetError || !target) return respond({ error: "Staff account not found." }, 404);
      if (target.role === "Super Admin") return respond({ error: "Super Admin accounts cannot be changed here." }, 403);
      const { data: targetAuth } = await admin.auth.admin.getUserById(targetId);
      const { error: metadataError } = await admin.auth.admin.updateUserById(targetId, {
        app_metadata: { ...(targetAuth?.user?.app_metadata || {}), role: role.toLowerCase() },
      });
      if (metadataError) return respond({ error: metadataError.message }, 500);
      const { data: updated, error: updateError } = await admin.from("profiles")
        .update({ role, updated_at: new Date().toISOString() }).eq("id", targetId)
        .select("id,full_name,role,is_active,created_at").single();
      if (updateError) return respond({ error: updateError.message }, 500);
      return respond({ success: true, profile: updated });
    }

    if (body.action === "set_active") {
      const targetId = String(body.user_id || "");
      if (!targetId || typeof body.is_active !== "boolean") return respond({ error: "Choose a staff account and a valid active state." }, 400);
      if (targetId === caller.id) return respond({ error: "You cannot suspend your own account." }, 400);
      const { data: target, error: targetError } = await admin.from("profiles")
        .select("id,role").eq("id", targetId).maybeSingle();
      if (targetError || !target) return respond({ error: "Staff account not found." }, 404);
      if (target.role === "Super Admin") return respond({ error: "Super Admin accounts cannot be suspended here." }, 403);
      const { error: authUpdateError } = await admin.auth.admin.updateUserById(targetId, {
        ban_duration: body.is_active ? "none" : "876000h",
      });
      if (authUpdateError) return respond({ error: "Authentication access could not be updated: " + authUpdateError.message }, 500);
      const { data: updated, error: updateError } = await admin.from("profiles")
        .update({ is_active: body.is_active, updated_at: new Date().toISOString() }).eq("id", targetId)
        .select("id,full_name,role,is_active,created_at").single();
      if (updateError) return respond({ error: updateError.message }, 500);
      return respond({ success: true, profile: updated });
    }

    return respond({ error: "Unknown staff management action." }, 400);
  } catch (error) {
    return respond({ error: error instanceof Error ? error.message : "Unexpected server error." }, 500);
  }
});
