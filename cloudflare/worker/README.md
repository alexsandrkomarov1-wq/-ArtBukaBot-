# KOMAROVA_CORE Cloudflare Worker

`artbukabot` is the HTTPS API gateway and static asset host for the single `main` branch.

## Active responsibilities
- Serve the Jekyll build from the `ASSETS` binding.
- Expose `GET /health` and `GET /api/drive/config`.
- Provide the Google Drive OAuth and resumable upload bridge.
- Provide Telegram outbound routes when the corresponding Worker secrets are configured.

## Explicitly out of scope
- Cloudflare R2 is retired for the family archive. Do not add `FAMILY_ARCHIVE`, create a bucket, or re-enable legacy archive routes.
- The Worker does not store family originals or provide a durable filesystem.
- Legacy `src/family-cloud.js` is retained only as historical source and is not imported by `src/index.js`.

## Deployment
- Canonical branch: `main`.
- Workflow: `.github/workflows/deploy-cloudflare-worker.yml`.
- Static site build is generated before `wrangler deploy` and passed through the `ASSETS` binding.
- Deployment is successful only after the Worker deploy step and all HTTP smoke tests pass.

## Required secrets
- `CLOUDFLARE_API_TOKEN` in GitHub Actions.
- `GOOGLE_OAUTH_CLIENT_ID` in Worker secrets/vars as configured by the OAuth flow.
- `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` only when Telegram delivery is enabled.

Never commit token values. A successful build or token-presence check does not prove that the live Worker is updated or that Google Drive file access works.
