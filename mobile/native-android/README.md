# KOMAROVA_CORE — Android client

**Canonical Android package:** one hybrid application assembled from the shared Jekyll client and the Android platform shell.

## Actual composition

- The launcher activity is `MainActivity.java`: an Android WebView shell using `WebViewAssetLoader` and the local origin `https://localhost`.
- The same generated Jekyll site is copied into the APK assets and is also the source UI bundle used by the desktop/web packaging workflows.
- `NativeArchiveActivity` and the local archive workspace are implemented in Kotlin/Jetpack Compose. The local archive uses SQLite and app-private file copies.
- Android permissions are requested only for functions that need them. WebView debugging is disabled, mixed content is blocked, Safe Browsing is enabled, and third-party cookies are disabled.
- The canonical installer workflow produces one Android APK. The separate Capacitor project under `mobile/` remains legacy/preview source and is not included as a second competing Android release.

## Ira home-screen widget and power behavior

- The **Ирочка** home-screen widget is a passive shortcut. It has no periodic refresh, alarm, worker, foreground service, microphone session, or model inference.
- Tapping the widget opens the existing native assistant activity. Microphone permission and speech recognition are still requested only after the user activates voice input.
- When the assistant activity is closed, Android speech recognition and Text-to-Speech resources are stopped and released by the activity lifecycle.
- The widget does not keep Firn alive and does not load a GGUF model. For the lowest idle battery use, leave Firn's API server stopped and unload its model in Firn's Models screen after a conversation. A widget cannot safely unload a model owned by another app.
- A successful APK build does not prove that the widget appears on a particular launcher. Add it from the Android home-screen widget picker after installing the signed update.

## Verified source behavior versus missing capabilities

Implemented in source:
- Local file intake through Android's Storage Access Framework.
- App-private copies, byte size and SHA-256 metadata.
- Optional second local copy into a user-selected Android folder through the Storage Access Framework; the folder permission is persisted by Android and cloud sync is not required.
- Local archive catalog and native section shell.
- Local books, media, map and audio workspaces in their current implemented scope.
- One-time location permission flow; no background location tracking.
- WebView asset loading from the packaged site rather than requiring the public site for the initial shell.
- Passive Android home-screen widget for opening the native Ira assistant without background work.

Not yet implemented or verified:
- A single domain/data Core shared by Android, Windows, macOS, Linux and iOS.
- Cross-device authenticated synchronization, remote read-back and conflict resolution.
- Complete archive export/restore and a second verified backup.
- Google Drive, OneDrive and MEGA native OAuth/sync adapters.
- Full feature parity with the browser and desktop workspaces.
- Samsung device security acceptance, physical installation/update, and preservation of existing app data.
- Thermal, battery and long-duration runtime acceptance on physical devices.
- Authenticated KOMAROVA_CORE-to-Firn API pairing and live Q5 inference from inside the KOMAROVA_CORE assistant.

The app-private archive is not a second backup. Uninstalling the app or clearing its data can remove local copies. Do not rely on this package as the only copy of important files until export, restore and backup verification are complete.

## Build and release controls

- The package identifier remains `org.komarova.core`; version and signing identity must be preserved unless the owner explicitly approves a change.
- Release signing uses the owner's existing protected keystore only. Private signing material must never be committed or exported in artifacts.
- CI signature verification proves APK signature integrity, not Samsung approval, installation safety, runtime correctness or data preservation.
- The Android system workspace checks the GitHub Releases API for the newest published `android-v...` release and opens the release APK asset for download. It never uses Actions Artifacts as an update source. Android still requires the user to confirm installation; the app does not silently install packages.
- A successful CI build proves compilation and packaging only. It is not a final release acceptance.

## Native offline mini-apps

The launcher exposes a separate native workspace for **Notes**, **Calendar**, and **Tasks**. These modules use an app-private SQLite database and do not require accounts, cloud services, or network access for their core operations. Each module has isolated load/save error handling so a local data error in one section does not intentionally disable the others.

- Notes: create, edit, and delete entries.
- Calendar: create, edit, and delete dated events.
- Tasks: create, edit, delete, and mark tasks complete.
- Local archive: remains a separate native workspace with its existing local file-copy workflow.

The mini-app workspace uses a compact tab layout on phones and a two-column workspace on wider tablet screens. The existing application ID, release version, signing configuration, launcher shell, and archive implementation are preserved. The mini-app database is separate from the existing family archive database.
