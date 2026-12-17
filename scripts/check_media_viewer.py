from pathlib import Path
root = Path(__file__).resolve().parents[1]
archive = (root / "media.md").read_text(encoding="utf-8")
page = (root / "media-player.md").read_text(encoding="utf-8")
script = (root / "assets/js/media-library.js").read_text(encoding="utf-8")
layout = (root / "_layouts/default.html").read_text(encoding="utf-8")
required_ids = ["media-file-input", "media-folder-input", "media-image", "media-video", "media-prev", "media-next", "media-slideshow", "media-fullscreen", "media-download", "media-list", "media-status", "media-session-search"]
for element_id in required_ids:
    assert f'id="{element_id}"' in page, f"Missing media player UI element: {element_id}"
    assert f'byId("{element_id}")' in script or element_id == "media-file-input", f"Missing JS binding: {element_id}"
for token in ("URL.createObjectURL", "URL.revokeObjectURL", "video.load()", "requestFullscreen()", "setInterval", "navigator.share", "renderFilmstrip"):
    assert token in script, f"Media player behavior missing: {token}"
assert 'id="local-media-workspace"' in page and 'id="media-local-vault"' in page
assert "media-library.js" in page and "media-vault.js" in page
assert "/media-player/" in archive and "Универсальная медиастудия" in archive
assert 'id="local-media-workspace"' not in archive and "media-library.js" not in archive and "media-vault.js" not in archive
assert 'id="media-file-input"' in archive and "media-google-drive.js" in archive and "Google Диск" in archive
assert 'id="archive-storage"' in archive and "Выбрать папку «IRA KOMAROVA»" in archive
drive_script = (root / "assets/js/media-google-drive.js").read_text(encoding="utf-8")
for token in ("PickerBuilder", "setSelectFolderEnabled(true)", "setDeveloperKey(config.pickerApiKey)", "setOAuthToken(session.accessToken)", "config.pickerApiKey", "google.accounts.id.initialize", "drive.file"):
    assert token in drive_script, f"Google Drive integration missing: {token}"
assert "id=\\\"family-r2-archive\\\"" not in archive and "Cloudflare R2" not in archive
assert "data-fc-upload" not in archive and "data-fc-items" not in archive and "family-cloud.js" not in archive
for token in ("cloud-login-form", "cloud-password", "cloud-upload-form", "supabase-archive.js", "archive_items", "komarova_core_private", "media-assistant.js", "media-voice-input.js", "Поиск в выбранных фото", "AI-поиск"):
    assert token not in archive, f"Obsolete or paid feature must not be exposed: {token}"
assert "не загружены на сервер" in script
assert "renderSequence" in script and "if (!isCurrent()) return;" in script
assert "selectedIndex >= 0" in script
assert "URL.revokeObjectURL(item.textPreviewUrl)" in script
assert "/media/" in layout and "Медиатека" in layout
for token in ('id="media-share"', 'id="media-add-to-vault"', 'id="media-filmstrip"'):
    assert token in page, f"Missing media player control: {token}"
assert "media-interactions.css" in page and "media-studio-light.css" in page
assert "data-pwa-help" in page and "installHelp" in (root / "assets/js/pwa-install.js").read_text(encoding="utf-8")
assert "Автоматической синхронизации с Google Диском, телефоном или компьютером пока нет" not in page
assert "data-fathers-readiness" not in page and "media-technical-details" not in page
assert "media-assistant.js" not in layout and "media-voice-input.js" not in layout
assert "media-archive-gallery.css" in archive and "media-archive-gallery.js" in archive
gallery_runtime = (root / "assets/js/media-archive-gallery.js").read_text(encoding="utf-8")
gallery_style = (root / "assets/css/media-archive-gallery.css").read_text(encoding="utf-8")
assert ('setAttribute("data-kc-media-engine","2.5d")' in gallery_runtime or 'stage.dataset.kcMediaEngine="2.5d"' in gallery_runtime or 'stage.dataset.kcMediaEngine = "2.5d"' in gallery_runtime)
for token in ("pointermove", "pointerup", "prefers-reduced-motion"):
    assert token in gallery_runtime, f"Family gallery interaction missing: {token}"
for token in ('ui.viewer.dataset.kcMediaEngine = "2.5d"', "pointermove", "pointerup"):
    assert token in script, f"Local media player 2.5D interaction missing: {token}"
for token in ("perspective:", "transform-style:preserve-3d", 'data-kc-media-engine="2.5d"', "prefers-reduced-motion:reduce"):
    assert token in gallery_style, f"Media 2.5D rendering missing: {token}"
assert "media-archive-gallery.js" in (root / "service-worker.js").read_text(encoding="utf-8")
native_media = (root / "mobile/native-android/app/src/main/java/org/komarova/core/NativeMediaWorkspace.kt").read_text(encoding="utf-8")
for token in ("graphicsLayer", "detectDragGestures", "rotationX", "rotationY", "ExoPlayer", "PlayerView", "MediaItem", "ImageView", "NativeMediaWorkspace"):
    assert token in native_media, f"Android native media engine missing: {token}"
activity = (root / "mobile/native-android/app/src/main/java/org/komarova/core/MainActivity.kt").read_text(encoding="utf-8")
assert '"Медиатека" -> NativeMediaWorkspace(archive)' in activity and '"Медиатека"' in activity
android_gradle = (root / "mobile/native-android/app/build.gradle.kts").read_text(encoding="utf-8")
for dependency in ("androidx.media3:media3-exoplayer:1.9.4", "androidx.media3:media3-ui:1.9.4"):
    assert dependency in android_gradle, f"Android Media3 dependency missing: {dependency}"
assert "VideoView" not in native_media and "ExoPlayer.Builder(context)" in native_media and "mediaPlayer?.release()" in native_media
print("Media split contract passed: archive and Google Drive on /media/; universal player and vault on /media-player/.")
