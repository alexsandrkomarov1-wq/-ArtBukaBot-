#!/usr/bin/env python3
"""Contract checks for the lightweight birthday home and dedicated 3D worlds."""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
HOME = (ROOT / "index.md").read_text(encoding="utf-8")
WORLD = (ROOT / "world-3d/index.md").read_text(encoding="utf-8")
LAYOUT = (ROOT / "_layouts/default.html").read_text(encoding="utf-8")
SCENE = (ROOT / "assets/js/site-3d.js").read_text(encoding="utf-8")
NAV = (ROOT / "assets/js/ai-world-navigation.js").read_text(encoding="utf-8")
ARCHITECTURE = (ROOT / "docs/CORE-RESILIENCE-RULES.md").read_text(encoding="utf-8")
THEME_CSS = (ROOT / "assets/css/kc-architecture-theme.css").read_text(encoding="utf-8")
FLORAL_CSS = (ROOT / "assets/css/kc-floral-workspaces.css").read_text(encoding="utf-8")
TRAVEL = (ROOT / "travel.md").read_text(encoding="utf-8")
OBSERVATORY = (ROOT / "observatory.md").read_text(encoding="utf-8")
required_portals = {
    "/world-3d/": "Архитектура и красивые места",
    "/travel/": "Путешествия и города",
    "/observatory/": "Космическая обсерватория",
    "/media/": "Фотостудия и видео",
    "/family-board/": "Семейный круг",
    "/events/": "Мой календарь",
    "/generations/": "Поколения",
    "/museums/": "Музеи и искусство",
    "/movement/": "Моё движение",
    "/journalism/": "Журналистика и истории",
    "/music/": "Музыкальная комната",
    "/account/": "Личный кабинет",
}
for route, label in required_portals.items():
    assert route in HOME, f"Missing birthday home portal route: {label} ({route})"
assert "/walk/" in TRAVEL, "Walking guide must remain reachable inside the travel section"
assert "/cloud-network/" in LAYOUT, "Cloud storage details must remain reachable from the compact menu"
assert "/install/" in LAYOUT, "PWA installation guide link is missing"
assert "data-kc-books-open" in LAYOUT and "books-home.html" in LAYOUT, "Books must open in the home popover, not a separate page"
required_pages = [
    "generations.md", "events.md", "family-board.md", "media.md", "account.md",
    "status.md", "world-3d/index.md", "world-3d/panoramas.md", "observatory.md",
    "travel.md", "movement.md", "journalism.md", "music.md",
    "museums.md", "walk.md",
]
for page in required_pages:
    assert (ROOT / page).is_file(), f"Missing project page: {page}"
assert 'class="ira-home"' in HOME
assert 'id="ira-home-title"' in HOME
assert "С днём рождения, Ира!" in HOME
assert "Открыть мой мир" in HOME
assert 'data-ira-world-modal' in HOME and 'aria-modal="true"' in HOME
for slot in range(1, 5):
    assert f'data-ira-photo-preview="{slot}"' in HOME, f"Missing homepage photo frame {slot}"
assert 'id="spb-app"' in WORLD and 'id="spb-canvas"' in WORLD
assert "spb-canvas-fallback" in WORLD and "function setViewMode(mode)" in WORLD
assert "assets/spb/" in WORLD and "spb-photo-upload" in WORLD, "CITY EXPLORER must use local photos and allow a user-selected replacement"
assert "data:image/svg+xml" in WORLD, "CITY EXPLORER must provide a built-in watercolor fallback when local photos are absent"
assert "Special:FilePath/" not in WORLD, "CITY EXPLORER must not fetch photos from Wikimedia at runtime"
assert WORLD.count("wiki:'") == 11, "All eleven Saint Petersburg places need their own photo and Wikipedia title"
assert "const descriptions=[" in WORLD and "Краткая справка загружается" not in WORLD, "All eleven local excursion descriptions must be embedded in the page"
assert "https://ru.wikipedia.org/api/rest_v1/page/summary/" not in WORLD, "CITY EXPLORER must not call Wikipedia at runtime"
assert "await import('https://cdn.jsdelivr.net" not in WORLD, "CITY EXPLORER must not load Three.js from a CDN"
assert "Включён автономный режим" in WORLD
assert "body:has(#spb-app) .kc-architecture-backdrop{z-index:-2!important" in WORLD
assert "body:has(#spb-app)::after" in WORLD and "z-index:-1" in WORLD and "pointer-events:none" in WORLD
assert "rgba(247,244,252,.20)" in WORLD, "CITY EXPLORER page veil must remain subtle"
assert "filter:blur(0px)" in THEME_CSS and "filter:blur(0px)" in FLORAL_CSS, "Shared artwork must remain sharp"
assert ".kc-architecture-backdrop__frame.is-visible{opacity:.68" in THEME_CSS, "Shared artwork must remain visible"
assert "rgba(247,244,252,.20)" in FLORAL_CSS, "Atmosphere veil must remain at 20%"
assert "rgba(253,251,255,.88)" in FLORAL_CSS and "backdrop-filter:blur(12px)" in FLORAL_CSS, "Cards must retain readable glass"
assert "#261f33" in FLORAL_CSS, "Card text must retain dark contrast"
assert "body:has(#spb-app) #spb-map::before" in WORLD, "CITY EXPLORER must suppress pseudo-element overlays"
assert "body:has(#spb-app) #spb-canvas" in WORLD and "opacity:1!important" in WORLD, "CITY EXPLORER canvas must remain bright"
assert "body:has(#spb-app) #spb-photo-stage" in WORLD and "backdrop-filter:none!important" in WORLD, "CITY EXPLORER photo stage must remain clear"
assert "backdrop-filter:none!important" in WORLD, "CITY EXPLORER must not receive a frosted-glass overlay"
assert "Загрузка 3D-карты…" not in WORLD and "API НЕ НАСТРОЕН" not in WORLD
assert "WORLD3D_API" not in WORLD and "apiConnected" not in WORLD, "The public map must not depend on a configured backend"
assert 'id="spb-map"' in WORLD and 'id="spb-view-panorama"' in WORLD
assert "deviceMemory" in WORLD and "frameAverage" in WORLD
MUSEUMS = (ROOT / "museums.md").read_text(encoding="utf-8")
WALK = (ROOT / "walk.md").read_text(encoding="utf-8")
assert 'data-museum-tab="pano"' in MUSEUMS and "panoviewer.toolforge.org" in MUSEUMS
assert "hermitagemuseum.org/panorama" in MUSEUMS and "digital.kunstkamera.ru" in MUSEUMS
assert "data-walk-play" in WALK and "data-walk-gps-start" in WALK and "/walks-module/" in WALK
assert "openstreetmap.org/directions" not in WALK, "Walking guide must not export precise coordinates to external navigation links"
WALKS_MODULE = (ROOT / "walks-module/index.md").read_text(encoding="utf-8")
assert "data-wm-lock" in WALKS_MODULE and "data-wm-gps-start" in WALKS_MODULE and "data-wm-files" in WALKS_MODULE
WALK_MODULE_FILES = ["walks-module/index.md", "walks-module/ui/walks-module.css", "walks-module/ui/ui.js", "walks-module/privacy/privacy.js", "walks-module/core/core.js", "walks-module/planner/planner.js", "walks-module/audio/audio.js", "walks-module/maps/maps.js", "walks-module/media/media.js", "walks-module/bots/bots.js", "walks-module/bots-library/library.js", "walks-module/social-feed/social.js", "walks-module/cloud-mail/cloud.js", "walks-module/app.js", "walks-module/sw.js"]
for relative in WALK_MODULE_FILES:
    path = ROOT / relative
    assert path.is_file(), f"Missing isolated walking module file: {relative}"
    source = path.read_text(encoding="utf-8")
    assert all(line.strip() for line in source.splitlines()), f"Empty line found in {relative}"
    network_source=source.replace("http://www.w3.org/2000/svg","")
    assert "http" + "://" not in network_source, f"Non-HTTPS URL found in {relative}"
assert "openUntil" in (ROOT / "walks-module/core/core.js").read_text(encoding="utf-8")
assert "setTimeout(()=>c.abort(),3000)" in (ROOT / "walks-module/core/core.js").read_text(encoding="utf-8")
assert "speechSynthesis.cancel()" in (ROOT / "walks-module/audio/audio.js").read_text(encoding="utf-8")
assert "ru-RU" in (ROOT / "walks-module/audio/audio.js").read_text(encoding="utf-8")
assert "LIMIT=1024*1024*1024" in (ROOT / "walks-module/media/media.js").read_text(encoding="utf-8")
assert "translateX(100%)" in (ROOT / "walks-module/ui/walks-module.css").read_text(encoding="utf-8")
assert "pointer-events:none" in (ROOT / "walks-module/ui/walks-module.css").read_text(encoding="utf-8")
assert "watchPosition" in (ROOT / "assets/js/walking-guide.js").read_text(encoding="utf-8")
assert "kc-observatory-canvas" in OBSERVATORY and "data-observe-mode" in OBSERVATORY
assert 'id="kc-observe-3d"' in OBSERVATORY and "new THREE.WebGLRenderer" in OBSERVATORY
assert "new THREE.WebGLRenderer" in OBSERVATORY and "deviceMemory" in OBSERVATORY
assert "pointermove" in TRAVEL and "ResizeObserver" in TRAVEL and "prefers-reduced-motion" in TRAVEL
assert "three.module.js" not in TRAVEL and "new THREE." not in TRAVEL, "Travel globe must remain independent from external WebGL libraries"
assert 'data-guide-toggle' in LAYOUT and 'data-guide-panel' in LAYOUT
assert "data-world-open-guide" in NAV
assert "TorusGeometry(0.48" in SCENE and "portalTargets" in SCENE
assert "intersectObjects(portalTargets" in SCENE
assert "WebGLRenderer" in SCENE
assert "3D-графика недоступна" in SCENE
assert "/ai-media-lab/" not in HOME and "/world-3d/" in HOME and "/travel/" in HOME
assert "## 15. Независимые блоки и изоляция отказов" in ARCHITECTURE
assert "## 16. Поэтапная сборка и ввод блоков в эксплуатацию" in ARCHITECTURE
assert "## 17. Управление недоступными IP, сетями и внешними сервисами" in ARCHITECTURE
assert "## 18. Матрица состояния и независимости" in ARCHITECTURE
assert "## 19. Критерий готовности всей системы" in ARCHITECTURE
assert "circuit breaker" in ARCHITECTURE
assert "Изолирован" in ARCHITECTURE
CITY_EXPLORER = (ROOT / "assets/js/city-explorer-experience.js").read_text(encoding="utf-8")
assert "spb-view-2-5d" in WORLD and "spb-view-panorama" in WORLD, "CITY EXPLORER must expose both embedded viewing modes"
for token in ("spb-city-2d", "spb-city-pano", "URL.createObjectURL", "URL.revokeObjectURL", "assets/spb/panoramas/", "pointermove", "data-city-explorer-mode", "pagehide"):
    assert token in CITY_EXPLORER, f"Local City Explorer capability missing: {token}"
for blocked in ("fetch(", "XMLHttpRequest", "Special:FilePath/", "api/rest_v1/", "360cities.net", "panoviewer.toolforge.org"):
    assert blocked not in CITY_EXPLORER, f"City Explorer must work without external network calls: {blocked}"
print(f"Birthday home, mobile 3D worlds and resilient architecture contract passed: {len(required_portals)} home portals and {len(required_pages)} dedicated pages.")
