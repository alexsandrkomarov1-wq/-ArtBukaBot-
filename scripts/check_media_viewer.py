from pathlib import Path

root = Path(__file__).resolve().parents[1]
page = (root / "media.md").read_text(encoding="utf-8")
script = (root / "assets/js/media-library.js").read_text(encoding="utf-8")
layout = (root / "_layouts/default.html").read_text(encoding="utf-8")

required_ids = [
    "media-file-input", "media-image", "media-video", "media-prev",
    "media-next", "media-slideshow", "media-fullscreen", "media-download",
    "media-list", "media-status", "media-session-search",
]
for element_id in required_ids:
    assert f'id="{element_id}"' in page, f"Missing media UI element: {element_id}"
    assert f'byId("{element_id}")' in script or element_id == "media-file-input", f"Missing JS binding: {element_id}"

assert "URL.createObjectURL" in script
assert "URL.revokeObjectURL" in script
assert "video.load()" in script
assert "requestFullscreen()" in script
assert "setInterval" in script
assert "Google Drive подключается прямо к семейному альбому" in page
assert "media-google-drive.js" in page and "Создать папку KOMAROVA_CORE" in page
assert 'for="media-file-input"' in page
assert 'id="archive-storage"' in page
assert 'id="local-media-workspace"' in page and 'id="media-local-vault"' in page
assert "Google Диск" in page and "https://drive.google.com/drive/my-drive" in page
assert "Загрузка в Google Drive создаёт отдельную копию выбранного файла" in page
for token in ("cloud-login-form", "cloud-password", "cloud-upload-form", "supabase-archive.js", "archive_items", "komarova_core_private"):
    assert token not in page, f"Inactive Supabase archive control must not be exposed: {token}"
assert "Не вводите пароль Google" in page
assert "не загружены на сервер" in script
assert "/media/" in layout and "Семейный альбом" in layout
assert 'id="media-share"' in page and 'id="media-add-to-vault"' in page
assert 'id="media-filmstrip"' in page
assert "navigator.share" in script and "komarova:add-to-vault" in script
assert "renderFilmstrip" in script
assistant_script = (root / "assets/js/media-assistant.js").read_text(encoding="utf-8")
assert "SpeechRecognition" in assistant_script and "media-session-search" in assistant_script
assert 'getElementById("media-assistant-voice")' in assistant_script
assert 'getElementById("media-assistant-status")' in assistant_script
assert "media-assistant.js" in page and "Поиск в выбранных фото" in page
assert "searchTerm" in script and "toLocaleLowerCase" in script
voice_script = (root / "assets/js/media-voice-input.js").read_text(encoding="utf-8")
assert "SpeechRecognition" in voice_script and 'data-voice-target' in page
assert "media-voice-input.js" in page
assert "media-interactions.css" in layout
assert "data-pwa-help" in page
assert "installHelp" in (root / "assets/js/pwa-install.js").read_text(encoding="utf-8")
assert "Автоматической синхронизации с Google Диском, телефоном или компьютером пока нет" in page
assert "IndexedDB" not in page
print("Media viewer contract checks passed.")
