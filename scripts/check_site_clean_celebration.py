from html.parser import HTMLParser
import json
from pathlib import Path
import sys

root=Path(sys.argv[1] if len(sys.argv)>1 else "_site")
layout=Path("_layouts/default.html").read_text(encoding="utf-8")
css=Path("assets/css/site-clean-celebration.css").read_text(encoding="utf-8")
js=Path("assets/js/site-clean-celebration.js").read_text(encoding="utf-8")
home=(root/"index.html").read_text(encoding="utf-8")
media=(root/"media"/"index.html").read_text(encoding="utf-8")
music=(root/"music"/"index.html").read_text(encoding="utf-8")

class AttributeProbe(HTMLParser):
    def __init__(self):
        super().__init__()
        self.attributes={}
    def handle_starttag(self,tag,attrs):
        for name,value in attrs:
            self.attributes[name]=self.attributes.get(name,0)+1

def probe(source):
    parser=AttributeProbe()
    parser.feed(source)
    return parser.attributes

menu=layout.partition('<div class="kc-menu-root">')[2].partition('<div class="family-helper"')[0]
assert menu and menu.count('data-kc-nav-screen="')==3 and 'data-kc-menu-drawer' in menu and 'data-kc-nav-spaces' in menu and 'data-kc-nav-sections' in menu and 'data-kc-nav-tools' in menu,"The shared menu must expose exactly three navigation screens and their workspace, section and tool containers"
assert 'data-kc-menu-empty' in menu and 'data-ira-chat-open' in menu and 'data-kc-menu-item' not in layout,"The three-screen menu must retain its empty state and local family-helper control without legacy item hooks"
assert 'data-family-helper' in layout and layout.count('data-family-helper-action=')==4,"The family helper popup must include its four local actions"
MENU_JS=Path("assets/js/assistant-menu.js").read_text(encoding="utf-8")
assert "Telegram" in MENU_JS and "/telegram/" in MENU_JS,"Telegram entry must remain available as a contextual secondary destination"
assert "Для администратора" not in layout and "data-kc-admin" not in layout,"Administrator controls must not appear on the family-facing site"
assert 'id="kc-home-title"' in home and 'class="kc-home-hero"' in home and 'data-i18n="hero.title"' in home and "KOMAROVA_CORE" in home and "Family Digital Platform" in home and 'class="kc-memory-hero__ira"' in home and 'data-i18n="hero.cta"' in home and "Открыть альбом" in home,"The canonical homepage must identify KOMAROVA_CORE while retaining the Ira-centered family album hero"
gallery=home.partition('class="kc-family-gallery"')[2].partition("</div>")[0]
assert gallery.count("<figure")==7,"The canonical family homepage must contain seven family photographs"
assert "С днём рождения, Ира" not in home,"The canonical homepage must not be a birthday dedication"
assert "data-birthday-player" not in home and "3 декабря 2026" not in home,"Birthday-only homepage components must be removed"

media_attrs=probe(media)
music_attrs=probe(music)
assert media_attrs.get("data-archive-frame",0)==3,"The family gallery must render three independent archive windows"
assert media_attrs.get("data-archive-gallery-toggle",0)>=1,"The family album must expose its own slideshow control"
assert (root/"media-player"/"index.html").is_file(),"The universal web media player route must remain available"
assert "/media-player/" in home or "/media-player/" in media,"The restored web media player must have a visible route"
assert "data-archive-music" not in media_attrs,"Music playback must remain a separate workspace, not be embedded in the family album"
assert music_attrs.get("id",0)>=1 and 'id="music-audio"' in music,"The standalone music workspace must provide its own audio player"
assert 'id="media-file-input"' in media,"Google Drive upload picker must remain on the family archive page"
for name in ("1.jpg","2.jpg","3.jpg","4.jpg","5.jpg","6.jpg","11.jpg"):
    assert (root/"assets"/"media"/"photos"/name).is_file(),f"Missing family photo {name}"
assert "backdrop-filter:blur(10px)" in css or "backdrop-filter:blur(12px)" in css
assert "max-width:760px" in css and "prefers-reduced-motion" in css
assert "AudioContext" in js and "data-clean-gallery" in js
assert "\n\n" not in css and "\n\n" not in js,"New CSS and JS must not contain blank lines"
assert "data-kc-menu-network" not in layout,"Technical network controls must not remain in the user menu"

assistant_page=(root/"assistant"/"index.html").read_text(encoding="utf-8")
assert "kc-locale.js" in assistant_page and 'data-i18n="assistant.mic"' in assistant_page,"The Ira dialogue must share the selected locale"
assert 'data-kc-locale' in home,"The homepage must expose the language selector"
assert "kc-chinese-ui.js" not in home,"The legacy Chinese-only script must not be loaded globally"
for code in ("en","zh","it"):
    pack_path=root/"assets"/"locales"/f"{code}.json"
    assert pack_path.is_file(),f"Missing lazy locale pack: {code}"
    pack=json.loads(pack_path.read_text(encoding="utf-8"))
    assert pack.get("hero.cta") and pack.get("assistant.mic"),f"Incomplete core UI translations: {code}"
    assert pack_path.stat().st_size < 12000,f"Locale pack is unexpectedly large: {code}"

print("Site contract passed: three-screen workspace navigation, family helper, seven-photo homepage, three-window family gallery and separate music workspace.")
