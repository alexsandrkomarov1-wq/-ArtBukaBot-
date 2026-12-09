# Cloudflare Worker — KOMAROVA_CORE bridge

This directory contains the Worker source and deployment configuration. The current Worker is not deployed. It is a stateless HTTPS bridge for approved AI and legacy Drive routes; it has no persistent family-file storage binding and no public bucket URL.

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

## File storage without R2

R2 is not enabled in the configured Cloudflare account, so this Worker has no R2 binding and no archive upload/list/download routes. The Worker is an HTTPS bridge only; it does not provide a persistent filesystem. Family originals belong in the separately hosted KOMAROVA_CORE FastAPI backend on a persistent private disk or mounted volume. The backend's primary storage and optional local-volume replica are configured with `CORE_MEDIA_ROOT`, `CORE_VOLUME_SYNC_ENABLED=true`, and `CORE_VOLUME_ROOT`. The replication process must run on the same persistent host/network and verify read-back SHA-256. Do not send family originals to this Worker or treat browser IndexedDB as cloud storage.

The existing Google Drive connection is retained as an additional provider; no existing Drive files are moved or deleted. Drive routes remain legacy source and require a separately approved, verified authentication flow before production use.

## GitHub Actions deployment credentials

Worker deployment is disabled by default and has no automatic push trigger. After the family authentication design, persistent backend storage, upload/read-back, SHA-256 integrity and second-device tests are complete, the owner may set the repository variable `KCORE_FAMILY_CLOUD_READY=true` and manually run the workflow. The only required deployment secret is:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare API token with Workers Scripts edit for the configured account.

The non-secret account ID is pinned in `wrangler.toml` from the account dashboard. Do not store it as a secret.

Add `CLOUDFLARE_API_TOKEN` in GitHub → repository Settings → Secrets and variables → Actions → New repository secret. It is a deployment credential, not a Google or Telegram runtime secret.

No IP key is required. The workflow is manual-only and remains gated by the repository variable `KCORE_FAMILY_CLOUD_READY=true`. Do not enable that variable until the selected family authentication method, persistent backend storage, quota accounting, upload/read-back, SHA-256 integrity and second-device checks are complete. It does not deploy on ordinary pushes and never creates storage resources automatically. Runtime secrets remain separate from deployment credentials.

Manual deployment from a trusted local machine is also possible with Wrangler after authenticating to the intended Cloudflare account:

```powershell
wrangler deploy
```
