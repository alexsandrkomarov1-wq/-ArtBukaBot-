from pathlib import Path
import re
import subprocess
ROOT=Path(__file__).resolve().parents[1]
MODULE=ROOT/"walks-module"
MODULES={"privacy":"privacy/privacy.js","core":"core/core.js","planner":"planner/planner.js","bots":"bots/bots.js","bots-library":"bots-library/library.js","maps":"maps/maps.js","audio":"audio/audio.js","media":"media/media.js","social-feed":"social-feed/social.js","cloud-mail":"cloud-mail/cloud.js","ui":"ui/ui.js"}
index=(MODULE/"index.md").read_text(encoding="utf-8")
bus=(MODULE/"sync-bus.js").read_text(encoding="utf-8")
app=(MODULE/"app.js").read_text(encoding="utf-8")
assert "{{" not in app and "}}" not in app,"Liquid template syntax must not appear in a static JavaScript file"
assert 'new URL("sw.js",moduleBase)' in app and "scope:moduleBase.pathname" in app,"Service Worker URL and scope must follow the deployed module path"
assert "window.WalksSyncBus=" in bus,"WalksSyncBus global API is missing"
assert "AbortController" in bus and "3000" in bus and "openUntil" in bus,"Shared request timeout/circuit breaker is missing"
for field in ("occurredAt","date:","profile:","coordinates:","externalAllowed","horizontalDatum","zeroPoint","БСВ-77","не является началом маршрута"):
    assert field in bus,f"Missing event contract field: {field}"
assert "verticalReference" not in bus and "heightAboveKronstadtM" not in bus,"Kronstadt datum must not be attached to user GPS coordinates"
assert "data-kc-menu-item" not in index,"Walks module must not add main-menu items"
assert index.index("sync-bus.js")<index.index("ui/ui.js"),"Sync bus must load before feature modules"
for name,path in MODULES.items():
    source=(MODULE/path).read_text(encoding="utf-8")
    assert f'register("{name}")' in source,f"{name} is not registered with WalksSyncBus"
    assert "data-kc-menu-item" not in source,f"Forbidden main-menu attribute found in {path}"
for path in MODULE.rglob("*"):
    if not path.is_file() or path.suffix==".bak":
        continue
    source=path.read_text(encoding="utf-8")
    assert not re.search(r"\n[ \t]*\n",source),f"Blank line found: {path.relative_to(ROOT)}"
    network_source=source.replace("http://www.w3.org/2000/svg","")
    assert "http://" not in network_source,f"Insecure URL found: {path.relative_to(ROOT)}"
    if path.suffix==".js":
        subprocess.run(["node","--check",str(path)],check=True,cwd=ROOT)
assert "data-wm-map-layer" in index and "MapLibre GL JS" in (MODULE/"maps/maps.js").read_text(encoding="utf-8")
assert "tiles.openfreemap.org/styles/liberty" in (MODULE/"maps/maps.js").read_text(encoding="utf-8")
assert "World_Imagery/MapServer/tile" in (MODULE/"maps/maps.js").read_text(encoding="utf-8")
assert "route:stop-selected" in (MODULE/"audio/audio.js").read_text(encoding="utf-8")
assert "route:stop-selected" in (MODULE/"maps/maps.js").read_text(encoding="utf-8")
assert "updateRoute" in (MODULE/"maps/maps.js").read_text(encoding="utf-8")
assert "kcore-3d-buildings" in (MODULE/"maps/maps.js").read_text(encoding="utf-8"),"On-demand 3D building layer is missing"
assert "kcore-terrain" in (MODULE/"maps/maps.js").read_text(encoding="utf-8"),"Optional terrain layer is missing"
assert "map.on(\"error\"" in (MODULE/"maps/maps.js").read_text(encoding="utf-8"),"MapLibre provider error handling is missing"
assert "data-wm-ics" in index and "data-wm-json" in index
assert "BEGIN:VCALENDAR" in (MODULE/"planner/planner.js").read_text(encoding="utf-8")
assert "canDecode" in (MODULE/"media/compressor.js").read_text(encoding="utf-8")
assert "indexedDB" in (MODULE/"media/media.js").read_text(encoding="utf-8")
assert "data-wm-hermitage-fallback" in index
print("WalksSyncBus contract passed: all 11 modules registered, event envelope verified, no blank lines, no data-kc-menu-item, no insecure URLs, no Liquid in static app.js, Service Worker path contract, Node syntax and feature contracts passed.")