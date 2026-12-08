from pathlib import Path
import re
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[1]
site = Path(sys.argv[1]) if len(sys.argv) > 1 else None

def read(path):
    return (root / path).read_text(encoding="utf-8")

travel = read("travel.md")
observatory = read("observatory.md")
city = read("world-3d/index.md")
home = read("index.md")
facade = read("assets/js/ira-home-facade.js")
city_ux = read("assets/js/kc-gallery-25d-ux.js")
city_ux_css = read("assets/css/kc-gallery-25d-ux.css")
for token in ("object_info", "Скрыть текст", "Показать текст", "kc-city-edge-toggle", "naturalWidth", "naturalHeight", "image-rendering:auto"):
    assert token in city_ux or token in city_ux_css, f"2.5D gallery UX requirement missing: {token}"
assert "object-fit:contain!important" in city_ux_css and "backdrop-filter:blur(20px)" in city_ux_css
assert "var(--kc-frame-ratio" in city_ux_css
assert not any(not line.strip() for line in city_ux.splitlines()), "New 2.5D JavaScript must not contain blank lines"
assert not any(not line.strip() for line in city_ux_css.splitlines()), "New UX CSS must not contain blank lines"

for token in ("/travel/", "Интерактивный глобус", "pointermove", "prefers-reduced-motion", "ResizeObserver", "Включить вращение", "Города и точки маршрута"):
    assert token in travel, f"Travel globe requirement missing: {token}"
for token in ("new THREE.", "three.module.js", "powerPreference"):
    assert token not in travel, f"Travel page must not depend on external WebGL libraries: {token}"

for token in ("Объёмное небо", "new THREE.WebGLRenderer", "deviceMemory", "saveData", "visibilitychange", "Лёгкое звёздное небо"):
    assert token in observatory, f"Observatory WebGL requirement missing: {token}"
for token in ("prefers-reduced-motion", "deviceMemory", "saveData", "frameAverage", "visibilitychange", "renderer.setPixelRatio"):
    assert token in city, f"City adaptive rendering requirement missing: {token}"
assert "href=\"{{ '/travel/' | relative_url }}\"" in home, "Home travel tile must open the 3D globe page"
assert "prefers-reduced-motion" in facade and "pointermove" in facade

scripts = [
    ("travel.md", r'<script>([\\s\\S]*?)</script>', "travel-inline.js"),
    ("world-3d/index.md", r'<script type="module">([\\s\\S]*?)</script>', "city-inline.mjs"),
    ("observatory.md", r'<script>([\\s\\S]*?)</script>', "observatory-inline.js"),
]
with tempfile.TemporaryDirectory() as tmp:
    for source, pattern, filename in scripts:
        match = re.search(pattern, read(source))
        assert match, f"Missing inline script in {source}"
        target = Path(tmp) / filename
        target.write_text(match.group(1), encoding="utf-8")
        subprocess.run(["node", "--check", str(target)], check=True)
    subprocess.run(["node", "--check", str(root / "assets/js/ira-home-facade.js")], check=True)

if site:
    for page in ("travel/index.html", "observatory/index.html", "world-3d/index.html", "index.html"):
        assert (site / page).is_file(), f"Generated page missing: {page}"

print("Mobile 2.5D / 3D contract and JavaScript syntax checks passed.")
