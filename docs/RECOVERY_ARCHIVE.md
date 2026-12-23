# KOMAROVA_CORE recovery archive

## Purpose

GitHub Actions artifacts are temporary build outputs. Permanent recovery points are published GitHub Releases containing the full platform installer bundle, a separate source recovery checkpoint ZIP and SHA-256 checksums. The Actions cleanup workflow must not treat a temporary artifact as the only recovery copy.

## Two-point recovery rule

- Keep at least the two most recent successful platform Releases on the canonical `main` history.
- Each point must include `KOMAROVA_CORE-All-Platform-Installers.zip`, `KOMAROVA_CORE-Recovery-Checkpoint.zip` and `SHA256SUMS.txt`.
- Never automatically delete, overwrite or expire a GitHub Release.
- Current verified inventory from the GitHub Releases API: `platform-run1950` and `platform-run1810` both contain the complete bundle, separate recovery checkpoint and checksum manifest. This is an asset-presence check; it does not replace a SHA-256 download-and-restore test.
- After an approved platform Release is published, the platform workflow verifies the three permanent assets and then removes temporary artifacts belonging to that same run.
- If Release publication or asset verification fails, the cleanup job does not run; the temporary recovery artifact remains available for diagnosis and recovery.

## Verify a recovery point

1. Open **Actions → Verify KOMAROVA_CORE recovery release → Run workflow**.
2. Enter the numeric ID of a successful **KOMAROVA_CORE platform installers** run on `main`.
3. The workflow locates the corresponding `platform-run<run_number>` Release.
4. It downloads only the platform bundle, separate recovery ZIP and checksum manifest from the permanent Release.
5. It verifies both SHA-256 values and tests both ZIP archives. It does not create duplicate Release assets and does not delete anything.

## Storage limits

- GitHub Free includes 500 MB of Actions artifact storage; Actions artifacts and GitHub Packages share this allowance. Account-level Packages usage and current billing must be checked in GitHub Billing.
- Project warning threshold: 350 MiB. Critical pause threshold: 450 MiB.
- Normal temporary artifact age: 24 hours; manual force cleanup: 6 hours; cleanup runs every six hours. Each batch is limited to 100 artifacts and 5 GiB. Keep the latest completed run per workflow unless a successful platform Release with the complete recovery assets has already been verified.
- The shared site artifact used by the platform matrix is retained for one day.
- GitHub Releases are not Actions artifacts and do not use the short Actions-artifact retention window. They remain subject to GitHub account/repository availability and must be copied offline for protection against total GitHub account loss.
- The off-GitHub backup is not marked verified until an independent copy has been read back, SHA-256 checked and successfully tested for restoration.

## Scope and limitations

Recovery archives contain program source, installers and public verification metadata only. They never contain family photos, documents, credentials, signing keys or private user data. A GitHub Release is not an independent off-GitHub backup.

A binary recovery archive restores exact installer files. A source rollback is a separate operation: create a reviewed revert commit on `main`, then rebuild and redeploy Pages and Worker from that commit. Never force-push or rewrite `main`. Never roll back or delete family data as part of a program rollback.
