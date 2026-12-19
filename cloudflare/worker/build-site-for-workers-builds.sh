#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."

# Workers Builds injects the exact Git commit being built. Embed it into the
# same static asset bundle that the Worker will publish and serve.
release_sha="${WORKERS_CI_COMMIT_SHA:-}"
if [[ ! "$release_sha" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Workers Builds did not provide a valid WORKERS_CI_COMMIT_SHA." >&2
  exit 1
fi
if [[ "${WORKERS_CI_BRANCH:-}" != "main" ]]; then
  echo "Production static assets may only be built from main." >&2
  exit 1
fi

python3 -m pip install Pillow
python3 scripts/generate_pwa_icons.py
JEKYLL_BASEURL="/-ArtBukaBot-" bash scripts/build-site.sh

test -s _site/index.html
test -s _site/media/index.html
test -s _site/assets/icons/ira-komarova-192.png
test -s _site/assets/icons/komarova-core-media-192.png
test -s _site/status/index.html
grep -Fq "status-dashboard.js" _site/status/index.html
test -s _site/assets/js/status-dashboard.js
node --check assets/js/status-dashboard.js
node --check assets/js/app-update.js
node --check cloudflare/worker/src/index.js

python3 - "$release_sha" <<'PY'
import json
import sys
from pathlib import Path
release = {
    "project_uid": "KCORE-7F3A6B2E-2026-0001",
    "commit_sha": sys.argv[1],
    "artifact": "cloudflare-worker-shared-site",
}
Path("_site/release.json").write_text(
    json.dumps(release, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)

# Embed the same commit identity in the Worker bundle. The default Wrangler
# deploy command then publishes runtime code and static assets as one version.
Path("cloudflare/worker/src/release-identity.generated.js").write_text(
    'export const WORKER_BUILD_SHA = "' + sys.argv[1] + '";\\n',
    encoding="utf-8",
)
PY
test "$(python3 -c 'import json; print(json.load(open("_site/release.json"))["commit_sha"])')" = "$release_sha"
grep -Fq "WORKER_BUILD_SHA = \"$release_sha\"" cloudflare/worker/src/release-identity.generated.js
echo "Cloudflare Workers Builds artifact includes the exact main SHA in the shared static site bundle: $release_sha"
