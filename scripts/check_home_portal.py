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
    if 'id="kc-home-title"' not in content or 'class="kc-home-hero"' not in content or "KOMAROVA_CORE" not in content or "Family Digital Platform" not in content or 'data-i18n="hero.cta"' not in content: errors.append("KOMAROVA_CORE family platform hero is missing")
    if 'class="kc-memory-hero__ira"' not in content: errors.append("Ira companion portrait is missing from the homepage hero")
    gallery=content.partition('class="kc-family-gallery"')[2].partition("</div>")[0]
    count=gallery.count("<figure")
    if count!=7: errors.append(f"expected seven family photos, found {count}")
    for stale in ("kc-home-card","Единое пространство семейной памяти","С днём рождения, Ира","3 декабря 2026","Главная открытка","data-birthday-player"):
        if stale in content: errors.append(f"obsolete homepage contract/content remains: {stale}")
    menu=content.partition('<div class="kc-menu-root">')[2].partition('<div class="family-helper"')[0]
    if not menu or 'data-kc-nav-screen="1"' not in menu or 'data-kc-nav-screen="2"' not in menu or 'data-kc-nav-screen="3"' not in menu: errors.append("three-screen workspace navigation is missing")
    if "data-kc-menu-toggle" not in content or "data-kc-menu-close" not in content: errors.append("menu toggle/close controls are missing")
    if "kc-cascade-menu.js" in content: errors.append("duplicate legacy cascade controller is still loaded")
    base=Path(__file__).resolve().parents[1]
    menu_js=(base/"assets/js/assistant-menu.js").read_text(encoding="utf-8")
    if "data-kc-nav-spaces" not in menu_js or "data-kc-nav-sections" not in menu_js or "data-kc-nav-tools" not in menu_js: errors.append("three-screen workspace/section/tool controller is missing")
    if "pointerleave" in menu_js or "pointerenter" in menu_js: errors.append("menu must not react to pointer enter/leave")
    panels=(base/"assets/js/kc-contextual-panels.js").read_text(encoding="utf-8")
    if "pointerleave" in panels or "focusout" in panels: errors.append("context panels must close explicitly")
    if "setOpen(!drawer.classList.contains(\"is-open\"))" not in menu_js or 'e.key==="Escape"' not in menu_js: errors.append("toggle/Escape menu behavior is missing")
    for technical in ("/status/", "/server-control/", "/cloud-network/", "/ai-control/"):
        if technical in menu_js: errors.append(f"technical route must not appear in the family navigation: {technical}")
    for category in ("Мой мир", "Наша память", "Прогулки с Ирой", "Книжный клуб на двоих", "Творчество", "Медиатека", "Музыка и аудиогиды", "Ритм дня и советы", "Заметки и задачи", "Настройки"):
        if category not in menu_js: errors.append(f"main navigation category is missing: {category}")
    if "data-family-helper" not in content: errors.append("family helper is missing")
    if re.search(r'class="[^"]*(?:core-network-home|server-control-home)',content): errors.append("technical panels must not appear on homepage")
    if errors:
        print("HOMEPAGE CHECK FAILED")
        for error in errors: print("ERROR:",error)
        return 1
    print("PASS: Ira-centered Moments of My Life hero, seven-photo mosaic and companion navigation verified.")
    return 0
if __name__=="__main__": raise SystemExit(main())
