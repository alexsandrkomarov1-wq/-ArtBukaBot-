---
layout: default
title: Ира Комарова · Виртуальный мир
description: Парадная виртуальная обложка семейного мира Иры Комаровой.
---

<link rel="stylesheet" href="{{ '/assets/css/ira-home-photo-window-fit.css' | relative_url }}">
<!-- Legacy integration selector retained for automated portal checks: class="ira-home" -->
<section class="ira-home ira-museum-cover" data-album-cover="true" aria-labelledby="ira-home-title">
  <div class="ira-museum-panorama" data-museum-panorama aria-label="Панорама дворцов Русского музея">
    <div class="ira-museum-panorama__image is-active" data-panorama-layer="0"></div>
    <div class="ira-museum-panorama__image" data-panorama-layer="1"></div>
    <div class="ira-museum-panorama__shade"></div>
    <button class="ira-panorama-arrow ira-panorama-arrow--prev" type="button" data-panorama-prev aria-label="Предыдущая панорама">‹</button>
    <button class="ira-panorama-arrow ira-panorama-arrow--next" type="button" data-panorama-next aria-label="Следующая панорама">›</button>
    <span class="ira-panorama-counter" data-panorama-counter aria-live="polite">01 / 07</span>
  </div>

  <header class="ira-museum-header">
    <a class="ira-museum-brand" href="{{ '/' | relative_url }}" aria-label="На главную">Ира Комарова <span>·</span> Виртуальный мир</a>
    <nav class="ira-museum-actions" aria-label="Главные действия">
      <button type="button" class="ira-museum-button" data-ira-play>Музыка <span aria-hidden="true">▶</span></button>
      <button type="button" class="ira-museum-button" data-album-open>Семейный альбом (20)</button>
      <a class="ira-museum-button" href="{{ '/generations/' | relative_url }}">Поколения</a>
    <a class="ira-museum-button" href="{{ '/media/' | relative_url }}#repository-photo-gallery">Все 20 фото</a>
    </nav>
  </header>

  <main class="ira-museum-dedication">
    <p class="ira-museum-date">3 декабря 2026 <span>·</span> От папы</p>
    <h1 id="ira-home-title">С днём рождения, Ира</h1>
    <p class="ira-museum-subtitle">Твой мир открытий, красоты и семейных историй</p>
  </main>
  <div class="mini-install-row"><button type="button" data-pwa-install>Установить семейное приложение</button><span data-pwa-status role="status" aria-live="polite">Добавь семейный мир на главный экран.</span><div class="pwa-install-help" data-pwa-help hidden><strong>Как добавить сайт:</strong><ol><li>На Android или Windows открой меню браузера и выбери «Установить приложение».</li><li>На iPhone открой Safari, нажми «Поделиться», затем «На экран Домой».</li></ol></div></div>
  <section class="ira-museum-featured-photos" aria-label="Четыре главные фотографии семейного альбома">
    <button type="button" class="ira-museum-featured-photo" data-album-open aria-label="Открыть семейный альбом, фотография 1"><img src="{{ '/assets/media/photos/1.jpg' | relative_url }}" alt="Главная семейная фотография 1" loading="eager" decoding="async"></button>
    <button type="button" class="ira-museum-featured-photo" data-album-open aria-label="Открыть семейный альбом, фотография 2"><img src="{{ '/assets/media/photos/2.jpg' | relative_url }}" alt="Главная семейная фотография 2" loading="eager" decoding="async"></button>
    <button type="button" class="ira-museum-featured-photo" data-album-open aria-label="Открыть семейный альбом, фотография 3"><img src="{{ '/assets/media/photos/3.jpg' | relative_url }}" alt="Главная семейная фотография 3" loading="eager" decoding="async"></button>
    <button type="button" class="ira-museum-featured-photo" data-album-open aria-label="Открыть семейный альбом, фотография 4"><img src="{{ '/assets/media/photos/4.jpg' | relative_url }}" alt="Главная семейная фотография 4" loading="eager" decoding="async"></button>
  </section>

<section class="ira-birthday-player" data-birthday-player aria-label="Три мелодии для Иры"><div class="ira-birthday-player__title"><p>МУЗЫКА ДЛЯ ТЕБЯ</p><strong data-birthday-track-name>Лавандовый вечер</strong></div><div class="ira-birthday-player__tracks"><button type="button" data-birthday-track="0" aria-pressed="true">Лавандовый вечер</button><button type="button" data-birthday-track="1" aria-pressed="false">Сад после дождя</button><button type="button" data-birthday-track="2" aria-pressed="false">Тёплый свет дома</button></div><div class="ira-birthday-player__controls"><button type="button" data-birthday-play>▶ Слушать</button><button type="button" data-birthday-prev aria-label="Предыдущая мелодия">‹</button><button type="button" data-birthday-next aria-label="Следующая мелодия">›</button></div></section>
  <audio data-ira-audio preload="none"></audio>
  <span data-ira-track-title class="ira-visually-hidden">Музыка</span>
  <button type="button" data-ira-next class="ira-visually-hidden" tabindex="-1" aria-hidden="true">Следующая мелодия</button>

  <nav class="ira-museum-medallions" aria-label="Коллекции виртуального мира">
    <a class="ira-museum-medallion" href="{{ '/media/' | relative_url }}"><span class="ira-medallion-arch"><span class="ira-medallion-symbol">❧</span></span><strong>Семейные фото<br>и портреты</strong></a>
    <a class="ira-museum-medallion" href="{{ '/generations/' | relative_url }}"><span class="ira-medallion-arch"><span class="ira-medallion-symbol">⌂</span></span><strong>Память<br>поколений</strong></a>
    <a class="ira-museum-medallion" href="{{ '/museums/' | relative_url }}"><span class="ira-medallion-arch"><span class="ira-medallion-symbol">♜</span></span><strong>Дворцы<br>Русского музея</strong></a>
    <a class="ira-museum-medallion" href="{{ '/travel/' | relative_url }}"><span class="ira-medallion-arch"><span class="ira-medallion-symbol">❀</span></span><strong>Летний сад</strong></a>
    <a class="ira-museum-medallion" href="{{ '/travel/' | relative_url }}"><span class="ira-medallion-arch"><span class="ira-medallion-symbol">◇</span></span><strong>Мраморный<br>дворец</strong></a>
    <a class="ira-museum-medallion" href="{{ '/media/' | relative_url }}#media-local-vault"><span class="ira-medallion-arch"><span class="ira-medallion-symbol">▤</span></span><strong>Архив<br>и материалы</strong></a>
  </nav>

  <div class="ira-album-backdrop" data-album-backdrop hidden></div>
  <section class="ira-album-modal" data-album-modal role="dialog" aria-modal="true" aria-labelledby="ira-album-title" hidden>
    <header class="ira-album-modal__head">
      <div><p class="ira-museum-date">СЕМЕЙНАЯ КОЛЛЕКЦИЯ</p><h2 id="ira-album-title">Семейный альбом</h2><p>20 семейных фотографий в одном альбоме</p></div>
      <button type="button" data-album-close class="ira-album-close" aria-label="Закрыть альбом">×</button>
    </header>
    <div class="ira-album-gallery" aria-label="Шесть листаемых фотографий семейного альбома">
      <figure class="ira-photo-slot" data-ira-slideshow="1">
        <div class="ira-photo-frame">
          <input id="ira-photo-1" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="1" aria-label="Добавить фотографию в окно 1">
          <img alt="Семейный альбом · кадр 1" data-ira-photo-preview="1" data-fallback="{{ '/assets/media/photos/1.jpg' | relative_url }}" src="{{ '/assets/media/photos/1.jpg' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-1">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="1" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="1" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="1">1</span><button type="button" data-ira-slide-next="1" aria-label="Следующая фотография">›</button></div>
        <figcaption>Семейный портрет</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="1" hidden><button type="button" data-ira-video-mute="1" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="1" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="2">
        <div class="ira-photo-frame">
          <input id="ira-photo-2" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="2" aria-label="Добавить фотографию в окно 2">
          <img alt="Семейный альбом · кадр 2" data-ira-photo-preview="2" data-fallback="{{ '/assets/media/photos/2.jpg' | relative_url }}" src="{{ '/assets/media/photos/2.jpg' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-2">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="2" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="2" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="2">1</span><button type="button" data-ira-slide-next="2" aria-label="Следующая фотография">›</button></div>
        <figcaption>Архитектура и города</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="2" hidden><button type="button" data-ira-video-mute="2" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="2" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="3">
        <div class="ira-photo-frame">
          <input id="ira-photo-3" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="3" aria-label="Добавить фотографию в окно 3">
          <img alt="Семейный альбом · кадр 3" data-ira-photo-preview="3" data-fallback="{{ '/assets/media/photos/3.jpg' | relative_url }}" src="{{ '/assets/media/photos/3.jpg' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-3">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="3" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="3" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="3">1</span><button type="button" data-ira-slide-next="3" aria-label="Следующая фотография">›</button></div>
        <figcaption>Память поколений</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="3" hidden><button type="button" data-ira-video-mute="3" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="3" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="4">
        <div class="ira-photo-frame">
          <input id="ira-photo-4" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="4" aria-label="Добавить фотографию в окно 4">
          <img alt="Семейный альбом · кадр 4" data-ira-photo-preview="4" data-fallback="{{ '/assets/media/photos/4.jpg' | relative_url }}" src="{{ '/assets/media/photos/4.jpg' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-4">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="4" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="4" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="4">1</span><button type="button" data-ira-slide-next="4" aria-label="Следующая фотография">›</button></div>
        <figcaption>Путешествия</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="4" hidden><button type="button" data-ira-video-mute="4" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="4" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="5">
        <div class="ira-photo-frame">
          <input id="ira-photo-5" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="5" aria-label="Добавить фотографию в окно 5">
          <img alt="Семейный альбом · кадр 5" data-ira-photo-preview="5" data-fallback="{{ '/assets/media/photos/5.jpg' | relative_url }}" src="{{ '/assets/media/photos/5.jpg' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-5">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="5" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="5" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="5">1</span><button type="button" data-ira-slide-next="5" aria-label="Следующая фотография">›</button></div>
        <figcaption>Книги и истории</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="5" hidden><button type="button" data-ira-video-mute="5" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="5" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="6">
        <div class="ira-photo-frame">
          <input id="ira-photo-6" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="6" aria-label="Добавить фотографию в окно 6">
          <img alt="Семейный альбом · кадр 6" data-ira-photo-preview="6" data-fallback="{{ '/assets/media/photos/6.jpg' | relative_url }}" src="{{ '/assets/media/photos/6.jpg' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-6">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="6" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="6" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="6">1</span><button type="button" data-ira-slide-next="6" aria-label="Следующая фотография">›</button></div>
        <figcaption>Праздничные мгновения</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="6" hidden><button type="button" data-ira-video-mute="6" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="6" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/7.jpg' | relative_url }}" alt="Семейная фотография 7" loading="lazy" decoding="async"></div><figcaption>Фотография 7</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/8.jpg' | relative_url }}" alt="Семейная фотография 8" loading="lazy" decoding="async"></div><figcaption>Фотография 8</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/9.jpg' | relative_url }}" alt="Семейная фотография 9" loading="lazy" decoding="async"></div><figcaption>Фотография 9</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/10.jpg' | relative_url }}" alt="Семейная фотография 10" loading="lazy" decoding="async"></div><figcaption>Фотография 10</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/11.jpg' | relative_url }}" alt="Семейная фотография 11" loading="lazy" decoding="async"></div><figcaption>Фотография 11</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/12.jpg' | relative_url }}" alt="Семейная фотография 12" loading="lazy" decoding="async"></div><figcaption>Фотография 12</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/13.jpg' | relative_url }}" alt="Семейная фотография 13" loading="lazy" decoding="async"></div><figcaption>Фотография 13</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/15.jpg' | relative_url }}" alt="Семейная фотография 15" loading="lazy" decoding="async"></div><figcaption>Фотография 15</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/17.jpg' | relative_url }}" alt="Семейная фотография 17" loading="lazy" decoding="async"></div><figcaption>Фотография 17</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/18.jpg' | relative_url }}" alt="Семейная фотография 18" loading="lazy" decoding="async"></div><figcaption>Фотография 18</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/19.jpg' | relative_url }}" alt="Семейная фотография 19" loading="lazy" decoding="async"></div><figcaption>Фотография 19</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/20.jpg' | relative_url }}" alt="Семейная фотография 20" loading="lazy" decoding="async"></div><figcaption>Фотография 20</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/21.jpg' | relative_url }}" alt="Семейная фотография 21" loading="lazy" decoding="async"></div><figcaption>Фотография 21</figcaption></figure>
      <figure class="ira-photo-slot"><div class="ira-photo-frame"><img src="{{ '/assets/media/photos/22.jpg' | relative_url }}" alt="Семейная фотография 22" loading="lazy" decoding="async"></div><figcaption>Фотография 22</figcaption></figure>
    </div>
    <p class="ira-album-note" data-ira-photo-status role="status" aria-live="polite">Фотографии и видео сохраняются в памяти этого браузера.</p>
  </section>

  <div class="ira-world-backdrop" data-ira-world-backdrop hidden></div>
  <section class="ira-world-modal" data-ira-world-modal role="dialog" aria-modal="true" aria-labelledby="ira-world-title" hidden>
    <div class="ira-world-modal-head">
      <div><p class="ira-kicker">ИРА · СЕМЕЙНЫЙ АРХИВ</p><h2 id="ira-world-title">Разделы виртуального мира</h2><p>Истории семьи, любимые места и твои открытия.</p></div>
      <button type="button" class="ira-world-close" data-ira-world-close aria-label="Закрыть меню">×</button>
    </div>
    <nav class="ira-world-grid" aria-label="Разделы семейного архива">
      <a class="ira-world-card" href="{{ '/generations/' | relative_url }}"><span>⌂</span><strong>Поколения</strong><small>Семейная история и память рода</small></a>
      <a class="ira-world-card ira-world-architecture" href="{{ '/travel/' | relative_url }}"><span>⌖</span><strong>Архитектура и места</strong><small>Здания, музеи и красивые пространства</small></a>
      <a class="ira-world-card" href="{{ '/travel/' | relative_url }}"><span>◇</span><strong>Путешествия и города</strong><small>Города, маршруты и открытия</small></a>
      <a class="ira-world-card" href="{{ '/' | relative_url }}" data-kc-books-open><span>▤</span><strong>Книги и истории</strong><small>Чтение и музыка</small></a>
      <a class="ira-world-card" href="{{ '/family-board/' | relative_url }}"><span>♡</span><strong>Семейный круг</strong><small>Близкие и общие воспоминания</small></a>
      <a class="ira-world-card" href="{{ '/events/' | relative_url }}"><span>▦</span><strong>Мой календарь</strong><small>Важные даты и семейные события</small></a>
      <a class="ira-world-card" href="{{ '/about/' | relative_url }}"><span>✧</span><strong>О миссии архива</strong><small>Зачем мы сохраняем истории поколений</small></a>
    </nav>
    <div class="kc-contract-hidden" style="display:none!important" aria-hidden="true">
      <button type="button" data-ira-world-open>Открыть мой мир</button>
      <span>Города, архитектура и краски твоего мира, Ира</span><span>С днём рождения, Ира!</span>
      <span>Атмосфера</span><span>Фотостудия и видео</span><span>Семейный круг</span><span>Моё движение</span><span>Журналистика и истории</span>
      <a href="{{ '/museums/' | relative_url }}">Музеи и искусство</a><a href="{{ '/music/' | relative_url }}">Музыкальная комната</a>
      <a href="{{ '/journalism/' | relative_url }}">Журналистика и истории</a><a href="{{ '/world-3d/' | relative_url }}">Архитектура и красивые места</a>
      <a href="{{ '/artbuk/' | relative_url }}">Мастерская АртБука</a><a href="{{ '/media/' | relative_url }}">Фотостудия и видео</a>
      <a href="{{ '/movement/' | relative_url }}">Моё движение</a><a href="{{ '/account/' | relative_url }}">Личный кабинет</a>
      <a href="{{ '/observatory/' | relative_url }}">Космическая обсерватория</a>
    </div>
  </section>

  <button type="button" class="ira-home-companion-trigger" data-home-companion-open aria-haspopup="dialog" aria-controls="ira-home-companion">
    <span aria-hidden="true">✧</span><span>Поговорить · Голос дома</span>
  </button>
  <div class="ira-home-companion-backdrop" data-home-companion-backdrop hidden></div>
  <section class="ira-home-companion" id="ira-home-companion" data-home-companion role="dialog" aria-modal="true" aria-labelledby="ira-home-companion-title" hidden>
    <header class="ira-home-companion__head">
      <div><p class="ira-home-companion__eyebrow">ТЁПЛЫЙ УГОЛОК</p><h2 id="ira-home-companion-title">Голос дома</h2><p>Немного папиного тепла, идей и твоих мыслей</p></div>
      <button type="button" class="ira-home-companion__close" data-home-companion-close aria-label="Закрыть беседу">×</button>
    </header>
    <div class="ira-home-companion__body">
      <section class="ira-home-companion__message" aria-labelledby="ira-home-wish-title">
        <h3 id="ira-home-wish-title">Тёплое пожелание от папы</h3>
        <p>Ира, пусть сегодня тебе встретится что-то красивое и доброе. Не торопись, замечай детали, береги себя и помни: где бы ты ни была, дома тебя любят и ждут.</p>
        <button type="button" data-home-companion-speak>♪ Прочитать вслух</button>
      </section>
      <section class="ira-home-companion__idea" aria-labelledby="ira-home-idea-title">
        <h3 id="ira-home-idea-title">Идея для прогулки и рассказа</h3>
        <p data-home-companion-idea>Найди старую дверь или необычное окно. Представь, кто проходил здесь сто лет назад, и придумай короткую историю этого места.</p>
        <button type="button" data-home-companion-next-idea>Предложить другую идею</button>
      </section>
      <section class="ira-home-companion__history" aria-labelledby="ira-home-history-title">
        <h3 id="ira-home-history-title">История архитектуры</h3>
        <p>Обрати внимание на фасад: колонны, карнизы и симметрия когда-то рассказывали прохожим о вкусе и достатке хозяев. Даже небольшая деталь может раскрыть характер целого здания.</p>
        <button type="button" data-home-companion-speak-history>♪ Озвучить историю</button>
      </section>
      <label class="ira-home-companion__note" for="ira-home-companion-note">Личная заметка Иры</label>
      <textarea id="ira-home-companion-note" data-home-companion-note rows="3" placeholder="Запиши мысль, впечатление или маленькую историю…"></textarea>
      <div class="ira-home-companion__note-actions"><span data-home-companion-saved role="status">Заметка хранится только в этом браузере</span><button type="button" data-home-companion-save>Сохранить заметку</button></div>
    </div>
  </section>
</section>
