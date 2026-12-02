---
layout: default
title: Книги и заметки
permalink: /books/
description: Личная библиотека, заметки и аудиочиталка.
---
<section class="writing-shell" data-books-app>
  <a class="writing-back" href="{{ '/' | relative_url }}">← На главную</a>
  <header class="writing-heading"><p class="ira-kicker">ЛИЧНОЕ ПРОСТРАНСТВО · БИБЛИОТЕКА</p><h1>Книги <em>и заметки.</em></h1><p>Сохраняй свои мысли, веди читательский архив и слушай тексты. Твои заметки и записи пока сохраняются только в этом браузере на этом устройстве.</p><span class="writing-local-status" data-books-status role="status">Локальная библиотека готова к открытию.</span></header>
  <p class="kc-subsection-link"><a href="{{ '/journalism/' | relative_url }}">Писать истории, интервью и заметки ↗</a></p>
  <section class="writing-panel" aria-labelledby="open-books-title" style="margin:0 0 16px">
    <div class="writing-panel-head"><div><span class="writing-kicker">ОТКРЫТАЯ ПОЛКА</span><h2 id="open-books-title">Книги для чтения</h2></div><span>Общественное достояние</span></div>
    <p>Подборка классических произведений, доступных для бесплатного чтения на Викитеке. Это внешние тексты: они не скачиваются автоматически и не занимают память телефона.</p>
    <div class="writing-actions">
      <a class="writing-button writing-primary" href="https://ru.wikisource.org/wiki/Евгений_Онегин_(Пушкин)/СС_1959_(СО)" target="_blank" rel="noopener noreferrer">А. С. Пушкин · «Евгений Онегин» ↗</a>
      <a class="writing-button" href="https://ru.wikisource.org/wiki/Война_и_мир_(Толстой)" target="_blank" rel="noopener noreferrer">Л. Н. Толстой · «Война и мир» ↗</a>
      <a class="writing-button" href="https://ru.wikisource.org/wiki/Преступление_и_наказание_(Достоевский)" target="_blank" rel="noopener noreferrer">Ф. М. Достоевский · «Преступление и наказание» ↗</a>
    </div>
  </section>
  <div class="writing-grid">
    <section class="writing-panel">
      <div class="writing-panel-head"><div><span class="writing-kicker">01 / КОЛЛЕКЦИЯ</span><h2>Моя библиотека</h2></div><span data-books-count>0 записей</span></div>
      <label class="writing-label" for="books-search">Поиск по библиотеке</label><input id="books-search" type="search" placeholder="Название или текст…">
      <div class="writing-list" data-books-list><p class="writing-empty">Пока здесь нет книг и заметок. Создай первую запись справа.</p></div>
      <label class="writing-label" for="books-import">Импорт текста или PDF</label><input id="books-import" type="file" accept=".txt,.md,text/plain,text/markdown,application/pdf">
      <p class="writing-hint">TXT и Markdown можно редактировать и читать вслух. PDF открывается в просмотрщике браузера. EPUB пока не поддерживается встроенным просмотрщиком.</p>
      <iframe class="writing-pdf" data-books-pdf title="Предпросмотр PDF" hidden></iframe>
    </section>
    <section class="writing-panel">
      <div class="writing-panel-head"><div><span class="writing-kicker">02 / РАБОЧИЙ СТОЛ</span><h2>Новая запись</h2></div><span>Автономно</span></div>
      <form data-books-form>
        <input type="hidden" data-books-id>
        <label class="writing-label" for="books-kind">Тип записи</label><select id="books-kind" data-books-kind><option value="book">Книга / текст</option><option value="note">Заметка</option><option value="quote">Цитата</option><option value="reading">Запись о прочитанном</option></select>
        <label class="writing-label" for="books-title">Название</label><input id="books-title" data-books-title maxlength="180" required placeholder="Название книги или заметки">
        <label class="writing-label" for="books-author">Автор / источник</label><input id="books-author" data-books-author maxlength="180" placeholder="Автор, сайт, издание">
        <label class="writing-label" for="books-content">Текст</label><textarea id="books-content" data-books-content rows="13" placeholder="Начни писать или импортируй TXT / Markdown…"></textarea>
        <div class="writing-actions"><button class="writing-button writing-primary" type="submit">Сохранить в библиотеку</button><button class="writing-button" type="button" data-books-new>Новая запись</button></div>
      </form>
      <div class="writing-reader">
        <div class="writing-panel-head"><div><span class="writing-kicker">03 / АУДИОЧИТАЛКА</span><h3>Читать вслух</h3></div><span data-reader-state>Готово</span></div>
        <div class="writing-actions"><button class="writing-button writing-primary" type="button" data-reader-play>▶ Слушать текст</button><button class="writing-button" type="button" data-reader-pause>Пауза</button><button class="writing-button" type="button" data-reader-stop>Остановить</button></div>
        <label class="writing-label" for="reader-rate">Скорость чтения <output data-reader-rate-value>1.0×</output></label><input id="reader-rate" type="range" min="0.7" max="1.5" step="0.1" value="1" data-reader-rate>
        <label class="writing-label" for="reader-volume">Громкость речи</label><input id="reader-volume" type="range" min="0" max="1" step="0.05" value="1" data-reader-volume>
        <p class="writing-hint">Голос использует встроенную функцию браузера и доступные системные голоса. Для Bluetooth-наушников выбери их в настройках устройства.</p>
      </div>
      <div class="writing-reader">
        <div class="writing-panel-head"><div><span class="writing-kicker">04 / АУДИОФАЙЛЫ</span><h3>Слушать аудиокнигу</h3></div></div>
        <label class="writing-label" for="books-audio-file">Открыть аудиофайл с устройства</label><input id="books-audio-file" type="file" accept="audio/*">
        <audio data-books-audio controls preload="metadata"></audio>
        <label class="writing-label" for="books-audio-volume">Громкость плеера</label><input id="books-audio-volume" type="range" min="0" max="1" step="0.05" value="0.8" data-books-audio-volume>
        <button class="writing-button" type="button" data-audio-output>Выбрать аудиовыход / наушники</button><p class="writing-hint" data-audio-output-status>Вывод звука по умолчанию задаётся устройством. Выбор Bluetooth-устройства доступен только в браузерах с поддержкой выбора аудиовыхода.</p>
      </div>
    </section>
  </div>
  <footer class="writing-privacy">Твои заметки остаются в этом браузере и не отправляются в облако. При очистке данных сайта или смене устройства они могут пропасть. Общая библиотека между устройствами пока не подключена.</footer>
</section>
<script src="{{ '/assets/js/writing-store.js' | relative_url }}" defer></script>
<script src="{{ '/assets/js/books-notes.js' | relative_url }}" defer></script>
