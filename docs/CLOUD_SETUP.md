# VISION cloud setup

The existing offline dashboard remains independent. The hosted build shares the same interface and research workflow, but reads and writes individual records in Supabase rather than browser lead storage.

## 1. Supabase

Create a dedicated project on your preferred plan and region, or use your already-configured VISION project. Inspect existing tables before making changes. For a new project only, run `supabase/schema.sql` once in the SQL Editor. Do not rerun it if the schema has already been applied through a migration.

- `public.vision_records`: business, candidate and job records, with per-user owner, view, hashed deduplication identity, revision, and JSON payload preserving all original dashboard fields.
- Row Level Security restricts all four CRUD operations to the record owner and an approved, confirmed account.
- `vision_private.allowed_accounts` is not exposed via the Data API. Anonymous users cannot read records or call the access RPC. Approved emails are configured in the database, never committed to GitHub.
- The trigger requires the revision to increase on every update, and the app matches that revision to prevent stale edits or deletes from silently overwriting newer records.
- Add only an account you control to the allowlist in the SQL Editor:

```sql
insert into vision_private.allowed_accounts(email)
values ('replace-with-your-approved-email@example.com')
on conflict do nothing;
```

In Supabase Authentication settings, disable public user sign-ups (new users must be provisioned by the project owner), and do not enable anonymous sign-in. In **Authentication → Users**, add the same email with a strong password you choose privately and use the dashboard's confirmation option for your own verified email. Do not share passwords in GitHub or chat. This version provides email/password sign-in, not public registration or password reset; reset passwords through the authenticated Supabase dashboard if needed. Set the authentication Site URL to the final HTTPS dashboard URL when it is known.

## 2. Build

Use Node.js 24. In the `dashboard/` directory run:

```sh
npm ci
npm test
```

Set the following variables in your shell (or the Vercel project environment settings before deployment):

- `VISION_SUPABASE_URL`: your project's HTTPS API URL, such as `https://PROJECT_REF.supabase.co`.
- `VISION_SUPABASE_PUBLISHABLE_KEY`: the modern `sb_publishable_...` key from project settings.

Only these browser-safe connection values are needed. Never use a secret or service-role key. The build fails if these values are missing or invalid.

```sh
npm run build
```

The result is `dashboard/dist/`. Serve it using an HTTP server locally for testing, not as a file URL. The compiled bundle is not checked into Git; the lockfile pins dependencies. The original `dashboard/index.html` remains the local/offline entry point.

## 3. Prepare or deploy on Vercel

Choose a plan that permits your intended use; Hobby is restricted to personal/non-commercial use. Do not upgrade without approving the price. To prepare an existing empty VISION project, set the framework to Other, root directory to `dashboard`, install command to `npm ci`, build command to `npm run build`, and output directory to `dist`. Use Node 24. Set the two environment variables above in the project (production and preview as needed). No service-role key is needed. An unlinked project will not publish on a Git push.

When ready and authorized for deployment, connect the VISION GitHub repository and choose `main` as the production branch. Do not connect/publish before the hosting plan is approved and the authentication configuration is complete. Verify the first deployment's build logs and sign-in gate before entering real data. Preserve deployment protection settings as appropriate; the app itself enforces Supabase access even if the hosted HTML is public.

## 4. Transfer existing records and use another device

On the old dashboard, select each of Business Leads, Candidates and Job Search and export JSON separately. On the cloud dashboard, sign in and select the corresponding view before importing each file. VISION asks for confirmation before every addition and for the business category. Previously recorded added timestamps are retained; imports with no timestamp receive the actual import time. No existing browser data is uploaded automatically. The cloud import accepts up to 500 records per file; split larger backups.

The cloud dashboard loads the current view after sign-in and when switching views. Click **Refresh data** to retrieve records updated from another device. Writes are saved before the UI reports success, and conflicting changes require refresh. This is on-demand synchronization, not realtime streaming or background lead discovery. Cloud data is not stored as a lead cache in browser localStorage; the Supabase session is stored using its SDK. Sign out on a shared device.

## 5. Check before publishing

- Existing offline tests: `node tests/dashboard.test.cjs` from the repository root.
- Cloud mock tests and build: `npm test` and `npm run build` in `dashboard`.
- Verify an unauthenticated session sees no workspace and cannot read or write records through the data API.
- Sign in as the approved user, create a test record in each view, refresh from another signed-in browser, edit status, and delete only the test record. Confirm no other account can access that data. An unapproved account should be denied.
- Check backups before importing any real records. Review Supabase security and usage advisories. The private allowlist intentionally has RLS enabled without a client-facing policy: only privileged administration and the internal access function can read it.
