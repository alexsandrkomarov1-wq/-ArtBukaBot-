# KOMAROVA_CORE — family cloud authentication readiness
**Checked:** 2026-12-09
**Status:** BLOCKED — no safe non-Google production identity provider is configured.
## Verified hosting state
- The existing Worker is named `artbukabot`.
- Its production hostname is `https://artbukabot.alexsandr-komarov1.workers.dev`.
- The Cloudflare account has no custom domain/route configured for this Worker.
- The repository does not contain a configured KV namespace or Durable Object binding for login throttling/session state.
- The public site is GitHub Pages at `https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/`.
## Why Google Identity cannot simply be replaced
The PR #129 client stores a Google ID token in `sessionStorage`; the Worker validates it and uses the Google email allowlist as the family membership gate. Replacing only the browser button would remove the identity proof while leaving the archive API exposed to unauthenticated callers.
A shared password checked by a stateless Worker is not an acceptable production substitute: without durable throttling/lockout and a signed, expiring session, it is vulnerable to online guessing and token replay. CORS is not authentication.
## Safe implementation gate
Do not deploy the family archive until one of these server-verifiable identity designs is actually provisioned and tested:
1. **Cloudflare Access email one-time PIN:** requires an eligible hostname and a configured Access application/policy for the Worker API. The currently verified `workers.dev` hostname is not a configured Access application in this repository/account state.
2. **Worker-managed family passcodes:** requires a durable rate-limit/session store (KV or Durable Object), server-side secret provisioning, lockout tests, short-lived signed sessions, and a documented recovery/rotation process. No KV namespace or Durable Object is currently configured.
Do not place family passcodes, allowlists, API tokens, or signing secrets in Git, Pages JavaScript, query strings, or this document.
## Other code gates found in PR #129
- `family-cloud.js` checks the 9 GiB quota using a single R2 list page capped at 1,000 objects and rejects when truncated. This is fail-closed but not a correct full-archive usage calculation. Implement paginated accounting or a transactional usage index before enabling uploads.
- The PR deployment workflow creates the R2 bucket automatically. Production deployment must not create billable resources implicitly; bucket provisioning and privacy verification must be a separate explicit operation.
- `wrangler.toml` in PR #129 configures the R2 binding and public assets, but no live bucket, private access policy, deployed Worker, upload/read-back, SHA-256 integrity check, or second-device test has been verified.
- The current PR client still depends on Google Identity and its external script, which is an unsuitable required dependency for the family member in mainland China.
## Required acceptance tests before enabling uploads
1. Allowed family member can authenticate; unknown member and missing/expired session are denied.
2. Repeated failed sign-ins trigger durable throttling/lockout; session expires and can be revoked/rotated.
3. Anonymous requests cannot list, upload, read, overwrite, or enumerate archive objects.
4. Upload a disposable test file, read it back, and compare byte length and SHA-256.
5. Verify the same file from a second device and confirm the R2 bucket remains private.
6. Verify quota accounting over more than 1,000 objects and across multiple list pages.
7. Confirm no paid plan, automatic resource creation, or real family-original migration is triggered.
## Current decision
Cloudflare R2 remains the selected future storage provider, but authentication and live infrastructure are not ready. Keep `uploads_allowed=false`. Preserve the existing Google-dependent implementation only as un-deployed PR material; do not merge it into the production site or deploy it.
