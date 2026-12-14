# Supabase ↔ GitHub integration record

**Project:** KOMAROVA_CORE  
**Canonical project UID:** `KCORE-7F3A6B2E-2026-0001`  
**Supabase project ref:** `rwxpuskxjwkzvgymfvdf`  
**Supabase dashboard:** https://supabase.com/dashboard/project/rwxpuskxjwkzvgymfvdf  
**Integration settings entry:** https://supabase.com/dashboard/project/rwxpuskxjwkzvgymfvdf/integrations  
**GitHub repository intended for project work:** https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/tree/main  
**Canonical repository branch:** `main`  
**Record date:** 2026-11-30

## Purpose

This record preserves the intended association between the UID-named Supabase project and the project's GitHub repository. The Supabase GitHub integration is intended to let Supabase access the repository and, when enabled in the dashboard, synchronize repository branches/commits and support Supabase Branching workflows.

The canonical project UID and the Supabase project ref are different identifiers. Keep both exactly as written above. Do not substitute the ref for the UID in archive manifests, material IDs, or project identity records.

## Authorization link handling

On 2026-11-30 the project owner supplied a Supabase dashboard GitHub-authorization callback URL containing OAuth query parameters `code` and `state`.

**The complete callback URL and its query values are deliberately not stored here.** Authorization codes are temporary, single-use credentials; state is a transaction/CSRF correlation value. Never commit callback URLs, authorization codes, state values, access tokens, refresh tokens, OAuth client secrets, or browser session data to GitHub or any public/private project documentation.

The supplied callback URL is evidence that an authorization redirect/callback was reached. It does **not**, by itself, prove that:
- the GitHub OAuth grant completed successfully;
- the GitHub repository was selected;
- the integration was enabled for this Supabase project;
- the correct GitHub account/repository permissions were granted;
- schema or migration synchronization is working.

## Current verification status

| Item | Recorded value |
|---|---|
| Target Supabase project ref | `rwxpuskxjwkzvgymfvdf` |
| Target project display name | `KCORE-7F3A6B2E-2026-0001` (owner-reported; connector verification previously denied) |
| Intended GitHub repository | `alexsandrkomarov1-wq/-ArtBukaBot-` |
| Canonical repository branch | `main` |
| Callback URL supplied | Yes, 2026-11-30 |
| OAuth completion | Not independently verified |
| Repository selected in Supabase | Not independently verified |
| Integration enabled | Not independently verified |
| Branching / schema sync tested | Not verified |

Do not mark the integration as active until the Supabase Dashboard shows the repository connection and the integration is enabled. This record is not proof that Supabase is part of the active production path; the currently selected web path is GitHub Pages + Cloudflare Worker, with Google Drive as a separately authorized file provider.

## If the owner later explicitly reactivates this integration

1. Open the target project dashboard using the project ref above. Do not accidentally use another Supabase project in the organization.
2. Open **Project Settings → Integrations → GitHub Integration** (the exact dashboard navigation may change).
3. Confirm the GitHub account and select repository `alexsandrkomarov1-wq/-ArtBukaBot-`.
4. Set the working directory to the directory containing the `supabase/` folder. Use `.` only if `supabase/` is at the repository root.
5. Review branch/preview settings. The repository has one canonical working branch: `main`. Do not create a separate Supabase development branch or preview workflow unless the owner explicitly approves it.
6. Do not enable this integration as part of the current production path. The current approved web path is GitHub Pages + Cloudflare Worker; Google Drive is the file-provider adapter. Supabase remains legacy/unverified until the owner explicitly selects it as an active third platform and the correct Project Ref is confirmed.
7. Only after that explicit decision, verify the resulting connection in the dashboard and run a harmless read/sync check before relying on it.
8. Record the date, selected repository, working directory, branch settings and observed status here. Do not record credentials or OAuth callback parameters.

## Security and change-control rules

- Never paste OAuth callback URLs containing `code` or `state` into repository files, issues, logs, screenshots or public messages.
- If a callback URL has been exposed, treat its authorization code as compromised; do not attempt to reuse it. Restart the authorization flow from the official dashboard if authorization is still required.
- Do not revoke or replace existing integrations unless the owner explicitly requests it.
- Do not change the canonical project UID.
- Do not modify Supabase schema, storage, Auth, project settings or GitHub branch configuration merely as a side effect of documenting this integration.
- Public GitHub source code and public Pages must never contain private family archive data or credentials.

## Official Supabase guidance

- [GitHub integration for Supabase Branching](https://supabase.com/docs/guides/deployment/branching/github-integration)
- [Managing GitHub Integration in Supabase Studio](https://supabase.com/kb/troubleshooting/managing-or-disconnecting-github-oauth-connections-e3dc3b)

The official guide describes authorization, repository selection, working-directory configuration and enabling the integration. A successful OAuth redirect alone is not equivalent to an enabled repository integration.
