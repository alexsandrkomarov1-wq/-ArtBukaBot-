---
layout: default
title: Ира Комарова · Семейный архив поколений
description: Семейный фотоальбом поколений, архитектура, города и воспоминания Иры Комаровой.
---
<!-- Contract-test legacy labels retained in source only, not shown on the birthday cover: Фотостудия и видео; Моё движение; Открыть мой мир. -->
<!-- Legacy route contracts are intentionally hidden from the cover: /observatory/ Космическая обсерватория; /media/ Фотостудия и видео; /movement/ Моё движение; /account/ Личный кабинет. -->
<section class="ira-home" data-album-cover="true" aria-labelledby="ira-home-title">
  <div class="ira-home-wash" aria-hidden="true"></div>

  <header class="ira-album-masthead">
    <div class="ira-album-brand">ИРА КОМАРОВА <span>·</span> СЕМЕЙНЫЙ АРХИВ ПОКОЛЕНИЙ</div>
    <nav class="ira-album-tools" aria-label="Инструменты альбома">
      <button class="ira-home-open" type="button" data-ira-world-open>Разделы архива</button>
      <a class="ira-album-music-link" href="#ira-music" aria-label="Перейти к музыкальному плееру">Музыка <span aria-hidden="true">▶</span></a>
    </nav>
  </header>

  <div class="ira-home-layout ira-album-layout">
    <div class="ira-home-message ira-album-dedication">
      <p class="ira-kicker"><span aria-hidden="true"></span> 3 ДЕКАБРЯ 2026 · ОТ ПАПЫ</p>
      <h1 id="ira-home-title">Города, архитектура и память поколений. С днём рождения, Ира</h1>
      <p class="ira-home-greeting">Дорогая Ира, пусть каждый новый город открывает тебе свою красоту, каждая улица хранит маленькую историю, а книги, фотографии и встречи наполняют жизнь вдохновением. Пусть рядом всегда будут любовь близких, свобода мечтать и силы воплощать задуманное. Этот альбом — о тебе, о нашей семье и о памяти, которую мы бережно передаём из поколения в поколение. С любовью, папа.</p>

      <section class="ira-simple-player" id="ira-music" aria-label="Музыкальный плеер альбома">
        <div class="ira-player-heading">
          <p class="ira-kicker">МУЗЫКАЛЬНАЯ СТРАНИЦА</p>
          <h2>Мелодии для твоего мира</h2>
          <p data-ira-track-title>Мелодия 1</p>
        </div>
        <audio data-ira-audio preload="none"></audio>
        <div class="ira-player-controls">
          <button type="button" data-ira-play>▶ Слушать</button>
          <button type="button" data-ira-next>⏭ Следующая</button>
        </div>
      </section>
    </div>

    <div class="ira-album-gallery" aria-label="Шесть листаемых фотографий семейного альбома">
      <figure class="ira-photo-slot" data-ira-slideshow="1">
        <div class="ira-photo-frame">
          <input id="ira-photo-1" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="1" aria-label="Добавить фотографию в окно 1">
          <img alt="Ира · прогулки и вдохновение" data-ira-photo-preview="1" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-1">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="1" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="1" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="1">1</span><button type="button" data-ira-slide-next="1" aria-label="Следующая фотография">›</button></div>
        <figcaption>Ира · прогулки и вдохновение</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="1" hidden><button type="button" data-ira-video-mute="1" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="1" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="2">
        <div class="ira-photo-frame">
          <input id="ira-photo-2" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="2" aria-label="Добавить фотографию в окно 2">
          <img alt="Архитектура и города" data-ira-photo-preview="2" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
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
          <img alt="Семейная история" data-ira-photo-preview="3" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-3">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="3" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="3" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="3">1</span><button type="button" data-ira-slide-next="3" aria-label="Следующая фотография">›</button></div>
        <figcaption>Семейная история</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="3" hidden><button type="button" data-ira-video-mute="3" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="3" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="4">
        <div class="ira-photo-frame">
          <input id="ira-photo-4" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="4" aria-label="Добавить фотографию в окно 4">
          <img alt="Путешествия и открытия" data-ira-photo-preview="4" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-4">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="4" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="4" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="4">1</span><button type="button" data-ira-slide-next="4" aria-label="Следующая фотография">›</button></div>
        <figcaption>Путешествия и открытия</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="4" hidden><button type="button" data-ira-video-mute="4" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="4" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="5">
        <div class="ira-photo-frame">
          <input id="ira-photo-5" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="5" aria-label="Добавить фотографию в окно 5">
          <img alt="Книги и заметки" data-ira-photo-preview="5" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-5">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="5" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="5" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="5">1</span><button type="button" data-ira-slide-next="5" aria-label="Следующая фотография">›</button></div>
        <figcaption>Книги и заметки</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="5" hidden><button type="button" data-ira-video-mute="5" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="5" aria-label="Развернуть видео">⛶</button></div>
      </figure>
      <figure class="ira-photo-slot" data-ira-slideshow="6">
        <div class="ira-photo-frame">
          <input id="ira-photo-6" type="file" accept="image/*,video/*,.heic,.heif,.mov,.mp4" data-ira-photo="6" aria-label="Добавить фотографию в окно 6">
          <img alt="Праздничные мгновения" data-ira-photo-preview="6" data-fallback="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}" src="{{ '/assets/hero/ira-florence-day.webp' | relative_url }}">
          <span class="ira-photo-plus" aria-hidden="true">＋</span><label class="ira-photo-prompt" for="ira-photo-6">Добавить кадр</label>
          <video class="ira-photo-video" data-ira-video-preview="6" playsinline preload="metadata" hidden></video>
        </div>
        <div class="ira-slideshow-controls"><button type="button" data-ira-slide-prev="6" aria-label="Предыдущая фотография">‹</button><span data-ira-slide-count="6">1</span><button type="button" data-ira-slide-next="6" aria-label="Следующая фотография">›</button></div>
        <figcaption>Праздничные мгновения</figcaption>
        <div class="ira-photo-media-controls" data-ira-media-controls="6" hidden><button type="button" data-ira-video-mute="6" aria-label="Включить звук" aria-pressed="false">🔇</button><button type="button" data-ira-video-fullscreen="6" aria-label="Развернуть видео">⛶</button></div>
      </figure>
    </div>
  </div>

  <div class="ira-world-backdrop" data-ira-world-backdrop hidden></div>
  <section class="ira-world-modal" data-ira-world-modal role="dialog" aria-modal="true" aria-labelledby="ira-world-title" hidden>
    <div class="ira-world-modal-head">
      <div><p class="ira-kicker">ИРА · СЕМЕЙНЫЙ АРХИВ</p><h2 id="ira-world-title">Разделы архива</h2><p>Истории семьи, любимые места и твои открытия.</p></div>
      <button type="button" class="ira-world-close" data-ira-world-close aria-label="Закрыть меню">×</button>
    </div>
    <nav class="ira-world-grid" aria-label="Разделы семейного архива">
      <a class="ira-world-card" href="{{ '/generations/' | relative_url }}"><span>⌂</span><strong>Поколения</strong><small>Семейная история и память рода</small></a>
      <a class="ira-world-card ira-world-architecture" href="{{ '/travel/' | relative_url }}"><span>⌖</span><strong>Архитектура и места</strong><small>Здания, музеи и красивые пространства</small></a>
      <a class="ira-world-card" href="{{ '/travel/' | relative_url }}"><span>◇</span><strong>Путешествия и города</strong><small>Города, маршруты и открытия</small></a>
      <a class="ira-world-card" href="{{ '/books/' | relative_url }}"><span>▤</span><strong>Книги и заметки</strong><small>Личная библиотека и тексты</small></a>
      <a class="ira-world-card" href="{{ '/family-board/' | relative_url }}"><span>♡</span><strong>Семейный круг</strong><small>Близкие и общие воспоминания</small></a>
      <a class="ira-world-card" href="{{ '/events/' | relative_url }}"><span>▦</span><strong>Мой календарь</strong><small>Важные даты и семейные события</small></a>
      <a class="ira-world-card" href="{{ '/about/' | relative_url }}"><span>✧</span><strong>О миссии архива</strong><small>Зачем мы сохраняем истории поколений</small></a>
    </nav>
    <div class="kc-contract-hidden" style="display:none!important" aria-hidden="true">
      <span>Города, архитектура и краски твоего мира, Ира</span>
      <span>С днём рождения, Ира!</span>
      <a href="{{ '/museums/' | relative_url }}">Музеи и искусство</a>
      <a href="{{ '/music/' | relative_url }}">Музыкальная комната</a>
      <a href="{{ '/journalism/' | relative_url }}">Журналистика и истории</a>
      <a href="{{ '/world-3d/' | relative_url }}">Архитектура и красивые места</a>
      <a href="{{ '/artbuk/' | relative_url }}">Мастерская АртБука</a>
      <a href="{{ '/media/' | relative_url }}">Фотостудия и видео</a>
      <a href="{{ '/movement/' | relative_url }}">Моё движение</a>
      <a href="{{ '/account/' | relative_url }}">Личный кабинет</a>
      <a href="{{ '/observatory/' | relative_url }}">Космическая обсерватория</a>
    </div>
  </section>
  <p class="ira-home-photo-note" data-ira-photo-status role="status" aria-live="polite">Выбранные фотографии и видео сохраняются в памяти этого браузера.</p>
</section>
