#!/usr/bin/env python3
"""Contract checks for the lightweight landing page and dedicated 3D world."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOME = (ROOT / "index.md").read_text(encoding="utf-8")
WORLD = (ROOT / "world-3d/index.md").read_text(encoding="utf-8")
LAYOUT = (ROOT / "_layouts/default.html").read_text(encoding="utf-8")
SCENE = (ROOT / "assets/js/site-3d.js").read_text(encoding="utf-8")
NAV = (ROOT / "assets/js/ai-world-navigation.js").read_text(encoding="utf-8")
ARCHITECTURE = (ROOT / "docs/CORE-RESILIENCE-RULES.md").read_text(encoding="utf-8")

required_portals = {
    "/world-3d/": "Санкт-Петербург · 3D",
    "/observatory/": "Космическая обсерватория",
    "/media/": "Медиатека",
    "/family-board/": "Карта",
    "/events/": "События",
    "/generations/": "Поколения",
    "/museums/": "Музеи и панорамы",
    "/walk/": "Прогулка и экскурсия",
    "/ai-control/": "Помощник",
    "/account/": "Личный кабинет",
}
for route, label in required_portals.items():
    assert route in HOME, f"Missing landing portal route: {label} ({route})"
assert "/cloud-network/" in LAYOUT, "Cloud storage details must remain reachable from the compact menu"
assert "/install/" in LAYOUT, "PWA installation guide link is missing"

required_pages = [
    "generations.md", "events.md", "family-board.md",
    "media.md", "account.md", "status.md", "world-3d/index.md", "world-3d/panoramas.md", "observatory.md", "books.md", "movement.md", "journalism.md", "music.md", "museums.md", "walk.md",
]
for page in required_pages:
    assert (ROOT / page).is_file(), f"Missing project page: {page}"

assert 'class="ira-desktop"' in HOME
assert 'id="ira-desktop-title"' in HOME
assert "data-capital-next" in HOME
assert "data-capital-prev" in HOME
assert "data-capital-auto" in HOME
assert 'id="spb-app"' in WORLD and 'id="spb-canvas"' in WORLD
assert "spb-canvas-fallback" in WORLD and "embedUrl:" in WORLD
assert 'id="spb-map"' in WORLD and 'id="spb-view-panorama"' in WORLD
MUSEUMS = (ROOT / "museums.md").read_text(encoding="utf-8")
WALK = (ROOT / "walk.md").read_text(encoding="utf-8")
assert 'data-museum-tab="pano"' in MUSEUMS and "panoviewer.toolforge.org" in MUSEUMS
assert "hermitagemuseum.org/panorama" in MUSEUMS and "digital.kunstkamera.ru" in MUSEUMS
assert "data-walk-play" in WALK and "data-walk-gps-start" in WALK and "openstreetmap.org/directions" in WALK
assert "watchPosition" in (ROOT / "assets/js/walking-guide.js").read_text(encoding="utf-8")
OBSERVATORY = (ROOT / "observatory.md").read_text(encoding="utf-8")
assert "kc-observatory-canvas" in OBSERVATORY and "data-observe-mode" in OBSERVATORY
assert 'data-guide-toggle' in LAYOUT and 'data-guide-panel' in LAYOUT
assert "data-world-open-guide" in NAV
assert "TorusGeometry(0.48" in SCENE and "portalTargets" in SCENE
assert "intersectObjects(portalTargets" in SCENE
assert "WebGLRenderer" in SCENE
assert "3D-графика недоступна" in SCENE
assert "/ai-media-lab/" not in HOME and "/world-3d/" in HOME


assert "## 15. Независимые блоки и изоляция отказов" in ARCHITECTURE
assert "## 16. Поэтапная сборка и ввод блоков в эксплуатацию" in ARCHITECTURE
assert "## 17. Управление недоступными IP, сетями и внешними сервисами" in ARCHITECTURE
assert "## 18. Матрица состояния и независимости" in ARCHITECTURE
assert "## 19. Критерий готовности всей системы" in ARCHITECTURE
assert "circuit breaker" in ARCHITECTURE
assert "Изолирован" in ARCHITECTURE

print(f"Landing, 3D world and resilient architecture contract passed: {len(required_portals)} landing portals and {len(required_pages)} dedicated pages.")
