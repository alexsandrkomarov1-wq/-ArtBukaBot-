# KOMAROVA_CORE recovery archive

## Purpose

GitHub Actions artifacts are temporary build outputs. They have an expiration date and must never be treated as the permanent version archive. A recovery release is a separate GitHub Release containing a verified installer bundle, Android verification evidence, the source commit identity and SHA-256 checksums.

## Create a recovery archive

1. Open **Actions → KOMAROVA_CORE platform installers**.
2. Select a completed run on `main` whose conclusion is **success**. Do not select a failed, cancelled, queued or in-progress run.
3. Copy that run's numeric ID from its URL.
4. Open **Actions → Archive KOMAROVA_CORE recovery release → Run workflow**.
5. Enter the source run ID and start the workflow.
6. Confirm that the resulting GitHub Release has the tag `recovery-<12-character-commit>` and contains:
   - `KOMAROVA_CORE-Installers.zip`
   - `KOMAROVA_CORE-Android-Release-Evidence.zip`
   - `RECOVERY-MANIFEST.txt`
   - `SHA256SUMS.txt`

The workflow refuses unsuccessful runs, runs from another workflow or branch, commits no longer contained in `main`, missing artifacts, invalid ZIP archives, and replacement of an existing recovery release. The release tag points to the exact source commit. The release is marked prerelease because it is a recovery snapshot, not a production approval.

## Retention and limitations

- The cleanup job now retains at least the 50 newest completed runs per workflow and does not delete older runs until they are over 30 days old.
- Actions artifacts still have their own expiration dates. The platform installer bundle and Android evidence are temporary transfer artifacts. The approved platform Release is the permanent recovery point; after its assets and checksums are verified, the platform workflow deletes its temporary Actions artifacts. The shared site build artifact is retained for one day.
- GitHub Releases do not use the short Actions-artifact retention window and do not consume the GitHub Actions artifact-storage allowance. They remain available until someone with repository permissions deletes them or the repository/account becomes unavailable. Keep at least the two most recent successful platform Releases, each with the full platform bundle, the separate recovery checkpoint ZIP and SHA-256 manifest. Automated cleanup must never delete Releases.
- A GitHub Release is durable storage within GitHub, not an independent off-GitHub backup. A complete GitHub outage or loss of repository access still requires a separate offline copy. No external paid storage provider is configured by this policy.
- Recovery archives contain program installers and public verification metadata only. They never contain family photos, documents, credentials, signing keys or other user data.
- The archived installer bundle and Android evidence are tied to the exact source run. The archive is a recovery snapshot, not an assertion that every platform has production approval or has passed physical-device testing. Repository readiness registries may lag behind the source commit and are therefore not copied as if they were fresh evidence.

## Rollback

A binary recovery archive restores the exact installer files. A source rollback is a separate operation: create a reviewed revert commit on `main`, then rebuild and redeploy Pages and Worker from that commit. Never force-push or rewrite `main`. Never roll back or delete family data as part of a program rollback.
