# KOMAROVA_CORE release checkpoints and rollback policy

**Status:** active operating policy  
**Initial stable checkpoint:** `backup/stable-2026-11-23`  
**Checkpoint commit:** `88001c897af387d69a2477f500a097666b32f0b7`

## 1. Purpose

KOMAROVA_CORE must remain recoverable while it evolves. A new feature is not allowed to destroy the last known working version. Changes are developed and verified separately before they replace the active public branch.

## 2. Branch roles

- `main`: the only active working and deployment branch. All current changes, checks and releases use this branch; never force-push.
- `backup/stable-YYYY-MM-DD` and other `backup/*` refs: archival recovery checkpoints only. Never use them for feature development.
- `core-backend-foundation` and existing `feature/*` refs: historical/archival branches, not active integration or deployment targets.
- No new feature, preview, or duplicate branches are created for routine work.
- Existing branches are not bulk-deleted: inspect unique commits, PR references and deployment dependencies individually before any removal.

The initial checkpoint branch `backup/stable-2026-11-23` points to commit `88001c897af387d69a2477f500a097666b32f0b7`, the verified state before the homepage family-gallery and Mars changes. The first promoted homepage release is `abcb245d9e93a3d0e037947aaf3cd52f8f6b30c9`.

## 3. Required change sequence

1. Read the current `main` head, working-tree state and relevant files before editing.
2. Confirm that the last known good commit remains reachable and a recovery checkpoint exists.
3. Make the smallest coherent change directly on `main`; do not create a feature branch or a duplicate PR for routine work.
4. Run static build, local-link checks, backend tests and the relevant functional contracts against the exact candidate commit.
5. Wait for every applicable workflow on that commit. A skipped or still-running workflow is not a pass.
6. Verify the resulting Pages and/or Worker deployment and inspect the actual changed routes.
7. For region-dependent features, test from the target networks separately; a CI runner response is not a regional availability test.
8. Record the commit, workflow run IDs, test outcomes, deployment status and any unverified capability in the append-only change register.

## 4. Rollback

- Never delete or rewrite the backup checkpoint.
- If a candidate fails before promotion, leave the active branch unchanged and fix the feature branch.
- If a promoted change breaks production, stop further changes and restore the last known good state by a reviewed revert commit on `main`; if a revert cannot be produced safely, restore the saved checkpoint through a reviewed recovery procedure on `main`. Keep the failed commits in history for diagnosis.
- After rollback, verify the published site and run the same checks again.
- Do not rewrite `main` or delete its history during an emergency rollback; use a new revert/recovery commit.

## 5. What counts as a release

A release is considered launched only when all of the following are true:

- the candidate commit is identified;
- relevant CI checks pass on that exact commit;
- GitHub Pages deployment completes successfully;
- the live public page returns successfully and the changed paths are functionally checked;
- unsupported/private features are clearly marked as unavailable or planned;
- a rollback checkpoint remains available.

A green build alone is not a release. A design mockup is not a working feature. Documentation is not implementation.

## 6. Release log

| Date | Candidate | Scope | Verification |
|---|---|---|---|
| 2026-11-23 | `88001c897af387d69a2477f500a097666b32f0b7` | Stable pre-homepage-gallery checkpoint | Pages build, backend tests and deployment passed; account map manual search was browser-tested |
| 2026-11-23 | `abcb245d9e93a3d0e037947aaf3cd52f8f6b30c9` | Homepage portrait gallery and NASA Mars feature | Pages build 45247644371: success; backend tests 45247644556: success (43 passed); Pages deployment 45247643872: success; live homepage HTTP 200 with four portrait slots, Internet Archive and NASA Mars links verified |
| 2026-11-23 | `729e4766575a60ef06beabe7fa6678099293cc0e` | Browser-local photo/video viewer v1 | Pages build 45251825426: success; backend tests 45251825400: success; Pages deployment 45251824465: success; live `/media/` and JS asset HTTP 200, homepage navigation and CSS verified; JS syntax/interface contract passed. Manual selection/playback on a physical device was not tested; persistent upload/archive is not implemented |
| 2026-11-23 | `71621ae672e48da0f483209c8cec3ede2d3f5ed4` | Authenticated private photo/video quarantine intake API foundation | Backend tests 45256506119: success (50 passed); Pages build 45256506241: success; Pages deployment 45256505002: success; live homepage, `/media/` and `/status/` HTTP 200. API code is integrated on `core-backend-foundation`, but no private backend host or persistent production volume is configured. No real family media was uploaded or exposed. All API uploads remain quarantined; malware scanning and preview/download are not implemented |
| 2026-11-23 | `0ae629fa6fa7cd04db25886f9c55a24cdfe13cc0` | Orientation-aware media derivative utilities and contextual site navigation helper | Backend tests 45261437713: success (62 passed); Pages build 45261437541: success; Pages deployment 45261437190: success. Live homepage, `/media/`, `/status/` and `/assets/js/site-guide.js` HTTP 200; contextual helper and first-visit tooltip verified in live HTML. EXIF and video normalization utilities are code-tested but not wired to scanner/worker/derivative registry; real camera files not tested. Navigation helper is deterministic, not conversational AI |

## 7. Privacy and data integrity

No private family photos, names, contact details, documents, chat data, credentials or tokens may be added to the public repository as part of a release. Public portrait cards may display only an approved derivative and only after the private backend supports per-person permissions and publication approval. The static homepage currently uses neutral empty frames.
