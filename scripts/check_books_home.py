from pathlib import Path
root=Path(__file__).resolve().parents[1]
layout=(root/"_layouts/default.html").read_text(encoding="utf-8")
home=(root/"_includes/books-home.html").read_text(encoding="utf-8")
admin=(root/"_includes/books-admin.html").read_text(encoding="utf-8")
script=(root/"assets/js/ira-books-home.js").read_text(encoding="utf-8")
css=(root/"assets/css/kc-books-home.css").read_text(encoding="utf-8")
menu=(root/"assets/js/assistant-menu.js").read_text(encoding="utf-8")
assert (root/"books.md").exists(), "Standalone open Book World page must remain available"
assert "Книжный мир" in menu and "/books/" in menu and "Книжный клуб на двоих" in menu and "Журналистика и истории" in menu and "/journalism/" in menu
assert "kc:open-books" in script, "Books workspace must retain its local open event handler"
assert "Что почитать" in home and "Что послушать" in home
assert "Алиса в стране чудес" in home and "Евгений Онегин" in home
assert "data-kc-audio-narrator" in home and "data-kc-audio-play" in home
assert "roman-kuznetsov" in script and "katerina-brand" in script
assert "youtube-nocookie.com/embed/" in script
assert "gutenberg.org/files/19573/mp3/" not in script and "data-kc-audio-track" not in home
assert "Внешний плеер YouTube" in home and "data-kc-audio-embed" in home and "youtube-nocookie.com/embed/" in script
assert "data-kc-play-melody" in home and "AudioContext" in script
assert "data-kc-reader-text" in home and "data-kc-reader-source" in home
assert "wikisource.org/w/api.php" in script and "DOMParser" in script
assert "data-kc-reader-url" in home and "data-kc-player-stop" in home
assert "data-kc-audio-file" in home and "URL.createObjectURL" in script
assert "env(safe-area-inset-bottom" in css and "34px" in css
assert "48px" in css and "32px" in css
assert all(token in admin for token in ("01 / КОЛЛЕКЦИЯ","02 / РАБОЧИЙ СТОЛ","03 / АУДИОЧИТАЛКА","04 / АУДИОФАЙЛЫ"))
assert "data-books-form" in admin and "data-books-app" in admin
assert "Bluetooth" not in home and "кэш браузера" not in home
assert "writing-store.js" in layout and "books-notes.js" in layout
assert "Check media viewer interface contract" in (root/".github/workflows/pages-build.yml").read_text(encoding="utf-8")
for name,content in (("books-home.html",home),("books-admin.html",admin),("ira-books-home.js",script),("kc-books-home.css",css)):
    assert not any(not line.strip() for line in content.splitlines()), f"Blank line in {name}"
print("Home books popover, audio player, admin isolation and iPhone safe-area contract passed.")

engine=(root/"assets/js/book-engine.js").read_text(encoding="utf-8")
page=(root/"books.md").read_text(encoding="utf-8")
assert "data-book-local-engine" in page and "book-local-import" in page
assert "book-engine.js" in page and "book-world.css" in page
assert "data-book-mode-button=\"read\"" in page and "data-book-mode-button=\"listen\"" in page
assert "book-world-extra" in page and "book-world-modes.js" in page
assert "book-audio-player" in page and "book-audio-import" in page
assert "indexedDB.open" in engine and "komarova-book-engine-v1" in engine
assert "application/pdf" in page and ".epub" in page and ".markdown" in page
assert "renderTo(host" in engine and "navigator.share" in engine
assert "book-engine-pdf" in engine and "blob.text()" in engine
assert "200*1024*1024" in engine and "URL.revokeObjectURL" in engine
