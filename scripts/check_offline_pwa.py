#!/usr/bin/env python3
"""Contract checks for the public offline-first PWA shell."""
from pathlib import Path
import json
import sys
import re

site = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
worker = site / "service-worker.js"
home = site / "index.html"
offline = site / "offline.html"
manifest = site / "manifest.webmanifest"

for path in (worker, home, offline, manifest):
    if not path.is_file():
        raise SystemExit(f"missing offline PWA output: {path}")

source = worker.read_text(encoding="utf-8")
installer = (site / "assets/js/pwa-install.js").read_text(encoding="utf-8")
if "isLocalPackage" not in installer or "navigator.serviceWorker.getRegistrations()" not in installer or "if (!isLocalPackage && \"serviceWorker\" in navigator" not in installer:
    raise SystemExit("local Windows package must unregister/skip PWA workers to avoid the network-offline fallback")
required = (
    'request.mode === "navigate"',
    'caches.match(request',
    'offline.html',
    'request.destination',
)
for marker in required:
    if marker not in source:
        raise SystemExit(f"offline worker contract missing: {marker}")

if '"/ira-art/"' not in source or '"/assets/js/ira-art-space.js"' not in source:
    raise SystemExit("offline app shell does not include Ira ART SPACE")

if 'KCORE_SKIP_WAITING' not in source or 'await self.skipWaiting();' in source:
    raise SystemExit("offline worker must wait for explicit user-approved update activation")

cache_version = re.search(r'const CACHE_NAME = "komarova-core-offline-v(\d+)";', source)
if not cache_version or int(cache_version.group(1)) < 73:
    raise SystemExit("offline worker cache version must be v73 or newer")
if "CORE_PAGES.slice" in source or "CORE_ASSETS.slice" in source:
    raise SystemExit("offline worker must precache the complete declared app shell")
if "const optionalPages = CORE_PAGES.filter(path =>" not in source or "Promise.allSettled([...optionalPages, ...CORE_ASSETS].map(cacheOne))" not in source:
    raise SystemExit("offline worker does not precache every optional declared core page and asset")
if "const cacheRequired = async path =>" not in source:
    raise SystemExit("offline worker does not have a required offline-shell cache step")
if 'await Promise.all([cacheRequired(scoped("/")), cacheRequired(scoped("/offline.html"))]);' not in source:
    raise SystemExit("offline worker may activate without both required HTML fallback pages cached")
if "Required offline shell page could not be cached" not in source:
    raise SystemExit("offline worker does not reject incomplete required shell caching")
if r"/\.(svg|png)$/i.test(url.pathname)" not in source:
    raise SystemExit("offline worker icon extension matcher is malformed")
if '"/install/"' not in source:
    raise SystemExit("offline app shell does not include Apple installation guide")
if '"/assets/css/media-readability.css"' not in source:
    raise SystemExit("offline app shell does not cache CORE MEDIA readability styles")
if '" /projects/"' in source or '"/projects/"' not in source:
    raise SystemExit("offline app shell does not include the public projects directory")

if "ignoreSearch: true" not in source:
    raise SystemExit("offline worker must match cached app-shell URLs with query strings")

# Versioned scripts/styles must prefer the network; ignoreSearch is fallback only.
asset_handler = source.split('const isShellAsset =', 1)[-1]
fresh_index = asset_handler.find("(await networkUpdate)")
cached_index = asset_handler.find("(await caches.match(request, { ignoreSearch: true }))")
if int(cache_version.group(1)) < 73:
    raise SystemExit("offline worker cache must be v73 or newer after the photo-avatar and home-fallback update")
if '"/assets/js/ira-avatar-3d.js"' not in source:
    raise SystemExit("offline worker does not precache the photo-based Ira avatar canvas renderer")
offline_page = offline.read_text(encoding="utf-8")
if "/assistant/" not in offline_page or "Повторить подключение" not in offline_page or "onclick=" in offline_page:
    raise SystemExit("offline screen must offer a safe retry and direct Ira link without inline scripts")
for technical in ("Cloudflare", "GitHub Actions", "локальная модель", "Google Drive"):
    if technical in offline_page:
        raise SystemExit(f"technical diagnostics must not appear on the family offline screen: {technical}")
fallback = source.split("const navigationFallback", 1)[-1].split("const cacheOne", 1)[0]
if fallback.find('caches.match(scoped("/"))') < 0 or fallback.find('caches.match(scoped("/"))') > fallback.find('caches.match(scoped("/offline.html"))'):
    raise SystemExit("home cache must be preferred before the generic offline screen")
if '"/assets/images/ira-board-portrait.webp"' not in source:
    raise SystemExit("offline worker does not precache the translucent family-board portrait")
if fresh_index < 0 or cached_index < 0 or fresh_index > cached_index:
    raise SystemExit("offline worker serves stale cached scripts before fresh network assets")
if not any(marker in source for marker in (
    'url.pathname.startsWith("/api/")',
    'url.pathname.includes("/api/")',
    "(api|auth|private|uploads)",
)):
    raise SystemExit("offline worker does not explicitly exclude private/API routes")

if '"/travel/"' not in source or '"/generations/"' not in source or '"/artbuk/"' not in source:
    raise SystemExit("offline app shell is missing a core family section")
if '"/assets/js/app-update.js"' not in source or '"/assets/css/app-update.css"' not in source:
    raise SystemExit("offline app shell does not cache the update notice")

manifest_data = json.loads(manifest.read_text(encoding="utf-8"))
scope = manifest_data.get("scope", "")
start_url = manifest_data.get("start_url", "")
if not scope.startswith("/") or not start_url.startswith(scope):
    raise SystemExit("PWA manifest scope does not contain its start URL")
if "const scopePath = new URL(self.registration.scope)" not in source or "const scoped = path => scopePath + path;" not in source:
    raise SystemExit("offline worker does not derive its cache paths from the active deployment scope")

print("Offline PWA contract: OK (shell + navigation fallback + scoped manifest)")
