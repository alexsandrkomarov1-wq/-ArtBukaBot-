---
layout: default
title: Главная
description: Семейные истории, фотографии и важные события.
---
<section class="landscape-stage" id="landscape-stage" aria-label="Сменяющиеся пейзажи">
  <div class="landscape-shade"></div>
  <div class="landscape-content">
    <p class="eyebrow">НАСТРОЕНИЕ ДНЯ</p>
    <h1>Место для <span>семейных историй.</span></h1>
    <p>Пейзажи меняются сами. Воспоминания остаются.</p>
    <div class="landscape-controls">
      <button type="button" id="landscape-prev" aria-label="Предыдущий пейзаж">‹</button>
      <span id="landscape-name" aria-live="polite">Горное озеро</span>
      <button type="button" id="landscape-next" aria-label="Следующий пейзаж">›</button>
      <label class="wallpaper-auto"><input type="checkbox" id="landscape-auto" checked> Автосмена</label>
      <select id="landscape-interval" aria-label="Интервал смены пейзажа">
        <option value="60000">1 мин</option><option value="300000" selected>5 мин</option><option value="900000">15 мин</option>
      </select>
    </div>
  </div>
</section>
<section class="ambient-player" aria-label="Музыкальный плеер">
  <div class="player-title"><span class="player-note" aria-hidden="true">♫</span><div><strong>Тихий вечер</strong><small>Оригинальная фоновая мелодия</small></div></div>
  <div class="player-controls">
    <button type="button" id="music-play" aria-pressed="false">▶ Слушать</button>
    <label for="music-volume">Громкость</label><input id="music-volume" type="range" min="0" max="100" value="24">
    <span id="music-state" role="status">Музыка выключена</span>
  </div>
  <p class="player-caption">Мягкая мелодия создаётся прямо в браузере. Никаких сторонних аудиосервисов и тяжёлых загрузок.</p>
</section>

<section class="hero">
  <p class="eyebrow">СЕМЕЙНЫЙ АРХИВ</p>
  <h1>Наша семья.<br><span>Наша история.</span></h1>
  <p class="hero-lead">Здесь хранятся истории родных, семейные фотографии и важные события.</p>
</section>

<section class="sections" aria-label="Разделы сайта">
  <article class="info-card">
    <span class="card-icon" aria-hidden="true">01</span>
    <h2>Люди и поколения</h2>
    <p>Кто есть кто в нашей семье.</p>
  </article>
  <article class="info-card">
    <span class="card-icon" aria-hidden="true">02</span>
    <h2>Семейные события</h2>
    <p>Важные даты и памятные моменты.</p>
  </article>
  <article class="info-card">
    <span class="card-icon" aria-hidden="true">03</span>
    <h2>Фотографии и истории</h2>
    <p>Снимки и рассказы о близких.</p>
  </article>
</section>

<section id="media-studio" class="media-studio" aria-labelledby="media-studio-title">
  <div class="studio-heading">
    <div>
      <p class="eyebrow">СЕМЕЙНАЯ МЕДИАСТУДИЯ</p>
      <h2 id="media-studio-title">Сохраняем лучшие моменты</h2>
      <p>Выберите фотографию или видео. Оригинал останется нетронутым, а улучшенную фотографию можно сохранить отдельно.</p>
    </div>
    <span class="studio-mark">01 / MEDIA</span>
  </div>
  <div class="studio-controls">
    <label class="studio-upload" for="family-media-file"><span class="upload-symbol">＋</span><strong>Выбрать фото или видео</strong><small>С телефона или компьютера</small></label>
    <input id="family-media-file" type="file" accept="image/*,video/*">
    <div class="studio-adjust">
      <label for="video-enhance-level">Уровень коррекции видео <output id="video-enhance-value">35%</output></label>
      <input id="video-enhance-level" type="range" min="0" max="100" value="35">
      <small>Настройка интерфейса. Обработка и экспорт будут выполняться на сервере после подключения очереди задач.</small>
    </div>
  </div>
  <div class="studio-preview" id="studio-preview" aria-live="polite">
    <div class="studio-empty"><span>✦</span><strong>Здесь появится ваш снимок</strong><p>Загрузите фото или видео, чтобы посмотреть результат.</p></div>
  </div>
  <div class="studio-actions">
    <button type="button" id="enhance-photo" disabled>Улучшить фотографию</button>
    <a id="download-enhanced" class="studio-download" hidden>Сохранить улучшенную копию</a>
    <p id="studio-status" role="status">Предпросмотр остаётся на устройстве. Тяжёлая обработка будет выполняться только на сервере.</p>
  </div>
  <div class="studio-ai-note"><strong>ИИ-помощник</strong><span>AI-реставрация, повышение детализации и улучшение видео выполняются только на серверных GPU. Если сервер недоступен, задача должна ожидать в очереди. Локальная тяжёлая обработка отключена.</span></div>
</section>
<p class="quiet-note">Только семейные материалы, которыми можно делиться.</p>
<script src="{{ '/assets/js/landscape-music.js' | relative_url }}" defer></script>
<script src="{{ '/assets/js/media-studio.js' | relative_url }}" defer></script>
