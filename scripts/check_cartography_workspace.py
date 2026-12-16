from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
page = (ROOT / "cartography/index.md").read_text(encoding="utf-8")
script = ROOT / "assets/js/cartography-workspace.js"
source = script.read_text(encoding="utf-8")
service_worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
home = (ROOT / "index.md").read_text(encoding="utf-8")
workflow = (ROOT / ".github/workflows/pages-build.yml").read_text(encoding="utf-8")

for token in ("data-map-tab=\"earth\"", "data-map-tab=\"cities\"", "data-map-tab=\"sky\"", "CesiumJS", "MapLibre GL JS", "Three.js", "WebGL"):
    assert token in page, f"Cartography window contract missing: {token}"
for token in ("Cesium.js", "UrlTemplateImageryProvider", "baseLayer:new Cesium.ImageryLayer(imagery)", "maplibregl.Map", "tiles.openfreemap.org/styles/liberty", "three.module.js", "Большая Медведица", "Орион", "Кассиопея", "prefers-reduced-motion"):
    assert token in source, f"Cartography runtime contract missing: {token}"
assert "/cartography/" in service_worker, "Cartography route is missing from offline navigation cache"
assert "cartography" in home.lower(), "Cartography entry link is missing from the home page"
assert "check_cartography_workspace.py" in workflow, "Cartography CI check is not wired into Pages workflow"
assert "Ion.defaultAccessToken" not in source, "Cartography must not require a paid Cesium Ion token"
assert "imageryProvider:imagery" not in source, "Cesium 1.125 removed the legacy imageryProvider Viewer option"
menu = (ROOT / "assets/js/assistant-menu.js").read_text(encoding="utf-8")
assert '["Глобус Земли · карты городов · карта неба","/cartography/"]' in menu, "Three-window cartography must be reachable from City Architecture navigation"
subprocess.run(["node", "--check", str(script)], check=True)
if len(sys.argv) > 1:
    built = Path(sys.argv[1]) / "cartography/index.html"
    assert built.is_file() and built.stat().st_size > 0, "Generated cartography page is missing"
print("Cartography workspace contract and JavaScript syntax checks passed.")
