#!/usr/bin/env bash
set -euo pipefail

cd /workspaces/${RepositoryName:-$(basename "$PWD")}

mkdir -p "$HOME/.komarova_core/private_media"
export DATABASE_URL="sqlite:////home/vscode/.komarova_core/komarova_core_dev.sqlite3"
export CORE_MEDIA_ROOT="$HOME/.komarova_core/private_media"
export CORE_JWT_SECRET="${CORE_JWT_SECRET:-$(openssl rand -hex 32)}"
export CORE_CORS_ORIGINS="${CORE_CORS_ORIGINS:-https://${CODESPACE_NAME}-4000.app.github.dev}"

python -m backend.app.migrate

if ! pgrep -af "uvicorn backend.app.main:app" >/dev/null; then
  nohup python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 \
    > "$HOME/.komarova_core/api.log" 2>&1 &
  echo $! > "$HOME/.komarova_core/api.pid"
fi

if ! pgrep -af "jekyll serve.*4000" >/dev/null; then
  nohup bundle exec jekyll serve --host 0.0.0.0 --port 4000 --baseurl "" --livereload \
    > "$HOME/.komarova_core/site.log" 2>&1 &
  echo $! > "$HOME/.komarova_core/site.pid"
fi

echo "KOMAROVA_CORE preview services started."
echo "Website: forwarded port 4000 (private)"
echo "API health: forwarded port 8000/health (private)"
echo "Logs: $HOME/.komarova_core/site.log and api.log"
