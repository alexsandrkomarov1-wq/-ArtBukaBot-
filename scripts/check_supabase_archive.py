from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "media.md").read_text(encoding="utf-8")
LAYOUT = (ROOT / "_layouts/default.html").read_text(encoding="utf-8")

assert "Google Диск" in PAGE, "The selected family storage provider must be visible"
assert "https://drive.google.com/drive/folders/1iXA0hE5-mVWSON2MQFCCqT2az0uIsHDO?usp=drive_link" in PAGE, "The shared family Google Drive folder is missing"
assert "Google Drive подключается прямо к семейному альбому" in PAGE, "The active Google Drive connection must be visible"
assert "media-google-drive.js" in PAGE and "Выбрать папку «IRA KOMAROVA»" in PAGE and "общую папку «IRA KOMAROVA»" in PAGE, "The shared family folder picker or upload target is missing"
assert "Загрузка в Google Диск создаёт отдельную копию" in PAGE, "Uploads must be described as copy-only"
PLAYER = (ROOT / "media-player.md").read_text(encoding="utf-8")
assert 'id="local-media-workspace"' not in PAGE and 'id="media-local-vault"' not in PAGE, "The photo archive page must not embed the local media workspace or vault"
assert "window.location.replace" in PAGE and "/media-player/" in PAGE, "Legacy media workspace links must redirect to the separate player"
assert 'class="kc-native-player"' in PLAYER and 'id="kc-native-launch"' in PLAYER and 'Полноэкранный просмотр' in PLAYER, "The separate browser media player must expose its full-screen viewer control"
assert 'webkitdirectory' in PLAYER and 'id="kc-native-media-folder"' in PLAYER, "The Windows folder picker must remain available"
assert 'id="kc-native-video"' in PLAYER and 'id="kc-native-audio"' in PLAYER, "The media viewer must retain video and audio controls"
assert "kc-native-media-player.js" in PLAYER and "kc-native-media-player.css" in PLAYER, "The Chromium media player assets are missing"
for token in ("media-library.js", "media-vault.js", "kc-media-compression.js", "camera-studio.js", "media-studio-light.js"):
    assert token not in PLAYER, f"Legacy media studio must remain isolated from the Chromium player: {token}"
for token in ("cloud-login-form", "cloud-password", "supabase-archive.js", "cloud-archive.js", "archive_items", "komarova_core_private"):
    assert token not in PAGE and token not in LAYOUT, f"Legacy archive integration must not be exposed: {token}"
for path in ("assets/js/supabase-archive.js", "assets/js/cloud-archive.js"):
    assert not (ROOT / path).exists(), f"Retired browser upload client remains: {path}"
assert "drive.google.com" in LAYOUT or "/media/" in LAYOUT
assert "media-technical-details" not in PAGE and "AI-поиск" not in PAGE
print("Archive safety check passed: legacy Supabase/FastAPI browser upload clients are removed; Google Drive copy flow remains.")
