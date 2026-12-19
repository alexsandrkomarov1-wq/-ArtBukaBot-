#!/usr/bin/env bash
set -Eeuo pipefail

# Cloudflare Workers Builds enters this directory as its configured root.
# Keep the Worker build independent from GitHub Pages and use the exact
# WORKERS_CI_COMMIT_SHA supplied by Cloudflare for this build.
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
exec bash "$ROOT/cloudflare/worker/build-site-for-workers-builds.sh"
