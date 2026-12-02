from __future__ import annotations

import sys
from pathlib import Path


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "_site").resolve()
    source = Path(__file__).resolve().parents[1]
    errors: list[str] = []

    layout = (source / "_layouts/default.html").read_text(encoding="utf-8")
    home = (source / "index.md").read_text(encoding="utf-8")
    assistant = (source / "assets/js/roaming-assistant.js").read_text(encoding="utf-8")
    autonomous = (source / "assets/js/komarova-core-autonomous.js").read_text(encoding="utf-8")
    backdrop = (source / "assets/js/kc-architecture-backdrop.js").read_text(encoding="utf-8")
    atelier = source / "artbuk/index.md"

    if layout.count("komarova-core-autonomous.js") != 1:
        errors.append("autonomous script must be included exactly once in the shared layout")
    if layout.count("kc-atelier-visual.css") != 1:
        errors.append("shared Atelier visual stylesheet must be included exactly once")
    if layout.find("komarova-core-autonomous.js") > layout.find("</body>"):
        errors.append("autonomous script must load before the closing body tag")
    if not atelier.is_file() or "title: Мастерская АртБука" not in atelier.read_text(encoding="utf-8"):
        errors.append("the /artbuk/ workshop page or its permalink is missing")
    if "href=\"{{ '/artbuk/' | relative_url }}\"" not in home:
        errors.append("the homepage world directory is missing the Atelier link")
    if 'atelier: base + "/artbuk/"' not in assistant or "Мастерская АртБука" not in layout:
        errors.append("the common navigation or flower assistant does not expose the Atelier")
    for token in ("data-kc-artwork-upload", "kc.userArtwork.v1", "createImageBitmap", "/world-3d/"):
        if token not in autonomous:
            errors.append(f"autonomous artwork module is missing required behavior: {token}")
    if "__KC_USER_ARTWORK_ACTIVE__" not in backdrop:
        errors.append("automatic panorama rotation can overwrite the selected user artwork")
    if not (root / "artbuk" / "index.html").is_file():
        errors.append("generated /artbuk/ page is missing from the Jekyll output")

    if errors:
        print("Atelier/autonomous contract failed:")
        for error in errors:
            print(f" - {error}")
        return 1
    print("Atelier/autonomous contract passed: shared script, user artwork, assistant route and /artbuk/ page.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
