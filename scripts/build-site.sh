#!/usr/bin/env bash
set -Eeuo pipefail
cd "$(dirname "$0")/.."
export JEKYLL_ENV="${JEKYLL_ENV:-production}"
BASEURL="${JEKYLL_BASEURL:-}"
echo "Installing Ruby dependencies from Gemfile..."
bundle install --jobs 4 --retry 3
echo "Building Jekyll site with baseurl: ${BASEURL:-<empty>}"
bundle exec jekyll build --baseurl "$BASEURL"
test -s _site/index.html
test -s _site/media/index.html
echo "Jekyll build completed: _site/"
