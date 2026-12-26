#!/usr/bin/env bash
set -Eeuo pipefail

# Workers Builds runs this command from the configured /cloudflare/worker root.
# Resolve this file's absolute location so the same wrapper also works when
# invoked from the repository root during local verification.
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd -- "$SCRIPT_DIR/../.." && pwd)"
test -s "$ROOT/Gemfile"
test -s "$ROOT/.ruby-version"
exec bash "$ROOT/cloudflare/worker/build-site-for-workers-builds.sh"
