from pathlib import Path
import json
import struct
import sys

site = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
manifest_path = site / "manifest.webmanifest"
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
assert manifest.get("name") == "Ира Комарова · KOMAROVA_CORE"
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
assert (site / "service-worker.js").is_file()
assert (site / "install" / "index.html").is_file()
assert (site / "zh-cn" / "index.html").is_file()
assert (site / "assets" / "icons" / "ira-komarova.svg").is_file()
layout = Path("_layouts/default.html").read_text(encoding="utf-8")
assert "manifest.webmanifest" in layout and "pwa-install.js" in layout
assert "zh-CN" in layout and "ira-komarova.svg" in layout
print("PWA install contract passed: branded manifest, 192/512 PNG icons, service worker and install page.")
