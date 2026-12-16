# Android release signing notebook

## Permanent application identity

- Package ID / namespace: `org.komarova.core`.
- Existing keystore file on the owner's Windows PC: `%USERPROFILE%\KOMAROVA_CORE_Keys\KOMAROVA_CORE-release.jks`.
- Expected alias: `komarova-core-android`.
- Expected signing certificate SHA-256: `6CE4A3EBFDE784BF2E0F78129ECF426023487AFE506894D28528E933528EF925`.
- Android playback: AndroidX Media3 / ExoPlayer 1.9.4. Keep this engine.
- Do not generate a replacement signing key. Existing installed applications must continue receiving updates signed by the same certificate.

## Security boundary

This notebook records only the key's location, alias, certificate fingerprint and operating procedure. It does not contain the keystore bytes or passwords.

The private keystore remains on the owner's computer and in an encrypted offline backup. GitHub Actions receives it only through encrypted repository secrets. Never commit the keystore, passwords, Base64 contents, access tokens or recovery material to this repository. Do not paste them into ChatGPT, issues, pull requests, logs or build artifacts.

## Required GitHub Actions repository secrets

Configure these under repository Settings → Secrets and variables → Actions → New repository secret:

| Name | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Base64 encoding of the existing keystore file |
| `ANDROID_KEYSTORE_PASSWORD` | Existing keystore password |
| `ANDROID_KEY_ALIAS` | `komarova-core-android` |
| `ANDROID_KEY_PASSWORD` | Existing private-key entry password |

The workflow now reads the alias from `ANDROID_KEY_ALIAS` and blocks signed Release creation if the alias is missing or differs from the expected alias.

## Configure the secrets from Windows

1. Install GitHub CLI and authenticate with repository access: `gh auth login`.
2. Verify the existing keystore locally using JDK 21 `keytool`. Confirm that alias `komarova-core-android` is a `PrivateKeyEntry` and that the certificate SHA-256 matches the fingerprint above.
3. Encode the existing file locally, without displaying the Base64 value:

```powershell
$path = Join-Path $env:USERPROFILE "KOMAROVA_CORE_Keys\KOMAROVA_CORE-release.jks"
[Convert]::ToBase64String([IO.File]::ReadAllBytes($path)) | gh secret set ANDROID_KEYSTORE_BASE64 --repo alexsandrkomarov1-wq/-ArtBukaBot-
```

4. Add the three text secrets with `gh secret set SECRET_NAME --repo alexsandrkomarov1-wq/-ArtBukaBot-`. For password secrets, use the interactive hidden prompt or pipe from a secure prompt; do not put passwords directly in command arguments or shell history.
5. Set `ANDROID_KEY_ALIAS` to exactly `komarova-core-android`.
6. Rerun the platform-installer workflow. Confirm the Release APK certificate fingerprint before distributing it.

GitHub never displays a saved secret value. A secret's presence does not prove that the correct key was uploaded; the Release workflow must validate the alias and certificate.

## Release acceptance

- Package ID remains `org.komarova.core`.
- Alias remains `komarova-core-android`.
- Certificate SHA-256 equals `6CE4A3EBFDE784BF2E0F78129ECF426023487AFE506894D28528E933528EF925`.
- Release APK passes `apksigner verify`.
- Version is greater than the installed version.
- Update is tested over the existing installation without clearing local data.
- Debug APK is not used as the update channel.
