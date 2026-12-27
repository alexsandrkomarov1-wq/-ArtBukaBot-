---
layout: default
title: Рабочее пространство
description: "Три самостоятельные рабочие среды KOMAROVA_CORE: библиотека, рабочий стол и медиастудия."
---
<section class="kc-workspace" data-kc-workspace>
<header class="kc-workspace__heading"><div><p class="kc-workspace__eyebrow">KOMAROVA_CORE · ЕДИНОЕ ОКНО</p><h1>Рабочее пространство</h1><p>Три самостоятельные области с собственными инструментами. Никаких копий страниц внутри окон.</p></div><div class="kc-workspace__heading-actions"><button type="button" class="kc-workspace__secondary" id="kc-workspace-reset-layout">Вернуть окна</button><a class="kc-workspace__home" href="{{ '/' | relative_url }}">На главную</a></div></header>
<nav class="kc-workspace__tabs" aria-label="Рабочие области"><button type="button" data-kc-workspace-tab="library" aria-selected="true">01 · Библиотека</button><button type="button" data-kc-workspace-tab="desk" aria-selected="false">02 · Рабочий стол</button><button type="button" data-kc-workspace-tab="media" aria-selected="false">03 · Медиастудия</button></nav>
<div class="kc-workspace__grid">
<section class="kc-workspace__pane is-active" data-kc-workspace-pane="library" aria-labelledby="kc-library-title">
<header class="kc-workspace__pane-head"><div><strong id="kc-library-title">Библиотека файлов</strong><small>Выбор · поиск · быстрый просмотр</small></div><span class="kc-workspace__pane-index">01</span></header>
<div class="kc-workspace__tools"><label class="kc-workspace__primary" for="kc-library-files">＋ Добавить файлы</label><input id="kc-library-files" type="file" multiple hidden><label class="kc-workspace__secondary" for="kc-library-folder">Открыть папку</label><input id="kc-library-folder" type="file" webkitdirectory directory multiple hidden><button class="kc-workspace__secondary" id="kc-library-device-folder" type="button">Подключить папку на диске</button><input class="kc-workspace__search" id="kc-library-search" type="search" placeholder="Найти файл по имени" aria-label="Найти файл по имени"><p class="kc-workspace__status" id="kc-library-status" role="status">Выберите файлы или папку. Исходники остаются на устройстве.</p><div class="kc-workspace__file-list" id="kc-library-list"><p class="kc-workspace__empty">Здесь появятся выбранные материалы.</p></div></div>
<footer class="kc-workspace__pane-foot"><a href="{{ '/documents/' | relative_url }}">Документы ↗</a><a href="{{ '/media/' | relative_url }}">Семейный архив ↗</a></footer>
</section>
<section class="kc-workspace__pane" data-kc-workspace-pane="desk" aria-labelledby="kc-desk-title">
<header class="kc-workspace__pane-head"><div><strong id="kc-desk-title">Рабочий стол</strong><small>Заметки · задачи · проекты</small></div><span class="kc-workspace__pane-index">02</span></header>
<div class="kc-workspace__tools"><label class="kc-workspace__field-label" for="kc-desk-note">Быстрая заметка</label><textarea id="kc-desk-note" rows="6" placeholder="Запишите мысль, решение или план…"></textarea><div class="kc-workspace__inline-actions"><button class="kc-workspace__primary" id="kc-desk-note-save" type="button">Сохранить заметку</button><span id="kc-desk-note-status" role="status">Автосохранение на этом устройстве.</span></div><div class="kc-workspace__task-head"><label class="kc-workspace__field-label" for="kc-desk-task">Новая задача</label></div><form id="kc-desk-task-form" class="kc-workspace__task-form"><input id="kc-desk-task" type="text" maxlength="180" placeholder="Что нужно сделать?" required><button class="kc-workspace__secondary" type="submit">Добавить</button></form><p class="kc-workspace__status" id="kc-desk-task-status" role="status">Задачи сохраняются на этом устройстве.</p><ul class="kc-workspace__task-list" id="kc-desk-task-list" aria-live="polite"></ul></div>
<footer class="kc-workspace__pane-foot"><a href="{{ '/tasks/' | relative_url }}">Полный список задач ↗</a><a href="{{ '/projects/' | relative_url }}">Проекты ↗</a><a href="{{ '/events/' | relative_url }}">Календарь ↗</a></footer>
</section>
<section class="kc-workspace__pane" data-kc-workspace-pane="media" aria-labelledby="kc-media-title">
<header class="kc-workspace__pane-head"><div><strong id="kc-media-title">Медиастудия</strong><small>Локальный просмотр · фото · видео · аудио</small></div><span class="kc-workspace__pane-index">03</span></header>
<div class="kc-workspace__tools"><label class="kc-workspace__primary" for="kc-workspace-media-files">＋ Открыть медиафайлы</label><input id="kc-workspace-media-files" type="file" accept="image/*,video/*,audio/*" multiple hidden><div class="kc-workspace__media-stage" id="kc-workspace-media-stage"><p>Выберите фото, видео или аудио с устройства.</p></div><div class="kc-workspace__media-controls"><button type="button" id="kc-workspace-media-prev" disabled>←</button><span id="kc-workspace-media-count">0 / 0</span><button type="button" id="kc-workspace-media-next" disabled>→</button></div><p class="kc-workspace__status" id="kc-workspace-media-status" role="status">Локальный просмотр не требует подключения к облаку.</p><div class="kc-workspace__file-list" id="kc-workspace-media-list"></div></div>
<footer class="kc-workspace__pane-foot"><a href="{{ '/media-player/' | relative_url }}">Полный медиаплеер ↗</a><a href="{{ '/music/' | relative_url }}">Музыкальная комната ↗</a></footer>
</section>
</div>
<p class="kc-workspace__note">Заметки, задачи и расположение окон сохраняются локально в профиле браузера. Выбранные файлы не отправляются в сеть автоматически. Для постоянного доступа к папкам и общему семейному архиву используйте локальный архив устройства или отдельное подключение хранилища.</p>
</section>
<script src="{{ '/assets/js/assistant-floating-panel.js' | relative_url }}?v=20261220-ira-floating-1" defer></script>
<script src="{{ '/assets/js/kc-workspace-interaction.js' | relative_url }}?v=20261220-workspace-gestures-1" defer></script>
<script src="{{ '/assets/js/kc-workspace.js' | relative_url }}?v=20261220-workspace-repair-1" defer></script>
