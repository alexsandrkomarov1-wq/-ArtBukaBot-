from pathlib import Path
root = Path(__file__).resolve().parents[1]
archive = (root / "media.md").read_text(encoding="utf-8")
layout = (root / "_layouts/default.html").read_text(encoding="utf-8")
assert not (root / "media-player.md").exists(), "The universal web media player page must be retired"
for token in ("/media-player/", "media-library.js", "media-vault.js", "local-media-workspace", "media-local-vault"):
    assert token not in archive, f"Retired player reference remains in family archive: {token}"
assert 'id="media-file-input"' in archive and "media-google-drive.js" in archive and "Google Диск" in archive
assert 'id="archive-storage"' in archive and "Выбрать папку «IRA KOMAROVA»" in archive
assert "/media-player/" not in layout and "kc-media-compression.js" not in layout
drive_script = (root / "assets/js/media-google-drive.js").read_text(encoding="utf-8")
for token in ("PickerBuilder", "setSelectFolderEnabled(true)", "setDeveloperKey(config.pickerApiKey)", "setOAuthToken(session.accessToken)", "config.pickerApiKey", "google.accounts.id.initialize", "drive.file"):
    assert token in drive_script, f"Google Drive integration missing: {token}"
assert 'id="family-r2-archive"' not in archive and "Cloudflare R2" not in archive
assert "data-fc-upload" not in archive and "data-fc-items" not in archive and "family-cloud.js" not in archive
for token in ("cloud-login-form", "cloud-password", "cloud-upload-form", "supabase-archive.js", "archive_items", "komarova_core_private", "media-assistant.js", "media-voice-input.js", "Поиск в выбранных фото", "AI-поиск"):
    assert token not in archive, f"Obsolete or paid feature must not be exposed: {token}"
assert "/media/" in layout and "Медиатека" in layout
assert "media-archive-gallery.css" in archive and "media-archive-gallery.js" in archive
gallery_runtime = (root / "assets/js/media-archive-gallery.js").read_text(encoding="utf-8")
gallery_style = (root / "assets/css/media-archive-gallery.css").read_text(encoding="utf-8")
for token in ("pointermove", "pointerup", "prefers-reduced-motion"):
    assert token in gallery_runtime, f"Family gallery interaction missing: {token}"
for token in ("perspective:", "transform-style:preserve-3d", 'data-kc-media-engine="2.5d"', "prefers-reduced-motion:reduce"):
    assert token in gallery_style, f"Media 2.5D rendering missing: {token}"
native_media = (root / "mobile/native-android/app/src/main/java/org/komarova/core/NativeMediaWorkspace.kt").read_text(encoding="utf-8")
for token in ("graphicsLayer", "detectDragGestures", "rotationX", "rotationY", "ExoPlayer", "PlayerView", "MediaItem", "ImageView", "NativeMediaWorkspace"):
    assert token in native_media, f"Android native media engine missing: {token}"
activity = (root / "mobile/native-android/app/src/main/java/org/komarova/core/MainActivity.kt").read_text(encoding="utf-8")
assert '"Медиатека" -> NativeMediaWorkspace(archive)' in activity and '"Медиатека"' in activity
android_gradle = (root / "mobile/native-android/app/build.gradle.kts").read_text(encoding="utf-8")
for dependency in ("androidx.media3:media3-exoplayer:1.9.4", "androidx.media3:media3-ui:1.9.4"):
    assert dependency in android_gradle, f"Android Media3 dependency missing: {dependency}"
assert "VideoView" not in native_media and "ExoPlayer.Builder(context)" in native_media and "mediaPlayer?.release()" in native_media
print("Media retirement contract passed: web player removed; family gallery, Google Drive and native Android media workspace remain.")
