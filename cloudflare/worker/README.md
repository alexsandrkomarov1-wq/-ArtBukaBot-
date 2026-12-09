# Cloudflare Worker — KOMAROVA_CORE bridge

This directory contains the Worker source and deployment configuration. The current Worker is not deployed with this family-archive implementation. Source routes use the AI binding and a private R2 binding; no public bucket URL is exposed.

## Local validation

Requires Node.js 20+ and Wrangler 4:

```powershell
npm install --global wrangler
wrangler dev
```

The Worker source currently contains a legacy Google-token identity check. It is not approved as production family authentication because it is not reliable for the family member in mainland China. Do not deploy the private archive until the owner selects and verifies Cloudflare Access or a Worker-managed passcode/session design. Workers AI requires its binding and a live health check.

## Cloudflare Worker runtime secrets

The following commands describe legacy source requirements only. Do not provision Google login secrets as a production identity system until the family authentication decision is resolved.

```powershell
wrangler secret put GOOGLE_OAUTH_CLIENT_ID
wrangler secret put ALLOWED_EMAILS
wrangler secret put TELEGRAM_BOT_TOKEN
wrangler secret put TELEGRAM_CHAT_ID
```

Set `ALLOWED_EMAILS` to comma-separated, verified Google account addresses. Keep all secret values out of source control, GitHub workflow files, and chat.

## Private R2 archive API

The Worker configuration expects the selected private bucket `komarova-core-family-archive` as `FAMILY_ARCHIVE`. R2 is not enabled in the configured Cloudflare account: the API returned code 10042 (`Please enable R2 through the Cloudflare Dashboard`), and the bucket does not exist. Enabling R2 and creating the bucket are separate owner-controlled steps. The workflow never creates storage resources automatically. The upload/list/download routes exist in source only; they are not production-ready until family authentication and bucket privacy are verified. The source upload handler caps files at 10 MiB and checks read-back size and SHA-256.

Source routes (not available in production until the identity and R2 gates are cleared):

- `POST /api/archive/upload?filename=...` with the raw file body and its MIME `Content-Type`.
- `GET /api/archive/list` to list authorized archive objects.
- `GET /api/archive/{object-id}` to download an authorized object.

There is intentionally no delete route. A missing bucket, missing binding, missing credentials, or failed integrity check must never be treated as a successful upload. Test with synthetic files before adding family originals.

## GitHub Actions deployment credentials

Worker deployment is disabled by default and has no automatic push trigger. After the family authentication design, private R2 bucket, upload/read-back, SHA-256 integrity and second-device tests are complete, the owner may set the repository variable `KCORE_FAMILY_CLOUD_READY=true` and manually run the workflow. The only required deployment secret is:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare API token with Workers Scripts edit and R2 bucket read access for the configured account.

The non-secret account ID is pinned in `wrangler.toml` from the account dashboard. Do not store it as a secret.

Add `CLOUDFLARE_API_TOKEN` in GitHub → repository Settings → Secrets and variables → Actions → New repository secret. It is a deployment credential, not a Google or Telegram runtime secret.

No IP key is required. The workflow is manual-only and remains gated by the repository variable `KCORE_FAMILY_CLOUD_READY=true`. Do not enable that variable until the selected family authentication method, R2 bucket privacy, quota accounting, upload/read-back, SHA-256 integrity and second-device checks are complete. It does not deploy on ordinary pushes and never creates storage resources automatically. Runtime secrets remain separate from deployment credentials.

Manual deployment from a trusted local machine is also possible with Wrangler after authenticating to the intended Cloudflare account:

```powershell
wrangler deploy
```
