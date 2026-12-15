# KOMAROVA_CORE native Android client

The native Kotlin application is the Android product target. The legacy Capacitor project is retained only as a historical web-preview path.

## Implemented in source

- Kotlin + Jetpack Compose application shell and native section navigation.
- Family archive intake through Android Storage Access Framework.
- Explicit import copies selected originals into app-private storage, preserving source files.
- SHA-256 and byte-size metadata for each imported archive copy.
- SQLite archive catalog with a migration from the earlier URI-only schema.
- Secure FileProvider access to app-private imported copies.
- Native persistent books/reading catalog with search, status and page progress.
- Native MapLibre vector map, six city centers, a six-stop St Petersburg route and an on-demand 2.5D camera tilt.
- User-triggered one-time access to the last known device location; no background tracking.
- Native local audio selection and foreground-independent in-app playback controls.
- Device thermal status readout where Android exposes it.

## Not yet implemented or verified

- Continuous GPS route following, turn-by-turn routing, offline map downloads and satellite imagery.
- Background music playback, lock-screen controls, persistent queue, chapters and sleep timer.
- Book file import, EPUB/PDF reader, audiobook chapters, bookmarks and text-to-speech.
- Google Drive, OneDrive and MEGA native OAuth adapters, sync queue and provider reconciliation.
- Archive export/restore, external backup replication, integrity re-verification and storage quota management.
- HEIC/HEIF preview generation, video thumbnails/transcoding and metadata editing.
- End-to-end encryption and family identity/permission integration.
- Full feature parity with the web workspace.

The current archive import creates an app-private copy and a SHA-256 digest, but it is not a second backup. App-private files can be lost when the app is uninstalled or its data is cleared. Export and restore must be implemented and tested before relying on this as the only archive copy.

## Build and release

CI builds a Debug APK and an unsigned Release APK. The unsigned Release is not install-ready for distribution. The owner signs the release locally with the protected keystore. No private signing material is stored in GitHub.

A successful CI build proves compilation and packaging only. It does not prove installation, runtime stability, GPS accuracy, offline behavior, battery use or thermal behavior on Samsung M55. Those remain explicit device acceptance tests.
