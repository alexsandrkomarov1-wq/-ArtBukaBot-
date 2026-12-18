#!/usr/bin/env bash
set -euo pipefail

# Cloudflare Workers Builds supplies these values for the exact Git commit.
# No user-created CLOUDFLARE_API_TOKEN is stored in GitHub Actions.
if [[ "${WORKERS_CI:-}" != "1" ]]; then
  echo "This deployment must run inside Cloudflare Workers Builds." >&2
  exit 1
fi

if [[ "${WORKERS_CI_BRANCH:-}" != "main" ]]; then
  echo "Production deployment is restricted to the main branch." >&2
  exit 1
fi

release_sha="${WORKERS_CI_COMMIT_SHA:-}"
if [[ ! "$release_sha" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Cloudflare Workers Builds did not provide a valid commit SHA." >&2
  exit 1
fi

npx --yes wrangler@4 deploy \
  --config cloudflare/worker/wrangler.toml \
  --var "KCORE_RELEASE_SHA:$release_sha"
