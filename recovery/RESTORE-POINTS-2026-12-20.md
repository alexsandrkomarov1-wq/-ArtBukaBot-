# KOMAROVA_CORE recovery points — 2026-12-20

This file records two preserved recovery positions. It does not modify application code, signing material, certificates, keys, or tokens.

## 1. Stable published baseline
- Release tag: `platform-run1460`
- Commit: `5d559aa445d6393199bd1312d294bb3852af8dc0`
- Android package: version 1.2.7 / versionCode 101460
- Android SHA-256: `648e73da7b8bf4ac9382004a5cf5e7caa2b601f43c1cd75991a52c2717ff13a6`

## 2. Pre-final voice-assistant checkpoint
- Branch: `main`
- Commit: `8bcb681773339c785698ed0ce17de9bfe3d6f06b`
- Scope: current voice-assistant page, browser speech interface, live diagnostics, and Android native entry point as of this commit.
- This is a source checkpoint only; it is not represented as a published release or a device-verified build.

## Preservation rules
- Do not overwrite or delete either checkpoint.
- Do not replace the existing Android keystore, alias, certificate, or application ID.
- Any final assistant UI changes must be built and verified separately before creating a later final release checkpoint.


## 3. Latest verified cross-platform baseline
- Release tag: `platform-run1538`
- Commit: `c11a51ed9813c6dd7b86168329f4568888ed781e`
- Android package: version 1.2.9 / versionCode 101538
- Android SHA-256: `8b6f88c993e04032dda583ea34065dbc6b4f600531228b6ca4462808004a197a`
- Release: https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1538
- CI status: Android, Windows, Linux, macOS, bundle-download and unified release publication succeeded.
- Limitation found during audit: the All-Platform-Installers and Recovery-Checkpoint artifacts were byte-for-byte identical because both upload steps pointed to the same ZIP. The next workflow revision creates a distinct recovery ZIP containing the exact source snapshot and project-state records. Do not treat the duplicate recovery asset from platform-run1538 as an independent restore archive.

## 4. Preservation rules for later releases
- Keep the stable baseline and all prior recovery records.
- The recovery checkpoint must be a separate archive from the installer bundle.
- Never include private signing keys, passwords, tokens or secrets in a recovery archive.
- Do not claim physical installation or device runtime verification from CI results alone.

## 5. Owner-confirmed and CI-verified platform checkpoint — 2026-12-20
- Source branch: main
- Source commit: d072ccc16e1bc60d34ac1f55e1b1984d9d9941fc
- Unified release: [platform-run1540](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1540)
- Android-only release: [android-v1.2.9-code101540-run1540](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/android-v1.2.9-code101540-run1540)
- Android package: version 1.2.9 / versionCode 101540; signed with the existing owner keystore.
- Android APK SHA-256: fc024f87579b6a8697a7f3a22cafd788bae44edcf4c3fcced9ef7b22b3c9204e.
- Owner acceptance: Android application and Windows-PC browser web application were both reported working by the owner on 2026-12-20. The Windows confirmation is for the browser web app, not the standalone desktop EXE.
- GitHub Actions: main stability #1654, Pages build/deploy/live verification #3515, platform installers #1540 — all success.
- Cloudflare Workers verification #1847: commit_sha, runtime_sha, and asset_sha all equal the source commit above; health_ok=true.
- Windows x64 installer was built and its updater metadata (latest.yml and blockmap) validated. It is unsigned because Authenticode signing material was not configured; no owner-side installation test is recorded.
- Separate Recovery ZIP Actions artifact digest: sha256:6006cbf8ec3b903078245a9f11171f5df7000a09a7ef8fdb43d07350a2235b7a (4,447,928 bytes).
- Separate all-platform ZIP Actions artifact digest: sha256:9e300ff30d7253c8092ba8192a5612acc704c93caa564417ac960c4eec2bb51c (368,080,999 bytes).
- The two archives are separate artifacts with different digests. Both are attached to the unified GitHub Release.
- Linux AppImage is unsigned; macOS DMG is unsigned and not notarized.
- Preserve all earlier recovery points. Do not replace Android signing material, package identity, or prior checkpoints.
- This checkpoint proves CI publication and the owner's Android/browser acceptance. It does not claim manual Windows EXE installation or end-to-end desktop auto-update verification.


## 6. Owner-reported Windows desktop installation evidence — 2026-12-20
- Owner-provided installation path: `C:\Program Files\komarova-core-desktop`.
- Owner reports that the Windows x64 EXE installs on the PC, the update popup/menu appears, and the application can be downloaded through the browser.
- Evidence classification: owner-reported, not independently inspected on the user's PC. The supplied path supports the reported installation location; it does not by itself prove the contents/version of the installed executable.
- Scope: Windows desktop installation and update-prompt appearance are owner-confirmed. Successful download, application of an update, and relaunch into the updated version have not yet been confirmed end-to-end.
- Preserve the prior checkpoints and signing identity. Do not mark the updater E2E test complete until the updated version is actually installed and launched.
