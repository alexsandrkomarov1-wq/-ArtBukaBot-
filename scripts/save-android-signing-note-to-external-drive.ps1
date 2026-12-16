[CmdletBinding()]
param(
    [string]$DriveRoot = "E:\",
    [string]$ProjectFolder = "KOMAROVA_CORE",
    [string]$NotesFolder = "PROJECT_NOTES"
)
$ErrorActionPreference = "Stop"
$drive = [IO.Path]::GetPathRoot($DriveRoot)
if (-not $drive -or -not (Test-Path -LiteralPath $drive -PathType Container)) {
    throw "Внешний диск $drive не найден. Подключи диск E: и повтори запуск."
}
$targetDir = Join-Path (Join-Path $drive $ProjectFolder) $NotesFolder
$targetFile = Join-Path $targetDir "ANDROID_SIGNING_KEY.md"
New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
if (Test-Path -LiteralPath $targetFile -PathType Leaf) {
    $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
    Copy-Item -LiteralPath $targetFile -Destination "$targetFile.$stamp.bak" -Force
}
$note = @'
# KOMAROVA_CORE: Android signing and build record

## Permanent application identity
- Android package ID / namespace: org.komarova.core
- Existing owner keystore: C:\Users\KomarovA\KOMAROVA_CORE_Keys\KOMAROVA_CORE-release.jks
- Expected alias: komarova-core-android
- Expected certificate SHA-256: 6CE4A3EBFDE784BF2E0F78129ECF426023487AFE506894D28528E933528EF925
- Android playback engine: AndroidX Media3 / ExoPlayer 1.9.4. Keep this engine.

## Key handling
This document stores metadata and instructions only. It does NOT contain the keystore, private key bytes, passwords, recovery codes or Base64 key material.
Do not copy the keystore into this notes folder, source repository, chat, logs or build artifacts.
Keep the original keystore and a separate encrypted offline backup under the owner's control.
Never generate a replacement signing key for an update. The installed application must keep receiving updates signed by the same certificate.

## GitHub Actions repository secrets
Configure these four repository secrets for alexsandrkomarov1-wq/-ArtBukaBot-:
1. ANDROID_KEYSTORE_BASE64 - Base64 encoding of the existing keystore file.
2. ANDROID_KEYSTORE_PASSWORD - existing keystore password.
3. ANDROID_KEY_ALIAS - exactly komarova-core-android.
4. ANDROID_KEY_PASSWORD - existing private-key entry password.

GitHub Actions secrets are encrypted by GitHub. Never put their values in this file.
The workflow must validate the alias and certificate fingerprint before producing a signed Release APK.

## Release acceptance checks
- Package ID remains org.komarova.core.
- Alias remains komarova-core-android.
- Certificate SHA-256 equals the fingerprint above.
- apksigner verify passes.
- Release version is greater than the installed version.
- Update is tested over the existing installation without clearing local data.
- Debug APK is for testing only, not the stable update channel.

## Project references
- Repository: https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-
- Project notebook in repository: docs/ANDROID_SIGNING_KEY_NOTE.md
'@
$utf8 = [Text.UTF8Encoding]::new($false)
[IO.File]::WriteAllText($targetFile, $note, $utf8)
$check = Get-Item -LiteralPath $targetFile
if ($check.Length -lt 500) { throw "Записанный файл не прошёл проверку размера." }
Write-Host "Блокнот сохранён: $($check.FullName)"
Write-Host "Размер: $($check.Length) байт"
Write-Host "Секретные данные и сам файл ключа не копировались."
