from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1]
site = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("_site")
for path in (site / "index.html", site / "media" / "index.html"):
    assert path.is_file(), f"Generated page is missing: {path}"
    html = path.read_text(encoding="utf-8")
    for forbidden in ("Папино письмо", "Ира, я собрал здесь наши фотографии", "С любовью, папа.", "kc-fathers-guide"):
        assert forbidden not in html, f"{path}: removed father letter is still present: {forbidden}"
layout = (root / "_layouts" / "default.html").read_text(encoding="utf-8")
assert "fathers-guide.html" not in layout, "Father letter is still included by the site layout"
assert not (root / "_includes" / "fathers-guide.html").exists(), "Obsolete father-letter partial still exists"
assert "data-kc-admin" not in layout and "Для администратора" not in layout, "Admin tools must not appear on the family-facing site"
assert "mini-product-polish.css" in layout, "Responsive product styles are not loaded"
print("Removed-family-letter contract passed.")
