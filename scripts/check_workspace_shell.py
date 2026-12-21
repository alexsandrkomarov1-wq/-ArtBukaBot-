from pathlib import Path
import re
import sys
root = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
page = root / "workspace" / "index.html"
family_page = root / "family-board" / "index.html"
journalism_page = root / "journalism" / "index.html"
assets = root / "assets"
assistant_script = assets / "js/assistant-floating-panel.js"
required = [page, family_page, journalism_page, assistant_script, assets / "css/kc-workspace.css", assets / "js/kc-workspace.js", assets / "js/kc-workspace-interaction.js", assets / "js/kc-link-routing.js", assets / "icons/ira-komarova-180.png", assets / "icons/ira-komarova-192.png", assets / "icons/komarova-core-media-180.png", assets / "icons/komarova-core-media-192.png", assets / "images/ira-board-portrait.webp"]
for path in required:
    if not path.is_file() or path.stat().st_size == 0:
        raise SystemExit(f"Workspace output missing or empty: {path}")
html = page.read_text(encoding="utf-8")
family_html = family_page.read_text(encoding="utf-8")
service_worker = (root / "service-worker.js").read_text(encoding="utf-8")
journalism_html = journalism_page.read_text(encoding="utf-8")
for target, source in ((page, html), (family_page, family_html), (journalism_page, journalism_html)):
    if "assistant-floating-panel.js" not in source:
        raise SystemExit(f"Floating Ira assistant is not connected on: {target}")
if 'class="fb-ira-watermark"' not in family_html or "ira-board-portrait.webp" not in family_html:
    raise SystemExit("Translucent Ira portrait is missing from the family boards")
board_css = (assets / "css/family-board.css").read_text(encoding="utf-8")
if ".fb-ira-watermark" not in board_css or "pointer-events:none" not in board_css or "opacity:.24" not in board_css:
    raise SystemExit("Family-board portrait must remain translucent and non-interactive")
if not re.search(r"komarova-core-offline-v\\d+", service_worker) or "/assets/images/ira-board-portrait.webp" not in service_worker or "/assistant/" not in service_worker or "/assets/js/live-assistant.js" not in service_worker or "/assets/js/assistant-floating-panel.js" not in service_worker:
    raise SystemExit("Offline cache must refresh and precache the translucent family-board portrait")
if '<section class="journalism-ira"' in journalism_html or '<a class="journalism-ira__portrait"' in journalism_html:
    raise SystemExit("A permanent assistant portrait must not appear in the journalism workspace")
if "kc-ira-launcher" not in (assets / "js/assistant-floating-panel.js").read_text(encoding="utf-8"):
    raise SystemExit("Compact global assistant launcher is missing")
for panel in ("library", "desk", "media"):
    if f'data-kc-workspace-pane="{panel}"' not in html:
        raise SystemExit(f"Missing native workspace: {panel}")
for tool in ("kc-library-files", "kc-library-search", "kc-library-device-folder", "kc-desk-note-save", "kc-desk-task-form", "kc-desk-task-status", "kc-workspace-reset-layout", "kc-workspace-media-files", "kc-workspace-media-stage"):
    if tool not in html:
        raise SystemExit(f"Missing workspace tool: {tool}")
if "<iframe" in html or "data-kc-workspace-frame=" in html:
    raise SystemExit("Workspace must use native tool panels, not copied embedded pages")
js = (assets / "js/kc-workspace.js").read_text(encoding="utf-8")
for token in ("localStorage", "indexedDB", "showDirectoryPicker", "KCWorkspaceInteraction.bindSurface", "kc-desk-task-form", "kc-desk-task-status", "kc-workspace-media-prev"):
    if token not in js:
        raise SystemExit(f"Workspace behavior missing: {token}")
print("Three native workspace panels, compact global launcher, translucent non-interactive family-board portrait, and no permanent journalism portrait verified.")
