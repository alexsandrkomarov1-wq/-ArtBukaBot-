from pathlib import Path
import sys
root = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
page = root / "workspace" / "index.html"
assets = root / "assets"
required = [page, assets / "css/kc-workspace.css", assets / "js/kc-workspace.js", assets / "js/kc-link-routing.js", assets / "icons/ira-komarova-180.png", assets / "icons/ira-komarova-192.png", assets / "icons/komarova-core-media-180.png", assets / "icons/komarova-core-media-192.png"]
for path in required:
    if not path.is_file() or path.stat().st_size == 0:
        raise SystemExit(f"Workspace output missing or empty: {path}")
html = page.read_text(encoding="utf-8")
for panel in ("library", "desk", "media"):
    if f'data-kc-workspace-frame="{panel}"' not in html:
        raise SystemExit(f"Missing workspace frame: {panel}")
if html.count("data-kc-workspace-frame=") != 3:
    raise SystemExit("Workspace must have exactly three panels")
if "sessionStorage" not in (assets / "js/kc-workspace.js").read_text(encoding="utf-8"):
    raise SystemExit("Panel session persistence is missing")
if "kc:external-navigation" not in (assets / "js/kc-link-routing.js").read_text(encoding="utf-8"):
    raise SystemExit("In-app external navigation handoff is missing")
print("Three-pane workspace and Android/PWA icon contract: OK (3 panels, state, routing, 4 required icons)")
