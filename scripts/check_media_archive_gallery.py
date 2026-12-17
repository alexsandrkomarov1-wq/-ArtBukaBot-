from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
page=(root/"media.md").read_text(encoding="utf-8")
css=(root/"assets/css/media-archive-gallery.css").read_text(encoding="utf-8")
js=(root/"assets/js/media-archive-gallery.js").read_text(encoding="utf-8")
ux=(root/"assets/js/kc-gallery-25d-ux.js").read_text(encoding="utf-8")
ux_css=(root/"assets/css/kc-gallery-25d-ux.css").read_text(encoding="utf-8")
assert "Предыдущие фото" in ux and "Следующие фото" in ux
assert "Открыть 2.5D-пространство" in ux
assert "image-rendering:auto" in ux_css and "object-fit:contain!important" in ux_css
assert "backdrop-filter:blur(16px)" in ux_css
assert "Моменты нашей жизни" in page and "СЕМЕЙНАЯ КОЛЛЕКЦИЯ" in page
assert 'setInterval' in js and 'pointermove' in js and 'pointerup' in js
assert 'data-archive-open-viewer' in js and 'media-player' in js
assert 'media-google-drive' not in js and 'accounts.google.com' not in js
assert all(f'data-archive-frame="{i}"' in page for i in range(3))
assert "archive-book-spread" in page and "archive-photo-sharpen" in page
assert "data-archive-music" not in page and 'data-archive-gallery-toggle' in page
assert "tour-audio-hub" not in page, "Audio guides must not be embedded in the family photo archive"
workspace=(root/"workspace/index.md").read_text(encoding="utf-8")
menu=(root/"assets/js/assistant-menu.js").read_text(encoding="utf-8")
assert "<iframe" not in workspace and 'data-kc-workspace-pane="media"' in workspace, "Workspace must use native tools, not copied embedded pages"
assert '["Музыка","/music/"]' in menu and '["Аудиогиды","/walks-module/"]' in menu, "Dedicated music and audio-guide destinations must remain in navigation"
assert "data-pwa-install" in page and "data-pwa-help" in page
assert "data-archive-open" in page and "archive-footer-links" in page
assert "backdrop-filter:blur(10px)" in css and "backdrop-filter:blur(16px)" in css
assert "object-position:center 15%" in css and "feConvolveMatrix" in page
assert "@media(max-width:900px)" in css and "@media(max-width:620px)" in css and "@media(max-width:390px)" in css
assert "prefers-reduced-motion:reduce" in css
assert "media-file-input" in js and "media-folder-input" in js and "media-slideshow" in js
assert "media-assistant-bar" in js and "media-folder-tree" in js
assert "URL.createObjectURL" in js and "URL.revokeObjectURL" in js
assert not any(not line.strip() for line in js.splitlines()), "Unexpected blank line in media-archive-gallery.js"
ids=re.findall(r'\bid="([^"]+)"',page)
dupes=sorted({value for value in ids if ids.count(value)>1})
assert not dupes, f"Duplicate IDs: {dupes}"
print("Family archive gallery responsive contract passed.")
