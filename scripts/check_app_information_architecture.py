from pathlib import Path
from urllib.parse import urlsplit
import json
import re
import sys
ROOT=Path(__file__).resolve().parents[1]
SITE=Path(sys.argv[1] if len(sys.argv)>1 else "_site")
layout=(ROOT/"_layouts/default.html").read_text(encoding="utf-8")
home=(ROOT/"index.md").read_text(encoding="utf-8")
menu=layout.partition('<div class="kc-menu-root">')[2].partition('<div class="family-helper"')[0]
assert menu and menu.count('data-kc-nav-screen="')==3,"The shared navigation must expose exactly three levels"
for marker in ('data-kc-nav-spaces','data-kc-nav-sections','data-kc-nav-tools','data-kc-menu-close','data-kc-menu-backdrop'):
    assert marker in menu,f"Missing navigation control: {marker}"
menu_js=(ROOT/"assets/js/assistant-menu.js").read_text(encoding="utf-8")
spaces=re.findall(r'\{id:"([^"]+)",icon:"[^"]+",name:"([^"]+)",desc:',menu_js)
expected={"Мой мир","Наша память","Прогулки с Ирой","Книжный клуб на двоих","Творчество","Медиатека","Музыка и аудиогиды","Ритм дня и советы","Заметки и задачи","Настройки"}
actual={name for _,name in spaces}
assert len(spaces)==10 and actual==expected,f"Expected ten companion navigation categories; got {sorted(actual)}"
for workspace in ("Public Space","City Architecture","Interests / Hobbies","Media Player","AI & Knowledge","Art Space"):
    assert workspace in menu_js,f"Missing independent workspace entry: {workspace}"
assert "location.href=base+path" in menu_js,"Navigation actions must open their target route"
assert 'id="kc-home-title"' in home and 'class="kc-home-hero"' in home and "KOMAROVA_CORE" in home and "Family Digital Platform" in home and 'class="kc-memory-hero__ira"' in home,"Canonical KOMAROVA_CORE platform homepage is missing"
routes=set()
for raw in re.findall(r'\["[^"]+","(/[^"]*)"\]',menu_js):
    path=urlsplit(raw).path
    route=path.strip("/")
    target=(SITE/route/"index.html") if route else (SITE/"index.html")
    assert target.is_file() and target.stat().st_size>0,f"Navigation target is missing from built app: {raw} -> {target}"
    routes.add(path)
config=json.loads((ROOT/"mobile/capacitor.config.json").read_text(encoding="utf-8"))
assert config.get("webDir")=="www","Capacitor webDir must remain www"
assert (ROOT/"mobile/package.json").is_file(),"Capacitor package manifest is missing"
print(f"KOMAROVA_CORE architecture check passed: {len(spaces)} navigation roots, three levels, {len(routes)} real destinations, canonical home and Capacitor webDir.")
