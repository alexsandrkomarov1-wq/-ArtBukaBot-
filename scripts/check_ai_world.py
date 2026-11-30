from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOME = (ROOT / "index.md").read_text(encoding="utf-8")
WORLD = (ROOT / "world-3d/index.md").read_text(encoding="utf-8")
AI_MEDIA = (ROOT / "ai-media-lab.md").read_text(encoding="utf-8")
LAYOUT = (ROOT / "_layouts/default.html").read_text(encoding="utf-8")
SCENE = (ROOT / "assets/js/site-3d.js").read_text(encoding="utf-8")
NAV = (ROOT / "assets/js/ai-world-navigation.js").read_text(encoding="utf-8")

required_portals = {
    "/generations/": "Поколения",
    "/events/": "События",
    "/family-board/#fb-map-panel": "География",
    "/media/": "Документы и медиа",
    "/ai-media-lab/": "AI MEDIA",
    "/account/": "Личный кабинет",
    "/status/": "Состояние проекта",
}
for route, label in required_portals.items():
    assert route in HOME, f"Missing homepage portal route: {label} ({route})"

required_pages = [
    "generations.md", "events.md", "family-board.md",
    "media.md", "account.md", "status.md",
]
for page in required_pages:
    assert (ROOT / page).is_file(), f"Missing project page: {page}"

assert 'id="world-portals"' in WORLD
assert 'data-world-render-status' in WORLD
assert 'data-world-open-guide' in WORLD
assert 'id="ai-media-enhancer"' in AI_MEDIA
assert 'data-guide-toggle' in LAYOUT
assert 'data-guide-panel' in LAYOUT
assert "data-world-open-guide" in NAV
assert 'data-project-age' in WORLD and 'data-project-worked' in WORLD
assert 'project-time-counter.js' in WORLD
assert 'TorusGeometry(0.48' in SCENE and 'portalTargets' in SCENE
assert 'intersectObjects(portalTargets' in SCENE and 'portalAnchors[index].click()' in SCENE
assert 'keyboardX' in SCENE and 'camera.position.z = Math.max' in SCENE
assert (ROOT / "assets/js/project-time-counter.js").is_file()
assert "WebGLRenderer" in SCENE
assert "3D-графика недоступна" in SCENE
assert "порталы и разделы остаются активны" in SCENE
assert "site-3d.js" in WORLD and "ai-world-navigation.js" in WORLD

assert "/world-3d/" in HOME and "/ai-media-lab/" in HOME
print(f"AI world portal contract passed: {len(required_portals) + 1} portals/actions and {len(required_pages)} route files.")
