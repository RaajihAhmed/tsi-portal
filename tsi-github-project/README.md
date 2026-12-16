# TSI Portal

**Private internal talent operations workspace for dancers, musical artists and models.**

This project contains the React + Vite frontend for TSI Portal. The live application uses Supabase Auth, Postgres, Row Level Security, private Supabase Storage and a protected Edge Function for staff administration.

## Current modules

- Dashboard with live talent, approval and assessment summaries.
- Talent directory with dancer, musical artist and model categories.
- Talent registration and editable talent profiles.
- Private talent photo uploads and expiring signed image URLs.
- Admin approval decisions with transactional approval history.
- Talent assessments and calculated outcomes.
- Staff directory, invitations, role changes, suspension and reactivation.
- Management reports, CSV exports and print-to-PDF.
- Activity log and organisation settings.
- Personal security settings for password updates, passkey registration, listing and removal.
- Password-reset email requests with a secure recovery-session password update.
- Responsive navigation and light/dark styling.

## Technology

- React 18 and JavaScript.
- Vite build tooling.
- Supabase Auth and Postgres.
- Supabase Storage bucket: `talent-photos` (private, JPG/PNG/WebP, 5 MB maximum).
- Supabase Edge Function: `admin-staff` (JWT verification enabled; privileged operations are server-side).
- Cloudflare Workers static assets configuration via `wrangler.jsonc`.

## Authentication and roles

There is no public staff sign-up screen. Accounts are created by an authorised Super Admin or provisioned through a trusted administrative process.

Roles are `Staff`, `Admin` and `Super Admin`. UI navigation is role-aware, but database and Edge Function permissions are enforced independently by trusted server-side checks and RLS policies.

Users sign in with their account password. They can request a password-reset link from the sign-in screen and set or change a password from **My security**. They may also register a passkey from **My security** and use the authenticator supported by their device, such as Face ID, fingerprint, Windows Hello, a device PIN or a password manager. Supabase passkey support is currently experimental; test it on the exact production origin and supported devices before relying on it operationally.

## Local development

Requirements: Node.js 22 or later and npm.

1. Open `tsi-github-project/`.
2. Install the committed, locked dependencies with `npm ci`.
3. Create a `.env` file with:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_LEGACY_ANON_KEY
   ```

4. Start the development server with `npm run dev`.
5. Create a production bundle with `npm run build`.

Never place a Supabase service-role or secret key in a `VITE_*` variable or browser bundle.

## Deployment

The Vite production build is written to `dist/`. The repository includes a Wrangler static-assets configuration. The production hosting project must have the following build settings. The production origin must also be present in Supabase Auth's allowed redirect URLs so password-reset links return to the portal:

- Build command: `npm run build`
- Build output directory: `dist`
- Environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

A green GitHub Actions build verifies installation, production dependency audit and compilation. It does **not** prove that Cloudflare has deployed the latest commit or that live authentication, database workflows and device passkeys work.

## Database and security

The frontend is mapped to the existing Supabase tables: `profiles`, `talents`, `applications`, `assessments`, `approvals`, `activity_logs` and `organization_settings`. Exposed application tables have RLS enabled. The talent photo bucket is private.

The `admin-staff` Edge Function checks the caller's authenticated identity, trusted role metadata and active Super Admin profile before using Auth administration privileges. Its service-role credential must remain in the Edge Function environment only.

## Release-readiness checks still required

- Enable leaked-password protection in Supabase Auth.
- Decide whether the GitHub repository should be private; it is currently public.
- Commit and use a reproducible npm lockfile for deterministic dependency installation.
- Verify the deployed production commit and hosting environment variables.
- Test password and passkey sign-in on real supported devices.
- Complete end-to-end tests for Staff, Admin and Super Admin using separate accounts.
- Test staff invitations, role changes, suspension and reactivation with non-production accounts.
- Review backups, retention, monitoring, incident response and privacy obligations.
- Complete an independent security assessment before handling sensitive production talent records.

## Current verification boundary

The project has a successful CI production build. That is a compile-time check, not a certification of production readiness. Live browser testing, full role-based end-to-end testing and independent penetration testing remain separate requirements.
