from pathlib import Path
root = Path(__file__).resolve().parents[1]
page = (root / 'media.md').read_text(encoding='utf-8')
script = (root / 'assets/js/media-library.js').read_text(encoding='utf-8')
layout = (root / '_layouts/default.html').read_text(encoding='utf-8')
required_ids = ['media-file-input', 'media-image', 'media-video', 'media-prev', 'media-next', 'media-slideshow', 'media-fullscreen', 'media-download', 'media-list', 'media-status', 'media-session-search']
for element_id in required_ids:
    assert f'id="{element_id}"' in page, f'Missing media UI element: {element_id}'
    assert f'byId("{element_id}")' in script or element_id == 'media-file-input', f'Missing JS binding: {element_id}'
for token in ('URL.createObjectURL', 'URL.revokeObjectURL', 'video.load()', 'requestFullscreen()', 'setInterval', 'navigator.share', 'renderFilmstrip'):
    assert token in script, f'Media viewer behavior missing: {token}'
assert 'Google Drive подключается прямо к семейному альбому' in page
assert 'media-google-drive.js' in page and 'Выбрать папку «IRA KOMAROVA»' in page
for token in ('PickerBuilder', 'setSelectFolderEnabled(true)', 'setDeveloperKey(config.pickerApiKey)', 'setOAuthToken(session.accessToken)', 'config.pickerApiKey'):
    assert token in (root / 'assets/js/media-google-drive.js').read_text(encoding='utf-8'), f'Google Picker folder selection missing: {token}'
drive_script = (root / 'assets/js/media-google-drive.js').read_text(encoding='utf-8')
assert 'id="family-r2-archive"' not in page and 'Cloudflare R2' not in page
assert 'data-fc-upload' not in page and 'data-fc-items' not in page and 'family-cloud.js' not in page
assert 'google.accounts.id.initialize' in drive_script and 'drive.file' in drive_script
for token in ('emailFromIdToken', 'session.email = emailFromIdToken(response.credential)', 'request.login_hint = session.email'):
    assert token in drive_script, f'Google Drive account selection binding missing: {token}'
assert 'for="media-file-input"' in page and 'id="archive-storage"' in page
assert 'id="local-media-workspace"' in page and 'id="media-local-vault"' in page
assert 'Google Диск' in page and 'https://drive.google.com/drive/folders/1iXA0hE5-mVWSON2MQFCCqT2az0uIsHDO?usp=drive_link' in page
assert 'Загрузка в Google Диск создаёт отдельную копию' in page and 'общую папку «IRA KOMAROVA»' in page
for token in ('cloud-login-form', 'cloud-password', 'cloud-upload-form', 'supabase-archive.js', 'archive_items', 'komarova_core_private', 'media-assistant.js', 'media-voice-input.js', 'Поиск в выбранных фото', 'AI-поиск'):
    assert token not in page, f'Obsolete or paid feature must not be exposed: {token}'
assert 'не загружены на сервер' in script
assert 'renderSequence' in script and 'if (!isCurrent()) return;' in script, 'Async previews must ignore stale selections'
assert 'selectedIndex >= 0' in script, 'Filtering must select a valid visible item when the previous item is removed'
assert 'URL.revokeObjectURL(item.textPreviewUrl)' in script, 'Text preview object URLs must be released'
assert '/media/' in layout and 'Медиатека' in layout
assert 'id="media-share"' in page and 'id="media-add-to-vault"' in page and 'id="media-filmstrip"' in page
assert 'media-interactions.css' in layout
assert 'data-pwa-help' in page and 'installHelp' in (root / 'assets/js/pwa-install.js').read_text(encoding='utf-8')
assert 'Автоматической синхронизации с Google Диском, телефоном или компьютером пока нет' not in page
assert 'data-fathers-readiness' not in page and 'media-technical-details' not in page
assert 'media-assistant.js' not in layout and 'media-voice-input.js' not in layout
assert 'media-archive-gallery.css' in page and 'media-archive-gallery.js' in page, 'The media 2.5D runtime must be loaded on the media page'
gallery_runtime = (root / 'assets/js/media-archive-gallery.js').read_text(encoding='utf-8')
gallery_style = (root / 'assets/css/media-archive-gallery.css').read_text(encoding='utf-8')
assert ('setAttribute("data-kc-media-engine","2.5d")' in gallery_runtime or 'stage.dataset.kcMediaEngine="2.5d"' in gallery_runtime or 'stage.dataset.kcMediaEngine = "2.5d"' in gallery_runtime), "Media 2.5D gallery engine marker is missing"
for token in ('pointermove', 'pointerup', 'prefers-reduced-motion'):
    assert token in gallery_runtime, f'Media 2.5D interaction missing: {token}'
media_viewer_runtime = (root / 'assets/js/media-library.js').read_text(encoding='utf-8')
for token in ('ui.viewer.dataset.kcMediaEngine = "2.5d"', 'pointermove', 'pointerup'):
    assert token in media_viewer_runtime, f'Local media player 2.5D interaction missing: {token}'
for token in ('perspective:', 'transform-style:preserve-3d', 'data-kc-media-engine="2.5d"', 'prefers-reduced-motion:reduce'):
    assert token in gallery_style, f'Media 2.5D rendering missing: {token}'
assert 'media-archive-gallery.js' in (root / 'service-worker.js').read_text(encoding='utf-8') and 'media-archive-gallery.css' in (root / 'service-worker.js').read_text(encoding='utf-8')
native_media = (root / 'mobile/native-android/app/src/main/java/org/komarova/core/NativeMediaWorkspace.kt').read_text(encoding='utf-8')
for token in ('graphicsLayer', 'detectDragGestures', 'rotationX', 'rotationY', 'ExoPlayer', 'PlayerView', 'MediaItem', 'ImageView', 'NativeMediaWorkspace'):
    assert token in native_media, f'Android native 2.5D media engine missing: {token}'
activity = (root / 'mobile/native-android/app/src/main/java/org/komarova/core/MainActivity.kt').read_text(encoding='utf-8')
assert '"Медиатека" -> NativeMediaWorkspace(archive)' in activity and '"Медиатека"' in activity
android_gradle = (root / 'mobile/native-android/app/build.gradle.kts').read_text(encoding='utf-8')
for dependency in ('androidx.media3:media3-exoplayer:1.11.1', 'androidx.media3:media3-ui:1.11.1'):
    assert dependency in android_gradle, f'Android Media3 dependency missing: {dependency}'
assert 'VideoView' not in native_media and 'ExoPlayer.Builder(context)' in native_media and 'mediaPlayer?.release()' in native_media, 'Android media playback must use a released Media3 ExoPlayer instance'
print('Media viewer and 2.5D runtime checks passed: web gallery, Android native gallery, touch parallax, video, reduced motion and offline assets.')
