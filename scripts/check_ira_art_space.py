from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
page=(root/"ira-art/index.md").read_text(encoding="utf-8")
js=(root/"assets/js/ira-art-space.js").read_text(encoding="utf-8")
css=(root/"assets/css/ira-art-space.css").read_text(encoding="utf-8")
home=(root/"index.md").read_text(encoding="utf-8")
reg=json.loads((root/"CORE/registries/site_module_registry.json").read_text(encoding="utf-8"))
drive=(root/"assets/js/media-google-drive.js").read_text(encoding="utf-8")
assert "IRA ART SPACE" in page and "БИЗОННАЯЛОШАДЬ" in page and "data-canvas" in page
assert "pointerdown" in js and "pointermove" in js and "event.pressure" in js
assert "indexedDB" in js and "cloud_queue" in js and "material_id" in js and "sha256" in js
assert "IMMUTABLE_VERSIONED_COPY" in js and "data-undo" in page and "data-redo" in page and "data-import" in page
assert "touch-action:none" in css and "@media(max-width:520px)" in css
assert "href=\"{{ '/ira-art/' | relative_url }}\"" in home and "/artbuk/" not in home
assert any(m["module_id"]=="ira-art-space" and m["path"]=="/ira-art/" for m in reg["modules"])
assert "kcore-ira-art" in drive and "cloud_queue" in drive
print("IRA ART SPACE contract passed.")
