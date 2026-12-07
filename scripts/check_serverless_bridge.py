from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
WORKER=(ROOT/"cloudflare/worker/src/index.js").read_text(encoding="utf-8")
ARCHIVE=(ROOT/"cloudflare/worker/src/family-cloud.js").read_text(encoding="utf-8")
CONFIG=(ROOT/"cloudflare/worker/wrangler.toml").read_text(encoding="utf-8")
DOC=(ROOT/"docs/serverless-bridge-architecture.md").read_text(encoding="utf-8")
DEPLOY=(ROOT/".github/workflows/deploy-cloudflare-worker.yml").read_text(encoding="utf-8")
TELEGRAM=(ROOT/"cloudflare/worker/src/telegram.js").read_text(encoding="utf-8")
for route in ('url.pathname === "/health"','url.pathname === "/api/ai/chat"','url.pathname === "/api/drive/files"','url.pathname === "/api/drive/folders"','url.pathname === "/api/drive/upload"','url.pathname === "/api/telegram/send"','url.pathname === "/api/telegram/upload"'):
    assert route in WORKER,f"Missing optional Worker route: {route}"
for route in ("/api/archive/items","/api/archive/upload","/api/walks"):
    assert route in ARCHIVE,f"Missing family cloud route: {route}"
assert "contentMatch" in ARCHIVE
assert "oauth2/v3/certs" in WORKER and "openidconnect.googleapis.com/v1/userinfo" in WORKER
assert "crypto.subtle.verify" in WORKER and "claims.aud === env.GOOGLE_OAUTH_CLIENT_ID" in WORKER
assert "allowedEmails(env).includes(String(claims.email).toLowerCase())" in WORKER
assert "ALLOWED_EMAILS" in WORKER and "GOOGLE_OAUTH_CLIENT_ID" in WORKER
assert "env.AI.run" in WORKER and "Cloudflare Workers AI" in WORKER
assert "MAX_UPLOAD_BYTES = 95 * 1024 * 1024" in ARCHIVE
assert "MAX_ARCHIVE_BYTES = 9 * 1024 * 1024 * 1024" in ARCHIVE
assert "bucket.put(" in ARCHIVE and "bucket.list(" in ARCHIVE and "bucket.get(" in ARCHIVE
assert 'storageClass:"Standard"' in ARCHIVE
assert "Accept-Ranges" in ARCHIVE and "Content-Range" in ARCHIVE
assert "Family originals persist in private R2" in WORKER
assert "[[r2_buckets]]" in CONFIG and 'binding = "FAMILY_ARCHIVE"' in CONFIG
assert 'bucket_name = "komarova-core-family-archive"' in CONFIG
assert 'name = "artbukabot"' in CONFIG
assert "TELEGRAM_BOT_TOKEN" in TELEGRAM and "TELEGRAM_CHAT_ID" in TELEGRAM
assert "sendMessage" in TELEGRAM and "sendDocument" in TELEGRAM
assert "ALLOWED_ORIGINS" in WORKER and "Access-Control-Allow-Origin" in WORKER
assert 'Access-Control-Allow-Origin", "*"' not in WORKER
assert "Cache-Control" in WORKER and "no-store" in WORKER
assert "family files" in DOC.lower() or "семейные файлы" in DOC.lower()
assert "binding = \"AI\"" in CONFIG
assert "wrangler-action@v4" in DEPLOY
assert "GOOGLE_OAUTH_CLIENT_ID" in DEPLOY and "ALLOWED_EMAILS" in DEPLOY
print("Cloud backend contract passed: R2 private media, shared family identity, cloud walks, optional AI/Drive/Telegram and exact-origin CORS.")
