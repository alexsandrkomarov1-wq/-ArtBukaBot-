---
layout: default
title: Книжный мир · KOMAROVA_CORE
permalink: /books/
description: Открытые книжные каталоги, доступные электронные издания и личная читательская полка.
---
<link rel="stylesheet" href="{{ '/assets/css/book-world.css' | relative_url }}?v=20261216-book-world-1">
<main class="book-world" data-book-world>
<header class="book-world-hero"><p class="book-world-kicker">ЗНАНИЯ · ЛИТЕРАТУРА · ИСТОРИИ</p><h1>Открытый <em>книжный мир</em></h1><p>Ищите книги в каталогах Open Library и Internet Archive, открывайте доступные издания и собирайте собственную читательскую полку. Каталог открыт; доступ к полному тексту зависит от прав и условий конкретного издания.</p></header>
<section class="book-world-search" aria-labelledby="book-search-title"><h2 id="book-search-title">Найти книгу</h2><form id="book-search-form"><label for="book-search-query">Название, автор или тема</label><div class="book-search-row"><input id="book-search-query" type="search" maxlength="160" placeholder="Например, история архитектуры" required><select id="book-search-source" aria-label="Источник поиска"><option value="all">Все каталоги</option><option value="openlibrary">Open Library</option><option value="archive">Internet Archive</option></select><button type="submit">Искать</button></div></form><p id="book-search-status" role="status" aria-live="polite">Поиск выполняется только после отправки запроса.</p><div id="book-search-results" class="book-world-results" aria-live="polite"></div></section>
<section class="book-world-shelf"><div class="book-world-section-heading"><div><p class="book-world-kicker">ЛИЧНАЯ КОЛЛЕКЦИЯ</p><h2>Моя книжная полка</h2></div><span>Сохраняется в этом браузере</span></div><div id="book-world-shelf" class="book-world-results"></div><p class="book-world-note">Полка пока локальная: она не синхронизируется между телефоном и компьютером. Сохранение книги не скачивает и не копирует её текст.</p></section>
<section class="book-world-sources"><h2>Открытые каталоги</h2><a href="https://openlibrary.org/" target="_blank" rel="noopener noreferrer">Open Library · каталог книг ↗</a><a href="https://archive.org/details/texts" target="_blank" rel="noopener noreferrer">Internet Archive · тексты и книги ↗</a><a href="https://www.gutenberg.org/" target="_blank" rel="noopener noreferrer">Project Gutenberg · общественное достояние ↗</a></section>
<footer class="book-world-legal">Открытый каталог не означает, что каждая книга свободна для скачивания. Используйте доступные общественному достоянию, лицензированные или предоставленные для контролируемого чтения издания. Условия доступа и выдачи устанавливает источник.</footer>
</main>
<script src="{{ '/assets/js/books-world.js' | relative_url }}?v=20261216-book-world-1" defer></script>
