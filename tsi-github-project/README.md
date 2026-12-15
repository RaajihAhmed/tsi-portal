# TSI Portal — GitHub-ready React frontend

Private internal Talent Management System for authorised TSI staff. Built with React, Vite and Supabase Auth.

## Included
- React + JavaScript + Vite frontend
- Supabase email/password sign-in (no public sign-up page)
- Role-aware navigation for `Staff`, `Admin`, and `Super Admin`
- Dashboard, talent directory, dancer / musical artist / model sections
- Registration, talent profile, approvals, assessments, staff, reports, activity log and settings screens
- Responsive UI

## Important integration boundary
This repository deliberately does **not** create, alter, or assume a Supabase database schema. The current screens still use local preview records from `src/mock.js`. Registration, approvals, assessments, staff invitations, reports and activity logs are not yet persisted to Supabase.

The earlier project requirements say to connect to the existing Supabase project and not replace its database. The actual table definitions, column names, foreign keys, RLS policies and storage buckets have not yet been verified. Those details must be mapped before enabling database writes. Do not run a guessed SQL schema against the existing project.

## 1. Run locally
1. Install Node.js (LTS).
2. Download / clone this repository.
3. In the project folder run:

   ```bash
   npm install
   ```
4. Copy `.env.example` to `.env.local`.
5. Fill in the existing Supabase Project URL and publishable (anon) key:

   ```env
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
   ```
6. Start the app:

   ```bash
   npm run dev
   ```

## 2. Supabase authentication
- Enable Email provider in Supabase Authentication.
- Create staff users through the Supabase dashboard or a trusted admin process. There is no public registration route.
- Set each user's role in trusted `app_metadata` to one of `Staff`, `Admin`, or `Super Admin`. Do not put authorization roles in user-editable `user_metadata`.
- The app defaults unknown roles to `Staff`.
- Configure allowed redirect URLs for your deployed site in Supabase Authentication settings.

## 3. Deploy to Cloudflare Pages
- Push this repository to GitHub.
- In Cloudflare Pages, import the GitHub repository.
- Framework preset: Vite.
- Build command: `npm run build`
- Build output directory: `dist`
- Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Cloudflare Pages settings.
- Redeploy after adding variables.

## 4. Required before production database use
Provide the existing Supabase schema export (or screenshots of Table Editor showing tables and columns), RLS policies, and Storage bucket names. Then map the current TSI forms and workflows to the existing structures without creating a competing backend.

## Security notes
- Never commit `.env.local` or service-role keys to GitHub.
- A publishable/anon key is designed for frontend use, but security depends on correct Row Level Security policies.
- Never put a Supabase service-role key in browser code.
- All staff authorization must be enforced by Supabase RLS / trusted server-side policies, not only by hiding UI menu items.
