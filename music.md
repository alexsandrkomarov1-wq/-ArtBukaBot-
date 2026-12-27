---
layout: default
title: Музыкальная комната
permalink: /music/
description: Личная музыкальная библиотека KOMAROVA_CORE с плейлистами и локальным воспроизведением.
---
<section class="music-workspace" aria-labelledby="music-title">
<header class="music-heading">
    <p class="eyebrow">KOMAROVA_CORE · ЛИЧНАЯ МУЗЫКАЛЬНАЯ КОМНАТА</p>
    <h1 id="music-title">Музыка <em>рядом.</em></h1>
    <p>Добавляй аудиофайлы, создавай подборки и слушай их в одном месте. Библиотека сохраняется в этом браузере на этом устройстве. Облачная синхронизация пока не подключена.</p>
    <nav class="music-shortcuts" aria-label="Музыкальные разделы">
      <a href="{{ '/media/' | relative_url }}">Фотостудия и медиатека</a>
      <a href="{{ '/' | relative_url }}">Мой мир</a>
      <button id="music-rest-open" type="button" class="music-rest-open">Режим отдыха</button>
    </nav>
  </header>
<section class="music-player-panel" aria-labelledby="music-player-title">
    <div class="music-now-playing">
      <span class="music-record" aria-hidden="true">♫</span>
      <div><p class="eyebrow">СЕЙЧАС ИГРАЕТ</p><h2 id="music-player-title">Ничего не выбрано</h2><p id="music-player-meta">Выбери композицию из библиотеки.</p></div>
    </div>
    <audio id="music-audio" preload="metadata"></audio>
    <div class="music-player-controls">
      <button id="music-previous" type="button" disabled aria-label="Предыдущая композиция">Ⅱ◀</button>
      <button id="music-toggle" type="button" disabled>▶ Слушать</button>
      <button id="music-next" type="button" disabled aria-label="Следующая композиция">▶Ⅱ</button>
    </div>
    <div class="music-progress">
      <span id="music-current-time">0:00</span>
      <input id="music-seek" type="range" min="0" max="1000" value="0" disabled aria-label="Позиция воспроизведения">
      <span id="music-duration">0:00</span>
    </div>
    <label class="music-volume">Громкость <input id="music-volume" type="range" min="0" max="100" value="70"></label>
    <p id="music-player-status" class="music-status" role="status" aria-live="polite">Воспроизведение запускается вручную.</p>
  </section>
<details class="music-details"><summary>Добавить музыку с устройства</summary>
<section class="music-import-panel" aria-labelledby="music-import-title">
    <div>
      <p class="eyebrow">ЛИЧНАЯ КОЛЛЕКЦИЯ</p>
      <h2 id="music-import-title">Добавить музыку</h2>
      <p>Выбери один или несколько аудиофайлов на телефоне или компьютере. После выбора нажми «Сохранить в библиотеку». Поддерживаемые форматы зависят от браузера и кодеков устройства.</p>
    </div>
    <label class="music-file-picker" for="music-files">＋ Добавить аудиофайлы</label>
    <input id="music-files" type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.flac" multiple>
    <div class="music-import-controls">
      <label>Название подборки
        <input id="music-playlist-name" type="text" maxlength="80" placeholder="Например, Вечер дома">
      </label>
      <button id="music-save-files" type="button" disabled>Сохранить в библиотеку</button>
    </div>
    <p id="music-import-status" class="music-status" role="status" aria-live="polite">Сначала добавь аудиофайлы, затем сохрани их в библиотеку на этом устройстве.</p>
  </section>
</details>
<details class="music-details"><summary>Моя музыкальная библиотека</summary>
<section class="music-library-panel" aria-labelledby="music-library-title">
    <div class="music-library-heading">
      <div><p class="eyebrow">МОЯ КОЛЛЕКЦИЯ</p><h2 id="music-library-title">Библиотека</h2></div>
      <span id="music-track-count" class="music-count">0 композиций</span>
    </div>
    <div class="music-filters">
      <label>Подборка
        <select id="music-playlist-filter"><option value="all">Все композиции</option></select>
      </label>
      <label>Поиск
        <input id="music-search" type="search" placeholder="Название файла или подборки">
      </label>
    </div>
    <div id="music-track-list" class="music-track-list" aria-live="polite">
      <p class="music-empty">Пока нет сохранённых композиций. Добавь аудиофайлы выше.</p>
    </div>
  </section>
</details>
</section>
<section id="music-rest-scene" class="music-rest-scene" hidden aria-label="Подводная зона отдыха">
<button id="music-rest-close" class="music-rest-close" type="button" aria-label="Закрыть режим отдыха">×</button><p class="music-rest-caption">Тихий вечер · KOMAROVA_CORE</p><div class="music-rest-water" aria-hidden="true"><span class="music-rest-fish music-rest-fish--one"><i></i></span><span class="music-rest-fish music-rest-fish--two"><i></i></span><span class="music-rest-fish music-rest-fish--three"><i></i></span><span class="music-rest-bubble music-rest-bubble--one"></span><span class="music-rest-bubble music-rest-bubble--two"></span><span class="music-rest-bubble music-rest-bubble--three"></span></div></section>
<script src="{{ '/assets/js/music-workspace.js' | relative_url }}?v=20261215-music-workspace-guidance-1" defer></script>
<script src="{{ '/assets/js/music-rest-mode.js' | relative_url }}?v=20261222-fish-rest-1" defer></script>
