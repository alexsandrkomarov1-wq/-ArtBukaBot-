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

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        classes = (values.get("class") or "").split()
        if "ira-world-card" in classes:
            self.cards.append((tag, values.get("href")))
        if "data-core-network-popover" in values:
            self.network_popovers += 1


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

    if "data-ira-world-modal" not in content or "aria-modal=\\"true\\"" not in content:\n        errors.append("birthday world directory modal is missing")\n    if parser.network_popovers != 1:
        errors.append(f"expected one compact network popover in the common menu, found {parser.network_popovers}")
    if "kc-menu-network-trigger" not in content:
        errors.append("compact network connection control is missing")
    if re.search(r'class="[^"]*(?:core-network-home|server-control-home)', content):
        errors.append("oversized network panels are still present on the homepage")
    if "/museums/" not in content:
        errors.append("museum and art workspace link is missing")

    if errors:
        print("Homepage portal check failed:")
        for error in errors:
            print(f" - {error}")
        return 1

    print(f"Homepage portal check passed: {len(parser.cards)} linked world sections, a birthday modal and one compact network popover.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
