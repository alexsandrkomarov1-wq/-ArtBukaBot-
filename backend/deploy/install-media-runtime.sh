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
systemctl enable --now clamav-freshclam clamav-daemon
echo "Installed FFmpeg/FFprobe and ClamAV. Copy the reviewed backend release to /opt/komarova-core, create a venv, install requirements.txt, configure secrets in /etc/komarova-core/backend.env, then install the systemd units."
echo "Do not put real media, credentials, or the database URL in the Git checkout."
ffmpeg -version | head -n 1
ffprobe -version | head -n 1
clamdscan --version
