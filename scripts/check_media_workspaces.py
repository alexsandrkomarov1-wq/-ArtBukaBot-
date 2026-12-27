from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
music_page = (root / "music.md").read_text(encoding="utf-8")
family_page = (root / "family-board.md").read_text(encoding="utf-8")
family_tabs = (root / "assets/js/family-board-tabs.js").read_text(encoding="utf-8")
family_map_js = (root / "assets/js/family-board-map.js").read_text(encoding="utf-8")
media_page = (root / "media.md").read_text(encoding="utf-8")
music_js = (root / "assets/js/music-workspace.js").read_text(encoding="utf-8")
guidance_js = (root / "assets/js/kc-contextual-panels.js").read_text(encoding="utf-8")
guidance_css = (root / "assets/css/kc-contextual-panels.css").read_text(encoding="utf-8")
layout = (root / "_layouts/default.html").read_text(encoding="utf-8")
media_page = (root / "media.md").read_text(encoding="utf-8")
menu = (root / "assets/js/assistant-menu.js").read_text(encoding="utf-8")
player_page = (root / "media-player.md").read_text(encoding="utf-8")
player_js = (root / "assets/js/kc-native-media-player.js").read_text(encoding="utf-8")
cloud_page = (root / "cloud-network.md").read_text(encoding="utf-8")
registry = json.loads((root / "CORE/registries/storage_target_registry.json").read_text(encoding="utf-8"))
assert "family-board-tabs.js" in family_page and "ArrowRight" in family_tabs and "aria-selected" in family_tabs
assert 'closest("main")' in family_tabs, "Family tabs must be scoped to the main page container"
assert 'komarova:family-board-tab' in family_tabs, "Family tab changes must notify dependent modules"
assert "ensureMap" in family_map_js and "mapInitialized" in family_map_js, "Family map must initialize lazily and only once"
assert 'document.addEventListener("komarova:family-board-tab"' in family_map_js, "Family map must listen to the tab controller"
assert '$("[data-fb-tab]").forEach' not in family_map_js, "Duplicate tab handlers must not be reintroduced"
assert 'if (!$("[data-fb-panel=\\"map\\"]").hidden) ensureMap();' in family_map_js, "Map should initialize only when its tab is active"
for token in ('data-fb-compose', 'data-fb-filter', 'data-fb-city-search', 'data-fb-refresh', 'data-fb-map-mode', 'data-fb-person', 'data-fb-radius'):
    assert token in family_page, f"Missing family board control: {token}"
for token in ('[data-fb-compose]', '[data-fb-filter]', '[data-fb-city-search]', '[data-fb-refresh]', '[data-fb-map-mode]', '[data-fb-person]', '[data-fb-radius]'):
    assert token in family_map_js, f"Missing family board event handler: {token}"

assert "permalink: /music/" in music_page
for token in ('id="music-files"', 'id="music-save-files"', 'id="music-track-list"', 'id="music-audio"', 'id="music-playlist-filter"'):
    assert token in music_page, f"Missing music workspace control: {token}"
for token in ("indexedDB.open", "createObjectStore", "audio.play()", "crypto.randomUUID"):
    assert token in music_js, f"Missing local music library behavior: {token}"
assert "Библиотека сохраняется в этом браузере на этом устройстве." in music_page
assert "＋ Добавить аудиофайлы" in music_page
assert "Облачная синхронизация пока не подключена." in music_page
for token in ("mountGuidance", "/music/", "/media/", "/travel/", "Понимание задачи", "Проверка исходного состояния", "Планирование", "Исполнение", "Контроль", "Фиксация", "data-kc-guidance-root"):
    assert token in guidance_js, f"Missing contextual guidance contract: {token}"
for token in (".kc-guidance__trigger", ".kc-guidance__panel", ".kc-guidance__steps", "[hidden]"):
    assert token in guidance_css, f"Missing contextual guidance style: {token}"
assert "20261215-contextual-guidance-3" in layout
assert layout.count("20261215-contextual-guidance-3") == 2, "Both contextual guidance assets must use the refreshed cache version"
assert 'href="{{ \'/music/\' | relative_url }}"' in layout
assert (root / "media-player.md").is_file(), "Universal web media player page must remain available"
assert '/media-player/' in menu and 'class="kc-native-player"' in player_page
assert 'id="kc-native-url"' in player_page and 'id="kc-native-open-url"' in player_page and 'id="kc-native-launch"' in player_page
assert 'id="kc-native-launch"' in player_page and 'Полноэкранный просмотр' in player_page
assert "new URL(urlInput.value.trim())" in player_js and 'url.protocol !== "https:"' in player_js and "requestFullscreen()" in player_js and "window.location.assign(" not in player_js and "window.open(" not in player_js
assert "local:true" in player_js and "local:false" in player_js and "URL.revokeObjectURL(url)" in player_js
assert "webkitdirectory" in player_page and "pointerdown" in player_js and "pinchStartDistance" in player_js
assert 'id="local-media-workspace"' not in media_page and 'id="media-local-vault"' not in media_page
assert "Google Диск" in cloud_page and "Общая семейная папка «IRA KOMAROVA»" in cloud_page
assert "Cloudflare Worker" in cloud_page and "R2 не используется" in cloud_page
drive_js = (root / "assets/js/media-google-drive.js").read_text(encoding="utf-8")
assert "media-google-drive.js" in media_page and "drive.file" in drive_js
assert "https://drive.google.com/drive/folders/1iXA0hE5-mVWSON2MQFCCqT2az0uIsHDO?usp=drive_link" in media_page
assert "Семейный архив Cloudflare R2" not in media_page and "data-fc-upload" not in media_page
assert "Этот сайт пока не загружает туда файлы" not in cloud_page
assert registry["project_cloud_verification"]["uploads_allowed"] is False
assert registry["project_cloud_verification"]["bucket_and_table_verified"] is False
for route in (
    '"/about/"', '"/account/"', '"/changes/"', '"/zh-cn/"', '"/cloud-network/"', '"/ai-control/"',
    '"/desktop/"', '"/events/"', '"/legal/"', '"/map/"', '"/observatory/"',
    '"/offline.html"', '"/projects/"', '"/real-map/"', '"/server-control/"',
    '"/status/"', '"/tasks/"', '"/telegram/"', '"/tv/"', '"/world-3d-demo/"',
    '"/world-3d/panoramas/"', '"/artbuk/"', '"/install/"', '"/install/apple/"'
):
    assert route in guidance_js, f"Missing page-specific contextual guidance: {route}"
assert 'path.endsWith(".html")' in guidance_js, "HTML file routes must not be normalized as directory routes"
install_general = (root / "install-app.md").read_text(encoding="utf-8")
install_apple = (root / "install.md").read_text(encoding="utf-8")
assert "permalink: /install/" in install_general
assert "permalink: /install/apple/" in install_apple
assert install_general.count("permalink: /install/") == 1
assert install_apple.count("permalink: /install/apple/") == 1
for token in ("const shortcuts", "kc-guidance__shortcuts", "scrollIntoView", "prefers-reduced-motion", "target.disabled", "target.closest(\"[hidden]\")"):
    assert token in guidance_js, f"Missing in-page guidance navigation behavior: {token}"
for page_path, selector, marker in (
    ("music.md", 'label[for="music-files"]', 'for="music-files"'),
    ("media.md", 'label[for="media-file-input"]', 'for="media-file-input"'),
    ("travel.md", "#kc-travel-city-select", 'id="kc-travel-city-select"'),
    ("walks-module/index.md", "[data-wm-map]", "data-wm-map"),
    ("family-board.md", '[data-fb-tab="map"]', 'data-fb-tab="map"'),
    ("health.md", "[data-health-form]", "data-health-form"),
    ("movement.md", '[data-move-class="morning"]', 'data-move-class="morning"'),
    ("journalism.md", "[data-journalism-form]", "data-journalism-form"),
    ("ira-art/index.md", "[data-save]", "data-save"),
    ("art-gallery/index.md", "[data-gallery-search]", "data-gallery-search"),
    ("museums.md", '[data-museum-tab="pano"]', 'data-museum-tab="pano"'),
    ("real-map.md", "#real-map-datum", 'id="real-map-datum"'),
    ("world-3d/index.md", "#spb-view-2-5d", 'id="spb-view-2-5d"'),
    ("observatory.md", '[data-planet="2"]', 'data-planet="2"'),
    ("tasks.md", "[data-task-form]", "data-task-form"),
    ("tv.md", 'label[for="kc-tv-files"]', 'for="kc-tv-files"'),
    ("desktop/index.html", "#choose-folder", 'id="choose-folder"'),
    ("account.md", "#earth-geolocate", 'id="earth-geolocate"'),
    ("map.md", "#museum-search", 'id="museum-search"'),
    ("cloud-network.md", "[data-region-refresh]", "data-region-refresh"),
    ("server-control.md", "[data-server-city-query]", "data-server-city-query")
):
    assert selector in guidance_js, f"Missing contextual shortcut for {page_path}: {selector}"
    assert marker in (root / page_path).read_text(encoding="utf-8"), f"Shortcut target not found in {page_path}: {marker}"
print("Media, music and cloud workspace checks passed.")
