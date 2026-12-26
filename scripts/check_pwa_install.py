from pathlib import Path
import json
import struct
import sys

site = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
manifest_path = site / "manifest.webmanifest"
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
assert manifest.get("name") == "Мой мир · Ира Комарова"
assert manifest.get("short_name") == "Ира Комарова"
assert manifest.get("display") == "standalone"
assert manifest.get("scope") == "/-ArtBukaBot-/"
assert manifest.get("start_url", "").startswith(manifest["scope"])
icons = {item["sizes"]: item for item in manifest["icons"] if item.get("type") == "image/png"}
for size in ("192x192", "512x512"):
    assert size in icons, f"Missing required PWA icon {size}"
    icon_url_path = icons[size]["src"].replace("/-ArtBukaBot-/", "", 1).lstrip("/")
    icon_path = site / icon_url_path
    assert icon_path.is_file(), f"Missing generated icon: {icon_path}"
    data = icon_path.read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n", f"Not a PNG: {icon_path}"
    width, height = struct.unpack(">II", data[16:24])
    assert (width, height) == tuple(map(int, size.split("x"))), f"Wrong dimensions for {icon_path}: {width}x{height}"
apple_icon = site / "assets" / "icons" / "ira-komarova-180.png"
assert apple_icon.is_file(), f"Missing iOS touch icon: {apple_icon}"
apple_data = apple_icon.read_bytes()
assert apple_data[:8] == bytes.fromhex("89504e470d0a1a0a"), f"Not a PNG: {apple_icon}"
assert struct.unpack(">II", apple_data[16:24]) == (180, 180), "Wrong iOS touch icon dimensions"
assert (site / "service-worker.js").is_file()
assert (site / "install" / "index.html").is_file()
assert (site / "assets" / "icons" / "ira-komarova.svg").is_file()
layout = Path("_layouts/default.html").read_text(encoding="utf-8")
assert "manifest.webmanifest" in layout and "pwa-install.js" in layout
assert "apple-mobile-web-app-capable" in layout
assert "apple-mobile-web-app-title" in layout
assert "viewport-fit=cover" in layout
assert "ira-komarova-180.png" in layout
assert "ira-soft-theme.css" in layout
install_page = (site / "install" / "index.html").read_text(encoding="utf-8")
assert "Android" in install_page and "iPhone" in install_page and "Windows" in install_page
apple_install_path = site / "install" / "apple" / "index.html"
assert apple_install_path.is_file(), f"Missing Apple installation guide: {apple_install_path}"
apple_install_page = apple_install_path.read_text(encoding="utf-8")
assert "iPhone" in apple_install_page and "iPad" in apple_install_page and "MacBook" in apple_install_page
assert "Safari" in apple_install_page and "Добавить в Dock" in apple_install_page
assert "не синхронизирует локальные файлы между устройствами" in apple_install_page

home = site / "index.html"
assert home.is_file(), f"Missing canonical family home page: {home}"
home_html = home.read_text(encoding="utf-8")
assert 'id="kc-home-title"' in home_html and 'class="kc-home-hero"' in home_html and 'data-i18n="hero.title"' in home_html and "KOMAROVA_CORE" in home_html and "Family Digital Platform" in home_html
assert 'class="kc-memory-hero__ira"' in home_html and 'data-i18n="hero.cta"' in home_html
assert 'class="kc-family-gallery"' in home_html
assert home_html.count("data-home-gallery-view") == 7, "The family homepage must contain seven interactive gallery photographs"
assert "home-family-gallery.css" in home_html and "home-family-gallery.js" in home_html
viewer_script = Path("assets/js/home-family-gallery.js").read_text(encoding="utf-8")
for token in ("data-viewer-close", "data-viewer-prev", "data-viewer-next", "data-viewer-play", "data-viewer-zoom-in", "data-viewer-zoom-out", "addEventListener(\"wheel\"", "requestFullscreen", "ArrowLeft", "ArrowRight"):
    assert token in viewer_script, f"Homepage family gallery viewer behavior missing: {token}"
assert 'kc-home-navigation-overrides.css' in layout
for obsolete in ("С днём рождения, Ира", "3 декабря 2026", "data-birthday-player", "Главная открытка"):
    assert obsolete not in home_html, f"Obsolete birthday homepage content remains: {obsolete}"

media_manifest_path = site / "media.webmanifest"
media_manifest = json.loads(media_manifest_path.read_text(encoding="utf-8"))
assert media_manifest.get("name") == "KOMAROVA_CORE MEDIA"
assert media_manifest.get("short_name") == "CORE MEDIA"
assert media_manifest.get("display") == "standalone"
assert media_manifest.get("scope") == "/-ArtBukaBot-/"
assert media_manifest.get("start_url") == "/-ArtBukaBot-/media/?source=pwa-install#repository-photo-gallery"
media_icons = {item["sizes"]: item for item in media_manifest["icons"] if item.get("type") == "image/png"}
for size in ("192x192", "512x512"):
    assert size in media_icons, f"Missing Media PWA icon {size}"
    icon_url_path = media_icons[size]["src"].replace("/-ArtBukaBot-/", "", 1).lstrip("/")
    icon_path = site / icon_url_path
    assert icon_path.is_file(), f"Missing Media PWA icon: {icon_path}"
    data = icon_path.read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n", f"Not a PNG: {icon_path}"
    width, height = struct.unpack(">II", data[16:24])
    assert (width, height) == tuple(map(int, size.split("x"))), f"Wrong dimensions for {icon_path}"
media_page = site / "media" / "index.html"
assert media_page.is_file(), f"Missing Media page: {media_page}"
media_html = media_page.read_text(encoding="utf-8")
assert 'id="local-media-workspace"' not in media_html and "id='local-media-workspace'" not in media_html, "The family gallery must not mount the universal media studio"
assert "media-library.js" not in media_html and "media-vault.js" not in media_html, "The universal media player must not be mounted in the family archive"
assert "/media-player/" in media_html, "The family archive must retain a visible route to the separate media player"
assert "data-pwa-install" in media_html and "data-pwa-status" in media_html
assert "media.webmanifest" in media_html
assert (site / "assets" / "icons" / "komarova-core-media.svg").is_file()
assert (site / "assets" / "icons" / "komarova-core-media-180.png").is_file()
assert "komarova-core-media-512.png" in Path("service-worker.js").read_text(encoding="utf-8")

print("PWA install contract passed: branded manifest, iOS touch icon, desktop/mobile launcher icons, responsive home workspace, Apple install guidance and offline shell.")
