from pathlib import Path
import re
import json
ROOT=Path(__file__).resolve().parents[1]
MODULE=ROOT/"walks-module"
layout=(ROOT/"_layouts/default.html").read_text(encoding="utf-8")
for path in [ROOT/"_layouts/default.html",*sorted(MODULE.rglob("*"))]:
    if not path.is_file(): continue
    source=path.read_text(encoding="utf-8")
    rel=path.relative_to(ROOT).as_posix()
    assert not re.search(r"\n[ \t]*\n",source),f"Blank line found: {rel}"
    network_source=source.replace("http://www.w3.org/2000/svg","")
    assert "http://" not in network_source,f"Insecure URL found: {rel}"
    assert "data-kc-menu-item" not in source,f"Legacy menu attribute found: {rel}"
pages_workflow=(ROOT/".github/workflows/pages-build.yml").read_text(encoding="utf-8")
menu_css=(ROOT/"assets/css/kc-home-navigation-overrides.css").read_text(encoding="utf-8")
menu_js=(ROOT/"assets/js/assistant-menu.js").read_text(encoding="utf-8")
cascade_js=(ROOT/"assets/js/kc-cascade-menu.js").read_text(encoding="utf-8")
assert "refs/heads/main" in pages_workflow and "refs/heads/core-backend-foundation" not in pages_workflow.split("deploy:",1)[1],"GitHub Pages must deploy from main on push"
assert "left:8px!important" in menu_css and "inset:12px auto 12px 52px!important" in menu_css and ".kc-menu-drawer.kc-nav-drawer.is-open" in menu_css,"Left-side sliding workspace drawer is missing"
assert "transform:translateX(calc(-100% - 20px))!important" in menu_css and "body.kc-menu-open{padding:0!important" in menu_css,"Drawer must slide out of view when closed without shifting the page"
assert "right:14px!important" not in menu_css.split("/* Final left-side secondary workspace drawer.",1)[1],"Final drawer override must not anchor the menu to the right"
assert "data-kc-menu-group-toggle" not in layout,"Menu controls must be generated once by the shared controller"
assert "createElement(\"button\")" in cascade_js and "kc-menu-group-toggle" in cascade_js and 'aria-expanded' in cascade_js,"Click-driven cascading submenu controller missing"
assert 'e.key==="Escape"' in menu_js and "setOpen(!drawer.classList.contains(\"is-open\"))" in menu_js and 'kc-menu-open' in menu_js,"Escape, toggle and contextual layout behavior missing"
assert 'event.stopImmediatePropagation()' in cascade_js and 'group.classList.toggle("is-expanded")' in cascade_js,"Cascade submenu event handling missing"
assert "kc-cascade-menu.js" not in layout,"Duplicate menu controller is still loaded"
audio=(MODULE/"audio/audio.js").read_text(encoding="utf-8")
maps=(MODULE/"maps/maps.js").read_text(encoding="utf-8")
index=(MODULE/"index.md").read_text(encoding="utf-8")
books_page=(ROOT/"books.md").read_text(encoding="utf-8")
books_js=(ROOT/"assets/js/books-world.js").read_text(encoding="utf-8")
service_worker=(ROOT/"service-worker.js").read_text(encoding="utf-8")
world3d=(ROOT/"world-3d/index.md").read_text(encoding="utf-8")
assert "\\'" not in world3d,"World 3D Liquid URL contains escaped quotes"
assert "refs/heads/main" in pages_workflow and "refs/heads/core-backend-foundation" not in pages_workflow.split("deploy:",1)[1],"Pages deployment branch mismatch"
for city in ("Пекин","Венеция","Москва","Санкт-Петербург","Владивосток","Тбилиси"):
    assert f'"{city}":[' in audio,f"City tour missing: {city}"
assert "routes={" in audio and "routes[city]" in audio,"City tours must be data-driven"
assert "data-wm-map-city" in audio and "route:city-changed" in audio and "route:stop-selected" in audio,"City selection, audio and route events must be connected"
assert "https://ru.wikipedia.org/w/api.php" in audio and "api/rest_v1/page/summary/" in audio and "CC BY-SA" in audio,"On-demand Wikipedia reference and attribution are missing"
book=audio.split("const book=[[",1)[1].split("]];let activeCity=",1)[0]
assert len(re.findall(r'\],\[',book))==2,"The Little Prince retellings must contain exactly three parts"
assert "speechSynthesis" in audio and 'utterance.lang="ru-RU"' in audio,"Russian browser speech synthesis is missing"
assert "permalink: /books/" in books_page and "assets/js/books-world.js" in books_page,"Standalone Book World page is missing"
assert "openlibrary.org/search.json" in books_js and "archive.org/advancedsearch.php" in books_js,"Open Library and Internet Archive catalog search is missing"
assert "komarova-core-book-world-shelf-v1" in books_js,"Browser-local reading shelf is missing"
family_sources=(ROOT/"assets/data/family-album-sources.js").read_text(encoding="utf-8")
family_sources=json.loads(re.sub(r"^window\.KC_FAMILY_ALBUM_DEFAULTS\s*=\s*|;\s*$","",family_sources))
book_sources=family_sources["themes"]["books-stories"]["demo"]
assert len(book_sources)>=5 and all(re.search(r"[А-Яа-яЁё]",item["title"]) for item in book_sources),"Russian-language book and library source catalog is incomplete"
assert all("gutenberg.org/files/19573" not in item.get("url","") for item in book_sources),"English Alice audiobook must not appear in the Russian family catalog"
assert any(item.get("kind")=="audio-catalog" and "youtube.com/watch?v=6X4l3GUIHIY" in item.get("url","") and "Катерина Бранд" in item.get("credit","") for item in book_sources),"Free Russian audiobook source by Katerina Brand is missing"
assert any(item.get("kind")=="audio-catalog" and "youtube.com/watch?v=AtRxRcgDUiQ" in item.get("url","") and "Роман Кузнецов" in item.get("credit","") for item in book_sources),"Alternative Russian narrator source is missing"
assert all(not any(domain in item.get("url","") for domain in ("stroki.mts.ru","books.yandex.ru","litres.ru")) for item in book_sources),"Paid or subscription audiobook services must not appear in the free family catalog"
assert "\"/books/\"" in service_worker and "books-world.js" in service_worker,"Book World offline cache entries are missing"
assert "World_Imagery/MapServer/tile" in maps and "data-wm-map-layer" in index,"Satellite map layer contract missing"
assert "tiles.openfreemap.org/styles/liberty" in maps and "MapLibre GL JS" in maps,"MapLibre vector map engine is missing"
assert "kcore-3d-buildings" in maps and "kcore-terrain" in maps,"On-demand 2.5D terrain and building layers are missing"
assert "map.on(\"error\"" in maps and "map:load-failed" in maps,"Map provider error handling is missing"
home=(ROOT/"index.md").read_text(encoding="utf-8")
wallpaper_js=(ROOT/"assets/js/kc-desktop-wallpaper.js").read_text(encoding="utf-8")
wallpaper_css=(ROOT/"assets/css/kc-desktop-wallpaper.css").read_text(encoding="utf-8")
assert "data-kc-desktop-wallpaper" in home and "kc-desktop-wallpaper.css" in home and "kc-desktop-wallpaper.js" in home,"Desktop wallpaper is not wired into the home screen"
assert wallpaper_js.count("commons.wikimedia.org/wiki/Special:FilePath/")==4,"Four open Commons wallpaper photographs must be available"
assert all(term in wallpaper_js for term in ("Philip Nalangan","Oliver Ren","Rose Abrams","Quintin Soloviev","CC BY 4.0","CC BY-SA 3.0")),"Wallpaper author and license attribution is incomplete"
assert "data-kc-wallpaper-prev" in home and "data-kc-wallpaper-next" in home and "data-kc-wallpaper-auto" in home and "45000" in wallpaper_js,"Wallpaper manual and automatic controls are missing"
assert "kc-desktop-wallpaper.js" in service_worker and "kc-desktop-wallpaper.css" in service_worker and re.search(r"komarova-core-offline-v\\d+", service_worker),"Wallpaper shell assets are not included in the offline cache"
assert "data-wm-speak" in index and "data-wm-stops" in index and "data-wm-map" in index,"Walk guide controls missing"
print("Main stability audit passed: contextual workspace navigation, responsive three-area layout, six city tours, offline book shelf and satellite map contracts verified.")
