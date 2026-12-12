from pathlib import Path
import sys
root=Path(sys.argv[1] if len(sys.argv)>1 else "_site")
layout=Path("_layouts/default.html").read_text(encoding="utf-8")
css=Path("assets/css/site-clean-celebration.css").read_text(encoding="utf-8")
js=Path("assets/js/site-clean-celebration.js").read_text(encoding="utf-8")
home=(root/"index.html").read_text(encoding="utf-8")
media=(root/"media"/"index.html").read_text(encoding="utf-8")
menu=layout.partition('<nav class="kc-menu-list"')[2].partition('</nav>')[0]
assert menu and menu.count('class="kc-menu-item"')==6 and 'data-kc-menu-item' not in layout,"The shared menu must contain exactly six main destinations without legacy item hooks"
assert 'data-family-helper' in layout and layout.count('data-family-helper-action=')==4,"The family helper popup must include its four local actions"
assert "Связь с Telegram" in layout and "/telegram/" in layout,"Telegram entry must remain available as a secondary destination"
assert "Для администратора" not in layout and "data-kc-admin" not in layout,"Administrator controls must not appear on the family-facing site"
assert "Мой мир" in home and "С днём рождения, Ира" not in home,"The permanent homepage must be «Мой мир», not a birthday dedication"
assert "data-birthday-player" not in home and "3 декабря 2026" not in home,"Birthday-only homepage components must be removed"
assert media.count('data-archive-frame="') == 3,"The family gallery must show three responsive archive windows"
assert "data-archive-gallery-toggle" in media and "data-archive-music" in media
assert "media-file-input" in media and "media-folder-input" in media
for name in ("1.jpg","2.jpg","3.jpg","4.jpg","5.jpg","6.jpg","7.jpg","8.jpg","9.jpg","10.jpg","11.jpg","12.jpg","13.jpg","15.jpg","17.jpg","18.jpg","19.jpg","20.jpg","21.jpg","22.jpg"):
    assert (root/"assets"/"media"/"photos"/name).is_file(),f"Missing family photo {name}"
assert "backdrop-filter:blur(10px)" in css or "backdrop-filter:blur(12px)" in css
assert "max-width:760px" in css and "prefers-reduced-motion" in css
assert "AudioContext" in js and "data-clean-gallery" in js
assert "\n\n" not in css and "\n\n" not in js,"New CSS and JS must not contain blank lines"
assert "data-kc-menu-network" not in layout,"Technical network controls must not remain in the user menu"
print("Site contract passed: six user destinations, family helper, clean My World homepage and responsive media gallery.")
