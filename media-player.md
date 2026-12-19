---
layout: default
title: Медиаплеер
permalink: /media-player/
description: Встроенный медиаплеер Chromium для локального и потокового воспроизведения
---
<link rel="stylesheet" href="{{ '/assets/css/kc-native-media-player.css' | relative_url }}?v=20261219-1">
<div id="local-media-workspace" class="kc-player-anchor" aria-hidden="true"></div>
<div id="media-local-vault" class="kc-player-anchor" aria-hidden="true"></div>
<section class="kc-native-player" aria-label="Медиаплеер KOMAROVA_CORE">
  <h1>Медиаплеер</h1>
  <p>Проигрыватель использует встроенные аудио- и видеовозможности Chromium, как в Google Chrome. Локальные файлы остаются на устройстве.</p>
  <div class="kc-player-tools">
    <label class="kc-player-pick" for="kc-native-media-files">Выбрать аудио, видео или фото</label>
    <input id="kc-native-media-files" type="file" accept="audio/*,video/*,image/*" multiple>
  </div>
  <div class="kc-player-tools">
    <input id="kc-native-url" type="url" inputmode="url" placeholder="Прямая HTTPS-ссылка на медиафайл" aria-label="HTTPS-ссылка на медиафайл">
    <button id="kc-native-open-url" type="button">Открыть ссылку</button>
  </div>
  <p id="kc-native-status" class="kc-native-status" role="status" aria-live="polite">Выбери файл на устройстве или укажи прямую HTTPS-ссылку.</p>
  <div class="kc-native-screen">
    <video id="kc-native-video" controls playsinline preload="metadata" hidden></video>
    <audio id="kc-native-audio" controls preload="metadata" hidden></audio>
    <img id="kc-native-image" alt="Предпросмотр изображения" hidden>
  </div>
  <h2 id="kc-native-title">Сейчас ничего не воспроизводится</h2>
  <div class="kc-player-tools">
    <button id="kc-native-prev" type="button">← Предыдущий</button>
    <button id="kc-native-next" type="button">Следующий →</button>
    <a href="{{ '/media/' | relative_url }}">Вернуться в семейную медиатеку</a>
    <a href="{{ '/' | relative_url }}">На главный экран</a>
  </div>
  <h2>Список файлов</h2>
  <div id="kc-native-playlist" class="kc-native-playlist" aria-label="Список выбранных медиафайлов"></div>
  <p><small>Поддержка кодеков зависит от браузера и операционной системы. Прямые ссылки должны разрешать доступ с этого сайта (CORS) и отдавать корректный медиаформат.</small></p>
</section>
<script src="{{ '/assets/js/kc-native-media-player.js' | relative_url }}?v=20261219-1" defer></script>
