# KOMAROVA_CORE — family cloud authentication readiness
**Checked:** 2026-12-12
**Status:** BLOCKED — Cloudflare Access email one-time PIN is not configured or approved for production.
## Verified hosting state
- The existing Worker is named `artbukabot`.
- Its production hostname is `https://artbukabot.alexsandr-komarov1.workers.dev`.
- The Cloudflare account has no custom domain/route configured for this Worker.
- The repository does not contain a configured KV namespace or Durable Object binding for login throttling/session state.
- The public site is GitHub Pages at `https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/`.
## Why Google Identity cannot simply be replaced
The R2 API source was selectively ported from PR #129, but its Google Identity login was not ported. R2 requests now require the `CF-Access-Jwt-Assertion` header, which the Worker validates against the configured Cloudflare Access signing keys, issuer and audience. The browser client does not store identity tokens. Google Identity remains limited to the separate Google Drive `drive.file` copy flow.
A shared password checked by a stateless Worker is not an acceptable production substitute: without durable throttling/lockout and a signed, expiring session, it is vulnerable to online guessing and token replay. CORS is not authentication.
## Owner decision and safe implementation gate
- Worker-managed family passcodes are rejected by the owner. Do not implement them, add UI for them, or present them as a selected option.
- Google Identity is not accepted as the production R2 family login and must not be used to authorize R2 requests.
- Cloudflare Access email one-time PIN remains the only approved candidate for evaluation, but it is not configured or approved for production. It requires an eligible hostname and a configured Access application/policy protecting `/api/archive/*` and `/api/walks*`. The Worker requires `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`, `CF_ACCESS_LOGIN_URL`, and `ALLOWED_EMAILS`. The code validates the `CF-Access-Jwt-Assertion` signature against the JWK set at `/cdn-cgi/access/certs`, and checks issuer, audience, expiry and the family email allowlist.
- Until an identity route is explicitly approved and tested, private archive operations and uploads remain disabled. Selecting R2 does not authorize anonymous or public archive access.

## Other code gates found in PR #129
- `family-cloud.js` checks the 9 GiB quota using a single R2 list page capped at 1,000 objects and rejects when truncated. This is fail-closed but not a correct full-archive usage calculation. Implement paginated accounting or a transactional usage index before enabling uploads.
- The PR deployment workflow creates the R2 bucket automatically. Production deployment must not create billable resources implicitly; bucket provisioning and privacy verification must be a separate explicit operation.
- `wrangler.toml` in PR #129 configures the R2 binding and public assets, but no live bucket, private access policy, deployed Worker, upload/read-back, SHA-256 integrity check, or second-device test has been verified.
- The R2 client no longer depends on Google Identity. Google Drive still requires Google services and may be unavailable from mainland China; it is only a temporary exchange path, not the R2 access gate.
## Required acceptance tests before enabling uploads
1. The owner-approved identity provider admits intended family members and denies unknown, anonymous, missing, or expired identities.
2. If Cloudflare Access is selected, verify the Access application, hostname, policy, one-time PIN flow, return URL and denial behavior from an unauthenticated device. Confirm that the Worker receives `CF-Access-Jwt-Assertion` and that the JWT issuer, audience, expiry and email are validated.
3. Verify browser CORS preflight (`OPTIONS`) succeeds without weakening authentication for archive `GET`, `POST` or `PUT` requests. Test credentialed requests from the GitHub Pages origin and confirm no wildcard CORS is used.
4. Anonymous requests cannot list, upload, read, overwrite, or enumerate archive objects.
5. Upload a disposable test file, read it back, and compare byte length and SHA-256.
6. Verify the same file from a second device and confirm the R2 bucket remains private.
7. Verify quota accounting over more than 1,000 objects and across multiple list pages.
8. Confirm no paid plan, automatic resource creation, or real family-original migration is triggered, and test the Access login path from any intended mainland-China network.

## Current decision
Cloudflare R2 remains the selected future storage provider, but authentication and live infrastructure are not ready. Worker-managed family passcodes are explicitly rejected and must not be implemented or proposed as the approved login. Cloudflare Access email one-time PIN remains only an unconfigured candidate for owner review. The R2 API's Cloudflare Access gate is implemented in source but remains inactive until the hostname, Access application, one-time PIN policy, Worker variables, R2 binding and family email allowlist are configured and tested. Keep `uploads_allowed=false`.
