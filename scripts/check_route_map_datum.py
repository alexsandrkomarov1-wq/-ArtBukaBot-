from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
FAMILY=(ROOT/"family-board.md").read_text(encoding="utf-8")
FAMILY_JS=(ROOT/"assets/js/family-board-map.js").read_text(encoding="utf-8")
CITY=(ROOT/"world-3d/index.md").read_text(encoding="utf-8")
WALKS=(ROOT/"walks-module/index.md").read_text(encoding="utf-8")
MAP=(ROOT/"walks-module/maps/maps.js").read_text(encoding="utf-8")
AUDIO=(ROOT/"walks-module/audio/audio.js").read_text(encoding="utf-8")
BUS=(ROOT/"walks-module/sync-bus.js").read_text(encoding="utf-8")
REAL_MAP=(ROOT/"assets/js/real-map.js").read_text(encoding="utf-8")
assert "data-fb-map-mode=\"2d\"" in FAMILY and "data-fb-map-mode=\"3d\"" in FAMILY and "fb-map-3d" in FAMILY
assert "World_Imagery/MapServer/tile/{z}/{y}/{x}" in FAMILY_JS and "maplibre-gl" in FAMILY_JS
assert "PLACE-DATUM-KRONSTADT-000" in FAMILY_JS and "heightMeters:0" in FAMILY_JS
assert "Не является началом маршрута и не привязывает геолокацию пользователя." in FAMILY_JS
assert "2.5D-обзор" in CITY and "360°-тур" in CITY and "spb-canvas-fallback" in CITY
assert "World_Imagery/MapServer/tile/" in MAP and "route:stop-selected" in MAP and "updateRoute" in MAP
assert "tiles.openfreemap.org/styles/liberty" in MAP and "MapLibre GL JS" in MAP
assert "kcore-3d-buildings" in MAP and "kcore-terrain" in MAP
assert "route:stop-selected" in AUDIO and "coordinates:{lat:Number(item[2]),lon:Number(item[3])}" in AUDIO
assert "Нуль Кронштадтского футштока" in BUS and "БСВ-77" in BUS and "не является началом маршрута или привязкой пользователя" in BUS
assert "verticalReference" not in BUS and "heightAboveKronstadtM" not in BUS
assert "Нуль Кронштадтского футштока" in REAL_MAP and "59.98926,29.76240" in REAL_MAP
assert "datum.openPopup()" in REAL_MAP and "Постоянный высотный эталон" in REAL_MAP
assert "function applyCityLayers()" in REAL_MAP and "routeButton.disabled=!isPetersburg" in REAL_MAP
assert "points.hidden=!isPetersburg" in REAL_MAP and 'if(citySelect.value!=="Санкт-Петербург")return' in REAL_MAP
assert 'citySelect.value==="Кронштадт"' in REAL_MAP and "map.removeLayer(stopLayer)" in REAL_MAP
assert "routeStops" not in REAL_MAP or "stops.map(s=>[s[1],s[2]])" in REAL_MAP
print("Route/map/datum checks passed: 2.5D city explorer, optional 3D, satellite imagery, selected-stop route overlay and independent Kronstadt height datum.")
