---
layout: default
title: Мой мир · Ира Комарова
description: Личное пространство Иры — города, архитектура, книги, музыка, прогулки и близкие.
---
<section class="ira-home" aria-labelledby="ira-home-title">
  <div class="ira-home-wash" data-ira-artwork="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" data-ira-artwork-evening="{{ '/assets/hero/ira-florence-sunset.webp' | relative_url }}" aria-hidden="true"></div>
  <div class="ira-home-layout">
    <div class="ira-home-message">
      <p class="ira-kicker">ОТ ПАПЫ · 3 ДЕКАБРЯ 2026</p>
      <h1 id="ira-home-title">Города, архитектура и краски твоего мира, Ира</h1>
      <p class="ira-home-greeting">С днём рождения, Ира! Пусть в каждом городе тебя ждут новые открытия, вдохновляющая архитектура и добрые люди, а этот маленький мир всегда напоминает: папа рядом, даже на расстоянии.</p>
      <button class="ira-home-open" type="button" data-ira-world-open>Открыть мой мир <span aria-hidden="true">↗</span></button>
    </div>

    <div class="ira-home-photos" aria-label="Четыре семейные фотографии">
      <figure class="ira-photo-slot ira-photo-main">
        <label class="ira-photo-frame" for="ira-photo-1"><input id="ira-photo-1" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="1"><span class="ira-photo-plus" aria-hidden="true">＋</span><span class="ira-photo-prompt">Добавить фотографию</span><img alt="Главный кадр: Ира на прогулке" data-ira-photo-preview="1" data-fallback="{{ '/assets/hero/photo1.jpg' | relative_url }}" hidden><video class="ira-photo-video" data-ira-video-preview="1" autoplay loop muted playsinline webkit-playsinline preload="metadata" hidden></video></label>
        <div class="ira-photo-media-controls" data-ira-media-controls="1" hidden><button type="button" data-ira-video-mute="1" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="1" aria-label="Развернуть видео на весь экран">⛶</button></div>
        <figcaption>Ира · главный кадр</figcaption>
      </figure>
      <figure class="ira-photo-slot">
        <label class="ira-photo-frame" for="ira-photo-2"><input id="ira-photo-2" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="2"><span class="ira-photo-plus" aria-hidden="true">＋</span><span class="ira-photo-prompt">Добавить фотографию</span><img alt="Кадр-настроение" data-ira-photo-preview="2" data-fallback="{{ '/assets/hero/photo2.jpg' | relative_url }}" hidden><video class="ira-photo-video" data-ira-video-preview="2" autoplay loop muted playsinline webkit-playsinline preload="metadata" hidden></video></label>
        <div class="ira-photo-media-controls" data-ira-media-controls="2" hidden><button type="button" data-ira-video-mute="2" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="2" aria-label="Развернуть видео на весь экран">⛶</button></div>
        <figcaption>Кадр-настроение</figcaption>
      </figure>
      <figure class="ira-photo-slot">
        <label class="ira-photo-frame" for="ira-photo-3"><input id="ira-photo-3" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="3"><span class="ira-photo-plus" aria-hidden="true">＋</span><span class="ira-photo-prompt">Добавить фотографию</span><img alt="Папа рядом" data-ira-photo-preview="3" data-fallback="{{ '/assets/hero/photo3.jpg' | relative_url }}" hidden><video class="ira-photo-video" data-ira-video-preview="3" autoplay loop muted playsinline webkit-playsinline preload="metadata" hidden></video></label>
        <div class="ira-photo-media-controls" data-ira-media-controls="3" hidden><button type="button" data-ira-video-mute="3" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="3" aria-label="Развернуть видео на весь экран">⛶</button></div>
        <figcaption>Папа рядом</figcaption>
      </figure>
      <figure class="ira-photo-slot">
        <label class="ira-photo-frame" for="ira-photo-4"><input id="ira-photo-4" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="4"><span class="ira-photo-plus" aria-hidden="true">＋</span><span class="ira-photo-prompt">Добавить фотографию</span><img alt="Дорога, набережная или мост" data-ira-photo-preview="4" data-fallback="{{ '/assets/hero/photo4.jpg' | relative_url }}" hidden><video class="ira-photo-video" data-ira-video-preview="4" autoplay loop muted playsinline webkit-playsinline preload="metadata" hidden></video></label>
        <div class="ira-photo-media-controls" data-ira-media-controls="4" hidden><button type="button" data-ira-video-mute="4" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="4" aria-label="Развернуть видео на весь экран">⛶</button></div>
        <figcaption>Дорога к новым открытиям</figcaption>
      </figure>
    </div>
  </div>

  <div class="ira-world-backdrop" data-ira-world-backdrop hidden></div>
  <section class="ira-world-modal" data-ira-world-modal role="dialog" aria-modal="true" aria-labelledby="ira-world-title" hidden>
    <div class="ira-world-modal-head">
      <div><p class="ira-kicker">ИРА · МОЙ МИР</p><h2 id="ira-world-title">Все разделы мира</h2><p>Выбери, куда отправимся сегодня.</p></div>
      <button type="button" class="ira-world-close" data-ira-world-close aria-label="Закрыть меню">×</button>
    </div>
    <nav class="ira-world-grid" aria-label="Все разделы мира">
      <a class="ira-world-card ira-world-architecture" href="{{ '/world-3d/' | relative_url }}"><span>⌂</span><strong>Архитектура и красивые места</strong><small>Здания, фасады, 3D-карта Петербурга и панорамы мира</small></a>
      <a class="ira-world-card" href="{{ '/travel/' | relative_url }}"><span>⌖</span><strong>Путешествия и города</strong><small>Новые места, маршруты и прогулки</small></a>
      <a class="ira-world-card" href="{{ '/books/' | relative_url }}"><span>▤</span><strong>Книги и заметки</strong><small>Личная библиотека и тексты</small></a>
      <a class="ira-world-card" href="{{ '/media/' | relative_url }}"><span>✿</span><strong>Фотостудия и видео</strong><small>Снимки, альбомы и ролики</small></a>
      <a class="ira-world-card" href="{{ '/museums/' | relative_url }}"><span>❀</span><strong>Музеи и искусство</strong><small>Коллекции, выставки и панорамы</small></a>
      <a class="ira-world-card" href="{{ '/music/' | relative_url }}"><span>♫</span><strong>Музыкальная комната</strong><small>Музыка и личные подборки</small></a>
      <a class="ira-world-card" href="{{ '/family-board/' | relative_url }}"><span>♡</span><strong>Семейный круг</strong><small>Близкие и общие воспоминания</small></a>
      <a class="ira-world-card" href="{{ '/generations/' | relative_url }}"><span>⌂</span><strong>Поколения</strong><small>Семейная история</small></a>
      <a class="ira-world-card" href="{{ '/events/' | relative_url }}"><span>▦</span><strong>Мой календарь</strong><small>События и важные даты</small></a>
      <a class="ira-world-card" href="{{ '/observatory/' | relative_url }}"><span>✧</span><strong>Космическая обсерватория</strong><small>Звёздное небо и планеты</small></a>
      <a class="ira-world-card" href="{{ '/movement/' | relative_url }}"><span>☼</span><strong>Моё движение</strong><small>Йога, фитнес и забота о себе</small></a>
      <a class="ira-world-card" href="{{ '/health/' | relative_url }}"><span>♡</span><strong>Здоровье</strong><small>Самочувствие и активность</small></a>
      <a class="ira-world-card" href="{{ '/tv/' | relative_url }}"><span>▣</span><strong>Smart TV</strong><small>Мой мир на большом экране</small></a>
      <a class="ira-world-card" href="{{ '/ai-control/' | relative_url }}"><span>✳</span><strong>Творческий помощник</strong><small>Помощь в идеях и творчестве</small></a>
      <a class="ira-world-card" href="{{ '/journalism/' | relative_url }}"><span>✎</span><strong>Журналистика и истории</strong><small>Идеи, интервью, репортажи и редактор</small></a>
      <a class="ira-world-card" href="{{ '/account/' | relative_url }}"><span>◎</span><strong>Личный кабинет</strong><small>Личные настройки</small></a>
      <a class="ira-world-card" href="{{ '/artbuk/' | relative_url }}"><span>✿</span><strong>Мастерская АртБука</strong><small>Творчество, идеи и проекты Артёма</small></a>
    </nav>
  </section>
  <p class="ira-home-photo-note" data-ira-photo-status role="status" aria-live="polite">Фотографии сохраняются в памяти этого браузера на данном устройстве. Очистка данных браузера может удалить их; для семейного доступа понадобится отдельная загрузка в облако.</p>
</section>
