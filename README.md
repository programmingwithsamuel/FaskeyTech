# FaskeyTech Portfolio

A responsive React and TypeScript portfolio for Obiora Samuel, a Computer Science student at Nnamdi Azikiwe University (UNIZIK), Nigeria, with an interest in AI and machine learning.

The public website is a static Vite app. Supabase provides hosted authentication, the portfolio content database, and public media storage. There is no custom always-on application server.

## Stack

- React, TypeScript, and Vite
- Supabase Auth, Postgres, Row Level Security, and Storage
- Motion for React and Lucide icons
- Self-hosted Space Grotesk headings with Inter body text
- Vercel static hosting

## Run locally

1. Install Node.js.
2. Install dependencies: `npm install`
3. Configure Supabase using the steps below.
4. Start Vite: `npm run dev`
5. Create a production build: `npm run build`

## Supabase setup

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/setup.sql`](./supabase/setup.sql). It creates the portfolio content table, admin allow-list, access-check function, and public media bucket with Row Level Security policies.
3. In Supabase Project Settings, copy the Project URL and the publishable key (or legacy anon key). Never use the `service_role` secret in browser code.
4. This working copy already has its local Supabase settings in `.env`; keep that file private and untracked. For a fresh checkout, create `.env.local` with:

   ```text
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   ```

5. In Supabase Authentication, create an account for the portfolio owner. Disable public sign-ups if you do not need them.
6. Add that user's UUID to the admin allow-list. Find the UUID in Authentication > Users, then run this in the SQL Editor, replacing the email:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'your-admin-email@example.com'
   on conflict (user_id) do nothing;
   ```

7. Restart the Vite server and open `/admin/login`.

The publishable/anon key is intended for browser use only because database access is restricted by RLS. Keep the Supabase service-role key private and out of all frontend environment variables. Admin authorization is enforced by the `admin_users` allow-list and database policies, not by hiding the admin route.

The setup creates a public media bucket so portfolio images, video, and certificates can be viewed without a login. Only authenticated users on the admin allow-list can upload, update, or delete objects in that bucket. The configured per-file maximum is 50 MB.

## Optional GitHub Actions health check

The workflow at [`.github/workflows/supabase-keepalive.yml`](./.github/workflows/supabase-keepalive.yml) runs once daily at 08:17 UTC and can also be started manually from the GitHub Actions tab. It makes a read-only request to the existing `public.portfolio_content` table, selecting only its `id` column. The existing public-read RLS policy allows this low-privilege check; it does not insert, update, or delete portfolio data.

Add these **repository secrets** in GitHub under **Settings → Secrets and variables → Actions → New repository secret**:

| Secret name | Value |
| --- | --- |
| `SUPABASE_URL` | The value of `VITE_SUPABASE_URL` from your local `.env` file |
| `SUPABASE_API_KEY` | The value of `VITE_SUPABASE_ANON_KEY` from `.env` (a publishable key or legacy anon key only) |

Do not use a Supabase secret or service-role key. The workflow rejects new-format secret keys and checks that legacy JWT keys have the `anon` role. It sends credentials only in request headers, discards the response body, and logs only the result/status.

### Upload this project to GitHub

This project folder is not currently a Git repository. Create an empty repository on GitHub, then run these commands from the project folder, replacing the remote URL:

```powershell
git init
git add .
git commit -m "Initial portfolio commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

The `.gitignore` excludes `.env` files; do not force-add them. After the workflow file is on the repository's default branch, add the two repository secrets above and make sure Actions are enabled under **Settings → Actions → General**.

### Manually test the workflow

1. Open the repository's **Actions** tab.
2. Select **Supabase keep-alive**.
3. Choose **Run workflow**, select the default branch, and confirm.
4. Open the run and its **Read-only database health check** step. A successful request logs an HTTP success message; missing secrets, connectivity failures, or non-2xx responses fail the run with a clear error.

This workflow only performs the daily request; it does **not** guarantee that Supabase will keep a Free Tier project active or override Supabase's inactivity rules. Check Supabase's current policies and plan limits.

## Editing the portfolio

- Visit `/admin/login` and sign in with the account you created in Supabase.
- Use the sidebar to edit your profile, about text, skills, projects, education, experience, certificates, gallery, services, testimonials, writing, social links, and appearance.
- Use **Save changes** to store edits in Supabase. Saved content is shown on the public website.
- Profile, project, gallery, certificate, and other supported image/media fields have an **Upload** control. Choose a file to upload it to Supabase Storage; the URL is added to the draft and an image preview appears. For a project's multiple-image field, add images one at a time. Save changes to publish the content.
- The Media library also uploads files to Supabase Storage and copies the public URL when the browser permits clipboard access.
- Use Settings & data to save a browser-only draft, restore it, import/export JSON, or restore the original starter content.

Local drafts are kept only in the current browser and are not a cloud backup. Imported JSON is validated before replacing the current editor state. Reordering and deletion take effect online only after saving.

## Vercel deployment

1. Push the project to GitHub and import it into Vercel.
2. Keep the build command as `npm run build` and the output directory as `dist`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Vercel environment variables for the deployments you use.
4. Deploy. The included [`vercel.json`](./vercel.json) rewrites client-side routes to the Vite app.

Supabase is a managed backend service, not an always-running server that this app needs to keep awake. Supabase plan limits and inactivity policies can change; check the current plan details if you need guaranteed availability. Do not rely on artificial keep-alive traffic for uptime.

## Project layout

```text
src/
  data/             Starter portfolio content
  hooks/            Portfolio data loading and saving
  lib/              Supabase client
  pages/            Public, detail, and admin pages
  types.ts          Portfolio content types
supabase/
  setup.sql         Tables, RLS policies, and media bucket
public/
  favicon.svg      FaskeyTech browser-tab icon
  icons.svg        Local social-platform icon sprite
```

The browser title is `FaskeyTech`. To change the tab icon, edit `public/favicon.svg`; the app links to it from `index.html`. Social logos such as GitHub, X, Bluesky, and Discord are served from `public/icons.svg`, so they do not depend on a remote icon service.

## Notes

- The starter content intentionally contains no invented work history, certifications, client claims, testimonials, or performance numbers.
- `StudyBridge AI` is included as a project placeholder; add its real description, status, media, and links when ready.
- Supabase free-tier projects may be subject to inactivity pausing and quota limits. Review Supabase's current pricing and project-pausing rules before relying on it for always-on availability.
