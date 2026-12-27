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

Supabase is a separate existing platform in the KOMAROVA_CORE environment and must not be discarded or labelled legacy because the ChatGPT Supabase connector cannot read it. The connector is only an administrative access path; its permission error does not prove that the Supabase project or its application endpoints are offline. The owner previously reported successful operation from Saint Petersburg. Current regional reachability must be tested separately. China remains unconfirmed until Ira completes the check.\n\nThere are two distinct Project Refs in the repository records and they must not be conflated:\n- `bcotusztvddzbnwefnrq` — existing project previously associated with the family archive. Historical status records conflict; a 2026-12-10 owner-provided snapshot reported `Unhealthy`, Free/nano, `eu-west-1`, database usage 27/500 MB.\n- `rwxpuskxjwkzvgymfvdf` — separately identified by the owner as the UID-named target project `KCORE-7F3A6B2E-2026-0001`.\n\nThe connected Supabase management connector currently lists the organization but returns no projects and denies direct read access to both refs. This is an access/authorization limitation of this connector session, not a finding that either hosted project was deleted or stopped. Do not create, rename, pause, restore, migrate, or replace either project until the owner confirms the intended target and direct read-only inspection is available. Do not classify Supabase as legacy. GitHub Pages and Cloudflare Worker remain the web publication/API layers; Supabase remains a separate data/backend platform and is not interchangeable with Google Drive.

## Safe verification and connection sequence

1. Open the target project dashboard using the project ref above. Do not accidentally use another Supabase project in the organization.
2. Open **Project Settings → Integrations → GitHub Integration** (the exact dashboard navigation may change).
3. Confirm the GitHub account and select repository `alexsandrkomarov1-wq/-ArtBukaBot-`.
4. Set the working directory to the directory containing the `supabase/` folder. Use `.` only if `supabase/` is at the repository root.
5. Review branch/preview settings. The repository has one canonical working branch: `main`. Do not create a separate Supabase development branch or preview workflow unless the owner explicitly approves it.
6. Keep the Supabase project separate from the GitHub Pages and Cloudflare deployment controls. The repository link may be enabled only after confirming the intended Project Ref in the dashboard; do not change database passwords, schema, Storage, Auth, Edge Functions, or production branch settings as a side effect.
7. Verify the dashboard connection and perform read-only checks first: project status, region, database health, migration history, tables, Storage buckets, Auth, and Edge Functions. Test the actual app path from Saint Petersburg before declaring it restored; record China only after Ira confirms it.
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
