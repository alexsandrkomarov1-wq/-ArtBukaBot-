---
layout: default
title: Медиаплеер
permalink: /media-player/
description: Запуск локальных и сетевых медиафайлов во встроенном просмотрщике браузера Chrome
---
<link rel="stylesheet" href="{{ '/assets/css/kc-native-media-player.css' | relative_url }}?v=20261219-2">
<div id="local-media-workspace" class="kc-player-anchor" aria-hidden="true"></div>
<div id="media-local-vault" class="kc-player-anchor" aria-hidden="true"></div>
<section class="kc-native-player" aria-label="Медиаплеер KOMAROVA_CORE">
  <h1>Медиаплеер</h1>
  <p>Файлы открываются в отдельной вкладке встроенного медиапросмотрщика Google Chrome. Локальные файлы не загружаются на сервер и остаются на устройстве.</p>
  <div class="kc-player-tools">
    <label class="kc-player-pick" for="kc-native-media-files">Выбрать аудио, видео или фото</label>
    <input id="kc-native-media-files" type="file" accept="audio/*,video/*,image/*" multiple>
  </div>
  <div class="kc-player-tools">
    <input id="kc-native-url" type="url" inputmode="url" placeholder="Прямая HTTPS-ссылка на медиафайл" aria-label="HTTPS-ссылка на медиафайл">
    <button id="kc-native-open-url" type="button">Добавить ссылку</button>
  </div>
  <p id="kc-native-status" class="kc-native-status" role="status" aria-live="polite">Выбери локальный файл или добавь прямую HTTPS-ссылку.</p>
  <div class="kc-native-screen">
    <strong id="kc-native-title">Сейчас ничего не выбрано</strong>
    <button id="kc-native-launch" type="button" disabled>Открыть в Chrome</button>
  </div>
  <div class="kc-player-tools">
    <button id="kc-native-prev" type="button">← Предыдущий</button>
    <button id="kc-native-next" type="button">Следующий →</button>
    <a href="{{ '/media/' | relative_url }}">Вернуться в семейную медиатеку</a>
    <a href="{{ '/' | relative_url }}">На главный экран</a>
  </div>
  <h2>Список файлов</h2>
  <div id="kc-native-playlist" class="kc-native-playlist" aria-label="Список выбранных медиафайлов"></div>
  <p><small>Chrome открывает файл собственным просмотрщиком. Поддержка форматов и кодеков зависит от браузера и операционной системы. Для внешних ссылок нужен прямой адрес файла, а не страница сайта.</small></p>
</section>
<script src="{{ '/assets/js/kc-native-media-player.js' | relative_url }}?v=20261219-2" defer></script>
