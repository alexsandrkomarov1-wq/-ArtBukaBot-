#!/usr/bin/env bash
set -euo pipefail
if [[ "$(id -u)" -ne 0 ]]; then
  echo "Run with sudo: sudo bash backend/deploy/install-media-runtime.sh" >&2
  exit 1
fi
apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends python3-venv python3-dev build-essential ffmpeg clamav clamav-daemon ca-certificates
if ! id komarova >/dev/null 2>&1; then
  useradd --system --home /opt/komarova-core --shell /usr/sbin/nologin komarova
fi
usermod -aG clamav komarova
install -d -o komarova -g komarova -m 0750 /opt/komarova-core /var/lib/komarova-core/media
install -d -o root -g komarova -m 0750 /etc/komarova-core
if [[ ! -f /opt/komarova-core/requirements.txt ]]; then
  echo "Copy the reviewed repository release to /opt/komarova-core before running this installer." >&2
  exit 1
fi
python3 -m venv /opt/komarova-core/.venv
/opt/komarova-core/.venv/bin/python -m pip install --upgrade pip setuptools wheel
/opt/komarova-core/.venv/bin/python -m pip install -r /opt/komarova-core/requirements.txt
install -m 0644 /opt/komarova-core/backend/deploy/komarova-api.service /etc/systemd/system/komarova-api.service
install -m 0644 /opt/komarova-core/backend/deploy/komarova-media-worker.service /etc/systemd/system/komarova-media-worker.service
systemctl daemon-reload
systemctl enable --now clamav-freshclam clamav-daemon
echo "Installed Python dependencies, FFmpeg/FFprobe, ClamAV and systemd units. Configure /etc/komarova-core/backend.env, apply migrations, then start komarova-api and komarova-media-worker."
echo "Do not put real media, credentials, or the database URL in the Git checkout."
ffmpeg -version | head -n 1
ffprobe -version | head -n 1
clamdscan --version
