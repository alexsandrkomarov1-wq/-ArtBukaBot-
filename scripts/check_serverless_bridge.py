from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
WORKER = (ROOT / "cloudflare/worker/src/index.js").read_text(encoding="utf-8")
CONFIG = (ROOT / "cloudflare/worker/wrangler.toml").read_text(encoding="utf-8")
DOC = (ROOT / "docs/serverless-bridge-architecture.md").read_text(encoding="utf-8")
for route in [
    'url.pathname === "/health"',
    'url.pathname === "/api/ai/chat"',
    'url.pathname === "/api/drive/files"',
    'url.pathname === "/api/drive/folders"',
    'url.pathname === "/api/drive/upload"',
    'url.pathname === "/api/telegram/send"',
    'url.pathname === "/api/telegram/upload"',
    'url.pathname === "/api/archive/upload"',
    'url.pathname === "/api/archive/list"',
]:
    assert route in WORKER, f"Missing Worker route: {route}"
assert "oauth2/v3/certs" in WORKER
assert "openidconnect.googleapis.com/v1/userinfo" in WORKER
assert "crypto.subtle.verify" in WORKER and "claims.aud === env.GOOGLE_OAUTH_CLIENT_ID" in WORKER
assert "allowedEmails(env).includes(String(claims.email).toLowerCase())" in WORKER
assert "env.AI.run" in WORKER and "Cloudflare Workers AI" in WORKER
assert "drive.file" in DOC
assert "MAX_UPLOAD_BYTES = 10 * 1024 * 1024" in WORKER
assert "MAX_ARCHIVE_UPLOAD_BYTES = 10 * 1024 * 1024" in WORKER
assert "env.FAMILY_ARCHIVE.put" in WORKER and "env.FAMILY_ARCHIVE.get" in WORKER
assert "R2 read-back integrity check failed" in WORKER
assert "binding = \"FAMILY_ARCHIVE\"" in CONFIG
assert "bucket_name = \"komarova-core-family-archive\"" in CONFIG
TELEGRAM = (ROOT / "cloudflare/worker/src/telegram.js").read_text(encoding="utf-8")
assert "TELEGRAM_BOT_TOKEN" in TELEGRAM and "TELEGRAM_CHAT_ID" in TELEGRAM
assert "sendMessage" in TELEGRAM and "sendDocument" in TELEGRAM
assert "MAX_TELEGRAM_UPLOAD_BYTES = 10 * 1024 * 1024" in TELEGRAM
assert "ALLOWED_ORIGINS" in WORKER and "Access-Control-Allow-Origin" in WORKER
assert 'Access-Control-Allow-Origin", "*"' not in WORKER
assert "Cache-Control" in WORKER and "no-store" in WORKER
assert "family files" in WORKER
assert "binding = \"AI\"" in CONFIG
assert "GOOGLE_OAUTH_CLIENT_ID" in CONFIG
assert "ALLOWED_EMAILS" in CONFIG
assert "wrangler-action@v4" in (ROOT / ".github/workflows/deploy-cloudflare-worker.yml").read_text(encoding="utf-8")
print("Serverless bridge contract passed: Google identity allowlist, private R2 upload/list/download with SHA-256 read-back, Cloudflare AI, optional Drive and Telegram, and exact-origin CORS.")
