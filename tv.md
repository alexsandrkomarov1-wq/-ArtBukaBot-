---
layout: default
title: KOMAROVA_CORE TV
permalink: /tv/
description: Лёгкий интерфейс семейного медиапроекта для телевизора и пульта.
---
<section class="kc-tv" aria-labelledby="kc-tv-title" data-tv-shell>
<header class="kc-tv-header"><div><p class="kc-tv-eyebrow">KOMAROVA_CORE · FAMILY MEDIA</p><h1 id="kc-tv-title">Ваш семейный экран</h1><p>Фильмы, музыка, фотографии и воспоминания близких.</p></div><a class="kc-tv-home" href="{{ '/' | relative_url }}">На главную</a></header>
<section class="kc-tv-status" aria-label="Состояние телевизионного режима"><span><i aria-hidden="true"></i> Интерфейс-пилот</span><span>Управление: пульт / клавиатура</span><span>Потоковый семейный каталог: ещё не подключён</span></section>
<nav class="kc-tv-grid" aria-label="Разделы Smart TV">
<a class="kc-tv-tile kc-tv-featured" href="{{ '/media/#media-local-vault' | relative_url }}" data-tv-focus><span class="kc-tv-icon" aria-hidden="true">▶</span><strong>Фильмы и видео</strong><small>Открыть доступный медиакаталог</small></a>
<a class="kc-tv-tile" href="{{ '/music/' | relative_url }}" data-tv-focus><span class="kc-tv-icon" aria-hidden="true">♫</span><strong>Музыка</strong><small>Музыкальная комната</small></a>
<a class="kc-tv-tile" href="{{ '/media/#media-local-vault' | relative_url }}" data-tv-focus><span class="kc-tv-icon" aria-hidden="true">▧</span><strong>Фотографии</strong><small>Семейные снимки и альбомы</small></a>
<a class="kc-tv-tile" href="{{ '/family-board/' | relative_url }}" data-tv-focus><span class="kc-tv-icon" aria-hidden="true">⌖</span><strong>Города и прогулки</strong><small>Семейная география</small></a>
<a class="kc-tv-tile kc-tv-assistant" href="{{ '/media/#local-media-workspace' | relative_url }}" data-tv-focus><span class="kc-tv-icon" aria-hidden="true">🎙</span><strong>Голосовой помощник</strong><small>Открыть текущий браузерный голосовой ввод</small></a>
<a class="kc-tv-tile" href="{{ '/account/' | relative_url }}" data-tv-focus><span class="kc-tv-icon" aria-hidden="true">♡</span><strong>Семейный профиль</strong><small>Управление доступом</small></a>
</nav>
<footer class="kc-tv-footer"><p id="kc-tv-help" role="status" aria-live="polite">Используйте стрелки пульта для перемещения, OK для открытия, Back для возврата.</p><p>Пока это веб-прототип. Алиса, Маруся и потоковое TV-воспроизведение ещё не подключены.</p></footer>
</section>
<link rel="stylesheet" href="{{ '/assets/css/tv-shell.css' | relative_url }}?v=20261201-tv-1">
<script src="{{ '/assets/js/tv-shell.js' | relative_url }}?v=20261201-tv-1" defer></script>
