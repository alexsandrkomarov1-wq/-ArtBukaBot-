from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORKER = (ROOT / "cloudflare/worker/src/index.js").read_text(encoding="utf-8")
CONFIG = (ROOT / "cloudflare/worker/wrangler.toml").read_text(encoding="utf-8")
DOC = (ROOT / "docs/serverless-bridge-architecture.md").read_text(encoding="utf-8")
RESILIENCE = (ROOT / "docs/platform-resilience-and-conflict-policy.md").read_text(encoding="utf-8")
MANIFEST = (ROOT / "CORE/registries/platform_client_manifest.json").read_text(encoding="utf-8")
MEDIA = (ROOT / "media.md").read_text(encoding="utf-8")
DRIVE_UI = (ROOT / "assets/js/media-google-drive.js").read_text(encoding="utf-8")
assert "nextPageToken" in DRIVE_UI and "params.set(\"pageToken\", pageToken)" in DRIVE_UI
TELEGRAM = (ROOT / "cloudflare/worker/src/telegram.js").read_text(encoding="utf-8")

for route in (
    'url.pathname === "/health"',
    'url.pathname === "/api/drive/config"',
    'url.pathname === "/api/drive/files"',
    'url.pathname === "/api/drive/folders"',
    'url.pathname === "/api/drive/upload/start"',
    'url.pathname === "/api/drive/upload/chunk"',
    'url.pathname === "/api/drive/upload/status"',
    'url.pathname === "/api/telegram/send"',
    'url.pathname === "/api/telegram/upload"',
):
    assert route in WORKER, f"Missing Worker route: {route}"

assert 'id="kc-drive-google-signin"' in MEDIA and 'id="kc-drive-upload-button"' in MEDIA
assert "media-google-drive.js" in MEDIA
FAMILY_BOARD = (ROOT / "family-board.md").read_text(encoding="utf-8")
assert "site.time | date" not in FAMILY_BOARD, "Build-time timestamps make Pages/Worker HTML non-reproducible"
assert "?v=20261226-family-board-map-1" in FAMILY_BOARD
LAYOUT = (ROOT / "_layouts/default.html").read_text(encoding="utf-8")
assert "accounts.google.com/gsi/client" in DRIVE_UI or "accounts.google.com/gsi/client" in LAYOUT or "google.accounts.id.initialize" in DRIVE_UI
for token in ("google.accounts.id.initialize", "google.accounts.oauth2.initTokenClient", "drive.file", "/api/drive/folders", "/api/drive/files", "/api/drive/upload/start", "/api/drive/upload/chunk", "/api/drive/upload/status", "Content-Range", "file.slice(start, end"):
    assert token in DRIVE_UI or token in WORKER, f"Google Drive UI/API contract missing: {token}"
assert "oauth2/v3/certs" in WORKER
assert "openidconnect.googleapis.com/v1/userinfo" in WORKER
assert "crypto.subtle.verify" in WORKER and "claims.aud === env.GOOGLE_OAUTH_CLIENT_ID" in WORKER
assert 'url.pathname === "/api/ai/config"' in WORKER
assert 'url.pathname === "/api/ai/chat"' in WORKER
assert "AI_API_KEY" in WORKER and "AI_ALLOWED_EMAILS" in WORKER
assert "OPENAI_API_KEY" in WORKER and "OPENAI_MODEL" in WORKER, "ChatGPT adapter must use its actual OpenAI secret and model variable"
assert 'provider: "openai"' in WORKER and 'endpoint: "https://api.openai.com/v1/chat/completions"' in WORKER
assert "gpt-4.1-mini" in WORKER
assert "AI_BASE_URL" in WORKER and "AI_MODEL" in WORKER
assert "aiOwnerAllowed(identity, env)" in WORKER
assert "Deliberately do not accept or forward browser conversation history" in WORKER
assert 'redirect: "error"' in WORKER
assert "env.AI.run" in WORKER
assert 'binding = "AI"' in CONFIG
assert "@cf/zai-org/glm-4.7-flash" in CONFIG
assert "drive.file" in DOC
assert "MAX_DRIVE_CHUNK_BYTES = 8 * 1024 * 1024" in WORKER
assert "readBoundedUploadChunk" in WORKER and "request.arrayBuffer()" not in WORKER
assert "MAX_UPLOAD_BYTES" not in WORKER
assert "bytes_attempted" in DRIVE_UI and "bytes_confirmed" in DRIVE_UI
assert "listTransfers" in DRIVE_UI and "Обновить учёт передачи" in DRIVE_UI
assert "drive_upload_completed" in DRIVE_UI and "verified_by_drive_completion" not in DRIVE_UI
CORE = (ROOT / "assets/js/core-module-runtime.js").read_text(encoding="utf-8")
assert "recordTransfer" in CORE and "kcore-network-transfer-ledger" in CORE
assert "bytes_retried" in CORE and "channel_source" in CORE
assert "TELEGRAM_BOT_TOKEN" in TELEGRAM and "TELEGRAM_CHAT_ID" in TELEGRAM
assert "TELEGRAM_ALLOWED_EMAILS" in WORKER and "telegramOwnerAllowed(identity, env)" in WORKER
assert "sendMessage" in TELEGRAM and "sendDocument" in TELEGRAM
assert "MAX_TELEGRAM_UPLOAD_BYTES = 10 * 1024 * 1024" in TELEGRAM
assert "ALLOWED_ORIGINS" in WORKER and "Access-Control-Allow-Origin" in WORKER
assert 'const pagesBasePath = "/-ArtBukaBot-"' in WORKER
assert 'url.pathname.startsWith(pagesBasePath + "/")' in WORKER
assert "return env.ASSETS.fetch(request);" in WORKER
assert 'fetchWorkerSiteFile("/release.json", request, env)' in WORKER
assert 'fetchWorkerSiteFile("/site-assets.sha256.json", request, env)' in WORKER
assert 'directory = "../../_site"' in CONFIG
assert 'binding = "ASSETS"' in CONFIG
assert "run_worker_first = true" in CONFIG
assert "fetchCanonicalSiteFile" not in WORKER
assert "CANONICAL_PAGES_ORIGIN" not in WORKER
assert 'Access-Control-Allow-Origin", "*"' not in WORKER
assert "Cache-Control" in WORKER and "no-store" in WORKER
assert "body.keys" in WORKER and "RSASSA-PKCS1-v1_5" in WORKER
assert "FAMILY_ARCHIVE" not in WORKER and "handleFamilyCloud" not in WORKER
assert "CF-Access-Jwt-Assertion" not in WORKER and "requireFamilyIdentity" not in WORKER
assert '[[r2_buckets]]' not in CONFIG and 'binding = "FAMILY_ARCHIVE"' not in CONFIG
assert 'archiveProvider: "google-drive"' in WORKER and 'r2Archive: "disabled"' in WORKER
assert "family-cloud.js" not in MEDIA and "data-family-cloud" not in MEDIA and "Cloudflare R2" not in MEDIA
assert "R2 family archive is retired" in CONFIG
assert "Cloudflare R2" in DOC and "выведен из целевой архитектуры" in DOC
assert "Google Drive" in DOC and "R2" in DOC
READINESS = (ROOT / "docs/family-cloud-auth-readiness.md").read_text(encoding="utf-8")
assert "Google Drive выбран основным семейным файловым хранилищем" in READINESS
assert "Cloudflare R2 выведен из проекта" in READINESS
assert "Cloudflare Access email one-time PIN remains the only approved candidate" not in READINESS
assert "Cloudflare R2 remains the selected future storage provider" not in READINESS
assert "SHA-256" in READINESS and "второго устройства" in READINESS
assert "/api/archive/" in WORKER and "Route retired" in WORKER
TRIGGER_POLICY = (ROOT / "docs/cloudflare-workers-build-trigger-policy.md").read_text(encoding="utf-8")
for token in ("Include paths:", "`*`", "Exclude paths:", "WORKERS_CI_COMMIT_SHA", "commit_sha", "runtime_sha", "asset_sha", "not yet confirmed"):
    assert token in TRIGGER_POLICY, f"Cloudflare Workers Build trigger policy missing: {token}"

DEPLOY_VERIFY = (ROOT / ".github/workflows/deploy-cloudflare-worker.yml").read_text(encoding="utf-8")
assert "workflow_run:" in DEPLOY_VERIFY and "Cloudflare Workers Builds" in DEPLOY_VERIFY
assert "github.event.workflow_run.head_sha" in DEPLOY_VERIFY
assert "health.ok !== true" in DEPLOY_VERIFY
assert "release.commit_sha !== expected" in DEPLOY_VERIFY
assert "release.runtime_sha !== expected" in DEPLOY_VERIFY
assert "release.asset_sha !== expected" in DEPLOY_VERIFY
assert 'import { WORKER_BUILD_SHA } from "./release-identity.generated.js"' in WORKER
assert "WORKER_BUILD_SHA" in WORKER and "env.KCORE_RELEASE_SHA" not in WORKER
assert "release-identity.generated.js" in (ROOT / "cloudflare/worker/build-site-for-workers-builds.sh").read_text(encoding="utf-8")
assert "runtimeSha === assetSha" in WORKER
assert "releaseIdentity:" in WORKER
assert "cancel-in-progress: false" in DEPLOY_VERIFY
for token in ("Проверить Windows", "window.komarovaUpdater.install()", "window.komarovaUpdater.onStatus(desktopStatus)", "Перезапустить и обновить"):
    assert token in DEPLOY_VERIFY, f"Windows updater smoke test missing current marker: {token}"
UPDATER_CHECK = (ROOT / "scripts/check_desktop_updater.cjs").read_text(encoding="utf-8")
assert "node scripts/check_desktop_updater.cjs" in DEPLOY_VERIFY
assert "preload exposes the updater bridge" in UPDATER_CHECK
assert "main process handles updater IPC" in UPDATER_CHECK
assert "Android updater checks permanent GitHub Releases" in UPDATER_CHECK
assert "real Electron runtime test checks the exposed bridge" in UPDATER_CHECK
assert "node desktop/scripts/test_updater_runtime.mjs" in (ROOT / ".github/workflows/platform-installers.yml").read_text(encoding="utf-8")
for token in ("Service Worker недоступен. Это окружение не поддерживает обновление PWA; Windows и Android обновляются отдельно.", "Сайт обновляется автоматически. Для установленной программы скачайте новую версию отдельно."):
    assert token in DEPLOY_VERIFY, f"Browser updater smoke test missing current marker: {token}"
assert "for attempt in $(seq 1 36)" in DEPLOY_VERIFY
assert "sleep 10" in DEPLOY_VERIFY
assert "Wait for the independent Cloudflare Worker build" in DEPLOY_VERIFY
WORKER_BUILD = (ROOT / "cloudflare/worker/build-site-for-workers-builds.sh").read_text(encoding="utf-8")
GEMFILE = (ROOT / "Gemfile").read_text(encoding="utf-8")
GEM_LOCK = (ROOT / "Gemfile.lock").read_text(encoding="utf-8")
assert 'gem "github-pages", "= 233"' in GEMFILE
assert 'ruby "3.4.11"' in GEMFILE
assert "github-pages (233)" in GEM_LOCK and "jekyll (3.10.0)" in GEM_LOCK
assert "ruby 3.4.11" in GEM_LOCK and "2.6.9" in GEM_LOCK
assert (ROOT / ".ruby-version").read_text(encoding="utf-8").strip() == "3.4.11"
assert (ROOT / ".python-version").read_text(encoding="utf-8").strip() == "3.12"
assert (ROOT / "cloudflare/worker/.ruby-version").read_text(encoding="utf-8").strip() == "3.4.11"
assert (ROOT / "cloudflare/worker/.python-version").read_text(encoding="utf-8").strip() == "3.12"
assert 'bundle _2.6.9_ check' in WORKER_BUILD
assert 'bundle _2.6.9_ exec jekyll build' in WORKER_BUILD
assert 'BUNDLE_FROZEN=true' in WORKER_BUILD
assert 'Pillow==13.0.0' in WORKER_BUILD
assert 'scripts/generate_pwa_icons.py' in WORKER_BUILD
BUILD_WRAPPER = (ROOT / "cloudflare/worker/build-site.sh").read_text(encoding="utf-8")
assert 'BASH_SOURCE[0]' in BUILD_WRAPPER and 'SCRIPT_DIR=' in BUILD_WRAPPER
assert 'test -s "$ROOT/Gemfile"' in BUILD_WRAPPER
assert 'import { WORKER_BUILD_SHA } from "./release-identity.generated.js"' in WORKER
assert "WORKER_BUILD_SHA" in WORKER and "env.KCORE_RELEASE_SHA" not in WORKER
assert 'WORKERS_CI_COMMIT_SHA' in WORKER_BUILD
assert 'WORKERS_CI_BRANCH' in WORKER_BUILD
assert 'src/release-identity.generated.js' in WORKER_BUILD
assert 'export const WORKER_BUILD_SHA' in WORKER_BUILD
assert 'Path("_site")' in WORKER_BUILD
assert "site_asset_parity.py --site-root ./_site --write" in WORKER_BUILD
assert "npx --yes wrangler@4 deploy --config cloudflare/worker/wrangler.toml" in (ROOT / "cloudflare/worker/deploy-from-workers-builds.sh").read_text(encoding="utf-8")
assert "Rebuild Worker-owned static site independently and compare with Pages artifact" in DEPLOY_VERIFY
assert 'pages != worker' in DEPLOY_VERIFY and 'site-assets.sha256.json' in DEPLOY_VERIFY
assert "bundler-cache: true" in (ROOT / ".github/workflows/pages-build.yml").read_text(encoding="utf-8")
assert "bundle exec jekyll build --source ./ --destination ./_site" in (ROOT / ".github/workflows/pages-build.yml").read_text(encoding="utf-8")
assert "python-version-file: .python-version" in (ROOT / ".github/workflows/pages-build.yml").read_text(encoding="utf-8")


for token in ("KCORE-RESILIENCE-001", "no_majority_overwrite", "offline_outbox", "QUARANTINED_PENDING_REVIEW", "google_drive_unavailable", "github_unavailable", "cloudflare_unavailable", "policy_document"):
    assert token in MANIFEST, f"Resilience manifest contract missing: {token}"
for token in ("Каждая подключённая платформа", "DETECTED", "QUARANTINED_PENDING_REVIEW", "SHA-256", "outbox", "read-back", "авторизации"):
    assert token in RESILIENCE, f"Resilience policy missing: {token}"

for token in ("Автоматическое резервное переключение", "заранее проверенная независимая резервная система", "устойчивый локальный outbox", "SHA-256", "split-brain", "второй облачный провайдер для семейных оригиналов сейчас не авторизован"):
    assert token in RESILIENCE, f"Automatic failover policy missing: {token}"
