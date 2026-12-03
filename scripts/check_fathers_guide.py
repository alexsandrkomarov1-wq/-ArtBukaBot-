from pathlib import Path
import sys
site = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("_site")
required = ["От папы · Памятка по возможностям портала", "Главная открытка и галерея", "Книги и истории", "Музыкальный проигрыватель", "Личный архив и приватность", "Установка на экран телефона", "Примечание о проекте", "Play/Pause", "кнопка «+»", "126 часов", "3 декабря 2026 года", "Две открытые технические задачи"]
pages = [site / "index.html", site / "media" / "index.html"]
for path in pages:
    assert path.is_file(), f"Generated page is missing: {path}"
    html = path.read_text(encoding="utf-8")
    for phrase in required:
        assert phrase in html, f"{path}: missing guide content: {phrase}"
    assert "kc-fathers-guide.css" in html, f"{path}: guide stylesheet is not linked"
    footer_links = html.find('class="footer-inner"')
    guide = html.find('class="kc-fathers-guide"')
    footer_end = html.find("</footer>", guide)
    assert 0 <= footer_links < guide < footer_end, f"{path}: guide must be the last item inside the site footer"
css = (Path(__file__).resolve().parents[1] / "assets" / "css" / "kc-fathers-guide.css").read_text(encoding="utf-8")
assert "calc(34px + env(safe-area-inset-bottom,0px))" in css, "iPhone bottom safe-area padding must be at least 34px plus the device inset"
assert "min-height:48px" in css, "Guide summary must keep a comfortable touch target"
assert "font-size:12.5px" in css, "Guide text must remain compact but readable"
print("Father's portal guide contract passed.")
