#!/usr/bin/env bash
set -Eeuo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd -- "$SCRIPT_DIR/../.." && pwd)"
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

test -s cloudflare/worker/src/release-identity.generated.js
grep -Fq "export const WORKER_BUILD_SHA = \"$release_sha\";" cloudflare/worker/src/release-identity.generated.js
node --check cloudflare/worker/src/index.js
npx --yes wrangler@4 deploy --config cloudflare/worker/wrangler.toml
