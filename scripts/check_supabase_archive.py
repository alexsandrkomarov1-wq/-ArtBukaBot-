from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "media.md").read_text(encoding="utf-8")
LAYOUT = (ROOT / "_layouts/default.html").read_text(encoding="utf-8")

assert "Google Диск" in PAGE, "The selected family storage provider must be visible"
assert "https://drive.google.com/drive/my-drive" in PAGE, "The official Google Drive entry point is missing"
assert "Общий архив на Google Диске пока открывается отдельно" in PAGE, "The current family archive path must be clear"\nassert "Прямая загрузка появится позже" in PAGE, "Do not imply that this page uploads into Drive"
assert "local-media-workspace" in PAGE and "media-local-vault" in PAGE
for token in ('cloud-login-form', 'cloud-password', 'supabase-archive.js', 'archive_items', 'komarova_core_private'):
    assert token not in PAGE, f"Inactive third-party archive integration must not be exposed: {token}"
assert "Не вводите пароль Google" in PAGE
assert "drive.google.com" in LAYOUT or "/media/" in LAYOUT
print("Archive safety check passed: no unrelated Supabase login is exposed; Google Drive remains the selected provider.")
