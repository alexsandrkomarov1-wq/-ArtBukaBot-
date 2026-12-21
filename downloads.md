---
layout: default
title: Downloads · KOMAROVA_CORE
permalink: /downloads/
description: Official KOMAROVA_CORE releases, platform installers, version and digital-signature status.
---

# KOMAROVA_CORE downloads

Download packages are published through the project's [GitHub Releases](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/latest). The release page contains the current installers, the complete platform ZIP and SHA-256 checksums.

**Current published release (21 December 2026):** `platform-run1632`, built from source commit `96980c23561a3a6680150519107c3771e4f1b522` (platform installers workflow run `platform release workflow`, run number `1516`). Android is version **1.2.12**, versionCode **101632**. Windows Desktop is version **1.2.12**. The release is published as a permanent GitHub Release. Use the [explicit platform-run1632 release page](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1632) to inspect all assets and the SHA-256 manifest.

The previous release references to platform-run1349 and platform-run1350 described an earlier release-ordering incident and are no longer current. They must not be used to identify the current package.

## Platform packages

| Platform | Current published version | Package | Signature status |
|---|---:|---|---|
| Android | 1.2.12 · versionCode 101632 | Android APK | Build workflow verifies the release signing certificate against the expected certificate fingerprint. APK signature verification passed with one signer using APK Signature Scheme v2. |
| Windows | 1.2.12 | Windows x64 Setup.exe | Unsigned: Authenticode is not configured. |
| Linux | 1.2.12 | x86_64 AppImage | Unsigned. |
| macOS | 1.2.12 | arm64 DMG | Unsigned and not notarized. |

The Android APK SHA-256 is `ca73077ca5ecad7df517d1918b0960ccbaeeb90978d5deb1c5307eed4e23ce91`. The Windows x64 installer SHA-256 is `8394bbae1e908c4b1b5ec907cfdfc966ee86812207ecd1856a4adc0327912caeb`. The Android build log reports the previously verified certificate SHA-256 fingerprint:
`6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925`.
This confirms the build used the expected certificate. The offline cache was advanced to v59 and the family-board portrait is precached. It does not prove that the APK has been installed on every device.

The macOS package is for Apple Silicon (arm64); it is not an Intel macOS installer.

## Прямые отдельные загрузки

- **Android APK 1.2.12:** [Ira-Komarova-Android-Release.apk](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run1632/Ira-Komarova-Android-Release.apk)
- **Windows x64 installer 1.2.12:** [Ira-Komorova-Windows-x64-Setup.exe](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run1632/Ira-Komorova-Windows-x64-Setup.exe)
- **Linux x86_64 AppImage 1.2.12:** [ira-komarova-linux-x86_64.AppImage](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run1632/ira-komarova-linux-x86_64.AppImage)
- **Браузерная версия / PWA:** [Открыть приложение](https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/). Это веб-приложение с установкой средствами браузера, а не отдельный EXE/APK-пакет. В Chrome/Edge используйте значок «Установить приложение» в адресной строке или меню браузера, если он доступен.

## Publication and device status

The release workflow completed package creation and published the release assets. GitHub Pages and Cloudflare Worker publication are separate deployment targets. A GitHub Release does not by itself prove that the Worker is serving the same release metadata or that already-installed devices have received an update.

Worker live status and update receipt on physical devices must be marked confirmed only after direct endpoint checks and device-side version/signature checks. Android update discovery is implemented in the native app: open the main screen and tap **Проверить обновление Android APK**. The dialog displays installed and available versionName/versionCode; installation still requires Android confirmation. No physical installation or device-wide automatic update is claimed by this page.

## Important Windows update notice

The release includes latest.yml and a .blockmap for the Windows updater. These files are update metadata, not proof of Authenticode signing. The Windows updater currently keeps `verifyUpdateCodeSignature: false` as explicitly required by the owner. This setting does not sign the installer. The platform-run1632 Windows installer is unsigned because Authenticode credentials were not configured; verify the release checksum and do not describe it as Authenticode-signed.

## Verify a download

1. Download the required installer from the [explicit platform-run1632 release](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1632).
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
