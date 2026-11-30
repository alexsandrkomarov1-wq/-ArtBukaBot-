---
layout: default
title: Главная
description: Семейные истории, фотографии и важные события.
---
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

<section class="media-studio" aria-labelledby="media-studio-title">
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
      <small>Это предварительный просмотр. Экспорт обработанного видео появится после подключения серверной обработки.</small>
    </div>
  </div>
  <div class="studio-preview" id="studio-preview" aria-live="polite">
    <div class="studio-empty"><span>✦</span><strong>Здесь появится ваш снимок</strong><p>Загрузите фото или видео, чтобы посмотреть результат.</p></div>
  </div>
  <div class="studio-actions">
    <button type="button" id="enhance-photo" disabled>Улучшить фотографию</button>
    <a id="download-enhanced" class="studio-download" hidden>Сохранить улучшенную копию</a>
    <p id="studio-status" role="status">Обработка выполняется в этом браузере. Файл никуда не отправляется.</p>
  </div>
  <div class="studio-ai-note"><strong>ИИ-помощник</strong><span>Следующий этап: интеллектуальное восстановление старых снимков, повышение детализации, коррекция света и улучшение видео. Для этого потребуется защищённая серверная обработка.</span></div>
</section>
<p class="quiet-note">Только семейные материалы, которыми можно делиться.</p>
<script src="{{ '/assets/js/media-studio.js' | relative_url }}" defer></script>
