---
layout: default
title: Карта мест и маршрутов · Ира Комарова
permalink: /real-map/
description: Настоящая интерактивная карта с координатами, спутниковым слоем, масштабированием и маршрутами по Петербургу.
---
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="">
<style>
.real-map-page{max-width:1180px;margin:auto;padding:16px 0 34px;color:#30283b}.real-map-page h1{font-size:clamp(2rem,5vw,3rem)}.real-map-page p{line-height:1.6;color:#625b6b}.real-map-controls{display:flex;flex-wrap:wrap;gap:9px;align-items:end;margin:16px 0}.real-map-controls label{display:grid;gap:5px;flex:1 1 170px;font-size:.86rem;font-weight:650}.real-map-controls input,.real-map-controls select,.real-map-controls button{min-height:44px;padding:9px 12px;border:1px solid #cfc5d8;border-radius:10px;background:#fff;color:#30283b;font:inherit}.real-map-controls button{background:#eee7f2;cursor:pointer;font-weight:700}.real-map-controls button.primary{background:#344f65;color:#fff}.real-map-canvas{height:min(70vh,720px);min-height:400px;border:1px solid #d6ccdc;border-radius:18px;overflow:hidden;background:#e8e7e5}.real-map-status{padding:10px 13px;border-radius:12px;background:#f5f0f7;color:#50475a}.real-map-points{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.real-map-points button{min-height:42px;padding:8px 12px;border:1px solid #d3c8dc;border-radius:999px;background:#fff;color:#40354b;font:inherit;cursor:pointer}@media(max-width:600px){.real-map-canvas{height:60vh;min-height:360px}.real-map-controls label{flex-basis:100%}.real-map-controls button{flex:1 1 44%}}
</style>
<section class="real-map-page">
<a href="{{ '/travel/' | relative_url }}">← Путешествия и города</a>
<h1>Карта мест и маршрутов</h1>
<p>Это настоящая карта улиц и местности: приближай районы, переключай спутниковые снимки, переходи к точным координатам и смотри последовательность одиннадцати остановок Петербурга. Отдельно отмечен постоянный нуль Кронштадтского футштока. 3D-глобус остаётся отдельным обзором мира.</p>
<div class="real-map-controls">
<label>Город<select id="real-map-city"><option>Пекин</option><option>Венеция</option><option>Москва</option><option selected>Санкт-Петербург</option><option>Владивосток</option><option>Тбилиси</option><option>Кронштадт</option></select></label>
<label>Широта<input id="real-map-lat" type="number" step="0.000001" value="59.9398"></label>
<label>Долгота<input id="real-map-lon" type="number" step="0.000001" value="30.3146"></label>
<label>Масштаб<input id="real-map-zoom" type="number" min="2" max="19" value="15"></label>
<button class="primary" id="real-map-go" type="button">Перейти к координатам</button>
<button id="real-map-gps" type="button">Моё местоположение</button>
<button id="real-map-layer" type="button" aria-pressed="false">Спутник</button>
<button id="real-map-route" type="button" aria-pressed="false">Маршрут Петербурга</button><button id="real-map-datum" type="button">Нуль футштока · БСВ-77</button>
<button id="real-map-reset" type="button">Общий вид</button>
<a class="primary" href="{{ '/walks-module/#wm-map' | relative_url }}">2.5D-карта в экскурсии</a>
<a href="{{ '/museums/' | relative_url }}">Музеи и виртуальные туры</a>
</div>
<div id="real-map" class="real-map-canvas" role="application" aria-label="Интерактивная карта"></div>
<p id="real-map-status" class="real-map-status" role="status" aria-live="polite">Загружаем карту…</p>
<div class="real-map-points" id="real-map-points" aria-label="Остановки экскурсии"></div>
<p>Нажми на карту, чтобы прочитать координаты точки. GPS включается только по кнопке. Карта и спутниковые снимки предоставляются внешними картографическими сервисами и требуют интернета.</p>
</section>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
<script src="{{ '/assets/js/real-map.js' | relative_url }}" defer></script>
