
import { useState, useEffect } from 'react';
import { I, PageErrorBoundary } from './ui.jsx';
import * as P from './pages.jsx';
import { supabase, isSupabaseConfigured } from './supabase.js';

const NAV = [
  ['LayoutDashboard', 'Dashboard', '/dashboard'],
  ['Users', 'All talents', '/talents'],
  ['Music2', 'Dancers', '/dancers'],
  ['Mic2', 'Musical artists', '/artists'],
  ['Camera', 'Models', '/models'],
  ['UserPlus', 'Register talent', '/register/dancers'],
  ['CheckCircle2', 'Approvals', '/approvals'],
  ['ClipboardCheck', 'Assessments', '/assessments'],
  ['UserCog', 'Staff', '/staff', 'Admin'],
  ['BarChart3', 'Reports', '/reports'],
  ['ScrollText', 'Activity logs', '/logs', 'Admin'],
  ['Settings', 'Settings', '/settings', 'Super Admin'],
  ['ShieldCheck', 'My security', '/security']
];

const RANK = { Staff: 0, Admin: 1, 'Super Admin': 2 };
const roleForUser = (activeUser) => {
  const raw = String(activeUser?.app_metadata?.role || 'Staff').toLowerCase().replace(/_/g, ' ');
  if (raw === 'super admin') return 'Super Admin';
  if (raw === 'admin') return 'Admin';
  return 'Staff';
};

const useHash = () => {
  const [h, setH] = useState(location.hash.slice(1) || '/dashboard');

  useEffect(() => {
    const f = () => setH(location.hash.slice(1) || '/dashboard');
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);

  return h;
};

// Convert Supabase database records into the format used by the UI.
function mapTalent(row) {
  return {
    dbId: row.id,
    id: row.talent_code || row.id,
    name: row.full_name || '',
    stageName: row.stage_name || '',
    type: row.talent_type || '',
    skill: row.specialty || '',
    age: row.age ?? '',
    dateOfBirth: row.date_of_birth || '',
    gender: row.gender || '',
    nationality: row.nationality || '',
    district: row.district || '',
    address: row.physical_address || '',
    photoPath: row.photo_path || '',
    city: row.city || '',
    phone: row.phone || '',
    email: row.email || '',
    experience: row.experience_years ?? 0,
    portfolio: row.portfolio_url || '',
    notes: row.notes || '',
    guardianName: row.guardian_full_name || '',
    guardianRelationship: row.guardian_relationship || '',
    guardianPhone: row.guardian_phone || '',
    guardianEmail: row.guardian_email || '',
    guardianConsent: row.guardian_consent || false,
    emergencyName: row.emergency_contact_name || '',
    emergencyPhone: row.emergency_contact_phone || '',
    idType: row.identification_type || '',
    idReference: row.identification_reference || '',
    score: row.assessment_score ?? 0,
    status: row.status || 'Pending',
    joined: row.created_at
      ? (() => {
          const created = new Date(row.created_at);
          return created.getFullYear() + '-' + String(created.getMonth() + 1).padStart(2, '0') + '-' + String(created.getDate()).padStart(2, '0');
        })()
      : ''
  };
}


// Convert a talent record and generate a secure viewing link for its photo.
async function mapTalentWithPhoto(row) {
  const talent = mapTalent(row);

  if (row.photo_path) {
    try {
      const { data, error } = await supabase.storage
        .from('talent-photos')
        .createSignedUrl(row.photo_path, 3600);

      if (!error && data?.signedUrl) {
        talent.photoUrl = data.signedUrl;
      } else if (error) {
        console.warn('Talent photo could not be loaded:', error.message);
      }
    } catch (error) {
      console.warn('Talent photo could not be loaded:', error instanceof Error ? error.message : 'Unexpected storage error.');
    }
  }

  return talent;
}
function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const requestPasswordReset = async () => {
    setError('');
    setNotice('');
    if (!isSupabaseConfigured || !supabase) {
      setError('Password recovery is unavailable because the portal is not connected to Supabase.');
      return;
    }
    if (!email.trim()) {
      setError('Enter your work email first, then request a reset link.');
      return;
    }
    setResetBusy(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        { redirectTo: window.location.origin }
      );
      if (resetError) setError(resetError.message);
      else setNotice('If this account exists, a password-reset link has been sent. Check your inbox and spam folder.');
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'Could not request a password reset.');
    } finally {
      setResetBusy(false);
    }
  };

  const signInWithPasskey = async () => {
    setError('');
    if (!isSupabaseConfigured || !supabase) {
      setError('Secure sign-in is unavailable because the portal is not connected to Supabase.');
      return;
    }
    setPasskeyBusy(true);
    try {
      const { error: passkeyError } = await supabase.auth.signInWithPasskey();
      if (passkeyError) setError(passkeyError.message);
    } catch (passkeyError) {
      setError(passkeyError instanceof Error ? passkeyError.message : 'Passkey sign-in failed. Try your password.');
    } finally {
      setPasskeyBusy(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    if (!isSupabaseConfigured) {
      setError('Supabase is not configured. Check your hosting environment variables.');
      return;
    }

    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password
      });
      if (authError) setError(authError.message);
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Unable to sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <div className="hero">
        <h1>TSI Portal</h1>
        <p>Private talent management for dancers, musical artists and models.</p>
        <small>Authorised staff access only</small>
      </div>

      <form className="card" onSubmit={submit}>
        <h2>Staff sign in</h2>
        <p className="muted">Use an account created by your TSI system administrator.</p>

        <label className="field">
          <span>Work email</span>
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="name@organisation.com"
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Your password"
          />
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <button className="primary" disabled={busy || passkeyBusy}>
          {busy ? 'Signing in…' : 'Sign in with password'}
        </button>
        <button type="button" className="ghost" style={{width:'100%',marginTop:10}} disabled={busy || passkeyBusy || resetBusy} onClick={signInWithPasskey}>
          {passkeyBusy ? 'Waiting for your device…' : 'Sign in with Face ID / fingerprint / passkey'}
        </button>
        <button type="button" className="ghost" style={{width:'100%',marginTop:8}} disabled={busy || passkeyBusy || resetBusy} onClick={requestPasswordReset}>
          {resetBusy ? 'Sending reset link…' : 'Forgot password? Send reset link'}
        </button>
        {notice && <p className="success" role="status">{notice}</p>}
        <p className="muted" style={{fontSize:12,marginTop:10}}>Biometric sign-in appears after you register a passkey on this device.</p>
      </form>
    </div>
  );
}

function SecurityPage({ user, onPasswordUpdated }) {
  const [passkeys, setPasskeys] = useState([]);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const refresh = async () => {
    setLoading(true);
    try {
      const { data, error: listError } = await supabase.auth.passkey.list();
      if (listError) {
        setError(listError.message);
        setPasskeys([]);
      } else {
        setError('');
        setPasskeys(Array.isArray(data) ? data : []);
      }
    } catch (listError) {
      setError(listError instanceof Error ? listError.message : 'Could not load registered passkeys.');
      setPasskeys([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  const addPasskey = async () => {
    setBusy(true); setError(''); setMessage('');
    try {
      const { data, error: registerError } = await supabase.auth.registerPasskey();
      if (registerError) setError(registerError.message);
      else {
        setMessage('Passkey registered on this device. You can now use its available biometric sign-in.');
        await refresh();
      }
    } catch (registerError) {
      setError(registerError instanceof Error ? registerError.message : 'Could not register a passkey.');
    } finally { setBusy(false); }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordError(''); setPasswordMessage('');
    if (newPassword.length < 8) {
      setPasswordError('Use a password with at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('The password confirmation does not match.');
      return;
    }
    setPasswordBusy(true);
    try {
      const { error: passwordError } = await supabase.auth.updateUser({ password: newPassword });
      if (passwordError) setPasswordError(passwordError.message);
      else {
        setPasswordMessage('Your password has been updated successfully.');
        setNewPassword(''); setConfirmPassword('');
        if (onPasswordUpdated) onPasswordUpdated();
      }
    } catch (passwordError) {
      setPasswordError(passwordError instanceof Error ? passwordError.message : 'Could not update your password.');
    } finally {
      setPasswordBusy(false);
    }
  };

  const removePasskey = async (id) => {
    if (!window.confirm('Remove this passkey from your TSI account?')) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const { error: deleteError } = await supabase.auth.passkey.delete({ passkeyId: id });
      if (deleteError) setError(deleteError.message);
      else { setMessage('Passkey removed.'); await refresh(); }
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not remove this passkey.');
    } finally {
      setBusy(false);
    }
  };

  return <div className="grid2">
    <section className="card">
      <h3>Password</h3>
      <p className="muted">Set or change the password for this staff account. This is especially useful after accepting an administrator invitation or using a password-reset link.</p>
      <form className="stack" onSubmit={savePassword}>
        <label className="field"><span>New password</span><input type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={event=>setNewPassword(event.target.value)}/></label>
        <label className="field"><span>Confirm new password</span><input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={event=>setConfirmPassword(event.target.value)}/></label>
        <button className="primary" disabled={passwordBusy}>{passwordBusy?'Updating password…':'Update password'}</button>
      </form>
      {passwordMessage && <p className="success" role="status">{passwordMessage}</p>}
      {passwordError && <p className="error" role="alert">{passwordError}</p>}
    </section>
    <section className="card">
      <h3>Sign-in methods</h3>
      <p className="muted">Your account keeps its own password. You can also register a passkey so this device can verify you using the biometric or screen-lock method it supports, such as Face ID, fingerprint, or Windows Hello.</p>
      <div className="actions">
        <button className="primary" disabled={busy} onClick={addPasskey}>{busy ? 'Please wait…' : 'Register Face ID / fingerprint'}</button>
      </div>
      <p className="muted" style={{fontSize:12,marginTop:12}}>Biometric prompts are provided by your device or password manager. Some devices may use a secure PIN or another passkey provider instead. TSI never receives or stores your fingerprint or face scan.</p>
      {message && <p className="success" role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </section>
    <section className="card">
      <h3>Your registered passkeys</h3>
      {loading ? <p className="muted">Loading passkeys…</p> : passkeys.length ? passkeys.map(key => <div key={key.id} className="actions" style={{justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--line,#e5e7eb)'}}>
        <span><b>{key.friendly_name || 'This device'}</b><small style={{display:'block'}}>{key.created_at ? new Date(key.created_at).toLocaleDateString() : 'Registered passkey'}</small></span>
        <button className="ghost danger" disabled={busy} onClick={() => removePasskey(key.id)}>Remove</button>
      </div>) : <p className="muted">No passkey registered yet. Register one on each personal device you use.</p>}
      <p className="muted" style={{fontSize:12}}>Signed in as {user?.email || 'your TSI account'}.</p>
    </section>
  </div>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [talents, setTalents] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [approvalHistory, setApprovalHistory] = useState([]);
  const [staffProfiles, setStaffProfiles] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [organizationSettings, setOrganizationSettings] = useState(null);

  const [loadingTalents, setLoadingTalents] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [msg, setMsg] = useState('');
  const [dbError, setDbError] = useState('');
  const h = useHash();

  const toast = (message) => {
    setMsg(message);
    window.setTimeout(() => setMsg(''), 3000);
  };

  const writeActivity = async (action, targetType, targetId, details = {}) => {
    if (!supabase || !user) return;
    try {
      const { error } = await supabase.from('activity_logs').insert({
        actor_id: user.id, action, target_type: targetType || null,
        target_id: targetId ? String(targetId) : null, details
      });
      if (error) console.warn('Activity log could not be saved:', error.message);
    } catch (error) {
      // Audit logging must never make an already-saved business operation look like it failed.
      console.warn('Activity log could not be saved:', error instanceof Error ? error.message : 'Unexpected logging error.');
    }
  };

  // Load all enterprise modules from their existing Supabase tables.
  useEffect(() => {
    if (!user || !supabase) {
      setAssessments([]); setApprovalHistory([]); setStaffProfiles([]); setActivityLogs([]);
      setOrganizationSettings(null); return;
    }
    let alive = true;
    const loadWorkspace = async () => {
      try {
      const [a, p, l, o, approvals] = await Promise.all([
        supabase.from('assessments').select('id,talent_id,assessment_type,assessor_id,score,result,notes,assessed_at,created_at,talents(full_name,talent_type)').order('assessed_at', { ascending: false }),
        roleForUser(user) === 'Super Admin'
          ? supabase.functions.invoke('admin-staff', { body: { action: 'list' } })
          : supabase.from('profiles').select('id,full_name,role,is_active,created_at').order('created_at', { ascending: true }),
        supabase.from('activity_logs').select('id,actor_id,action,target_type,target_id,details,created_at').order('created_at', { ascending: false }).limit(100),
        supabase.from('organization_settings').select('*').eq('id', 1).maybeSingle(),
        roleForUser(user) === 'Staff'
          ? Promise.resolve({ data: [], error: null })
          : supabase.from('approvals').select('id,decision,decision_notes,decided_by,decided_at,talents(full_name,talent_code)').order('decided_at', { ascending: false }).limit(100)
      ]);
      if (!alive) return;
      if (a.error) console.warn('Assessments:', a.error.message);
      else setAssessments((a.data || []).map(row => ({
        id: row.id, talentId: row.talent_id, talent: row.talents?.full_name || 'Talent record',
        type: row.assessment_type || 'General', assessor: row.assessor_id === user.id ? (user.email || 'You') : 'Staff member',
        date: row.assessed_at, score: Number(row.score), result: row.result || 'Pending', notes: row.notes || ''
      })));
      if (p.error) {
        console.warn('Staff profiles:', p.error.message);
        setStaffProfiles([]);
        if (roleForUser(user) === 'Super Admin') toast('Staff directory could not be loaded: ' + p.error.message);
      } else {
        // The admin-staff Edge Function wraps its list in { profiles: [...] };
        // regular profile queries return an array directly.
        const candidates = [
          p.data,
          p.data?.profiles,
          p.data?.data,
          p.data?.data?.profiles
        ];
        const rows = candidates.find(Array.isArray) || [];
        setStaffProfiles(rows);
      }
      if (l.error && l.code !== '42501') console.warn('Activity logs:', l.error.message);
      else setActivityLogs((l.data || []).map(row => ({
        id: row.id, user: row.actor_id === user.id ? (user.email || 'You') : 'Staff member',
        action: row.action, target: row.target_type ? row.target_type + (row.target_id ? ' · ' + row.target_id : '') : 'Workspace',
        time: new Date(row.created_at).toLocaleString(), details: row.details || {}
      })));
      if (o.error) console.warn('Organisation settings:', o.error.message);
      else setOrganizationSettings(o.data);
      if (approvals.error) console.warn('Approval history:', approvals.error.message);
      else setApprovalHistory((approvals.data || []).map(row => ({
        id: row.id, decision: row.decision, notes: row.decision_notes || '',
        decidedBy: row.decided_by, date: row.decided_at,
        talent: row.talents?.full_name || 'Talent record',
        talentCode: row.talents?.talent_code || ''
      })));
      } catch (error) {
        if (alive) toast('Workspace data could not be loaded: ' + (error instanceof Error ? error.message : 'Unexpected error.'));
      }
    };
    loadWorkspace();
    return () => { alive = false; };
  }, [user]);

  // Restore the real Supabase login session.
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let alive = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) toast(error.message);
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    }).catch((error) => {
      if (!alive) return;
      toast('Could not restore your secure session: ' + (error instanceof Error ? error.message : 'Please try again.'));
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        if (event === 'PASSWORD_RECOVERY') {
          setPasswordRecovery(true);
          window.location.hash = '/security';
        }
        if (event === 'SIGNED_OUT') setPasswordRecovery(false);
        setAuthLoading(false);
      }
    );

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load actual talent records whenever a user signs in.
  useEffect(() => {
    if (!user || !supabase) {
      setTalents([]);
      return;
    }

    let alive = true;

    const loadTalents = async () => {
      setLoadingTalents(true);
      setDbError('');

      try {
        const { data, error } = await supabase
          .from('talents')
          .select('*')
          .order('created_at', { ascending: false });

        if (!alive) return;

        if (error) {
          setDbError(error.message);
          toast('Could not load talents: ' + error.message);
          return;
        }

        const mapped = await Promise.all((data || []).map(mapTalentWithPhoto));
        if (alive) setTalents(mapped);
      } catch (error) {
        if (alive) {
          setDbError(error.message || 'Unexpected error while loading talents.');
          toast('Could not load talents: ' + (error.message || 'Unexpected error.'));
        }
      } finally {
        if (alive) setLoadingTalents(false);
      }
    };

    loadTalents();

    return () => {
      alive = false;
    };
  }, [user]);

  const createAssessment = async ({ talentId, type, score, notes }) => {
    if (!supabase || !user) return false;
    const { data, error } = await supabase.from('assessments').insert({
      talent_id: talentId, assessment_type: type || 'General',
      assessor_id: user.id, score: Number(score), notes: notes || null
    }).select('id,talent_id,assessment_type,assessor_id,score,result,notes,assessed_at').single();
    if (error) { toast('Assessment could not be saved: ' + error.message); return false; }
    const talent = talents.find(item => item.dbId === talentId);
    const mapped = { id:data.id, talentId:data.talent_id, talent:talent?.name || 'Talent record',
      type:data.assessment_type || 'General', assessor:user.email || 'You',
      date:data.assessed_at, score:Number(data.score), result:data.result || 'Pending', notes:data.notes || '' };
    setAssessments(current => [mapped, ...current]);
    await writeActivity('Created assessment', 'Assessment', data.id, { talent: mapped.talent, score: mapped.score, result: mapped.result });
    toast('Assessment saved successfully.');
    return true;
  };

  const inviteStaff = async ({ fullName, email, role }) => {
    if (!supabase) return false;
    const { data, error } = await supabase.functions.invoke('admin-staff', {
      body: { action: 'invite', full_name: fullName, email, role }
    });
    if (error || data?.error) {
      toast('Staff invitation failed: ' + (data?.error || error.message));
      return false;
    }
    setStaffProfiles(current => {
      const rows = Array.isArray(current)
        ? current
        : Array.isArray(current?.profiles)
          ? current.profiles
          : Array.isArray(current?.data)
            ? current.data
            : [];
      return [...rows.filter(profile => profile?.id !== data.profile.id), data.profile];
    });
    await writeActivity(data.existing_account ? 'Added existing account to staff' : 'Invited staff member', 'Staff', data.profile.id, { email, role, existing_account: Boolean(data.existing_account) });
    toast(data.message || (data.existing_account ? 'Existing account added to staff.' : 'Invitation sent to ' + email));
    return true;
  };

  const changeStaffRole = async (userId, role) => {
    const { data, error } = await supabase.functions.invoke('admin-staff', {
      body: { action: 'change_role', user_id: userId, role }
    });
    if (error || data?.error) {
      toast('Role update failed: ' + (data?.error || error.message));
      return false;
    }
    setStaffProfiles(current => current.map(profile => profile.id === userId ? { ...profile, ...data.profile } : profile));
    await writeActivity('Changed staff role', 'Staff', userId, { role });
    toast('Staff role updated.');
    return true;
  };

  const setStaffActive = async (userId, isActive) => {
    const { data, error } = await supabase.functions.invoke('admin-staff', {
      body: { action: 'set_active', user_id: userId, is_active: isActive }
    });
    if (error || data?.error) {
      toast('Staff access update failed: ' + (data?.error || error.message));
      return false;
    }
    setStaffProfiles(current => current.map(profile => profile.id === userId ? { ...profile, ...data.profile } : profile));
    await writeActivity(isActive ? 'Reactivated staff account' : 'Suspended staff account', 'Staff', userId, { is_active: isActive });
    toast(isActive ? 'Staff account reactivated.' : 'Staff account suspended.');
    return true;
  };

  const saveOrganizationSettings = async (values) => {
    if (!supabase || !user) return false;
    const { data, error } = await supabase.from('organization_settings').update({
      organization_name: values.organization_name.trim(),
      contact_email: values.contact_email || null,
      time_zone: values.time_zone, updated_by: user.id, updated_at: new Date().toISOString()
    }).eq('id', 1).select('*').single();
    if (error) { toast('Settings could not be saved: ' + error.message); return false; }
    setOrganizationSettings(data);
    await writeActivity('Updated organisation settings', 'Settings', '1', { organization_name: data.organization_name });
    toast('Organisation settings saved.');
    return true;
  };

  // Save a new talent to Supabase.
  
const addTalent = async (talent) => {
  if (!supabase || !user) {
    toast('You must be signed in to register a talent.');
    return false;
  }

  let photoPath = null;

  // Upload the talent's photo if one was selected.
  if (talent.photo) {
    const safeName = talent.photo.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    photoPath = `${user.id}/${crypto.randomUUID()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('talent-photos')
      .upload(photoPath, talent.photo, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      toast('Photo upload failed: ' + uploadError.message);
      return false;
    }
  }

  const record = {
    full_name: talent.name,
    stage_name: talent.stageName || null,
    date_of_birth: talent.dateOfBirth || null,
    gender: talent.gender || null,
    nationality: talent.nationality || null,
    district: talent.district || null,
    physical_address: talent.address || null,
    photo_path: photoPath,

    talent_type: talent.type,
    specialty: talent.skill || null,
    age: Number(talent.age),
    city: talent.city || null,
    phone: talent.phone || null,
    email: talent.email || null,
    experience_years: Number(talent.experience) || 0,
    portfolio_url: talent.portfolio || null,
    notes: talent.notes || null,

    guardian_full_name: talent.guardianName || null,
    guardian_relationship: talent.guardianRelationship || null,
    guardian_phone: talent.guardianPhone || null,
    guardian_email: talent.guardianEmail || null,
    guardian_consent: Boolean(talent.guardianConsent),

    emergency_contact_name: talent.emergencyName || null,
    emergency_contact_phone: talent.emergencyPhone || null,

    identification_type: talent.idType || null,
    identification_reference: talent.idReference || null,

    status: 'Pending',
    created_by: user.id
  };

  const { data, error } = await supabase
    .from('talents')
    .insert(record)
    .select('*')
    .single();

  if (error) {
    if (photoPath) {
      await supabase.storage
        .from('talent-photos')
        .remove([photoPath]);
    }

    toast('Registration failed: ' + error.message);
    return false;
  }

  const mappedTalent = await mapTalentWithPhoto(data);
setTalents(current => [mappedTalent, ...current]);
  await writeActivity('Registered talent', 'Talent', data.id, {
    talent_code: data.talent_code,
    category: data.talent_type,
    status: data.status
  });
  toast('Talent saved successfully.');
  return true;
};

  // Record approval decisions and update the talent in one database transaction.
  const setStatus = async (id, status, notes = null) => {
    if (!supabase || !user) return false;

    const talent = talents.find(item => item.id === id);
    if (!talent?.dbId) {
      toast('Could not identify this database record.');
      return false;
    }

    if (!['Approved', 'Rejected'].includes(status)) {
      toast('Choose a valid approval decision.');
      return false;
    }

    const { data, error } = await supabase.rpc('record_talent_decision', {
      p_talent_id: talent.dbId,
      p_decision: status,
      p_notes: notes
    });

    if (error) {
      toast('Decision could not be saved: ' + error.message);
      return false;
    }

    const mappedTalent = await mapTalentWithPhoto(data);
    setTalents(current =>
      current.map(item => item.dbId === talent.dbId ? mappedTalent : item)
    );
    await writeActivity('Talent ' + status.toLowerCase(), 'Talent', talent.dbId, {
      talent_code: talent.id,
      decision: status
    });
    try {
      const { data: history, error: historyError } = await supabase.from('approvals')
        .select('id,decision,decision_notes,decided_by,decided_at,talents(full_name,talent_code)')
        .order('decided_at', { ascending: false }).limit(100);
      if (!historyError) setApprovalHistory((history || []).map(row => ({
        id: row.id, decision: row.decision, notes: row.decision_notes || '',
        decidedBy: row.decided_by, date: row.decided_at,
        talent: row.talents?.full_name || 'Talent record',
        talentCode: row.talents?.talent_code || ''
      })));
      else console.warn('Approval history refresh failed:', historyError.message);
    } catch (historyError) {
      console.warn('Approval history refresh failed:', historyError instanceof Error ? historyError.message : 'Unexpected error.');
    }
    toast('Talent ' + status.toLowerCase() + ' successfully. Decision history recorded.');
    return true;
  };

  // Update talent details and optional photo in Supabase.
  const updateTalent = async (id, details, photo) => {
    if (!supabase || !user) {
      toast('You must be signed in to edit a talent.');
      return false;
    }

    const talent = talents.find(t => t.id === id);
    if (!talent?.dbId) {
      toast('Could not identify this database record.');
      return false;
    }

    let photoPath = talent.photoPath || null;
    let uploadedPath = null;

    if (photo) {
      const safeName = photo.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      uploadedPath = `${user.id}/${crypto.randomUUID()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from('talent-photos')
        .upload(uploadedPath, photo, { cacheControl:'3600', upsert:false });

      if (uploadError) {
        toast('Photo upload failed: ' + uploadError.message);
        return false;
      }
      photoPath = uploadedPath;
    }

    let age = null;
    if (details.dateOfBirth) {
      const [year,month,day] = details.dateOfBirth.split('-').map(Number);
      const today = new Date();
      age = today.getFullYear() - year;
      if (today.getMonth() + 1 < month ||
          (today.getMonth() + 1 === month && today.getDate() < day)) age--;
    }

    const record = {
      full_name: details.fullName.trim(),
      stage_name: details.stageName || null,
      date_of_birth: details.dateOfBirth || null,
      age,
      gender: details.gender || null,
      nationality: details.nationality || null,
      district: details.district || null,
      physical_address: details.address || null,
      city: details.city || null,
      phone: details.phone || null,
      email: details.email || null,
      specialty: details.skill || null,
      experience_years: Number(details.experience) || 0,
      portfolio_url: details.portfolio || null,
      notes: details.notes || null,
      guardian_full_name: details.guardianName || null,
      guardian_relationship: details.guardianRelationship || null,
      guardian_phone: details.guardianPhone || null,
      guardian_email: details.guardianEmail || null,
      guardian_consent: Boolean(details.guardianConsent),
      emergency_contact_name: details.emergencyName || null,
      emergency_contact_phone: details.emergencyPhone || null,
      identification_type: details.idType || null,
      identification_reference: details.idReference || null,
      photo_path: photoPath,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('talents')
      .update(record)
      .eq('id', talent.dbId)
      .select('*')
      .single();

    if (error) {
      if (uploadedPath) {
        await supabase.storage.from('talent-photos').remove([uploadedPath]);
      }
      toast('Could not save changes: ' + error.message);
      return false;
    }

    if (uploadedPath && talent.photoPath) {
      await supabase.storage.from('talent-photos').remove([talent.photoPath]);
    }

    const mappedTalent = await mapTalentWithPhoto(data);
    setTalents(current =>
      current.map(item => item.dbId === talent.dbId ? mappedTalent : item)
    );
    await writeActivity('Updated talent record', 'Talent', talent.dbId, {
      talent_code: talent.id
    });
    toast('Talent details updated successfully.');
    return true;
  };

  const signOut = async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) toast(error.message);
    }
  };

  useEffect(() => {
    setDrawer(false);
  }, [h]);

  if (authLoading) return <div className="login session-loading"><div className="hero"><h1>TSI Portal</h1><p>Restoring your secure session…</p></div></div>;
  if (!user) return <AuthScreen />;

  const role = roleForUser(user);

  const email = user.email || 'staff';
  const nav = NAV.filter(n => !n[3] || RANK[role] >= RANK[n[3]]);
  const types = {
    dancers: 'Dancer',
    artists: 'Musical Artist',
    models: 'Model'
  };

  const [, section, sub] = h.split('/');
  const current =
    nav.find(n => n[2] === h || n[2].split('/')[1] === section) || nav[0];

  let page;

  if (section === 'talents') {
    page = <P.TalentList talents={talents} />;
  } else if (types[section]) {
    page = <P.TalentList talents={talents} type={types[section]} />;
  } else if (section === 'register') {
    page = (
      <P.Register
        type={types[sub] || 'Dancer'}
        onAdd={addTalent}
        toast={toast}
      />
    );
  } else if (section === 'talent') {
    page = (
      <P.Profile
        id={sub}
        talents={talents}
        setStatus={setStatus}
        onUpdate={updateTalent}
        role={role}
        assessmentRecords={assessments}
      />
    );
  } else if (section === 'approvals') {
    page = (
      <P.Approvals
        talents={talents}
        setStatus={setStatus}
        role={role}
        history={approvalHistory}
      />
    );
  } else if (section === 'assessments') {
    page = <P.Assessments talents={talents} assessments={assessments} onAdd={createAssessment} toast={toast} />;
  } else if (section === 'staff') {
    page = <P.Staff profiles={staffProfiles} currentUser={user} onInvite={inviteStaff} onRoleChange={changeStaffRole} onStatusChange={setStaffActive} role={role} />;
  } else if (section === 'reports') {
    page = <P.Reports talents={talents} assessments={assessments} toast={toast} />;
  } else if (section === 'logs') {
    page = <P.Logs logs={activityLogs} />;
  } else if (section === 'security' || passwordRecovery) {
    page = <SecurityPage user={user} onPasswordUpdated={() => setPasswordRecovery(false)} />;
  } else if (section === 'settings') {
    page = <P.Settings settings={organizationSettings} onSave={saveOrganizationSettings} role={role} />;
  } else {
    page = <P.Dashboard talents={talents} assessments={assessments} logs={activityLogs} />;
  }

  return (
    <div className={'shell' + (collapsed ? ' col' : '') + (drawer ? ' open' : '')}>
      <aside>
        <div className="brand">
          <span>TSI</span><b>Portal</b>
        </div>

        <nav>
          {nav.map(n => (
            <a
              key={n[2]}
              href={'#' + n[2]}
              title={n[1]}
              className={n === current ? 'on' : ''}
            >
              <I n={n[0]} />
              <span>{n[1]}</span>
            </a>
          ))}
        </nav>
      </aside>

      {drawer && (
        <div className="scrim" onClick={() => setDrawer(false)} />
      )}

      <div className="main">
        <header className="top">
          <button
            className="ghost menu"
            aria-label="Menu"
            onClick={() =>
              window.innerWidth < 900
                ? setDrawer(!drawer)
                : setCollapsed(!collapsed)
            }
          >
            <I n="PanelLeft" />
          </button>

          <h1>{h.startsWith('/talent/') ? 'Talent profile' : current[1]}</h1>
          <div className="sp" />

          <button
            className="ghost"
            aria-label="Approvals"
            onClick={() => location.hash = '/approvals'}
          >
            <I n="Bell" />
          </button>

          <div className="me">
            <span className="av">{email[0].toUpperCase()}</span>
            <div>
              <b>{email.split('@')[0]}</b>
              <small>{role}</small>
            </div>
          </div>

          <button className="ghost" aria-label="Sign out" onClick={signOut}>
            <I n="LogOut" />
          </button>
        </header>

        {dbError && (
          <div className="error">
            Database message: {dbError}
          </div>
        )}

        {loadingTalents && (
          <p className="muted">Loading talent records from Supabase…</p>
        )}

        <PageErrorBoundary key={h}><main>{page}</main></PageErrorBoundary>
      </div>

      {msg && <div className="toast" role="status">{msg}</div>}
    </div>
  );
}
