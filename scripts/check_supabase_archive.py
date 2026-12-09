from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "media.md").read_text(encoding="utf-8")
LAYOUT = (ROOT / "_layouts/default.html").read_text(encoding="utf-8")

assert "Google Диск" in PAGE, "The selected family storage provider must be visible"
assert "https://drive.google.com/drive/my-drive" in PAGE, "The official Google Drive entry point is missing"
assert "Google Drive подключается прямо к семейному альбому" in PAGE, "The active Google Drive connection must be visible"
assert "media-google-drive.js" in PAGE and "Создать папку KOMAROVA_CORE" in PAGE, "The Drive upload controls are missing"
assert "Загрузка в Google Drive создаёт отдельную копию выбранного файла" in PAGE, "Uploads must be described as copy-only"
assert "local-media-workspace" in PAGE and "media-local-vault" in PAGE
for token in ('cloud-login-form', 'cloud-password', 'supabase-archive.js', 'archive_items', 'komarova_core_private'):
    assert token not in PAGE, f"Inactive third-party archive integration must not be exposed: {token}"
assert "Не вводите пароль Google" in PAGE
assert "drive.google.com" in LAYOUT or "/media/" in LAYOUT
print("Archive safety check passed: no unrelated Supabase login is exposed; Google Drive remains the selected provider.")
