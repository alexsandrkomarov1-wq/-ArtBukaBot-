---
layout: default
title: Картографическая система · KOMAROVA_CORE
permalink: /cartography/
description: "Три самостоятельных окна: глобус Земли, карты городов и карта звёздного неба."
---
<style>
#kc-cartography{max-width:1240px;margin:0 auto;color:var(--text-color,#292337)}
#kc-cartography .kc-cartography-intro{max-width:850px;line-height:1.65}
#kc-cartography .kc-map-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:20px 0}
#kc-cartography .kc-map-tab{min-height:64px;padding:12px;border:1px solid #cfc5d8;border-radius:14px;background:#fff;color:#30283b;font:inherit;font-weight:700;cursor:pointer}
#kc-cartography .kc-map-tab[aria-pressed=true]{border-color:#8a719f;background:#f0eaf7;box-shadow:0 4px 16px rgba(75,54,94,.1)}
#kc-cartography .kc-map-panel{display:none}
#kc-cartography .kc-map-panel.is-active{display:block}
#kc-cartography .kc-map-window{position:relative;min-height:420px;height:min(68vh,720px);overflow:hidden;border:1px solid rgba(115,96,132,.28);border-radius:18px;background:#101b30}
#kc-cartography .kc-map-host{position:absolute;inset:0;width:100%;height:100%}
#kc-cartography .kc-map-tools{display:flex;flex-wrap:wrap;align-items:center;gap:9px;margin:12px 0}
#kc-cartography button,#kc-cartography select{font:inherit}
#kc-cartography .kc-map-action{min-height:42px;padding:9px 14px;border:1px solid #cfc5d8;border-radius:999px;background:#fff;color:#30283b;cursor:pointer}
#kc-cartography .kc-map-status{flex:1 1 260px;min-width:0;margin:0;padding:10px 13px;border-radius:12px;background:#f5f0f7;color:#50475a;font-size:.88rem;line-height:1.5}
#kc-cartography .kc-map-note{font-size:.86rem;line-height:1.6;color:#625b6b}
#kc-cartography .kc-map-links{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}
#kc-cartography .kc-map-links a{color:#5d4a75;text-underline-offset:3px}
#kc-cartography .kc-city-select{min-height:42px;max-width:100%;padding:8px 12px;border:1px solid #cfc5d8;border-radius:10px;background:#fff;color:#30283b}
#kc-cartography .kc-sky-stage{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,#152c50,#050b1b 75%)}
#kc-cartography #kc-sky-canvas{display:block;width:100%;height:100%;touch-action:none}
#kc-cartography .kc-sky-label{position:absolute;left:14px;bottom:14px;max-width:calc(100% - 28px);padding:9px 12px;border-radius:10px;background:rgba(5,11,27,.82);color:#fff;font-size:.82rem;pointer-events:none}
@media(max-width:650px){#kc-cartography .kc-map-tabs{grid-template-columns:1fr;gap:7px}#kc-cartography .kc-map-tab{min-height:48px;text-align:left}#kc-cartography .kc-map-window{height:62vh;min-height:380px}#kc-cartography .kc-map-tools{align-items:stretch}#kc-cartography .kc-map-action,#kc-cartography .kc-city-select{flex:1 1 44%}#kc-cartography .kc-map-status{flex-basis:100%}}
@media(prefers-reduced-motion:reduce){#kc-cartography *{scroll-behavior:auto!important;transition:none!important}}
</style>
<section id="kc-cartography">
<p class="eyebrow">KOMAROVA_CORE · ЕДИНАЯ КАРТОГРАФИЧЕСКАЯ СИСТЕМА</p>
<h1>Земля · Города · Небо</h1>
<p class="kc-cartography-intro">Три самостоятельных графических окна с отдельными движками и управлением. Переключение между окнами не смешивает их данные и не запускает все тяжёлые сцены одновременно.</p>
<nav class="kc-map-tabs" role="tablist" aria-label="Три окна картографической системы">
<button class="kc-map-tab" type="button" role="tab" data-map-tab="earth" aria-controls="kc-map-earth" aria-pressed="true">1. Глобус Земли</button>
<button class="kc-map-tab" type="button" role="tab" data-map-tab="cities" aria-controls="kc-map-cities" aria-pressed="false">2. Карты городов</button>
<button class="kc-map-tab" type="button" role="tab" data-map-tab="sky" aria-controls="kc-map-sky" aria-pressed="false">3. Карта неба</button>
</nav>
<section class="kc-map-panel is-active" id="kc-map-earth" role="tabpanel" data-map-panel="earth">
<h2>Глобус Земли</h2>
<p class="kc-map-note">CesiumJS · вращаемый земной глобус со спутниково-картографическим слоем OpenStreetMap. В этой первой реализации используется эллипсоид Земли без отдельной цифровой модели высот.</p>
<div class="kc-map-window"><div class="kc-map-host" id="kc-earth-globe" aria-label="Интерактивный глобус Земли"></div></div>
<div class="kc-map-tools">
<button class="kc-map-action" type="button" data-earth-spin aria-pressed="false">Включить вращение</button>
<button class="kc-map-action" type="button" data-earth-home>Общий вид Земли</button>
<p class="kc-map-status" id="kc-earth-status" role="status" aria-live="polite">CesiumJS загрузится при открытии окна.</p>
</div>
<div class="kc-map-links"><a href="{{ '/travel/' | relative_url }}">Существующая карта путешествий ↗</a></div>
</section>
<section class="kc-map-panel" id="kc-map-cities" role="tabpanel" data-map-panel="cities" hidden>
<h2>Карты городов</h2>
<p class="kc-map-note">MapLibre GL JS · реальные улицы и картографические данные, наклон 2.5D и перспектива с 3D-зданиями там, где они присутствуют в выбранном слое.</p>
<div class="kc-map-tools">
<label for="kc-city-select">Город</label>
<select class="kc-city-select" id="kc-city-select">
<option value="beijing">Пекин</option><option value="venice">Венеция</option><option value="moscow">Москва</option><option value="spb" selected>Санкт-Петербург</option><option value="vladivostok">Владивосток</option><option value="tbilisi">Тбилиси</option>
</select>
<button class="kc-map-action" type="button" data-city-view="25d" aria-pressed="true">2.5D</button>
<button class="kc-map-action" type="button" data-city-view="3d" aria-pressed="false">3D-перспектива</button>
</div>
<div class="kc-map-window"><div class="kc-map-host" id="kc-city-map" aria-label="Интерактивная карта выбранного города"></div></div>
<div class="kc-map-tools"><p class="kc-map-status" id="kc-city-status" role="status" aria-live="polite">MapLibre GL JS загрузится при открытии окна.</p></div>
<div class="kc-map-links"><a href="{{ '/real-map/' | relative_url }}">Карта мест и маршрутов ↗</a><a href="{{ '/world-3d/' | relative_url }}">Архитектурная 3D-прогулка по Петербургу ↗</a><a href="{{ '/walk/' | relative_url }}">Городские прогулки ↗</a></div>
</section>
<section class="kc-map-panel" id="kc-map-sky" role="tabpanel" data-map-panel="sky" hidden>
<h2>Карта звёздного неба</h2>
<p class="kc-map-note">Three.js + WebGL · интерактивная небесная сфера с ориентировочными положениями ярких звёзд и линиями нескольких созвездий. Это экваториальная обзорная схема, пока не расчёт видимого неба для конкретного места и времени.</p>
<div class="kc-map-window"><div class="kc-sky-stage"><canvas id="kc-sky-canvas" aria-label="Трёхмерная небесная сфера с яркими звёздами и созвездиями"></canvas><div class="kc-sky-label">Перетаскивание · поворот небесной сферы · колесо мыши · масштаб</div></div></div>
<div class="kc-map-tools">
<button class="kc-map-action" type="button" data-sky-spin aria-pressed="true">Остановить вращение</button>
<button class="kc-map-action" type="button" data-sky-home>Вернуть обзор</button>
<p class="kc-map-status" id="kc-sky-status" role="status" aria-live="polite">Three.js загрузится при открытии окна.</p>
</div>
<div class="kc-map-links"><a href="{{ '/observatory/' | relative_url }}">Учебная обсерватория и Солнечная система ↗</a></div>
</section>
<p class="kc-map-note">Внешние библиотеки и картографические слои загружаются по сети при открытии соответствующего окна. Без сети остаются доступными обычные страницы проекта по ссылкам выше; полноценные офлайн-пакеты карт и астрономические эфемериды ещё не подключены. Ключи платных API не требуются.</p>
</section>
<script src="{{ '/assets/js/cartography-workspace.js' | relative_url }}?v=20261216-cartography-1" defer></script>
