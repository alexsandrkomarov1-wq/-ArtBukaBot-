#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."

python3 -m pip install Pillow
python3 scripts/generate_pwa_icons.py
JEKYLL_BASEURL="/-ArtBukaBot-" bash scripts/build-site.sh

test -s _site/index.html
test -s _site/media/index.html
test -s _site/assets/icons/icon-192.png
echo "Cloudflare Workers Builds site artifact is ready."
