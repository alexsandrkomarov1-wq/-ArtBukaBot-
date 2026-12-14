#!/usr/bin/env bash
set -euo pipefail

cd /workspaces/${RepositoryName:-$(basename "$PWD")}

python -m pip install --upgrade pip
python -m pip install -r requirements-dev.txt

gem install bundler --no-document
bundle config set path vendor/bundle
bundle install

mkdir -p "$HOME/.komarova_core"
echo "KOMAROVA_CORE workspace dependencies installed."
