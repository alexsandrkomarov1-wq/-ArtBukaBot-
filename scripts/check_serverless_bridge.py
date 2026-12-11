from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
WORKER = (ROOT / "cloudflare/worker/src/index.js").read_text(encoding="utf-8")
CONFIG = (ROOT / "cloudflare/worker/wrangler.toml").read_text(encoding="utf-8")
DOC = (ROOT / "docs/serverless-bridge-architecture.md").read_text(encoding="utf-8")
for route in [
    'url.pathname === "/health"',
    'url.pathname === "/api/drive/config"',
    'url.pathname === "/api/drive/files"',
    'url.pathname === "/api/drive/folders"',
    'url.pathname === "/api/drive/upload/start"',
    'url.pathname === "/api/drive/upload/chunk"',
    'url.pathname === "/api/drive/upload/status"',
    'url.pathname === "/api/telegram/send"',
    'url.pathname === "/api/telegram/upload"',
]:
    assert route in WORKER, f"Missing Worker route: {route}"
MEDIA = (ROOT / "media.md").read_text(encoding="utf-8")
DRIVE_UI = (ROOT / "assets/js/media-google-drive.js").read_text(encoding="utf-8")
assert 'url.pathname === "/api/drive/config"' in WORKER
assert 'id="kc-drive-google-signin"' in MEDIA and 'id="kc-drive-upload-button"' in MEDIA
assert "accounts.google.com/gsi/client" in MEDIA and "media-google-drive.js" in MEDIA
for token in ("google.accounts.id.initialize", "google.accounts.oauth2.initTokenClient", "drive.file", "/api/drive/folders", "/api/drive/files", "/api/drive/upload/start", "/api/drive/upload/chunk", "/api/drive/upload/status", "Content-Range", "file.slice(start, end"):
    assert token in DRIVE_UI or token in WORKER, f"Google Drive UI/API contract missing: {token}"
assert "oauth2/v3/certs" in WORKER
assert "openidconnect.googleapis.com/v1/userinfo" in WORKER
assert "crypto.subtle.verify" in WORKER and "claims.aud === env.GOOGLE_OAUTH_CLIENT_ID" in WORKER
assert "/api/ai/chat" not in WORKER and "env.AI.run" not in WORKER
assert 'binding = "AI"' not in CONFIG
assert "drive.file" in DOC
assert "MAX_DRIVE_CHUNK_BYTES = 8 * 1024 * 1024" in WORKER
assert "readBoundedUploadChunk" in WORKER and "request.arrayBuffer()" not in WORKER
assert "MAX_UPLOAD_BYTES" not in WORKER
assert "Upload exceeds 10 MiB limit" not in WORKER
assert "file.size > 10 * 1024 * 1024" not in DRIVE_UI
assert "bytes_attempted" in DRIVE_UI and "bytes_confirmed" in DRIVE_UI
assert "listTransfers" in DRIVE_UI and "Обновить учёт передачи" in DRIVE_UI
assert "drive_upload_completed" in DRIVE_UI and "verified_by_drive_completion" not in DRIVE_UI
CORE = (ROOT / "assets/js/core-module-runtime.js").read_text(encoding="utf-8")
assert "recordTransfer" in CORE and "kcore-network-transfer-ledger" in CORE
assert "bytes_retried" in CORE and "channel_source" in CORE
TELEGRAM = (ROOT / "cloudflare/worker/src/telegram.js").read_text(encoding="utf-8")
assert "TELEGRAM_BOT_TOKEN" in TELEGRAM and "TELEGRAM_CHAT_ID" in TELEGRAM
assert "sendMessage" in TELEGRAM and "sendDocument" in TELEGRAM
assert "MAX_TELEGRAM_UPLOAD_BYTES = 10 * 1024 * 1024" in TELEGRAM
assert "ALLOWED_ORIGINS" in WORKER and "Access-Control-Allow-Origin" in WORKER and "Access-Control-Allow-Credentials" in WORKER
assert 'Access-Control-Allow-Origin", "*"' not in WORKER
assert "Cache-Control" in WORKER and "no-store" in WORKER
assert "body.keys" in WORKER and "RSASSA-PKCS1-v1_5" in WORKER
assert "private family originals use R2" in WORKER and "fail closed" in WORKER
assert "GOOGLE_OAUTH_CLIENT_ID" in CONFIG
assert "wrangler-action@v4" in (ROOT / ".github/workflows/deploy-cloudflare-worker.yml").read_text(encoding="utf-8")
assert "googleConfigured: Boolean(env.GOOGLE_OAUTH_CLIENT_ID)" in WORKER
assert "allowedEmails(env)" not in WORKER
FAMILY = (ROOT / "cloudflare/worker/src/family-cloud.js").read_text(encoding="utf-8")
FAMILY_UI = (ROOT / "assets/js/family-cloud.js").read_text(encoding="utf-8")
REGISTRY = (ROOT / "CORE/registries/storage_target_registry.json").read_text(encoding="utf-8")
for token in ("handleFamilyCloud", "familyCloudPath", "archiveConfigured", "familyAccessConfigured"):
    assert token in WORKER, f"R2 Worker route/config contract missing: {token}"
for token in ("CF-Access-Jwt-Assertion", "CF_ACCESS_TEAM_DOMAIN", "CF_ACCESS_AUD", "requireFamilyIdentity", "familyAccessLoginUrl"):
    assert token in WORKER, f"Cloudflare Access auth contract missing: {token}"
for token in ("FAMILY_ARCHIVE", "ALLOWED_EMAILS", "familyAllowed", "/api/archive/items", "/api/archive/upload", "/api/archive/content/", "/api/walks", "MAX_UPLOAD_BYTES", "MAX_ARCHIVE_BYTES", "bucket.head", "parseRange"):
    assert token in FAMILY, f"Private R2 archive contract missing: {token}"
for token in ("data-family-cloud", "familyAccessLoginUrl", "credentials: \"include\"", "/api/archive/upload", "/api/walks", "R2"):
    assert token in FAMILY_UI, f"Family cloud browser contract missing: {token}"
assert "sessionStorage" not in FAMILY_UI and "localStorage" not in FAMILY_UI, "Cloudflare Access session must not be persisted by the browser client"
assert "komarova_core_privat" in REGISTRY and "uploads_allowed" in REGISTRY and "false" in REGISTRY
assert "family-cloud.js" in MEDIA and "data-family-cloud" in MEDIA
WALKS = (ROOT / "walks-module/index.md").read_text(encoding="utf-8")
assert "family-cloud.js" in WALKS and "data-wc-save" in WALKS and "data-family-cloud" in WALKS
