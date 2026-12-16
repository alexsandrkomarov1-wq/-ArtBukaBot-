from __future__ import annotations
import re
import sys
from pathlib import Path
def main():
    root=Path(sys.argv[1] if len(sys.argv)>1 else "_site").resolve()
    page=root/"index.html"
    if not page.is_file():
        print("ERROR: generated homepage index.html is missing")
        return 1
    content=page.read_text(encoding="utf-8")
    errors=[]
    if '<h1 id="kc-home-title">Ира Комарова</h1>' not in content: errors.append("current Ira Komarova title is missing")
    if 'class="kc-home-scene"' not in content: errors.append("family homepage hero scene is missing")
    gallery=content.partition('class="kc-family-gallery"')[2].partition("</div>")[0]
    count=gallery.count("<figure")
    if count!=6: errors.append(f"expected six family photos, found {count}")
    for stale in ("kc-home-card","Единое пространство семейной памяти","С днём рождения, Ира","3 декабря 2026","Главная открытка","data-birthday-player"):
        if stale in content: errors.append(f"obsolete homepage contract/content remains: {stale}")
    menu=content.partition('<nav class="kc-menu-list"')[2].partition("</nav>")[0]
    if not menu or "Медиатека" not in menu or "Путешествия" not in menu: errors.append("main navigation is missing")
    if "data-kc-menu-toggle" not in content or "data-kc-menu-close" not in content: errors.append("menu toggle/close controls are missing")
    if "kc-cascade-menu.js" in content: errors.append("duplicate legacy cascade controller is still loaded")
    if "kc-menu-group-links" not in content: errors.append("cascading submenu containers are missing")
    base=Path(__file__).resolve().parents[1]
    controller=(base/"assets/js/assistant-menu.js").read_text(encoding="utf-8")
    if "kc-menu-group-toggle" not in controller or "aria-expanded" not in controller: errors.append("shared click-driven submenu controller is missing")
    menu_js=(base/"assets/js/assistant-menu.js").read_text(encoding="utf-8")
    if "pointerleave" in menu_js or "pointerenter" in menu_js: errors.append("menu must not react to pointer enter/leave")
    panels=(base/"assets/js/kc-contextual-panels.js").read_text(encoding="utf-8")
    if "pointerleave" in panels or "focusout" in panels: errors.append("context panels must close explicitly")
    if "setOpen(!drawer.classList.contains(\"is-open\"))" not in menu_js or 'event.key!=="Escape"' not in menu_js: errors.append("toggle/Escape menu behavior is missing")
    if "data-family-helper" not in content: errors.append("family helper is missing")
    if re.search(r'class="[^"]*(?:core-network-home|server-control-home)',content): errors.append("technical panels must not appear on homepage")
    if errors:
        print("HOMEPAGE CHECK FAILED")
        for error in errors: print("ERROR:",error)
        return 1
    print("PASS: current Ira Komarova homepage, six-photo mosaic and navigation verified.")
    return 0
if __name__=="__main__": raise SystemExit(main())
