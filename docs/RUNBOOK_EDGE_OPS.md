# Sky GateX Smart Business — Edge & Production Runbook

## 1. Cloudflare Pages Configuration
- **Build command:** `npm run qa && npm run build`
- **Build output directory:** `dist`
- **Environment variables (Production & Preview):**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - Never set `SUPABASE_SERVICE_ROLE_KEY` in Pages builds.

## 2. Security Headers Verification
- Confirm `public/_headers` is copied into `dist/_headers` during `vite build`.
- After deploy, check response headers on `/pages/dashboard.html` for `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, and `X-Frame-Options: DENY`.

## 3. Supabase Backup & PITR Drill
1. Schedule a staging snapshot or verify Point-in-Time Recovery (PITR) window in the Supabase dashboard.
2. Restore to a cloned branch/project prior to a schema migration.
3. Run `record_payment_atomic` concurrency check and confirm cross-tenant RLS isolation (`company_members`).

## 4. Key Rotation & Incident Response
- Rotate the Supabase anon/publishable key only after updating Pages environment variables and triggering a clean redeploy.
- If a receipt bucket leak is suspected, revoke active signed URLs, audit `storage.objects` policies, and inspect `audit_logs`.