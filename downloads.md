---
layout: default
title: Downloads · KOMAROVA_CORE
permalink: /downloads/
description: Official KOMAROVA_CORE releases, platform installers, version and digital-signature status.
---

# KOMAROVA_CORE downloads

Download packages are published through the project's [GitHub Releases](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/latest). The release page contains the current installers, the complete platform ZIP and SHA-256 checksums.

**Release ordering audit (20 December 2026):** GitHub's `/releases/latest` endpoint currently resolves to `platform-run1349` (Android versionCode 101349), although the higher run `platform-run1350` (versionCode 101350) is also published. This is an out-of-order publication caused by concurrent release jobs. Use the explicit `platform-run1350` release link while the pipeline is being corrected; newer CI artifacts are not published until a permanent Release and its assets are verified.

## Platform packages

| Platform | Package | Signature status |
|---|---|---|
| Android | Android APK | Build workflow verifies the release signing certificate against the expected certificate fingerprint. |
| Windows | Windows x64 Setup.exe | Latest unified package is unsigned unless Authenticode secrets are configured and signature verification passes. |
| Linux | x86_64 AppImage | Unsigned. |
| macOS | arm64 DMG | Unsigned and not notarized. |

The macOS package is for Apple Silicon (arm64); it is not an Intel macOS installer.

## Important Windows update notice

The release includes latest.yml and a .blockmap for the Windows updater. These files are update metadata, not proof of Authenticode signing. The desktop updater is configured to verify the publisher certificate. An unsigned Windows installer must not be treated as a trusted in-app update, and the updater may refuse it.

## Verify a download

1. Download the required installer from the official GitHub Releases page.
2. Download SHA256SUMS.txt from the same release.
3. Calculate the local SHA-256 digest and compare it with the matching entry in the manifest.
4. Check the signature status stated above before running the installer.

A matching SHA-256 digest confirms file integrity relative to the published manifest. It does not establish the identity of the publisher or replace a digital signature.

## Policies and project information

- [Code Signing Policy]({{ '/code-signing-policy/' | relative_url }})
- [Privacy Policy]({{ '/privacy/' | relative_url }})
- [About KOMAROVA_CORE]({{ '/about/' | relative_url }})
- [Installation instructions]({{ '/install/' | relative_url }})

**SignPath Foundation status:** the project owner has submitted an application; the review outcome is pending. No SignPath certificate has been issued or configured, and no release is represented as SignPath-signed. The Windows x64 installer is built unsigned unless separate Authenticode signing credentials are configured and the signature is verified. The repository currently has no LICENSE file and is not declared open-source; this may affect eligibility for a program requiring an OSI-approved license. No license change is implied or authorized.

The attribution “Free code signing provided by SignPath.io, certificate by SignPath Foundation” will appear only after actual approval and signing of a release.
