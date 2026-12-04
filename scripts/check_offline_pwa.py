#!/usr/bin/env python3
"""Contract checks for the public offline-first PWA shell."""
from pathlib import Path
import sys

site = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
worker = site / "service-worker.js"
home = site / "index.html"
offline = site / "offline.html"
manifest = site / "manifest.webmanifest"

for path in (worker, home, offline, manifest):
    if not path.is_file():
        raise SystemExit(f"missing offline PWA output: {path}")

source = worker.read_text(encoding="utf-8")
required = (
    'request.mode === "navigate"',
    'caches.match(request)',
    'offline.html',
    'request.destination',
    'Never cache API responses',
)
for marker in required:
    if marker not in source:
        raise SystemExit(f"offline worker contract missing: {marker}")

manifest_text = manifest.read_text(encoding="utf-8")
if '"/-ArtBukaBot-/"' not in manifest_text or '"scope"' not in manifest_text:
    raise SystemExit("PWA manifest scope does not match the service-worker base path")

print("Offline PWA contract: OK (shell + navigation fallback + scoped manifest)")
