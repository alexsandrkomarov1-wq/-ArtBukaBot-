from pathlib import Path
import json
import sys
ROOT=Path(__file__).resolve().parents[1]
SITE=Path(sys.argv[1] if len(sys.argv)>1 else "_site")
layout=(ROOT/"_layouts/default.html").read_text(encoding="utf-8")
home=(ROOT/"index.md").read_text(encoding="utf-8")
labels=["Главная","Семья","Календарь","Документы и архив","Рабочее пространство","Медиатека","Облако и настройки"]
assert layout.count('class="kc-menu-item kc-menu-primary"')==7,"Main navigation must contain exactly seven root sections"
for label in labels:
    assert label in layout,f"Missing main navigation section: {label}"
assert layout.count('data-search="проекты мастерские')==0,"Legacy duplicate project menu entry detected"
assert '<h1 id="kc-home-title">Ира Комарова</h1>' in home and 'class="kc-home-scene"' in home,"Canonical family album homepage is missing"
for route in ["documents","settings","media","travel","family-board","events","projects"]:
    page=SITE/route/"index.html"
    assert page.is_file() and page.stat().st_size>0,f"Built page is missing: {page}"
config=json.loads((ROOT/"mobile/capacitor.config.json").read_text(encoding="utf-8"))
assert config.get("webDir")=="www","Capacitor webDir must remain www"
assert (ROOT/"mobile/package.json").is_file(),"Capacitor package manifest is missing"
print("KOMAROVA_CORE architecture check passed: seven root sections, canonical home, required built routes and Capacitor webDir.")
