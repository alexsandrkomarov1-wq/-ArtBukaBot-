---
layout: default
title: Карта искусства мира
description: Интерактивная карта музеев, коллекций, произведений искусства и 3D-экспозиций.
permalink: /map/
---
<section class="map-intro">
  <p class="eyebrow">МИРОВАЯ КОЛЛЕКЦИЯ</p>
  <h1>Искусство <span>без границ.</span></h1>
  <p>Выбирайте музей на карте, открывайте коллекции, изучайте произведения и переходите к виртуальным турам и 3D-моделям.</p>
</section>
<section class="map-tools">
  <label class="sr-only" for="museum-search">Поиск по музеям и городам</label>
  <input id="museum-search" type="search" placeholder="Найти музей или город…">
  <div class="map-filters">
    <button class="map-filter is-active" data-region="all" type="button">Весь мир</button>
    <button class="map-filter" data-region="europe" type="button">Европа</button>
    <button class="map-filter" data-region="asia" type="button">Азия</button>
    <button class="map-filter" data-region="americas" type="button">Америка</button>
  </div>
</section>
<div class="world-map-layout">
  <div id="world-map" class="world-map" aria-label="Интерактивная карта музеев мира"><p class="map-loading">Загружаем карту…</p></div>
  <aside class="museum-panel" aria-live="polite">
    <div class="museum-panel-heading"><span class="eyebrow">МУЗЕИ И КОЛЛЕКЦИИ</span><span id="museum-count" class="museum-count"></span></div>
    <div id="museum-list"><p>Выберите точку на карте или музей из списка.</p></div>
  </aside>
</div>
<section class="map-note">
  <h2>Исследуйте произведения глубже</h2>
  <p>Переходы ведут к официальным коллекциям и страницам посещения. Ссылки на 3D открывают поиск моделей по музею; наличие конкретного экспоната в 3D зависит от опубликованных материалов.</p>
</section>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin="" defer></script>
<script src="{{ '/assets/js/world-map.js' | relative_url }}" defer></script>
