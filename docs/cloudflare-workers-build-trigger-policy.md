# Cloudflare Workers Builds: trigger policy for every main commit

**Project:** KOMAROVA_CORE  
**Worker:** `artbukabot`  
**Repository:** `alexsandrkomarov1-wq/-ArtBukaBot-`  
**Production branch:** `main`  
**Root directory:** `/cloudflare/worker`

## Decision

The production Worker must build and deploy for **every commit pushed to `main`**, including commits that change only site content, registries, documentation, or shared files outside `cloudflare/worker/`.

This is intentional. The Worker build also generates the static site asset bundle and the release identity module. Both must be generated from the same exact `WORKERS_CI_COMMIT_SHA`. If Cloudflare skips a commit because its changed files do not match Build watch paths, the Worker asset bundle and the Pages artifact can represent different commits.

## Root cause established from the three supplied build records

The three Git commits contain these file changes:

| Cloudflare build | Commit | Changed file(s) | Relation to Worker root |
|---|---|---|---|
| `fbc95bc1` | `03d31c099a47ed39f22626ea7e5a85892a5b6ba8` | `CORE/registries/platform_client_manifest.json` | Outside `cloudflare/worker/` |
| `855e9302` | `4881fac4cce21ed0e14d3c219087b744a96eb14a` | `docs/platform-resilience-and-conflict-policy.md` | Outside `cloudflare/worker/` |
| `64537ed4` | `5e1afcaa4318ee58ecd63334c4bcc952bcc1d4a4` | `cloudflare/worker/deploy-from-workers-builds.sh` | Inside `cloudflare/worker/` |

The first two commits changed only files outside the Worker project directory and their Cloudflare records show **Skipped**. This is consistent with Build watch path filtering. The third commit changed a file inside the Worker root; the supplied record does not show a Skipped status, so it must not be classified as skipped without its full build result.

The configured root directory selects where Cloudflare runs the build commands. It does not by itself guarantee that changes outside that directory trigger a build. Build watch paths are a separate Workers Builds setting.

## Required Cloudflare dashboard setting

In **Workers & Pages → artbukabot → Settings → Build → Build watch paths**, set:

- **Include paths:** `*`
- **Exclude paths:** leave empty

Do not restrict Include paths to `cloudflare/worker/*`. The wildcard `*` is documented by Cloudflare to match files across nested directories, so changes to `CORE/*`, `docs/*`, root-level files, and `cloudflare/worker/*` all trigger the production build.

Keep the existing build configuration:

- Production branch: `main`
- Root directory: `/cloudflare/worker`
- Build command: `bash build-site.sh`
- Deploy command: `npx wrangler deploy`
- Build variables: none (Cloudflare supplies the `WORKERS_CI_*` identity variables)

No change to the Deploy command is required.

## Why this must not be “fixed” by weakening verification

Do not accept an old Worker commit as synchronized merely because the Worker responds with HTTP 200. Do not remove the SHA equality checks for `commit_sha`, `runtime_sha`, and `asset_sha`.

The correct sequence is:

1. Cloudflare triggers a Worker build for every `main` commit.
2. The build script reads the exact `WORKERS_CI_COMMIT_SHA`.
3. It generates both `_site/release.json` and `src/release-identity.generated.js` from that SHA.
4. It verifies those generated identities before `npx wrangler deploy`.
5. The GitHub verifier waits for the independent Cloudflare build and checks that all three runtime identity values match the Pages commit.

Pages and Worker remain independent pipelines. They are not required to start or finish simultaneously; they are required to publish artifacts for the same source commit.

## Acceptance test after applying the dashboard setting

Make a normal commit to `main` that changes only a file outside `cloudflare/worker/` (for example, a documentation or registry file). Confirm that:

- Cloudflare creates a new Workers Build instead of showing **Skipped**.
- The build uses the configured root, build command, and deploy command above.
- The deployment completes successfully.
- `/release.json` reports the exact tested commit in `commit_sha`, `runtime_sha`, and `asset_sha`.
- `/health` returns HTTP 200 and `ok: true`.
- The GitHub Worker verifier succeeds for that same commit.

Until the dashboard Build watch paths are saved and this acceptance test passes, the repository-side fix is documented but the Cloudflare trigger correction is **not yet confirmed**.

## Official Cloudflare references

- [Workers Builds: Build watch paths](https://developers.cloudflare.com/workers/ci-cd/builds/build-watch-paths/)
- [Workers Builds: Configuration and sources of truth](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
