---
layout: default
title: Небесная карта и Таро
permalink: /sky-atlas/
---
<link rel="stylesheet" href="{{ '/assets/css/kc-tarot.css' | relative_url }}?v=20261218-1">
<section class="kc-tarot" data-kc-tarot>
  <p>ЛИЧНОЕ ПРОСТРАНСТВО · СИМВОЛИЧЕСКАЯ ПРАКТИКА</p>
  <h1>Таро · интерактивная колода</h1>
  <p class="kc-tarot-intro">Локальная колода из 78 карт. Выбери схему, перемешай карты, открывай их по одной и изучай значения каждой позиции. Расклады сохраняются только в локальном хранилище этого устройства.</p>
  <div class="kc-tarot-controls">
    <label>Схема расклада
      <select data-tarot-spread><option value="1">Одна карта</option><option value="3" selected>Три карты</option><option value="5">Пять карт</option></select>
    </label>
    <button class="primary" type="button" data-tarot-deal>Перемешать и разложить</button>
    <button type="button" data-tarot-reveal>Открыть все карты</button>
    <button type="button" data-tarot-save>Сохранить расклад</button>
    <button type="button" data-tarot-clear>Очистить стол</button>
  </div>
  <p class="kc-tarot-status" data-tarot-status role="status" aria-live="polite"></p>
  <div class="kc-tarot-cards" data-tarot-cards aria-label="Карты расклада"></div>
  <div data-tarot-result aria-live="polite"></div>
  <p class="kc-tarot-note">Значения карт представлены как символические темы для размышления. Таро не предсказывает достоверные события и не заменяет профессиональные решения. Изображения карт выполнены в оригинальном нейтральном оформлении; внешние колоды и платные API не используются.</p>
</section>
<script src="{{ '/assets/js/kc-tarot.js' | relative_url }}?v=20261218-1" defer></script>
