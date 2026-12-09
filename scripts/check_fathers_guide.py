from pathlib import Path
import sys
root = Path(__file__).resolve().parents[1]
site = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("_site")
required = ["Папа письмо · Памятка и готовность портала", "Главная открытка и галерея", "Книги и истории", "Музыкальный проигрыватель", "Личный архив и приватность", "Установка на экран телефона", "Примечание о проекте", "Плеер работает средствами браузера устройства", "не синхронизируются с другими устройствами", "Портал продолжает развиваться.", "чтение файла обратно и проверка контрольной суммы", "Паспорт готовности портала", "Материковый Китай", "Baidu Netdisk", "Google Drive"]
pages = [site / "index.html", site / "media" / "index.html"]
for path in pages:
    assert path.is_file(), f"Generated page is missing: {path}"
    html = path.read_text(encoding="utf-8")
    for phrase in required:
        assert phrase in html, f"{path}: missing guide content: {phrase}"
    assert "fathers-readiness.js" in html, f"{path}: readiness diagnostics script is not linked"
    assert "kc-fathers-guide.css" in html, f"{path}: guide stylesheet is not linked"
layout = (root / "_layouts" / "default.html").read_text(encoding="utf-8")
footer_start = layout.find('<footer class="site-footer">')
footer_links = layout.find('footer-inner', footer_start)
guide = layout.find("{% include fathers-guide.html %}", footer_start)
footer_end = layout.find("</footer>", guide)
assert 0 <= footer_start < footer_links < guide < footer_end, "Father's guide include must be the last element inside the site footer"
css = (root / "assets" / "css" / "kc-fathers-guide.css").read_text(encoding="utf-8")
assert "calc(34px + env(safe-area-inset-bottom,0px))" in css, "iPhone bottom safe-area padding must be at least 34px plus the device inset"
assert "min-height:48px" in css, "Guide summary must keep a comfortable touch target"
assert "font-size:12.5px" in css, "Guide text must remain compact but readable"
print("Father's portal guide contract passed.")
