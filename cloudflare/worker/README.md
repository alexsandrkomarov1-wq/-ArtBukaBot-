# Cloudflare Worker — KOMAROVA_CORE
The production Worker provides the private family archive API and the family walks API. It does not keep files in process memory: original media is stored in the private Cloudflare R2 bucket through the `FAMILY_ARCHIVE` binding.
## Services
- `GET /health` — public health/configuration status; never returns secrets.
- `GET /api/archive/items` — list family media for an authorized family member.
- `POST /api/archive/upload` — stream one photo, video, or audio original into private R2 storage; maximum 95 MiB per request on the Workers Free request-body limit.
- `GET /api/archive/content/:id` — authenticated media streaming with byte-range support for browser video playback.
- `GET /api/walks`, `GET /api/walks/:id`, `POST /api/walks`, `PUT /api/walks/:id` — shared family walk records stored in R2.
All API routes require a verified Google ID token and an email in the server-side `ALLOWED_EMAILS` allowlist. All allowlisted family members can see the shared family archive and walks; records are not isolated into separate per-user libraries.
## Required Cloudflare resources
1. Keep the Worker name `artbukabot`; its production URL is `https://artbukabot.alexsandr-komarov1.workers.dev`.
2. Create the private R2 bucket named `komarova-core-family-archive`. The deployment workflow attempts to create it if it does not exist.
3. In Cloudflare, enable the Workers Free plan and R2 Standard storage. Do not select Infrequent Access and do not enable a paid Workers plan.
4. Create a Cloudflare API token with minimum permissions Workers Scripts: Edit, Account Settings: Read, and R2 Storage: Edit. Configure the GitHub repository variable `CLOUDFLARE_DEPLOY_ENABLED=true` and secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `GOOGLE_OAUTH_CLIENT_ID`, and `ALLOWED_EMAILS`.
5. Add the same public Google OAuth Web Client ID to `family_cloud_google_client_id` in `_config.yml`. It is a public client identifier, not a password. Add the GitHub Pages origin `https://alexsandrkomarov1-wq.github.io` to its authorized JavaScript origins.
6. Put the four verified family Google addresses in `ALLOWED_EMAILS`, comma-separated. Never place passwords, API tokens, or the allowlist in browser JavaScript.
## Local validation
Requires Node.js 20+ and Wrangler 4:
```powershell
npm install --global wrangler
wrangler r2 bucket create komarova-core-family-archive
wrangler dev
```
For production, push the reviewed change to `core-backend-foundation`; the GitHub Actions workflow deploys the Worker after the R2 bucket is available. The Worker code and bucket binding alone do not prove that the live service is configured: verify `/health`, Google sign-in, one photo upload, one video upload, playback, and cross-device access before calling the archive ready.
## Free-tier limits
The Cloudflare R2 Standard free allocation currently includes 10 GB-month storage, 1 million Class A operations, and 10 million Class B operations per month. Workers Free has request and CPU limits. When limits are reached, new operations may fail until the quota resets or the plan changes. No paid upgrade is enabled by this repository.
