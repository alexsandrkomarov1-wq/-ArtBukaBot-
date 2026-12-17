---
layout: default
title: Медиаплеер
permalink: /media-player/
description: Отдельное пространство просмотра видео, аудио, документов и локальных файлов KOMAROVA_CORE
---
<link rel="stylesheet" href="{{ '/assets/css/media-interactions.css' | relative_url }}?v=20261202-playback-speed-1">
<link rel="stylesheet" href="{{ '/assets/css/media-studio-light.css' | relative_url }}?v=20261209-media-studio-1">
<link rel="stylesheet" href="{{ '/assets/css/media-readability.css' | relative_url }}?v=20261217-direct-media-url-1">
<link rel="stylesheet" href="{{ '/assets/css/media-archive-gallery.css' | relative_url }}?v=20261216-media-25d-1">
<h1 class="media-page-title">Медиаплеер</h1>
<p class="media-intro">Отдельное пространство для локального просмотра видео, аудио, фотографий и документов. Файлы открываются только после выбора на устройстве; автоматическая отправка в облако не выполняется.</p>
<nav class="archive-footer-links" aria-label="Навигация медиаплеера"><a href="{{ '/media/' | relative_url }}">← Моменты моей жизни</a><a href="{{ '/' | relative_url }}">Главный экран</a></nav>
<section class="media-workspace" id="local-media-workspace" aria-label="Локальный просмотр файлов">
  <div class="media-library-heading">
    <div><p class="eyebrow">БЕЗ ЗАГРУЗКИ В ОБЛАКО</p><h2>Быстрый просмотр с устройства</h2></div>
    <span class="media-status">Просмотр на этом устройстве</span>
  </div>
  <div class="media-toolbar">
    <label class="media-open-button" for="media-file-input">＋ Выбрать файлы</label>
    <input id="media-file-input" class="media-file-input" type="file" accept="image/*,video/*,audio/*,.pdf,.txt,.rtf,.doc,.docx,.odt,.xls,.xlsx,.ods,.ppt,.pptx,.odp" multiple>
    <button type="button" class="media-button" id="media-camera-photo">Сделать фото</button>
    <input id="media-camera-photo-input" class="media-file-input" type="file" accept="image/*" capture="environment">
    <button type="button" class="media-button" id="media-camera-video">Записать видео</button>
    <input id="media-camera-video-input" class="media-file-input" type="file" accept="video/*" capture="environment">
    <label class="media-button media-folder-picker" for="media-folder-input">▰ Открыть папку</label>
    <input id="media-folder-input" class="media-file-input" type="file" webkitdirectory directory multiple accept="image/*,video/*,audio/*,.pdf,.txt,.rtf,.doc,.docx,.odt,.xls,.xlsx,.ods,.ppt,.pptx,.odp">
    <div class="media-toolbar-actions">
      <button type="button" id="media-slideshow" class="media-button" disabled>▶ Слайдшоу</button>
      <button type="button" id="media-fullscreen" class="media-button" disabled>⛶ На весь экран</button>
    </div>
  </div>
  <nav id="media-folder-tree" class="media-folder-tree" aria-label="Папки выбранного устройства" hidden></nav>
  <div class="media-search-row"><label for="media-session-search">Найти файл</label><input id="media-session-search" type="search" placeholder="Название, место или год" autocomplete="off"></div>
  <div class="media-search-row media-link-open"><label for="media-source-url">Открыть видео или аудио по прямой ссылке</label><input id="media-source-url" type="url" inputmode="url" placeholder="https://…/video.webm" autocomplete="url"><button type="button" class="media-button" id="media-source-open">Открыть ссылку</button></div><p class="media-edit-note">Поддерживаются прямые HTTPS-ссылки на MP4, WebM, MP3, OGG и другие форматы, которые умеет воспроизводить браузер. Ссылки на страницы каталогов не являются медиафайлами.</p>
  <p id="media-status" class="media-status" role="status" aria-live="polite">Выберите файлы или папку на устройстве. Они откроются здесь и не будут отправлены в облако.</p>
  <div class="media-viewer media-cinema-viewer" id="media-viewer">
    <div class="media-empty" id="media-empty"><span class="media-empty-symbol" aria-hidden="true">▧</span><h2>Предпросмотр материалов</h2><p>Фото, видео и аудио открываются в браузере. Документы можно открыть в отдельной вкладке, если формат поддерживается.</p></div>
    <div class="media-stage media-cinema-stage" id="media-stage" hidden>
      <img id="media-image" alt="Предпросмотр выбранного изображения" hidden>
      <video id="media-video" controls playsinline preload="metadata" hidden></video>
      <div id="media-video-speed-controls" class="media-video-speed-controls" role="group" aria-label="Скорость воспроизведения видео" hidden><span>Скорость видео</span><button type="button" class="media-button" data-video-speed="0.5" aria-pressed="false">0,5×</button><button type="button" class="media-button" data-video-speed="0.75" aria-pressed="false">0,75×</button><button type="button" class="media-button is-active" data-video-speed="1" aria-pressed="true">1×</button><button type="button" class="media-button" data-video-speed="1.25" aria-pressed="false">1,25×</button><button type="button" class="media-button" data-video-speed="1.5" aria-pressed="false">1,5×</button><button type="button" class="media-button" data-video-speed="2" aria-pressed="false">2×</button></div>
      <audio id="media-audio" controls preload="metadata" hidden></audio>
      <div id="media-document" class="media-document-preview" hidden><p>Предпросмотр документа</p><a id="media-document-open" target="_blank" rel="noopener noreferrer">Открыть документ в новой вкладке</a></div>
      <div class="media-caption"><div><strong id="media-current-name"></strong><span id="media-current-meta"></span></div><a id="media-download" class="media-download" download hidden>Скачать файл</a></div>
      <div class="media-photo-actions" aria-label="Действия с выбранным материалом"><button type="button" id="media-share" class="media-photo-action" disabled>Поделиться</button><button type="button" id="media-add-to-vault" class="media-photo-action" disabled>＋ В подборку</button></div>
      <section class="media-edit-tools" id="media-edit-tools" hidden aria-label="Лёгкий редактор фото и видео">
        <div class="media-edit-heading"><div><p class="eyebrow">ЛЁГКАЯ МЕДИА-МАСТЕРСКАЯ</p><h3>Редактирование копии</h3></div><span>Оригинал остаётся без изменений</span></div>
        <div id="media-photo-tools" class="media-edit-panel" hidden><label>Яркость <output id="media-brightness-value">100%</output><input id="media-brightness" type="range" min="50" max="150" value="100"></label><label>Контраст <output id="media-contrast-value">100%</output><input id="media-contrast" type="range" min="50" max="150" value="100"></label><label>Насыщенность <output id="media-saturation-value">100%</output><input id="media-saturation" type="range" min="0" max="200" value="100"></label><div class="media-edit-actions"><button type="button" class="media-button" id="media-rotate-left">↶ Повернуть</button><button type="button" class="media-button" id="media-flip-horizontal">↔ Отразить</button><button type="button" class="media-button" id="media-photo-reset">Сбросить</button><button type="button" class="media-open-button" id="media-photo-export">Сохранить копию</button></div><p class="media-edit-note">Экспорт ограничивает длинную сторону копии 2048 пикселями, чтобы не перегружать память устройства.</p></div>
        <div id="media-video-tools" class="media-edit-panel" hidden><label>Яркость видео <output id="media-video-brightness-value">100%</output><input id="media-video-brightness" type="range" min="50" max="150" value="100"></label><label>Контраст видео <output id="media-video-contrast-value">100%</output><input id="media-video-contrast" type="range" min="50" max="150" value="100"></label><div class="media-edit-actions"><button type="button" class="media-button" id="media-video-mark-in">Отметить начало</button><button type="button" class="media-button" id="media-video-mark-out">Отметить конец</button><button type="button" class="media-button" id="media-video-play-range">▶ Просмотреть фрагмент</button><button type="button" class="media-button" id="media-video-reset">Сбросить</button></div><p class="media-edit-note" id="media-video-range-status">Фрагмент: весь ролик. Просмотр фрагмента не перекодирует исходное видео.</p><button type="button" class="media-button" id="media-video-save-recipe">Сохранить план монтажа</button><p class="media-edit-note">Экспорт обрезанного видео потребует серверного FFmpeg-worker. Браузер не выполняет тяжёлое перекодирование на телефоне или слабом ПК.</p></div>
      </section>
      <div id="media-filmstrip" class="media-filmstrip" aria-label="Миниатюры фотографий рядом с выбранной" hidden></div>
    </div>
    <div class="media-controls"><button type="button" id="media-prev" class="media-button" disabled>← Назад</button><span id="media-counter">0 / 0</span><button type="button" id="media-next" class="media-button" disabled>Далее →</button></div>
  </div>
  <div class="media-library-heading"><div><p class="eyebrow">ТЕКУЩИЙ СЕАНС</p><h2>Выбранные файлы</h2></div><div class="media-filters" role="group" aria-label="Фильтр локальных файлов"><button type="button" class="media-filter is-active" data-filter="all" aria-pressed="true">Все</button><button type="button" class="media-filter" data-filter="image" aria-pressed="false">Фото</button><button type="button" class="media-filter" data-filter="video" aria-pressed="false">Видео</button><button type="button" class="media-filter" data-filter="audio" aria-pressed="false">Аудио</button><button type="button" class="media-filter" data-filter="document" aria-pressed="false">Документы</button></div></div>
  <div id="media-list" class="media-list" aria-live="polite"><p class="media-list-empty">Здесь появятся выбранные файлы.</p></div>
</section>
<details class="media-details"><summary>Сохранённые альбомы на этом устройстве</summary>
<section class="media-local-vault" id="media-local-vault" aria-labelledby="media-vault-title">
  <div class="media-vault-heading"><div><p class="eyebrow">ЛИЧНАЯ БИБЛИОТЕКА · ЭТО УСТРОЙСТВО</p><h2 id="media-vault-title">Сохранённые альбомы</h2></div><span class="media-status">На этом устройстве</span></div>
  <p>Выберите фото или видео, придумайте название альбома и сохраните свою подборку.</p>
  <div class="media-vault-controls"><label>Название альбома<input id="media-vault-album" type="text" maxlength="100" placeholder="Например, Лето 2026"></label><button id="media-vault-save" type="button" disabled>Сохранить выбранные файлы</button><label>Поиск по альбомам и файлам<input id="media-vault-search" type="search" placeholder="Название или альбом"></label></div>
  <p class="media-storage-explainer">Сохраняй подборки в этом браузере или отправляй выбранный снимок через «Поделиться».</p>
  <p id="media-vault-status" class="media-vault-status" role="status" aria-live="polite">Сначала выбери файлы в блоке «Быстрый просмотр с устройства».</p>
  <div id="media-vault-list" class="media-list" aria-live="polite"><p class="media-list-empty">Локальная библиотека пока пуста.</p></div>
</section>
</details>
<script src="{{ '/assets/js/kc-media-compression.js' | relative_url }}?v=20261216-heic-on-demand-1" defer></script>
<script src="{{ '/assets/js/camera-studio.js' | relative_url }}?v=20261202-camera-studio-2" defer></script>
<script src="{{ '/assets/js/media-vault.js' | relative_url }}?v=20261201-media-vault-2" defer></script>
<script src="{{ '/assets/js/media-library.js' | relative_url }}?v=20261217-direct-media-url-1" defer></script>
<script src="{{ '/assets/js/media-studio-light.js' | relative_url }}?v=20261209-media-studio-1" defer></script>
