---
layout: default
title: Медиаплеер
permalink: /media-player/
description: Полноценный просмотр выбранных локальных фотографий, видео и аудио на Windows, Android, iOS и в браузере
---
<link rel="stylesheet" href="{{ '/assets/css/kc-native-media-player.css' | relative_url }}?v=20261220-gallery-1">
<section class="kc-native-player" id="local-media-workspace" aria-label="Медиатека KOMAROVA_CORE">
  <span id="media-local-vault" aria-hidden="true"></span>
  <h1>Медиатека</h1>
  <p>Выбери фотографии, видео и аудио или целую папку. Просмотр выполняется на устройстве. Исходные файлы не загружаются на сервер и не изменяются.</p>
  <div class="kc-player-tools">
    <label class="kc-player-pick" for="kc-native-media-files">Выбрать файлы / фотографии</label>
    <input id="kc-native-media-files" type="file" accept="audio/*,video/*,image/*" multiple>
    <label class="kc-player-pick" for="kc-native-media-folder">Выбрать папку целиком (Windows / Chrome / Edge)</label>
    <input id="kc-native-media-folder" type="file" webkitdirectory directory multiple>
  </div>
  <div class="kc-player-tools">
    <input id="kc-native-url" type="url" inputmode="url" placeholder="Прямая HTTPS-ссылка на медиафайл" aria-label="HTTPS-ссылка на медиафайл">
    <button id="kc-native-open-url" type="button">Добавить ссылку</button>
    <button id="kc-native-clear" type="button">Очистить список</button>
  </div>
  <p id="kc-native-status" class="kc-native-status" role="status" aria-live="polite">Выбери файлы или папку. На телефоне откроется системный выбор фотографий и файлов; на Windows можно выбрать целую папку.</p>
  <div class="kc-native-screen" id="kc-native-stage">
    <strong id="kc-native-title">Сейчас ничего не выбрано</strong>
    <img id="kc-native-image" alt="" hidden>
    <video id="kc-native-video" controls playsinline preload="metadata" hidden></video>
    <audio id="kc-native-audio" controls preload="metadata" hidden></audio>
    <p id="kc-native-empty">Выбранные материалы появятся здесь.</p>
  </div>
  <div class="kc-player-tools kc-player-controls">
    <button id="kc-native-prev" type="button" disabled>← Предыдущий</button>
    <span id="kc-native-counter">0 / 0</span>
    <button id="kc-native-next" type="button" disabled>Следующий →</button>
    <button id="kc-native-zoom-out" type="button" disabled>−</button>
    <button id="kc-native-zoom-reset" type="button" disabled>100%</button>
    <button id="kc-native-zoom-in" type="button" disabled>＋</button>
    <button id="kc-native-launch" type="button" disabled>Полноэкранный просмотр</button>
    <button id="kc-native-slideshow" type="button" disabled>▶ Слайдшоу</button>
  </div>
  <h2>Альбом и папки</h2>
  <div id="kc-native-albums" class="kc-native-albums" aria-label="Папки выбранной коллекции"></div>
  <h2>Список файлов</h2>
  <div id="kc-native-playlist" class="kc-native-playlist" aria-label="Список выбранных медиафайлов"></div>
  <p><small>Windows: выбор папки использует системный диалог через Chromium/Electron. Android: используется системный выбор файлов/фотографий или отдельный нативный просмотрщик галереи с разрешением пользователя. iPhone/iPad: системный выбор фото и файлов. Браузер показывает только то, что пользователь выбрал; скрытый доступ к диску или библиотеке не запрашивается.</small></p>
</section>
<script src="{{ '/assets/js/kc-native-media-player.js' | relative_url }}?v=20261220-gallery-1" defer></script>
