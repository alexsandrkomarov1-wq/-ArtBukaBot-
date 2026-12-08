from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "media.md").read_text(encoding="utf-8")
LAYOUT = (ROOT / "_layouts/default.html").read_text(encoding="utf-8")
assert "Cloudflare R2" in PAGE, "The selected family archive provider must be identified"
assert "Google здесь используется только для входа, не для хранения файлов." in PAGE
assert "https://drive.google.com/drive/my-drive" not in PAGE
assert "Google Диск" not in PAGE
assert "data-family-cloud" in PAGE and "data-fc-upload" in PAGE
assert "data-fc-migrate-gallery" in PAGE and "id=\"archive-storage\"" in PAGE
assert "Оригиналы загружаются в приватное облачное хранилище" in PAGE
assert "local-media-workspace" in PAGE and "media-local-vault" in PAGE
for token in ("cloud-login-form", "cloud-password", "supabase-archive.js", "archive_items", "komarova_core_private"):
    assert token not in PAGE, f"Inactive third-party archive integration must not be exposed: {token}"
assert "drive.google.com" not in LAYOUT and "/media/" in LAYOUT
print("Archive safety check passed: Cloudflare R2 is the selected family storage; no Google Drive or inactive Supabase UI is exposed.")
