# Cloudflare Worker — KOMAROVA_CORE

Worker `artbukabot` is the single existing Cloudflare Worker for the project:
`https://artbukabot.alexsandr-komarov1.workers.dev`.

It serves static site assets through the `ASSETS` binding and exposes the current stateless API bridge. It is not a private file server and does not provide a persistent filesystem.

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

- `GET /health` — returns Worker health and whether Google/Telegram configuration values are present. It does not test family storage.
- `GET /api/drive/config` — returns the public Google OAuth Client ID and the restricted, browser-visible Google Picker API key.

To connect the owner's existing `Мой диск → KOMAROVA_CORE → IRA KOMAROVA` folder without broad Drive access, the media page uses Google Picker with the existing `drive.file` scope. Configure `GOOGLE_PICKER_API_KEY` as a Worker runtime variable (not a build variable or secret). In Google Cloud, enable the Google Picker API and restrict the API key to the site's HTTP referrer and the Picker API. The user selects the folder explicitly; uploads go directly into that selected folder. Do not replace `drive.file` with the broad `drive` scope. The key is public in the browser by design and must be restricted.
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

This is an explicit Google Drive copy workflow. It is not the unified private family archive, does not create archive registry records, does not perform server-side provider replication, and does not prove a full read-back/SHA-256 verification.

## Other browser-side media functions

- `assets/js/media-library.js` — local file selection, camera intake and preview. It does not upload to the Worker.
- `assets/js/media-vault.js` — saves a local copy in this browser's IndexedDB. It is not cloud storage and does not sync across devices.
- `assets/js/media-google-drive.js` — the separate explicit Google Drive upload flow.
- Public gallery images under `assets/media/photos/` are static repository/site assets. They are not private archive objects.
- The retired browser clients `assets/js/supabase-archive.js` and `assets/js/cloud-archive.js` have been removed from `main`; their unused form styles and workflow syntax checks were removed too. No Supabase/FastAPI browser upload client is loaded by the current media page.

Do not conflate local preview, browser IndexedDB, Google Drive upload, and the future private archive API. The dormant FastAPI backend foundation is not part of this Worker's active upload path.

## Private archive status

The current Worker source has no R2 binding, no `/api/archive/*` routes, no archive metadata database, and no private archive read/download API. The Dashboard snapshot does not show R2/KV/D1/Durable Object/Queue bindings. Do not claim that R2 or the private family archive is live.

The target architecture is documented in `docs/private-archive-upload-dependencies.md`. The current authorization gate is documented in `docs/family-cloud-auth-readiness.md`. Until an owner-approved family identity, private storage binding, archive API, read-back and second-device tests are complete, the new private archive remains disabled (`uploads_allowed=false`). This does not disable the existing local browser functions or the separate Google Drive flow.

## Deployment and secrets

The latest deployment shown in the owner-provided Dashboard snapshot was a manual Wrangler deployment. The GitHub workflow may build and deploy from `main` when its configured checks and credentials succeed, but a failed or skipped Build row is not a deployment. Verify the actual latest version in Cloudflare before describing a code change as live.

Keep these values in Cloudflare Worker Secrets or GitHub Actions Secrets, never in source control:
- `GOOGLE_OAUTH_CLIENT_ID`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`
- `CLOUDFLARE_API_TOKEN` (deployment workflow only)

The Google OAuth Client ID is public configuration, not a password. Do not expose access tokens, bot tokens, or deployment tokens.

## Local validation

Requires Node.js 20+ and Wrangler 4:

```powershell
npm install --global wrangler
wrangler dev
```

Do not provision paid resources, create another Worker, create a second server, or enable public bucket access as part of routine validation.
