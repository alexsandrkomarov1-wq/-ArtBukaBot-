from __future__ import annotations
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
class HomeParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.cards: list[tuple[str, str | None]] = []
        self.network_popovers = 0
        self.album_openers = 0
        self.photo_slots: list[str] = []
        self.video_slots: list[str] = []
        self.mute_slots: list[str] = []
        self.fullscreen_slots: list[str] = []
    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        classes = (values.get("class") or "").split()
        if "ira-world-card" in classes:
            self.cards.append((tag, values.get("href")))
        if "data-core-network-popover" in values:
            self.network_popovers += 1
        if "data-album-open" in values:
            self.album_openers += 1
        if tag == "input" and "data-ira-photo" in values:
            self.photo_slots.append(values["data-ira-photo"] or "")
        if tag == "video" and "data-ira-video-preview" in values:
            self.video_slots.append(values["data-ira-video-preview"] or "")
        if tag == "button" and "data-ira-video-mute" in values:
            self.mute_slots.append(values["data-ira-video-mute"] or "")
        if tag == "button" and "data-ira-video-fullscreen" in values:
            self.fullscreen_slots.append(values["data-ira-video-fullscreen"] or "")
def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "_site").resolve()
    home = root / "index.html"
    if not home.is_file():
        print("ERROR: generated homepage index.html is missing")
        return 1
    content = home.read_text(encoding="utf-8")
    parser = HomeParser()
    parser.feed(content)
    errors: list[str] = []
    if not parser.cards:
        errors.append("birthday homepage modal contains no world-section links")
    for index, (tag, href) in enumerate(parser.cards, start=1):
        if tag != "a" or not href:
            errors.append(f"workspace card {index} is not a working link")
    if "data-ira-world-modal" not in content:
        errors.append("birthday world directory modal is missing")
    if parser.album_openers < 5:
        errors.append(f"all five homepage album entry points must be present, found {parser.album_openers}")
    cover_script = (Path(__file__).resolve().parents[1] / "assets/js/ira-museum-cover.js").read_text(encoding="utf-8")
    if 'querySelectorAll("[data-album-open]")' not in cover_script or "openButtons.forEach(button=>button.addEventListener(\"click\",open))" not in cover_script:
        errors.append("every homepage album entry point must open the family gallery")
    if re.search(r'class="[^"]*(?:core-network-home|server-control-home)', content):
        errors.append("oversized network panels are still present on the homepage")
    menu_markup = content.partition('<nav class="kc-menu-list"')[2].partition("</nav>")[0]
    if not menu_markup or menu_markup.count('class="kc-menu-item"') != 6 or "data-kc-menu-item" in content:
        errors.append("the main drawer must expose exactly six user-facing destinations")
    if "Связь с Telegram" not in menu_markup or "/telegram/" not in menu_markup:\n        errors.append("the Telegram destination must remain available in the family menu")\n    if "data-family-helper" not in content or content.count("data-family-helper-action=") != 4:
        errors.append("the family helper popup must expose all four local actions")
    if "data-kc-admin" in content or "Для администратора" in content:
        errors.append("administrator and technical panels must stay out of the family-facing site")
    if content.count("data-birthday-track=") != 3:
        errors.append("the birthday facade must expose exactly three original melodies")
    expected_slots = ["1", "2", "3", "4", "5", "6"]
    if parser.photo_slots != expected_slots:
        errors.append(f"expected six photo input slots in order, found {parser.photo_slots}")
    if parser.video_slots != expected_slots:
        errors.append(f"expected one video preview per photo slot, found {parser.video_slots}")
    if parser.mute_slots != expected_slots:
        errors.append(f"expected one mute control per video slot, found {parser.mute_slots}")
    if parser.fullscreen_slots != expected_slots:
        errors.append(f"expected one fullscreen control per video slot, found {parser.fullscreen_slots}")
    for slot in expected_slots:
        if f'id="ira-photo-{slot}"' not in content:
            errors.append(f"existing photo input id ira-photo-{slot} was changed or removed")
    if content.count('accept="image/*,video/*,.heic,.heif,.mov,.mp4"') != 6:
        errors.append("all six photo inputs must accept iPhone HEIC/HEIF and MOV/MP4 media")
    source_root = Path(__file__).resolve().parents[1]
    facade_script = (source_root / "assets/js/ira-home-facade.js").read_text(encoding="utf-8")
    for token in ("heic2any", "IndexedDB", 'kind:"video"', "data-ira-video-mute", "requestFullscreen", "video.play()"):
        if token not in facade_script:
            errors.append(f"homepage media handler is missing required behavior: {token}")
    layout_source = (source_root / "_layouts/default.html").read_text(encoding="utf-8")
    if "heic2any@0.0.4" not in layout_source:
        errors.append("pinned HEIC conversion library is not loaded on the homepage")
    if errors:
        print("Homepage portal check failed:")
        for error in errors:
            print(f" - {error}")
        return 1
    print(f"Homepage portal check passed: {len(parser.cards)} legacy world links, six clean menu destinations, administrator drawer and three birthday melodies.")
    return 0
if __name__ == "__main__":
    raise SystemExit(main())
