# Cloudflare Worker — KOMAROVA_CORE

Worker `artbukabot` is the single existing Cloudflare Worker for the project:
`https://artbukabot.alexsandr-komarov1.workers.dev`.

It serves static site assets through the `ASSETS` binding and exposes the Google Drive bridge. The source now also contains private R2 archive and family-walk routes, but those routes remain inactive until the `FAMILY_ARCHIVE` R2 binding, Cloudflare Access JWT validation settings and server-side `ALLOWED_EMAILS` family allowlist are configured.

## Current Cloudflare production evidence

Owner-provided Cloudflare Dashboard snapshot, 12 December 2026:

- Environment: Production.
- Latest listed version: `c475dead`, **Ready**, deployed manually with Wrangler on 11 December 2026 at 10:22:42 UTC.
- Previous listed manual Wrangler version: `5d676cda`.
- Last 24 hours: 20 invocations, CPU time 1 ms, Errors 0.
- Workers Logs and Workers Traces: disabled.
- Custom domains: none. Routes: none. The Worker uses its `workers.dev` hostname.
- The dashboard shows the `ASSETS` binding. It does not show a configured R2, KV, D1, Durable Object, or Queue binding.

The Dashboard's Ready state confirms that a Worker version was deployed. It does not prove that the deployed version is byte-for-byte identical to the current `main` source, nor does it prove a successful family-file upload or read-back. The shown GitHub Build deployments for peer-network commits failed or were skipped; do not describe those runs as successful deployments. Logs and traces are currently unavailable because they are disabled.

## Static assets and build configuration

`wrangler.toml` maps the generated `_site` directory to the Worker `ASSETS` binding. The binding serves the built website. It is not a storage binding for uploaded family originals.

The root `Gemfile` declares the `github-pages` gem. A build command that runs only `bundle exec jekyll build` fails on a clean Cloudflare build image when the gem has not been installed. The shared build script `scripts/build-site.sh` now installs dependencies before invoking Jekyll and verifies the generated homepage and media page.

**Cloudflare Workers Builds dashboard configuration for the existing Worker:**
- Production branch: `main`
- Root directory: `cloudflare/worker` (Wrangler config and Worker entry point live here)
- Build command: `bash build-site.sh`
- Keep the existing Deploy command and Worker name `artbukabot`.
- Ruby version: `3.4.11` (pinned by the repository-root `.ruby-version`; if the dashboard overrides it, set `RUBY_VERSION=3.4.11` for Production and Preview).

The wrapper `cloudflare/worker/build-site.sh` calls the shared root script `scripts/build-site.sh`, which moves to the repository root, installs `Gemfile` dependencies, and builds `_site`. Wrangler then serves that directory through the existing `ASSETS` binding.

If the Cloudflare dashboard still contains the old command `bundle exec jekyll build`, it must be changed to `bash build-site.sh` in the existing `artbukabot` build configuration. Workers Builds settings are stored in Cloudflare, not in `wrangler.toml`, so a Git commit cannot change this field. Do not create a second Worker or Pages project.

The GitHub Actions Worker deployment and Netlify now call the same script. The GitHub Pages workflow continues to use the official Jekyll Pages action.

## Current API

### Health and configuration

- `GET /health` — returns Worker health plus booleans for Google, Telegram, R2 binding and family allowlist configuration. It does not perform an upload or verify object contents.
- `GET /api/drive/config` — returns the public Google OAuth Client ID and the restricted, browser-visible Google Picker API key.

To connect the shared family folder `IRA KOMAROVA` without broad Drive access, each family member signs in with their own Google account and selects the shared folder through Google Picker using the existing `drive.file` scope. Configure `GOOGLE_PICKER_API_KEY` as a Worker runtime variable (not a build variable or secret). In Google Cloud, enable the Google Picker API and restrict the API key to the site's HTTP referrer and the Picker API. Do not replace `drive.file` with the broad `drive` scope. The key is public in the browser by design and must be restricted. The shared folder reference is recorded in `CORE/registries/storage_target_registry.json`; write access for each family account still requires a real test.
- `GET /api/telegram/status` — returns Telegram bridge configuration state.

### Google Drive

The active Drive client is `assets/js/media-google-drive.js`; the Worker routes are implemented in `src/index.js`.

The browser flow requires:
1. Google sign-in and an ID token.
2. A separate user-granted Google Drive `drive.file` access token.
3. Both tokens must represent the same verified Google account.
4. The owner explicitly starts the upload.

Routes:
- `POST /api/drive/folders` — find or create an app-managed folder.
- `GET /api/drive/files` — list files in that folder.
- `POST /api/drive/upload/start` — create a Google Drive resumable upload session.
- `PUT /api/drive/upload/chunk` — proxy one bounded chunk, maximum 8 MiB.
- `POST /api/drive/upload/status` — query the accepted range and resume when possible.

The Worker validates the Google ID token and separately checks the Drive access token through Google UserInfo. Requests without the required identity or Drive permission are rejected. The chunk endpoint buffers only the bounded chunk, not the complete video. The client chooses adaptive chunk sizes up to 8 MiB and keeps a local transfer ledger in browser IndexedDB.

Google Drive is the shared temporary exchange location. Personal Google Drives remain separate. This is an explicit copy workflow; it does not replace the persistent private R2 archive.

## Other browser-side media functions

- `assets/js/media-library.js` — local file selection, camera intake and preview. It does not upload to the Worker.
- `assets/js/media-vault.js` — saves a local copy in this browser's IndexedDB. It is not cloud storage and does not sync across devices.
- `assets/js/media-google-drive.js` — the explicit Google Drive upload flow and in-memory Google identity handoff.
- `assets/js/family-cloud.js` — private R2 archive and family-walk browser client; ID tokens are kept in page memory, not browser storage.
- Public gallery images under `assets/media/photos/` are static repository/site assets. They are not private archive objects.
- The retired browser clients `assets/js/supabase-archive.js` and `assets/js/cloud-archive.js` have been removed from `main`; their unused form styles and workflow syntax checks were removed too. No Supabase/FastAPI browser upload client is loaded by the current media page.

Do not conflate local preview, browser IndexedDB, Google Drive upload, and the future private archive API. The dormant FastAPI backend foundation is not part of this Worker's active upload path.

## Private archive status

The current Worker source now includes `src/family-cloud.js` and routes for the private R2 archive and synchronized walks. The Cloudflare Dashboard snapshot still shows no R2 binding, so the routes return a not-configured response and uploads remain disabled. No archive metadata database is used; object metadata is stored with each R2 object.

The selected R2 bucket name is `komarova_core_privat`. The binding is intentionally not active in `wrangler.toml` until the bucket is confirmed in the Cloudflare account. Once confirmed, add:

```toml
[[r2_buckets]]
binding = "FAMILY_ARCHIVE"
bucket_name = "komarova_core_privat"
```

Configure `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD` and `CF_ACCESS_LOGIN_URL` as Worker runtime variables, then protect the archive and walks API paths with a Cloudflare Access application using the approved email one-time PIN policy. Configure `ALLOWED_EMAILS` as a Worker secret containing only the approved family email addresses, comma-separated. The Worker validates `CF-Access-Jwt-Assertion` against the Access signing keys and fails closed if the Access configuration or allowlist is missing. Google Identity is not used to authorize R2; Google sign-in and `drive.file` remain a separate flow for temporary Drive copies. The browser uses credentialed requests only for exact origins in `ALLOWED_ORIGINS`; `Access-Control-Allow-Credentials` is never paired with a wildcard origin. The Access policy must permit CORS `OPTIONS` preflight for these API paths while still requiring Access JWTs for archive reads and writes. Verify cross-site Access cookies from the GitHub Pages origin before enabling uploads. R2 routes: `GET /api/archive/items`, `POST /api/archive/upload`, `GET /api/archive/content/:id`, and `GET/POST/PUT /api/walks`. Current limits are 95 MiB per file and 9 GiB total; no paid upgrade or bucket creation is automated. Upload read-back currently verifies object presence and size through R2 metadata, not a full SHA-256 read-back. Until binding, allowlist, authenticated upload, content read-back and second-device tests pass, `uploads_allowed=false`.

## Deployment and secrets

The latest deployment shown in the owner-provided Dashboard snapshot was a manual Wrangler deployment. The GitHub workflow may build and deploy from `main` when its configured checks and credentials succeed, but a failed or skipped Build row is not a deployment. Verify the actual latest version in Cloudflare before describing a code change as live.

Keep these values in Cloudflare Worker Secrets or GitHub Actions Secrets, never in source control:
- `GOOGLE_OAUTH_CLIENT_ID`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`
- `ALLOWED_EMAILS` (comma-separated approved family email addresses; R2 family access only)
- `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`, `CF_ACCESS_LOGIN_URL` (Cloudflare Access runtime variables; do not configure until the Access application and hostname are approved)
- `CLOUDFLARE_API_TOKEN` (deployment workflow only)

The Google OAuth Client ID is public configuration, not a password. Do not expose access tokens, bot tokens, or deployment tokens.

## Local validation

Requires Node.js 20+ and Wrangler 4:

```powershell
npm install --global wrangler
wrangler dev
```

Do not provision paid resources, create another Worker, create a second server, or enable public bucket access as part of routine validation.
