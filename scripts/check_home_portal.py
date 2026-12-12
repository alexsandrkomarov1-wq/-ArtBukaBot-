from __future__ import annotations
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
class HomeParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cards=[]
        self.h1=False
    def handle_starttag(self,tag,attrs):
        values=dict(attrs)
        if "kc-home-card" in (values.get("class") or "").split():
            self.cards.append((tag,values.get("href")))
        if tag=="h1" and values.get("id")=="kc-home-title":
            self.h1=True
def main():
    root=Path(sys.argv[1] if len(sys.argv)>1 else "_site").resolve()
    home=root/"index.html"
    if not home.is_file():
        print("ERROR: generated homepage index.html is missing")
        return 1
    content=home.read_text(encoding="utf-8")
    parser=HomeParser()
    parser.feed(content)
    errors=[]
    if not parser.h1 or "Мой мир" not in content:
        errors.append("the permanent homepage must be titled «Мой мир»")
    if len(parser.cards)<8:
        errors.append(f"expected at least eight personal-space cards, found {len(parser.cards)}")
    for number,(tag,href) in enumerate(parser.cards,1):
        if tag!="a" or not href:
            errors.append(f"personal-space card {number} is not a working link")
    for stale in ("С днём рождения, Ира","3 декабря 2026","Главная открытка","data-birthday-player"):
        if stale in content:
            errors.append(f"obsolete birthday-home content remains: {stale}")
    menu=content.partition('<nav class="kc-menu-list"')[2].partition("</nav>")[0]
    if not menu or "Медиатека" not in menu or "Путешествия" not in menu:
        errors.append("main navigation does not match the personal workspace")
    if "data-kc-menu-toggle" not in content or "data-kc-menu-close" not in content:
        errors.append("navigation toggle and explicit close control must be available")
    menu_source=(Path(__file__).resolve().parents[1]/"assets/js/assistant-menu.js").read_text(encoding="utf-8")
    if "pointerleave" in menu_source or "pointerenter" in menu_source:
        errors.append("navigation drawer must not auto-open or disappear on pointer movement")
    contextual_source=(Path(__file__).resolve().parents[1]/"assets/js/kc-contextual-panels.js").read_text(encoding="utf-8")
    if "pointerleave" in contextual_source or "focusout" in contextual_source:
        errors.append("context panels must remain open until an explicit selection or close")
    if "syncLayout" not in menu_source or 'e.key==="Escape"' not in menu_source:
        errors.append("navigation drawer must adapt to screen size and close explicitly with Escape")
    if "data-family-helper" not in content:
        errors.append("the contextual family helper must remain available")
    if re.search(r'class="[^"]*(?:core-network-home|server-control-home)',content):
        errors.append("technical control panels must stay out of the personal homepage")
    if errors:
        print("HOMEPAGE CHECK FAILED")
        for error in errors: print("ERROR:",error)
        return 1
    print(f"PASS: «Мой мир» homepage and {len(parser.cards)} working space cards verified.")
    return 0
if __name__=="__main__":
    raise SystemExit(main())
