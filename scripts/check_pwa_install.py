from pathlib import Path
import json
import struct
import sys

site = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
manifest_path = site / "manifest.webmanifest"
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
assert manifest.get("name") == "Ира Комарова · Семейный мир"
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
assert (site / "zh-cn" / "index.html").is_file()
assert (site / "assets" / "icons" / "ira-komarova.svg").is_file()
layout = Path("_layouts/default.html").read_text(encoding="utf-8")
assert "manifest.webmanifest" in layout and "pwa-install.js" in layout
assert "zh-CN" in layout and "ira-komarova.svg" in layout
assert "apple-mobile-web-app-capable" in layout
assert "apple-mobile-web-app-title" in layout
assert "viewport-fit=cover" in layout
assert "ira-komarova-180.png" in layout
assert "ira-soft-theme.css" in layout

home = site / "index.html"
assert home.is_file(), f"Missing personal world home page: {home}"
home_html = home.read_text(encoding="utf-8")
for phrase in ("Мой мир", "Путешествия и города", "Фотостудия и видео", "Семейный круг", "Тепло дома", "Прочитать письмо от папы", "Моё движение"):
    assert phrase in home_html, f"Missing personal world home content: {phrase}"
assert "Атмосфера" in home_html
assert "Сменить фон" in desktop_js
desktop_js = Path("assets/js/experience-shell.js").read_text(encoding="utf-8")
for theme in ("garden", "sea", "lavender", "mountains", "city", "ira-desktop-wallpaper-v1"):
    assert theme in desktop_js, f"Missing wallpaper theme or preference key: {theme}"
soft_css = Path("assets/css/ira-soft-theme.css").read_text(encoding="utf-8")
for selector in ('body[data-wallpaper="sea"]', 'body[data-wallpaper="lavender"]', 'body[data-wallpaper="mountains"]', 'body[data-wallpaper="city"]', ".ira-desktop-grid", ".ira-home-note"):
    assert selector in soft_css, f"Missing desktop styling: {selector}"


media_manifest_path = site / "media.webmanifest"
media_manifest = json.loads(media_manifest_path.read_text(encoding="utf-8"))
assert media_manifest.get("name") == "KOMAROVA_CORE MEDIA"
assert media_manifest.get("short_name") == "CORE MEDIA"
assert media_manifest.get("display") == "standalone"
assert media_manifest.get("scope") == "/-ArtBukaBot-/"
assert media_manifest.get("start_url") == "/-ArtBukaBot-/media/?source=pwa-install#local-media-workspace"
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
assert "data-pwa-install" in media_html and "data-pwa-status" in media_html
assert "media.webmanifest" in media_html
assert (site / "assets" / "icons" / "komarova-core-media.svg").is_file()
assert (site / "assets" / "icons" / "komarova-core-media-180.png").is_file()
assert "komarova-core-media-512.png" in Path("service-worker.js").read_text(encoding="utf-8")

print("PWA install and personal desktop contract passed: branded manifest, iOS metadata, lightweight home workspace, five persistent CSS wallpaper themes and service worker.\n\nPWA install contract passed: branded manifest, 180px iOS touch icon, 192/512 PNG icons, iOS metadata, service worker and install page.")
