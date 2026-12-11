from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "media.md").read_text(encoding="utf-8")
LAYOUT = (ROOT / "_layouts/default.html").read_text(encoding="utf-8")
ARCHIVE = (ROOT / "assets/js/supabase-archive.js").read_text(encoding="utf-8")

assert "Google Диск" in PAGE, "The selected family storage provider must be visible"
assert "https://drive.google.com/drive/my-drive" in PAGE, "The official Google Drive entry point is missing"
assert "Google Drive подключается прямо к семейному альбому" in PAGE, "The active Google Drive connection must be visible"
assert "media-google-drive.js" in PAGE and "Создать папку «Полет в Китай»" in PAGE and "KOMAROVA_CORE/Полет в Китай" in PAGE, "The Drive upload controls or dedicated folder path are missing"
assert "Загрузка в Google Диск создаёт отдельную копию" in PAGE, "Uploads must be described as copy-only"
assert "local-media-workspace" in PAGE and "media-local-vault" in PAGE
for token in ('cloud-login-form', 'cloud-password', 'supabase-archive.js', 'archive_items', 'komarova_core_private'):
    assert token not in PAGE, f"Inactive third-party archive integration must not be exposed: {token}"
assert "drive.google.com" in LAYOUT or "/media/" in LAYOUT
assert "media-technical-details" not in PAGE and "AI-поиск" not in PAGE
assert "parsed.origin !== expectedOrigin" in ARCHIVE and 'parsed.pathname.startsWith("/storage/v1/object/sign/")' in ARCHIVE, "signed archive URLs must remain on the configured HTTPS Storage origin"
print("Archive safety check passed: no unrelated Supabase login is exposed; Google Drive remains the selected provider.")
