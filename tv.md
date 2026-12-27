---
layout: default
title: KOMAROVA_CORE TV
permalink: /tv/
description: Семейный видеозал KOMAROVA_CORE для большого экрана и управления пультом.
---
<section class="kc-tv" aria-labelledby="kc-tv-title" data-tv-shell>
<header class="kc-tv-header"><div><p class="kc-tv-eyebrow">KOMAROVA_CORE · СЕМЕЙНЫЙ ВИДЕОЗАЛ</p><h1 id="kc-tv-title">Экран для наших историй</h1><p>Семейные фильмы, памятные видео и любимые записи.</p></div><a class="kc-tv-home" href="{{ '/' | relative_url }}">На главную</a></header>
<section class="kc-tv-player" id="tv-player" aria-label="Семейный видеоплеер" data-tv-player>
<div class="kc-tv-player-heading"><div><p class="kc-tv-eyebrow">СМОТРИМ ВМЕСТЕ</p><h2>Видеозал</h2></div><span class="kc-tv-local-note">Файлы остаются на выбранном устройстве</span></div>
<div class="kc-tv-screen"><video id="kc-tv-video" controls playsinline preload="metadata" aria-label="Семейное видео"></video><div class="kc-tv-empty" id="kc-tv-empty"><span aria-hidden="true">▶</span><strong>Здесь будет ваше видео</strong><p>Откройте ролик с устройства или выберите видео из сохранённой подборки.</p></div></div>
<div class="kc-tv-file-actions"><label class="kc-tv-action kc-tv-primary" for="kc-tv-files" tabindex="0">＋ Открыть видео</label><input id="kc-tv-files" type="file" accept="video/*,.mp4,.m4v,.webm,.mov,.ogv,.3gp" multiple><label class="kc-tv-action" for="kc-tv-folder" tabindex="0">▰ Открыть папку с видео</label><input id="kc-tv-folder" type="file" accept="video/*,.mp4,.m4v,.webm,.mov,.ogv,.3gp" webkitdirectory directory multiple><button class="kc-tv-action" type="button" id="kc-tv-load-saved">Мои сохранённые видео</button></div>
<div class="kc-tv-transport" role="group" aria-label="Управление видео"><button type="button" id="kc-tv-previous" disabled>Предыдущее</button><button type="button" id="kc-tv-play" disabled>▶ Смотреть</button><button type="button" id="kc-tv-stop" disabled>■ Стоп</button><button type="button" id="kc-tv-back-10" disabled>↶ 10 сек.</button><button type="button" id="kc-tv-forward-10" disabled>10 сек. ↷</button><button type="button" id="kc-tv-volume-down" disabled>− Громкость</button><button type="button" id="kc-tv-volume-up" disabled>＋ Громкость</button><button type="button" id="kc-tv-fullscreen" disabled>⛶ На весь экран</button><button type="button" id="kc-tv-next" disabled>Следующее</button></div>
<p class="kc-tv-status" id="kc-tv-status" role="status" aria-live="polite">Выберите видео. Воспроизведение начинается только после нажатия кнопки.</p>
<div class="kc-tv-library-heading"><h3>Очередь видео</h3><span id="kc-tv-count">0 роликов</span></div>
<ol class="kc-tv-playlist" id="kc-tv-playlist" aria-label="Очередь воспроизведения"><li class="kc-tv-playlist-empty">Список пока пуст.</li></ol>
<p class="kc-tv-privacy">Видео открываются прямо в браузере телевизора или другого устройства. Ничего не отправляется на сервер и не изменяет оригиналы. Для USB-накопителя откройте его в окне выбора файлов, если браузер телевизора поддерживает такой доступ. Доступность форматов зависит от самого телевизора и его браузера.</p>
</section>
<nav class="kc-tv-grid" aria-label="Другие семейные разделы"><a class="kc-tv-tile" href="{{ '/media/' | relative_url }}" data-tv-focus><span class="kc-tv-icon" aria-hidden="true">▧</span><strong>Семейный альбом</strong><small>Фотографии и архив</small></a><a class="kc-tv-tile" href="{{ '/music/' | relative_url }}" data-tv-focus><span class="kc-tv-icon" aria-hidden="true">♫</span><strong>Музыка</strong><small>Музыкальная комната</small></a><a class="kc-tv-tile" href="{{ '/travel/' | relative_url }}" data-tv-focus><span class="kc-tv-icon" aria-hidden="true">⌖</span><strong>Путешествия и города</strong><small>Глобус и города</small></a></nav>
<footer class="kc-tv-footer"><p id="kc-tv-help" role="status" aria-live="polite">Пульт: стрелки для перехода по кнопкам, OK для выбора. На видео стрелки влево и вправо перематывают запись.</p><p>С днём рождения, Ира. Пусть в семейном кинотеатре всегда будут самые тёплые истории.</p></footer>
</section>
<link rel="stylesheet" href="{{ '/assets/css/tv-shell.css' | relative_url }}?v=20261201-tv-1">
<link rel="stylesheet" href="{{ '/assets/css/tv-player.css' | relative_url }}?v=20261204-tv-video-1">
<script src="{{ '/assets/js/tv-shell.js' | relative_url }}?v=20261201-tv-1" defer></script>
<script src="{{ '/assets/js/tv-player.js' | relative_url }}?v=20261204-tv-video-1" defer></script>
