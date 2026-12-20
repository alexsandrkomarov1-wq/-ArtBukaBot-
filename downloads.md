---
layout: default
title: Downloads · KOMAROVA_CORE
permalink: /downloads/
description: Official KOMAROVA_CORE releases, platform installers, version and digital-signature status.
---

# KOMAROVA_CORE downloads

Download packages are published through the project's [GitHub Releases](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/latest). The release page contains the current installers, the complete platform ZIP and SHA-256 checksums.

**Current published release (20 December 2026):** `platform-run1418`, built from source commit `984ac49820e2bf7815db9497397ef4f137015c0a` (workflow run `50615927224`). Android is version **1.2.5**, versionCode **101418**. Windows Desktop is version **1.2.5**. The release is published as the latest GitHub Release. Use the [explicit platform-run1418 release page](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1418) to inspect its assets and SHA-256 manifest.

The previous release references to platform-run1349 and platform-run1350 described an earlier release-ordering incident and are no longer current. They must not be used to identify the current package.

## Platform packages

| Platform | Current published version | Package | Signature status |
|---|---:|---|---|
| Android | 1.2.5 · versionCode 101418 | Android APK | Build workflow verifies the release signing certificate against the expected certificate fingerprint. APK signature verification passed with one signer using APK Signature Scheme v2. |
| Windows | 1.2.5 | Windows x64 Setup.exe | Unsigned unless Authenticode secrets are configured and signature verification passes. |
| Linux | 1.2.5 | x86_64 AppImage | Unsigned. |
| macOS | 1.2.5 | arm64 DMG | Unsigned and not notarized. |

The Android build log reports the previously verified certificate SHA-256 fingerprint:
`6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925`.
This confirms the build used the expected certificate. It does not prove that the APK has been installed on every device.

The macOS package is for Apple Silicon (arm64); it is not an Intel macOS installer.

## Publication and device status

The release workflow completed package creation and published the release assets. GitHub Pages and Cloudflare Worker publication are separate deployment targets. A GitHub Release does not by itself prove that the Worker is serving the same release metadata or that already-installed devices have received an update.

Worker live status and update receipt on physical devices must be marked confirmed only after direct endpoint checks and device-side version/signature checks. No device-wide installation or automatic update is claimed by this page.

## Important Windows update notice

The release includes latest.yml and a .blockmap for the Windows updater. These files are update metadata, not proof of Authenticode signing. The Windows updater currently keeps `verifyUpdateCodeSignature: false` as explicitly required by the owner. This setting does not sign the installer. The run 1418 Windows installer is unsigned because Authenticode credentials were not configured; verify the release checksum and do not describe it as Authenticode-signed.

## Verify a download

1. Download the required installer from the [explicit platform-run1418 release](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1418).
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
