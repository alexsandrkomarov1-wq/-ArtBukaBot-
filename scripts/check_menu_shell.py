from pathlib import Path
import sys

root = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
pages = [root / "index.html", root / "media" / "index.html"]
for page in pages:
    if not page.is_file():
        raise SystemExit(f"Required page missing: {page}")
    html = page.read_text(encoding="utf-8")
    start = html.find('<div class="kc-menu-root">')
    end = html.find('<div class="family-helper"', start)
    if start < 0 or end < 0:
        raise SystemExit(f"Navigation shell boundaries missing: {page}")
    menu = html[start:end]
    if menu.count("<aside ") != 1 or menu.count("</aside>") != 1:
        raise SystemExit(f"Navigation drawer markup is unbalanced: {page}")
    if menu.count("data-kc-menu-empty") != 1:
        raise SystemExit(f"Expected one navigation empty-state element: {page}")
    drawer_start = menu.find("data-kc-menu-drawer")
    drawer_end = menu.find("</aside>", drawer_start)
    helper = menu.find("data-family-helper-open")
    if drawer_start < 0 or helper < drawer_start or helper > drawer_end:
        raise SystemExit(f"Family helper must be inside the navigation drawer: {page}")
    if page == root / "index.html" and 'href="/-ArtBukaBot-/media/"' not in html:
        raise SystemExit("Home page is missing the GitHub Pages media destination")
print("Navigation shell: balanced drawer, one empty state, family helper inside drawer, media route present.")
