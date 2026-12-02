# Cloudflare Worker — KOMAROVA_CORE bridge

This is a stateless request relay. It stores no family files and runs no model locally.

## Local validation

Requires Node.js 20+ and Wrangler 4:

```powershell
npm install --global wrangler
wrangler dev
```

The Worker uses Cloudflare Workers AI through the built-in AI binding. No separate Gemini/OpenAI API key is needed. The AI feature remains unavailable until Google login is configured and the Worker is deployed.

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
