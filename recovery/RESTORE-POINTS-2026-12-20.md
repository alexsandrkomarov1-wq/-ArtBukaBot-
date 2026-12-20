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
