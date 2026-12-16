from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1]
MODULE=ROOT/"walks-module"
layout=(ROOT/"_layouts/default.html").read_text(encoding="utf-8")
for path in [ROOT/"_layouts/default.html",*sorted(MODULE.rglob("*"))]:
    if not path.is_file():
        continue
    source=path.read_text(encoding="utf-8")
    rel=path.relative_to(ROOT).as_posix()
    assert not re.search(r"\n[ \t]*\n",source),f"Blank line found: {rel}"
    network_source=source.replace("http://www.w3.org/2000/svg","")
    assert "http://" not in network_source,f"Insecure URL found: {rel}"
    assert "data-kc-menu-item" not in source,f"Legacy menu attribute found: {rel}"
menu_css=(ROOT/"assets/css/site-clean-celebration.css").read_text(encoding="utf-8")
pages_workflow=(ROOT/".github/workflows/pages-build.yml").read_text(encoding="utf-8")
menu_js=(ROOT/"assets/js/assistant-menu.js").read_text(encoding="utf-8")
audio=(MODULE/"audio/audio.js").read_text(encoding="utf-8")
maps=(MODULE/"maps/maps.js").read_text(encoding="utf-8")
index=(MODULE/"index.md").read_text(encoding="utf-8")
books_page=(ROOT/"books.md").read_text(encoding="utf-8")
books_js=(ROOT/"assets/js/books-world.js").read_text(encoding="utf-8")
service_worker=(ROOT/"service-worker.js").read_text(encoding="utf-8")
world3d=(ROOT/"world-3d/index.md").read_text(encoding="utf-8")
assert "\\'" not in world3d,"World 3D Liquid URL contains escaped quotes"
assert "refs/heads/main" in pages_workflow and "refs/heads/core-backend-foundation" not in pages_workflow.split("deploy:",1)[1],"GitHub Pages must deploy from main on push"
assert "inset:0 0 0 auto" in menu_css and "translateX(105%)" in menu_css and ".kc-menu-drawer.is-open" in menu_css,"Right-side slide-in menu contract missing"
assert 'drawer.classList.add("is-open")' in menu_js and 'drawer.classList.remove("is-open")' in menu_js and 'aria-expanded' in menu_js,"Menu open/close accessibility contract missing"
for city in ("Пекин","Венеция","Москва","Санкт-Петербург","Владивосток","Тбилиси"):
    assert f'"{city}":[' in audio,f"City tour missing: {city}"
assert "const routes={" in audio and "routes[city]" in audio,"City tours must be data-driven"
assert "data-wm-map-city" in audio and "route:city-changed" in audio and "route:stop-selected" in audio,"City selection, audio and route events must be connected"
assert "https://ru.wikipedia.org/w/api.php" in audio and "api/rest_v1/page/summary/" in audio and "CC BY-SA" in audio,"On-demand Wikipedia reference and attribution are missing"
assert "routeStops=window.WMAudio?.stops" in maps and "activeCity!==\"Санкт-Петербург\"" not in maps,"The map must draw the selected city's tour, not only Saint Petersburg"
book=audio.split("const book=[[",1)[1].split("]];let activeCity=",1)[0]
assert len(re.findall(r'\],\[',book))==2,"The Little Prince retellings must contain exactly three parts"
assert "speechSynthesis" in audio and "utterance.lang=\"ru-RU\"" in audio,"Russian browser speech synthesis is missing"
assert "permalink: /books/" in books_page and "assets/js/books-world.js" in books_page,"Standalone Book World page is missing"
assert "openlibrary.org/search.json" in books_js and "archive.org/advancedsearch.php" in books_js,"Open Library and Internet Archive catalog search is missing"
assert "komarova-core-book-world-shelf-v1" in books_js,"Browser-local reading shelf is missing"
assert "\"/books/\"" in service_worker and "books-world.js" in service_worker,"Book World offline cache entries are missing"
assert "World_Imagery/MapServer/tile" in maps and "data-wm-map-layer" in index,"Satellite map layer contract missing"
assert "tileCircuits" in maps and "failTile" in maps,"Map tile failure protection missing"
assert "data-wm-speak" in index and "data-wm-stops" in index and "data-wm-map" in index,"Walk guide controls missing"
print("Main stability audit passed: clean layout/module, right slide-in menu, six city-specific tours, on-demand Wikipedia references, open book catalogs, a local reading shelf and Esri satellite map.")
