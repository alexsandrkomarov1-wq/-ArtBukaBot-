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

## Deployment without a manually created API token

Production deployment uses **Cloudflare Workers Builds Git integration**, connected to this repository through Cloudflare's GitHub OAuth/app authorization. The production branch is `main`.

Configure the existing Worker `artbukabot` under Cloudflare Dashboard → Workers & Pages → `artbukabot` → Settings → Builds:

- Git repository: `alexsandrkomarov1-wq/-ArtBukaBot-`.
- Production branch: `main`.
- Root directory: `/cloudflare/worker`.
- Build command: `bash build-site.sh`.
- Deploy command: `bash deploy-from-workers-builds.sh`.

The `build-site.sh` entry point is intentionally located in this root. It resolves the repository root (`../..`) and invokes `build-site-for-workers-builds.sh`; do not replace it with a root-relative command while keeping this Root directory.
- Disable preview deployments for this production Worker.

The deploy entry point resolves the repository root itself. The deploy script checks Cloudflare's injected `WORKERS_CI_BRANCH` and `WORKERS_CI_COMMIT_SHA`, then deploys that exact commit and writes the SHA into `KCORE_RELEASE_SHA`. The Worker exposes it through `/release.json` and `/health`.

**Do not create a Cloudflare API token for this repository. Do not add `CLOUDFLARE_API_TOKEN` to GitHub Actions secrets.** Workers Builds manages its own deployment credential after the Git integration is authorized; the credential is not placed in this repository or exposed to the user. Local interactive Wrangler work may use `wrangler login` (Cloudflare OAuth).

The GitHub Actions workflow `.github/workflows/deploy-cloudflare-worker.yml` is a post-deployment verifier. Pages and Worker are independent deployments with independent release identities and network paths. The verifier checks the Worker’s own release identity, health endpoint, live routes, and browser update UI; it does not require the Pages SHA and Worker SHA to match and it does not deploy the Worker. Cloudflare Workers Builds may skip superseded commits when several commits arrive close together; a skipped obsolete build is not by itself a runtime failure. The current `main` deployment must be checked separately.

## Runtime secrets

- `GOOGLE_OAUTH_CLIENT_ID` in Worker variables/secrets for the optional Google Drive adapter.
- `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` only when Telegram delivery is enabled.

Provider credentials authorize their own optional integrations; they are not registration or activation requirements for the core application.

A successful build alone does not prove that the live Worker is updated or that Google Drive file access works. The verifier must confirm the published release SHA and live endpoints.
