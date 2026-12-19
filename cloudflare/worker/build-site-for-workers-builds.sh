#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."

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
echo "Cloudflare Workers Builds artifact passed shared release, status dashboard, update control and Worker runtime checks."
