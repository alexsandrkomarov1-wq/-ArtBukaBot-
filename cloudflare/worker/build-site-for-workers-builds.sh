#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."

# Workers Builds supplies these values to both the build and deploy commands.
release_sha="${WORKERS_CI_COMMIT_SHA:-}"
if [[ "${WORKERS_CI:-}" != "1" ]]; then
  echo "This build must run inside Cloudflare Workers Builds." >&2
  exit 1
fi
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
import re
import sys
from pathlib import Path

release_sha = sys.argv[1]
release = {
    "project_uid": "KCORE-7F3A6B2E-2026-0001",
    "commit_sha": release_sha,
    "artifact": "cloudflare-worker-shared-site",
}
Path("_site/release.json").write_text(
    json.dumps(release, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)
Path("cloudflare/worker/src/release-identity.generated.js").write_text(
    'export const WORKER_BUILD_SHA = "' + release_sha + '";\n',
    encoding="utf-8",
)

# Workers Builds runs build and deploy commands in the same CI workspace.
# The dashboard currently deploys with plain npx wrangler deploy, so inject
# the exact build SHA into Wrangler runtime vars before that command runs.
config_path = Path("cloudflare/worker/wrangler.toml")
config = config_path.read_text(encoding="utf-8")
pattern = r'(?m)^KCORE_RELEASE_SHA = "[^"]+"$'
replacement = f'KCORE_RELEASE_SHA = "{release_sha}"'
config, replacements = re.subn(pattern, replacement, config)
if replacements != 1:
    raise SystemExit(
        "Expected exactly one KCORE_RELEASE_SHA entry in wrangler.toml; "
        f"found {replacements}. Refusing to deploy without an exact runtime identity."
    )
config_path.write_text(config, encoding="utf-8")

written_release = json.loads(Path("_site/release.json").read_text(encoding="utf-8"))
if written_release.get("commit_sha") != release_sha:
    raise SystemExit("Generated Worker release.json does not match the build commit.")
if f'KCORE_RELEASE_SHA = "{release_sha}"' not in config_path.read_text(encoding="utf-8"):
    raise SystemExit("Generated Wrangler runtime SHA does not match the build commit.")
PY

test "$(python3 -c 'import json; print(json.load(open("_site/release.json", encoding="utf-8"))["commit_sha"])')" = "$release_sha"
grep -Fq "KCORE_RELEASE_SHA = \"$release_sha\"" cloudflare/worker/wrangler.toml
node --check cloudflare/worker/src/release-identity.generated.js
echo "Cloudflare Worker build prepared both asset and runtime identity for commit: $release_sha"
