#!/usr/bin/env bash
set -Eeuo pipefail

# Optional explicit deploy entry point. Build embeds the same SHA in the
# static release manifest and the Worker runtime module.
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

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

test -s _site/release.json
test -s cloudflare/worker/src/release-identity.generated.js
asset_sha="$(python3 -c 'import json; print(json.load(open("_site/release.json", encoding="utf-8")).get("commit_sha", ""))')"
if [[ "$asset_sha" != "$release_sha" ]] || ! grep -Fq "WORKER_BUILD_SHA = \"$release_sha\"" cloudflare/worker/src/release-identity.generated.js; then
  echo "Worker runtime module and static assets do not match the Cloudflare build commit." >&2
  exit 1
fi

npx --yes wrangler@4 deploy --config cloudflare/worker/wrangler.toml
