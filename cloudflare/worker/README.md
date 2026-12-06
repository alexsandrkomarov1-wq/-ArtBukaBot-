# Cloudflare Worker — KOMAROVA_CORE bridge

This is a stateless request relay. It stores no family files and runs no model locally.

## Local validation

Requires Node.js 20+ and Wrangler 4:

```powershell
npm install --global wrangler
wrangler dev
```

The Worker uses Cloudflare Workers AI through the built-in AI binding. No separate Gemini/OpenAI API key is needed. The AI feature remains unavailable until Google login is configured and the Worker is deployed.

## Cloudflare Worker runtime secrets

Configure runtime secrets in the Cloudflare dashboard for the `komarova-core-bridge` Worker, or use Wrangler:

```powershell
wrangler secret put GOOGLE_OAUTH_CLIENT_ID
wrangler secret put ALLOWED_EMAILS
wrangler secret put TELEGRAM_BOT_TOKEN
wrangler secret put TELEGRAM_CHAT_ID
```

Set `ALLOWED_EMAILS` to comma-separated, verified Google account addresses. Keep all secret values out of source control, GitHub workflow files, and chat.

## GitHub Actions deployment credentials

Automatic deployment from `main` requires these two repository-level GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare API token with the minimum required Workers Scripts edit permission for the target account.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID for that same account.

Add both in GitHub → repository Settings → Secrets and variables → Actions → New repository secret. These are deployment credentials for GitHub Actions; they are not the Telegram or Google runtime secrets above.

No IP key is required. No `CLOUDFLARE_DEPLOY_ENABLED` repository variable is required by the current workflow. Once both GitHub secrets exist, rerun the failed `Deploy Cloudflare Worker` workflow or push a change under `cloudflare/worker/` to deploy.

Manual deployment from a trusted local machine is also possible with Wrangler after authenticating to the intended Cloudflare account:

```powershell
wrangler deploy
```
