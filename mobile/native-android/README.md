# KOMAROVA_CORE native Android client

This directory contains the native Kotlin Android client. The legacy Capacitor project in `mobile/` is retained as a historical/web-preview path; it is no longer the Android release build target.

## Implemented in the initial native baseline

- Kotlin + Jetpack Compose application shell.
- Native section navigation for Home, Family Archive, Travel, Library, Music and System.
- Android Storage Access Framework multi-file picker.
- Persisted read-only URI grants and a local SQLite metadata catalog.
- Open selected items through Android system intents.
- Native local audio player with multi-file selection, playback, pause/resume and track navigation.
- Android thermal status readout where the OS exposes it.

## Explicitly not implemented yet

- Private cloud sign-in, Google Drive/OneDrive/MEGA adapters or synchronization.
- Managed copies of selected media into app-private storage, export/restore and checksum verification.
- CameraX capture, Room migrations, WorkManager transfer queue and notifications.
- Native offline maps and GPS route following.
- Background playback service, media transcoding and advanced audio queue/metadata.
- Full feature parity with every web module.

The app must not label any of those unavailable functions as active. Local archive metadata is not a backup and URI access can be revoked by the provider or user.

## Build

The repository CI installs Android SDK 35 and Gradle 8.9, then runs:

```bash
gradle --no-daemon assembleDebug assembleRelease
```

The Release variant is intentionally unsigned. The owner signs it locally with the protected release keystore after verifying key continuity. No private signing material is stored in GitHub.
