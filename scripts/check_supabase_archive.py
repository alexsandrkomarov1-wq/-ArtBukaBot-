from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "media.md").read_text(encoding="utf-8")
LAYOUT = (ROOT / "_layouts/default.html").read_text(encoding="utf-8")

assert "Google Диск" in PAGE, "The selected family storage provider must be visible"
assert "https://drive.google.com/drive/folders/1sesqZMXmvKybmDATLmP9RFppgg2zajpM?usp=drive_link" in PAGE, "The shared family Google Drive folder is missing"
assert "Google Drive подключается прямо к семейному альбому" in PAGE, "The active Google Drive connection must be visible"
assert "media-google-drive.js" in PAGE and "Выбрать папку «IRA KOMAROVA»" in PAGE and "общую папку «IRA KOMAROVA»" in PAGE, "The shared family folder picker or upload target is missing"
assert "Загрузка в Google Диск создаёт отдельную копию" in PAGE, "Uploads must be described as copy-only"
assert "local-media-workspace" in PAGE and "media-local-vault" in PAGE
for token in ("cloud-login-form", "cloud-password", "supabase-archive.js", "cloud-archive.js", "archive_items", "komarova_core_private"):
    assert token not in PAGE and token not in LAYOUT, f"Legacy archive integration must not be exposed: {token}"
for path in ("assets/js/supabase-archive.js", "assets/js/cloud-archive.js"):
    assert not (ROOT / path).exists(), f"Retired browser upload client remains: {path}"
assert "drive.google.com" in LAYOUT or "/media/" in LAYOUT
assert "media-technical-details" not in PAGE and "AI-поиск" not in PAGE
print("Archive safety check passed: legacy Supabase/FastAPI browser upload clients are removed; Google Drive copy flow remains.")
