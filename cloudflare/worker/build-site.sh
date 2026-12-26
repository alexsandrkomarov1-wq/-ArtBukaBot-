#!/usr/bin/env bash
set -Eeuo pipefail

# Cloudflare Workers Builds enters this directory as its configured root.
# Build only the Worker runtime. Static UI is served from the canonical
# GitHub Pages artifact; never run a second Jekyll site build here.
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
exec bash "$ROOT/cloudflare/worker/build-site-for-workers-builds.sh"
