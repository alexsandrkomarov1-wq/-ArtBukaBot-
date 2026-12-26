#!/usr/bin/env bash
set -Eeuo pipefail

# Cloudflare Workers Builds enters this directory as its configured root.
# Build an independent Jekyll site and Worker runtime. Never fetch Pages as
# the source of static HTML, CSS, JavaScript, or image assets.
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
exec bash "$ROOT/cloudflare/worker/build-site-for-workers-builds.sh"
