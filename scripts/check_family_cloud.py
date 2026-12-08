from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
WORKER=(ROOT/"cloudflare/worker/src/index.js").read_text(encoding="utf-8")
ARCHIVE=(ROOT/"cloudflare/worker/src/family-cloud.js").read_text(encoding="utf-8")
CONFIG=(ROOT/"cloudflare/worker/wrangler.toml").read_text(encoding="utf-8")
DEPLOY=(ROOT/".github/workflows/deploy-cloudflare-worker.yml").read_text(encoding="utf-8")
MEDIA=(ROOT/"media.md").read_text(encoding="utf-8")
WALKS=(ROOT/"walks-module/index.md").read_text(encoding="utf-8")
CLIENT=(ROOT/"assets/js/family-cloud.js").read_text(encoding="utf-8")
assert 'import { handleFamilyCloud } from "./family-cloud.js"' in WORKER
assert "handleFamilyCloud(request, env, url, identity, headers)" in WORKER
assert '"GET", "POST", "PUT"' in WORKER
assert '"Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS"' in WORKER
for route in ('/api/archive/items','/api/archive/upload','/api/walks'):
    assert route in ARCHIVE, f"Missing family cloud route: {route}"
assert 'contentMatch' in ARCHIVE, 'Missing authenticated media streaming route'
for token in ("FAMILY_ARCHIVE","bucket.put(","bucket.list(","bucket.get(","Accept-Ranges","Content-Range","ALLOWED_EMAILS"):
    assert token in ARCHIVE or token in WORKER, f"Missing R2/auth contract: {token}"
assert 'name = "artbukabot"' in CONFIG
assert "[[r2_buckets]]" in CONFIG
assert 'binding = "FAMILY_ARCHIVE"' in CONFIG
assert 'bucket_name = "komarova-core-family-archive"' in CONFIG
assert "data-family-cloud" in MEDIA and "data-fc-upload" in MEDIA and "data-fc-migrate-gallery" in MEDIA
assert "drive.google.com" not in MEDIA, "The active archive UI must not send users to Google Drive"
assert "data-family-cloud" in WALKS and "data-wc-save" in WALKS
assert "google.accounts.id.initialize" in CLIENT and "sessionStorage" in CLIENT
assert "data-fc-migrate-gallery" in CLIENT and "gallery?.dataset.galleryPhotos" in CLIENT
assert r"const match=/^bytes=(\d*)-(\d*)$/" in ARCHIVE
assert r"const contentMatch=/^\/api\/archive\/content\/" in ARCHIVE
assert r"const walkMatch=/^\/api\/walks\/" in ARCHIVE
assert "googleClientId" in WORKER and "archiveConfigured" in WORKER
assert 'storageClass:"Standard"' in ARCHIVE
assert "Require production credentials" in DEPLOY
assert "wrangler r2 bucket create komarova-core-family-archive" in DEPLOY
assert "GOOGLE_OAUTH_CLIENT_ID" in DEPLOY and "ALLOWED_EMAILS" in DEPLOY
assert (ROOT/"assets/css/family-cloud.css").is_file()
print("Family cloud contract: OK")
