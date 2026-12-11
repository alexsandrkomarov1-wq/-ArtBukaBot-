# Cloudflare Worker — KOMAROVA_CORE

Worker `artbukabot` is deployed at `https://artbukabot.alexsandr-komarov1.workers.dev`. It serves the site assets, including `/media/`, and provides the HTTPS API. GitHub Actions deploys the Worker from `main`; no additional hosting is used.

## Active media and Google Drive flow

The family media page is `/media/`. Its Google Drive panel uses the official Google Identity Services browser library and the Worker Drive API:

- `GET /api/drive/config` reports whether the OAuth client ID is configured. The client ID is public; no secret values are returned.
- Google sign-in returns an ID token, checked by the Worker against `GOOGLE_OAUTH_CLIENT_ID`.
- A separate user action grants the narrow `drive.file` scope.
- `POST /api/drive/folders` creates or finds the app-managed `KOMAROVA_CORE` folder.
- `GET /api/drive/files` lists files in that folder.
- `POST /api/drive/upload/start` creates a Google Drive resumable upload session.
- `PUT /api/drive/upload/chunk` proxies one bounded chunk (maximum 8 MiB) to Google Drive.
- `POST /api/drive/upload/status` checks the accepted byte range after interruption so the client can resume.

The media page reuses the device file picker. Uploads happen only after the owner presses the upload button. Files are sliced into adaptive chunks: up to 8 MiB on Wi-Fi/Ethernet, 1 MiB on a browser-reported or owner-selected cellular connection, 2 MiB when the channel is unknown, and 256 KiB on slow 2G. Every chunk size is compatible with Google's 256 KiB alignment. The complete video is not loaded into Worker memory. The old 10 MiB total-file cap is removed. Google Drive controls account quota and provider-side file limits. The client tracks attempted, confirmed and retried chunk bytes in a local append-only IndexedDB ledger, with Wi-Fi/cellular classification only when the browser reports it or the owner selects it. This is application-level accounting, not an ISP billing meter. Originals on the device and existing Drive files are not moved, deleted, or overwritten. The current `drive.file` scope does not scan the whole Drive or automatically expose folders created outside this app; the portal works with its app-managed folder. Background synchronization is not enabled.

## OAuth readiness and live verification

The production smoke test (Cloudflare deploy run #256) confirmed HTTP 200 for `/media/`, the Drive JavaScript asset, and `/api/drive/config`; the endpoint returned `configured: true` and a non-empty public Client ID. The same run verified PUT CORS preflight and HTTP 401 for an unauthenticated chunk request. This confirms OAuth configuration and route security only. It does not prove that the owner completed Google sign-in/consent or that a file upload and read-back succeeded.

The Google Client ID is configured in the deployed Worker; do not overwrite secrets as part of this code change.

Create a Google OAuth 2.0 Client ID for a **Web application** and add these exact Authorized JavaScript origins:

- `https://artbukabot.alexsandr-komarov1.workers.dev`
- `https://alexsandrkomarov1-wq.github.io`

Do not send these values in chat, commit them, or put them in frontend code. The OAuth Client ID is not a password, but it belongs in the Worker configuration so the page can read it from `/api/drive/config`.

The Worker does not contain a Google Client Secret for this browser token flow. The browser receives only short-lived Google tokens; the Worker verifies the ID token and checks the Drive access token's account identity before calling Drive API.

## Local validation

Requires Node.js 20+ and Wrangler 4:

```powershell
npm install --global wrangler
wrangler dev
```

## Hosting and storage constraints

- GitHub Pages remains the static publication and backup.
- Cloudflare Worker serves the live site and API.
- R2 is not enabled and must not be added.
- The Worker has no persistent filesystem or private archive database. Google Drive is the selected external file destination for explicit copy uploads.
- No Render, Netlify, VPS, new Supabase project, or other hosting is part of the current deployment.
- Do not store Google tokens, allowlists, OAuth secrets, or Telegram credentials in source control or public build artifacts.

## GitHub Actions deployment credential

The only secret required to deploy the Worker is `CLOUDFLARE_API_TOKEN`, with Workers Scripts edit permission for the configured Cloudflare account. The workflow validates it, builds the site, verifies `_site/media/index.html` and the Drive assets, runs Worker syntax checks, deploys, and then smoke-tests the live media page and Drive config endpoint.

Add or update it in GitHub → repository Settings → Secrets and variables → Actions. Runtime Google secrets above are separate from this deployment credential.