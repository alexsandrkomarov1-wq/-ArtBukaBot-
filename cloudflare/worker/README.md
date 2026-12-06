# Cloudflare Worker — KOMAROVA_CORE bridge

This is a stateless request relay. It stores no family files and runs no model locally. The public site assistant sends text to `/api/ai/chat` only after Google Identity sign-in; the Worker validates the ID token against `GOOGLE_OAUTH_CLIENT_ID` and the server-side `ALLOWED_EMAILS` allowlist.

## Local validation

Requires Node.js 20+ and Wrangler 4:

```powershell
npm install --global wrangler
wrangler dev
```

The Worker uses Cloudflare Workers AI through the built-in AI binding. No separate Gemini/OpenAI API key is needed. The AI feature remains unavailable until Google login is configured, the Worker is deployed, and the site settings `ai_worker_url` and `google_oauth_client_id` are populated in `_config.yml`.

## Required Cloudflare Worker secrets

```powershell
wrangler secret put GOOGLE_OAUTH_CLIENT_ID
wrangler secret put ALLOWED_EMAILS
```

Set ALLOWED_EMAILS to comma-separated, verified Google account addresses. Do not put secret values in source control or chat.

## Deploy

```powershell
wrangler deploy
```

For repository automation, configure GitHub Actions secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID, then set repository variable CLOUDFLARE_DEPLOY_ENABLED=true. Without that explicit variable the deploy job is skipped. The workflow deploys only this directory.
