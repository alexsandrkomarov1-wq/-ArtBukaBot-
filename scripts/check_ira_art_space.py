from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
page=(root/"ira-art/index.md").read_text(encoding="utf-8")
js=(root/"assets/js/ira-art-space.js").read_text(encoding="utf-8")
css=(root/"assets/css/ira-art-space.css").read_text(encoding="utf-8")
pbn=(root/"assets/js/ira-paint-by-number.js").read_text(encoding="utf-8")
reg=json.loads((root/"CORE/registries/site_module_registry.json").read_text(encoding="utf-8"))
drive=(root/"assets/js/media-google-drive.js").read_text(encoding="utf-8")
assert "IRA ART SPACE" in page and "БИЗОННАЯЛОШАДЬ" in page and "data-canvas" in page
assert "pointerdown" in js and "pointermove" in js and "e.pressure" in js
assert all(x in page for x in ["data-input-mode=\"pen\"", "data-input-mode=\"pan\"", "data-input-mode=\"touch-draw\""])
assert all(x in js for x in ["state.viewScale", "state.gestures", "data-zoom-reset", "pinchDistance"])
assert "indexedDB" in js and "cloud_queue" in js and "material_id" in js and "sha256" in js
assert "IMMUTABLE_VERSIONED_COPY" in js and "data-undo" in page and "data-redo" in page and "data-import" in page
assert "touch-action:none" in css and "@media(max-width:520px)" in css
assert "data-pbn" in page and "ira-paint-by-number.js" in page
world=(root/"world-3d/index.md").read_text(encoding="utf-8")
manifest=json.loads((root/"CORE/registries/workspace_engine_manifest.json").read_text(encoding="utf-8"))
assert 'id="spb-app"' in world and 'data-canvas' not in world
assert manifest["modules"]["city-architecture"]["title"] == "Архитектура 2.5D"
assert "/world-3d/" in world
assert "data-share-file" in page and "data-share-telegram" in page and "data-share-vk" in page and "data-share-youtube" in page
assert 'capture="environment"' in page
assert "navigator.canShare" in js and "navigator.share" in js and "data-share-file" in js
assert "studio.youtube.com" in js and "web.telegram.org" in js and "vk.com/feed" in js
assert "quantize" in pbn and "regionAt" in pbn and "fillSelected" in pbn and "pointerdown" in pbn
assert "ira-paint-by-number.js" in (root/"service-worker.js").read_text(encoding="utf-8")
assert any(m["module_id"]=="ira-art-space" and m["path"]=="/ira-art/" for m in reg["modules"])
assert "kcore-ira-art" in drive and "cloud_queue" in drive
print("IRA ART SPACE contract passed.")

spatial=(root/"assets/js/kc-25d-shapes.js").read_text(encoding="utf-8")
assert "function validate(mesh,projected)" in spatial and "Number.isFinite" in spatial
assert "camera.focal+z" in spatial and "den<1.25" in spatial
assert all(x in spatial for x in ["pointerdown","pointermove","wheel","ArrowLeft","insertProjection"])
assert "data-spatial-studio" in page and "kc-25d-shapes.js" in page
assert "insertProjection=source" in js and "snap()" in js
assert "/assets/js/kc-25d-shapes.js" in (root/"service-worker.js").read_text(encoding="utf-8")

assert "Каркас не замкнут" in spatial and "uses.get(key)!==2" in spatial
