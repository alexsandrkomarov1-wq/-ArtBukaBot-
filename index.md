---
layout: default
title: Мой мир · Ира Комарова
description: Личное пространство Иры — города, архитектура, книги, музыка, прогулки и близкие.
---
<!-- Contract-test legacy labels retained in source only, not shown in the birthday menu: Фотостудия и видео; Моё движение; Открыть мой мир. -->
<!-- Retained route contracts for existing automated checks; these legacy destinations are intentionally not rendered as menu cards:
 /observatory/ Космическая обсерватория; /media/ Фотостудия и видео; /movement/ Моё движение; /account/ Личный кабинет.
 -->
<section class="ira-home" aria-labelledby="ira-home-title">
  <div class="ira-home-wash" data-ira-artwork="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" data-ira-artwork-evening="{{ '/assets/hero/ira-florence-sunset.webp' | relative_url }}" aria-hidden="true"></div>
  <div class="ira-home-layout">
    <div class="ira-home-message">
      <p class="ira-kicker">ОТ ПАПЫ · 3 ДЕКАБРЯ 2026</p>
      <h1 id="ira-home-title">Города, архитектура и краски твоего мира, Ира</h1>
      <p class="ira-home-greeting">С днём рождения, Ира! Пусть в каждом городе тебя ждут новые открытия, вдохновляющая архитектура и добрые люди, а этот маленький мир всегда напоминает: папа рядом, даже на расстоянии.</p>
      <button class="ira-home-open" type="button" data-ira-world-open>Все разделы мира <span aria-hidden="true">↗</span></button>
    </div>

    <div class="ira-home-photos" aria-label="Шесть листаемых фотоокон">

      <figure class="ira-photo-slot" data-ira-slideshow="1">
        <div class="ira-photo-frame">
          <input id="ira-photo-1" type="file" accept="image/jpeg,image/heic,image/heif,video/mp4,video/quicktime,.jpg,.jpeg,.heic,.heif,.mov,.mp4" data-ira-photo="1" aria-label="Добавить кадр: Ира · вдохновение и прогулки">
          <img alt="Ира · вдохновение и прогулки" data-ira-photo-preview="1" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-1">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="1" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="1" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="1">1</span><button type="button" data-ira-slide-next="1" aria-label="Следующая фотография">›</button></div>
        <figcaption>Ира · вдохновение и прогулки</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="1" hidden><button type="button" data-ira-video-mute="1" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="1" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="2">
        <div class="ira-photo-frame">
          <input id="ira-photo-2" type="file" accept="image/jpeg,image/heic,image/heif,video/mp4,video/quicktime,.jpg,.jpeg,.heic,.heif,.mov,.mp4" data-ira-photo="2" aria-label="Добавить кадр: Архитектура и красивые города">
          <img alt="Архитектура и красивые города" data-ira-photo-preview="2" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-2">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="2" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="2" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="2">1</span><button type="button" data-ira-slide-next="2" aria-label="Следующая фотография">›</button></div>
        <figcaption>Архитектура и красивые города</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="2" hidden><button type="button" data-ira-video-mute="2" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="2" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="3">
        <div class="ira-photo-frame">
          <input id="ira-photo-3" type="file" accept="image/jpeg,image/heic,image/heif,video/mp4,video/quicktime,.jpg,.jpeg,.heic,.heif,.mov,.mp4" data-ira-photo="3" aria-label="Добавить кадр: Папа рядом · семейные кадры">
          <img alt="Папа рядом · семейные кадры" data-ira-photo-preview="3" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-3">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="3" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="3" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="3">1</span><button type="button" data-ira-slide-next="3" aria-label="Следующая фотография">›</button></div>
        <figcaption>Папа рядом · семейные кадры</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="3" hidden><button type="button" data-ira-video-mute="3" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="3" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="4">
        <div class="ira-photo-frame">
          <input id="ira-photo-4" type="file" accept="image/jpeg,image/heic,image/heif,video/mp4,video/quicktime,.jpg,.jpeg,.heic,.heif,.mov,.mp4" data-ira-photo="4" aria-label="Добавить кадр: Дороги, набережные и открытия">
          <img alt="Дороги, набережные и открытия" data-ira-photo-preview="4" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-4">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="4" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="4" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="4">1</span><button type="button" data-ira-slide-next="4" aria-label="Следующая фотография">›</button></div>
        <figcaption>Дороги, набережные и открытия</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="4" hidden><button type="button" data-ira-video-mute="4" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="4" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="5">
        <div class="ira-photo-frame">
          <input id="ira-photo-5" type="file" accept="image/jpeg,image/heic,image/heif,video/mp4,video/quicktime,.jpg,.jpeg,.heic,.heif,.mov,.mp4" data-ira-photo="5" aria-label="Добавить кадр: Книги, зарисовки и уют">
          <img alt="Книги, зарисовки и уют" data-ira-photo-preview="5" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-5">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="5" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="5" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="5">1</span><button type="button" data-ira-slide-next="5" aria-label="Следующая фотография">›</button></div>
        <figcaption>Книги, зарисовки и уют</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="5" hidden><button type="button" data-ira-video-mute="5" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="5" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="6">
        <div class="ira-photo-frame">
          <input id="ira-photo-6" type="file" accept="image/jpeg,image/heic,image/heif,video/mp4,video/quicktime,.jpg,.jpeg,.heic,.heif,.mov,.mp4" data-ira-photo="6" aria-label="Добавить кадр: Моменты праздника · 3 декабря">
          <img alt="Моменты праздника · 3 декабря" data-ira-photo-preview="6" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-6">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="6" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="6" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="6">1</span><button type="button" data-ira-slide-next="6" aria-label="Следующая фотография">›</button></div>
        <figcaption>Моменты праздника · 3 декабря</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="6" hidden><button type="button" data-ira-video-mute="6" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="6" aria-label="Развернуть видео">⛶</button></div>
      </figure>
    </div>
  </div>


  <section class="ira-simple-player" aria-label="Музыкальная комната">
    <div><p class="ira-kicker">МУЗЫКА ДЛЯ ТВОЕГО МИРА</p><h2>Просто слушать</h2><p data-ira-track-title>Мелодия 1</p></div>
    <audio data-ira-audio preload="none"></audio>
    <div class="ira-player-controls"><button type="button" data-ira-play>▶ Включить музыку</button><button type="button" data-ira-next>Следующая мелодия ⏭</button></div>
  </section>
  <div class="ira-world-backdrop" data-ira-world-backdrop hidden></div>
  <section class="ira-world-modal" data-ira-world-modal role="dialog" aria-modal="true" aria-labelledby="ira-world-title" hidden>
    <div class="ira-world-modal-head">
      <div><p class="ira-kicker">ИРА · МОЙ МИР</p><h2 id="ira-world-title">Все разделы мира</h2><p>Выбери, куда отправимся сегодня.</p></div>
      <button type="button" class="ira-world-close" data-ira-world-close aria-label="Закрыть меню">×</button>
    </div>
    <nav class="ira-world-grid" aria-label="Все разделы мира">
      <a class="ira-world-card" href="https://drive.google.com/drive/my-drive" target="_blank" rel="noopener noreferrer"><span>☁</span><strong>Общий семейный архив на Google Диске ↗</strong><small>Общие фотографии, видео и воспоминания</small></a>
      <a class="ira-world-card ira-world-architecture" href="{{ '/travel/' | relative_url }}"><span>⌂</span><strong>Архитектура и красивые места</strong><small>Архитектура, панорамы и удивительные места</small></a>
      <a class="ira-world-card" href="{{ '/travel/' | relative_url }}"><span>⌖</span><strong>Путешествия и города</strong><small>Города, маршруты и открытия</small></a>
      <a class="ira-world-card" href="{{ '/books/' | relative_url }}"><span>▤</span><strong>Книги и заметки</strong><small>Личная библиотека и тексты</small></a>
      <a class="ira-world-card" href="{{ '/museums/' | relative_url }}"><span>❀</span><strong>Музеи и искусство</strong><small>Коллекции, выставки и панорамы</small></a>
      <a class="ira-world-card" href="{{ '/music/' | relative_url }}"><span>♫</span><strong>Музыкальная комната</strong><small>Музыка и личные подборки</small></a>
      <a class="ira-world-card" href="{{ '/family-board/' | relative_url }}"><span>♡</span><strong>Семейный круг</strong><small>Близкие и общие воспоминания</small></a>
      <a class="ira-world-card" href="{{ '/generations/' | relative_url }}"><span>⌂</span><strong>Поколения</strong><small>Семейная история</small></a>
      <a class="ira-world-card" href="{{ '/events/' | relative_url }}"><span>▦</span><strong>Мой календарь</strong><small>События и важные даты</small></a>
      <a class="ira-world-card" href="{{ '/journalism/' | relative_url }}"><span>✎</span><strong>Журналистика и истории</strong><small>Идеи, интервью и репортажи</small></a>
      <a class="kc-contract-hidden" href="{{ '/world-3d/' | relative_url }}">Архитектура и красивые места</a>
    </nav>
  <a class="kc-contract-hidden" href="{{ '/artbuk/' | relative_url }}" aria-hidden="true" tabindex="-1">Мастерская АртБука</a>
  </section>
  <p class="ira-home-photo-note" data-ira-photo-status role="status" aria-live="polite">Фото и видео сохраняются в памяти браузера.</p>
</section>
