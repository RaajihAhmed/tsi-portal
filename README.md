# TSI Portal

**A private talent operations platform for dancers, musical artists and models.**

TSI Portal brings talent registration, portfolio records, review workflows and organisation operations into one secure workspace. It is designed for agencies, talent organisations and creative teams that need a reliable source of truth for their people and their work.

## Product capabilities

- **Talent CRM:** structured profiles, categories, specialties, contact details, guardian and emergency contacts, identification references and portfolio links.
- **Private media:** talent photographs stored in a private Supabase Storage bucket and delivered through expiring signed URLs.
- **Review workflow:** pending, approved and rejected states, transactional decision recording, reviewer attribution and permanent approval history.
- **Assessments:** scored evaluations, assessor attribution, notes and automatically calculated outcomes.
- **Staff administration:** authenticated staff directory, invitation emails and Staff/Admin role assignment through a protected server-side function.
- **Audit trail:** records key operational actions and actor attribution.
- **Management reporting:** live operational summaries, CSV exports and print-to-PDF support.
- **Organisation settings:** centrally stored organisation name, contact email and time zone.
- **Account security:** password sign-in and recovery, passkey registration and sign-in using supported device authenticators.
- **Responsive interface:** desktop and mobile layouts with role-aware navigation.

## Architecture

- **Frontend:** React 18 + Vite.
- **Identity:** Supabase Auth email/password sessions, password recovery and experimental WebAuthn passkeys.
- **Data:** Supabase Postgres with Row Level Security.
- **Media:** private Supabase Storage bucket named `talent-photos`.
- **Privileged staff operations:** Supabase Edge Function `admin-staff` for invitations, role changes, account suspension and reactivation. Suspensions also apply an Auth ban; active-staff checks in RLS block existing sessions from protected data. The service-role key is used only inside the function runtime and must never be exposed in browser code.
- **Transactional approvals:** the `record_talent_decision` Postgres RPC updates talent status and writes an approval-history record atomically under the caller's RLS permissions.
- **Continuous integration:** GitHub Actions installs dependencies, audits production dependencies and builds the production bundle on pushes and pull requests.

## Local development

Requirements: Node.js 22 or later and npm.

1. Open `tsi-github-project/`.
2. Install the locked dependencies: `npm ci`.
3. Create a `.env` file in that directory with:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_LEGACY_ANON_KEY
   ```

4. Start development: `npm run dev`.
5. Build: `npm run build`.

Never put a Supabase service-role or secret key in a `VITE_*` variable.

## Database modules

The application uses the existing `public` tables:

- `profiles` — staff identity, role and active state
- `talents` — talent master records
- `assessments` — scored talent evaluations
- `approvals` — approval/rejection decisions
- `activity_logs` — audit events
- `organization_settings` — organisation configuration
- `applications` — applicant intake records

All exposed application tables have Row Level Security enabled. Policies use authenticated users and trusted `app_metadata` role claims. Keep database policy changes reviewed and tested.

## Roles

- **Staff:** work with talent records and submit registrations; approval and administration privileges are restricted.
- **Admin:** review and approve talent, access reporting and view the staff directory.
- **Super Admin:** organisation settings and staff invitations/role administration.

The staff Edge Function rejects non-Super Admin callers and checks the caller's active staff profile before using privileged Auth administration APIs.

## Operational security checklist

Before a public launch or enterprise procurement review:

- Enable leaked-password protection in Supabase Auth.
- Add the production site origin to Supabase Auth redirect URL allowlists and test password recovery.
- Configure a verified sender domain and test invitation/password-reset email delivery.
- Confirm production hosting environment variables and deployment health.
- Review RLS policies, Storage policies, backups, retention and incident response.
- Rotate any credentials that may have been pasted into chat, tickets or source control.
- Review all development dependency advisories and keep the committed npm lockfile current.
- Run end-to-end tests for each role using separate test accounts.
- Complete an independent penetration test and privacy/legal review appropriate to the operating jurisdictions.

## Current release

**Version 1.3.0 — governance and approval history.**

The frontend build is checked by GitHub Actions. A successful build confirms that the source compiles; it does not replace live end-to-end testing, deployment verification, a security assessment or legal/compliance review.
