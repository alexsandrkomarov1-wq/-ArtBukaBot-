---
layout: default
title: Путешествия и города · KOMAROVA_CORE
permalink: /travel/
description: Интерактивный глобус, шесть городов и демонстрационные маршруты. Работает без внешних библиотек.
---
<style>
#kc-travel{max-width:1120px;margin:0 auto;color:var(--text-color,#272033)}
#kc-travel .travel-intro{max-width:760px;line-height:1.65}
#kc-travel .travel-stage{position:relative;min-height:360px;height:min(62vh,560px);margin:22px 0 14px;overflow:hidden;border:1px solid rgba(115,145,160,.45);border-radius:24px;background:radial-gradient(ellipse at 50% 45%,#294e68 0%,#172b45 58%,#101b30 100%);box-shadow:0 18px 48px rgba(24,35,55,.16)}
#kc-travel canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab}
#kc-travel canvas:active{cursor:grabbing}
#kc-travel .travel-toolbar{display:flex;flex-wrap:wrap;gap:9px;align-items:center;margin:14px 0}
#kc-travel button{font:inherit;cursor:pointer}
#kc-travel .travel-action{border:1px solid #b7cbd3;border-radius:999px;padding:10px 16px;background:#243f55;color:#fff}
#kc-travel .travel-action:hover,#kc-travel .travel-action:focus-visible{background:#365f76;outline:3px solid rgba(122,177,194,.35);outline-offset:2px}
#kc-travel .travel-status{flex:1 1 220px;margin:0;padding:10px 13px;border-radius:12px;background:rgba(255,255,255,.72);color:#283746;font-size:.9rem}
#kc-travel .travel-grid{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))!important;gap:12px!important;margin:16px 0!important;padding:0!important;visibility:visible!important;opacity:1!important}
#kc-travel .travel-city{display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;gap:5px!important;width:100%!important;min-height:92px!important;padding:15px!important;border:1px solid #c9c0d5!important;border-radius:16px!important;background:rgba(255,255,255,.86)!important;color:#292337!important;text-align:left!important;white-space:normal!important;visibility:visible!important;opacity:1!important}
#kc-travel .travel-city strong{display:block;font-size:1.05rem}
#kc-travel .travel-city small{display:block;color:#615b6c;line-height:1.4}
#kc-travel .travel-city[aria-pressed=true]{border:2px solid #8a719f!important;background:#f0eaf7!important;box-shadow:0 5px 18px rgba(75,54,94,.12)}
#kc-travel .travel-note{font-size:.88rem;line-height:1.6;opacity:.82}
#kc-travel .travel-places{margin:28px 0 20px}
#kc-travel .travel-places-head{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:8px;margin-bottom:12px}
#kc-travel .travel-places-head h2{margin:0}
#kc-travel .travel-places-head p{margin:0;color:#655d70;font-size:.9rem}
#kc-travel .travel-place-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:12px}
#kc-travel .travel-place{display:flex;flex-direction:column;gap:8px;min-height:170px;padding:17px;border:1px solid rgba(115,96,132,.2);border-radius:16px;background:linear-gradient(145deg,#fffdfa,#f4f0f7);box-shadow:0 7px 22px rgba(45,38,58,.06)}
#kc-travel .travel-place small{color:#8a719f;font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
#kc-travel .travel-place h3{margin:0;color:#30283b;font-size:1.08rem}
#kc-travel .travel-place p{margin:0;color:#625b6b;font-size:.9rem;line-height:1.5}
#kc-travel .travel-place-map-options{margin-top:auto;padding-top:8px}
#kc-travel .travel-place-map-options summary{display:inline-flex;align-items:center;min-height:36px;padding:7px 11px;border:1px solid #d5ccdc;border-radius:999px;background:#fff;color:#4b5265;font-size:.78rem;font-weight:700;cursor:pointer}
#kc-travel .travel-place-map-options[open] .travel-map-links{padding-top:8px}
#kc-travel .travel-place a{align-self:flex-start;margin-top:auto;color:#4b6175;font-size:.85rem;font-weight:700;text-decoration:underline;text-underline-offset:3px}
#kc-travel .travel-map-links{display:flex;flex-wrap:wrap;gap:7px;margin-top:auto;padding-top:8px}
#kc-travel .travel-map-links a{display:inline-flex;align-items:center;min-height:36px;margin:0;padding:7px 10px;border:1px solid #d5ccdc;border-radius:999px;background:#fff;color:#4b5265;font-size:.78rem;font-weight:700;text-decoration:none}
#kc-travel .travel-map-links a:focus-visible{outline:3px solid #9a83b1;outline-offset:2px}
#kc-travel .travel-map-links a:hover{background:#f0eaf7}
#kc-travel .travel-empty{padding:18px;border:1px dashed #c9c0d5;border-radius:14px;color:#625b6b;background:#fff}

#kc-travel .travel-filter{position:relative;display:block;margin:12px 0 18px;z-index:2}
#kc-travel .travel-filter>summary{display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:8px 14px;border:1px solid rgba(201,192,213,.72);border-radius:999px;background:rgba(255,253,250,.72);color:#51465d;cursor:pointer;font-weight:600;box-shadow:0 3px 12px rgba(45,38,58,.035);transition:background .2s ease,border-color .2s ease}
#kc-travel .travel-filter>summary strong{color:#765d91}
#kc-travel .travel-filter>summary:hover,#kc-travel .travel-filter>summary:focus-visible{background:#fff;border-color:#b9a9ca}
#kc-travel .travel-filter-panel{display:grid;gap:12px;width:min(100%,760px);box-sizing:border-box;margin-top:10px;padding:16px 0 8px;border-top:1px solid rgba(115,96,132,.16);animation:kc-filter-reveal .22s ease both}
#kc-travel .travel-filter:not([open]) .travel-filter-panel{display:none}
#kc-travel .travel-filter-top h2{margin:0 0 4px;font-size:1.05rem}
#kc-travel .travel-filter-controls{display:flex;flex-wrap:wrap;align-items:end;gap:10px}
#kc-travel .travel-filter-controls label{display:grid;flex:1 1 190px;gap:5px;color:#625b6b;font-size:.82rem;font-weight:650}
#kc-travel .travel-filter-controls select{width:100%;min-height:44px;padding:9px 12px;border:1px solid #c9c0d5;border-radius:12px;background:#fff;color:#30283b;font:inherit}
#kc-travel .travel-filter-more{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding-top:5px}
#kc-travel .travel-filter-more h3{margin:0 8px 0 0;font-size:.9rem;font-weight:600}
#kc-travel .travel-filter-more .travel-action{display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
@keyframes kc-filter-reveal{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:600px){#kc-travel .travel-filter-panel{padding-top:12px}#kc-travel .travel-filter-controls{display:grid;grid-template-columns:1fr;width:100%}#kc-travel .travel-filter-controls label{min-width:0}#kc-travel .travel-filter-more{display:grid;grid-template-columns:1fr 1fr}#kc-travel .travel-filter-more h3{grid-column:1/-1}}
#kc-travel .travel-fallback{padding:14px 18px;border-radius:14px;background:rgba(255,255,255,.75);color:#292337}
@media(max-width:600px){#kc-travel .travel-stage{height:420px;min-height:340px}#kc-travel .travel-toolbar{align-items:stretch}#kc-travel .travel-action{flex:1 1 auto}#kc-travel .travel-status{flex-basis:100%}}
@media(prefers-reduced-motion:reduce){#kc-travel *{scroll-behavior:auto!important;transition:none!important}}
#kc-travel .ta-flight-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px;margin:18px 0 12px}
#kc-travel .ta-flight-frame{overflow:hidden;margin:0;border:1px solid rgba(115,96,132,.22);border-radius:18px;background:#fff;box-shadow:0 10px 28px rgba(45,38,58,.08)}
#kc-travel .ta-flight-frame a{display:block;color:inherit;text-decoration:none}
#kc-travel .ta-flight-frame img{display:block;width:100%;height:auto;max-height:620px;object-fit:cover;background:linear-gradient(145deg,#e9e5ee,#d7e4eb)}
#kc-travel .ta-flight-frame figcaption{padding:14px 16px 16px}
#kc-travel .ta-flight-frame figcaption small{display:block;margin-bottom:6px;color:#8a719f;font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
#kc-travel .ta-flight-frame figcaption strong{display:block;color:#30283b;font-size:1.04rem}
#kc-travel .ta-flight-frame figcaption span{display:block;margin-top:6px;color:#625b6b;font-size:.9rem;line-height:1.5}
#kc-travel .ta-flight-missing{display:none;padding:26px 18px;min-height:180px;align-content:center;justify-items:center;gap:8px;text-align:center;color:#625b6b;background:linear-gradient(145deg,#f3f0f6,#eaf1f3)}
#kc-travel .ta-flight-frame.is-missing .ta-flight-missing{display:grid}
#kc-travel .ta-flight-frame.is-missing img{display:none}
#kc-travel .ta-flight-source{margin-top:14px}
</style>
<section id="kc-travel">
<p class="eyebrow">KOMAROVA_CORE · ПУТЕШЕСТВИЯ И ГОРОДА</p>
<h1>Мир становится ближе</h1>
<p class="kc-subsection-link"><a href="{{ '/walk/' | relative_url }}">Прогулки и аудиогид по городу ↗</a></p>
<p class="travel-intro">Выбирай город и открывай его самые красивые места.</p>
<section class="ta-hero" aria-label="Интерактивный атлас путешествий">
  <div class="ta-hero-copy">
    <p class="ta-kicker">KOMAROVA_CORE · FAMILY TRAVEL ATLAS</p>
    <h2>Не просто смотреть на мир. Открывать его.</h2>
    <p>Выбери направление, собери собственный маршрут и переходи от большой карты к конкретным улицам, музеям и семейным впечатлениям. Глобус здесь — только точка входа, а не весь аттракцион.</p>
    <div class="ta-stats"><span class="ta-stat"><strong>06</strong> городов для старта</span><span class="ta-stat"><strong>24+</strong> мест для открытия</span><span class="ta-stat"><strong>2D / 3D</strong> карта по возможностям устройства</span></div>
  </div>
  <div class="ta-hero-art" aria-hidden="true"><div class="ta-orbit"></div><div class="ta-planet"></div><span class="ta-orbit-label one">Твой следующий маршрут</span><span class="ta-orbit-label two">Семейный атлас</span></div>
</section>
<p class="ta-section-label">Выбери направление</p>
<div class="ta-city-rail" data-ta-city-rail aria-label="Быстрый выбор города"></div>
<div class="ta-route-strip" aria-label="Как устроено путешествие"><span class="ta-route-stop"><i></i>Выбрать город</span><span class="ta-route-line"></span><span class="ta-route-stop"><i></i>Открыть места</span><span class="ta-route-line"></span><span class="ta-route-stop"><i></i>Собрать маршрут</span><span class="ta-route-line"></span><span class="ta-route-stop"><i></i>Исследовать на карте</span></div>
<p class="ta-section-label">Планетарий маршрутов · обзор мира</p>
<div class="travel-stage">
<canvas id="kc-travel-globe" role="img" aria-label="Интерактивный схематичный глобус с шестью городами и демонстрационными линиями маршрутов">
Твой браузер не поддерживает графику canvas. Список городов доступен ниже.
</canvas>
</div>
<div class="travel-toolbar" aria-label="Управление глобусом">
<button class="travel-action" id="kc-travel-spin" type="button" aria-pressed="false">Включить вращение</button>
<button class="travel-action" id="kc-travel-home" type="button">Вернуть общий вид</button>
<button class="travel-action" id="kc-travel-zoom-out" type="button" aria-label="Уменьшить глобус">−</button>
<button class="travel-action" id="kc-travel-zoom-in" type="button" aria-label="Увеличить глобус">+</button>
<p class="travel-status" id="kc-travel-status" role="status" aria-live="polite">Выбери город на глобусе.</p>
</div>
<details class="travel-filter" data-kc-contextual data-kc-close-on-change aria-label="Выбор страны и города">
<summary>Выбрать страну и город · <strong id="kc-travel-filter-current">Пекин</strong></summary>
<div class="travel-filter-panel">
<div class="travel-filter-top"><h2>Города и точки маршрута</h2><p></p></div>
<div class="travel-filter-controls">
<label>Страна<select id="kc-travel-country"><option value="all">Все страны</option><option value="Китай">Китай</option><option value="Италия">Италия</option><option value="Россия">Россия</option><option value="Грузия">Грузия</option></select></label>
<label>Город<select id="kc-travel-city-select" aria-label="Выбрать город"><option value="all">Все города выбранной страны</option><option value="0">Пекин</option><option value="1">Венеция</option><option value="2">Москва</option><option value="3">Санкт-Петербург</option><option value="4">Владивосток</option><option value="5">Тбилиси</option></select></label>
</div>
<div class="travel-filter-more"><h3>Геолокация и карты</h3>
<div class="travel-filter-controls"><button class="travel-action" id="kc-travel-locate" type="button">Определить моё местоположение</button><a class="travel-action" data-city-map-link target="_blank" rel="noopener" href="{{ '/real-map/?lat=39.9042&amp;lon=116.4074&amp;zoom=13&amp;city=Пекин' | relative_url }}">Открыть карту выбранного города ↗</a></div>
<p class="travel-note" id="kc-travel-location-status" role="status">Геолокация не запрашивается без нажатия. Координаты используются только для открытия карты.</p>
</div>
</div>
</details>
<section class="travel-places" aria-live="polite" aria-labelledby="kc-travel-places-title">
<div class="travel-places-head"><h2 id="kc-travel-places-title">Что посетить в выбранном городе</h2><p id="kc-travel-places-caption">Пекин · главные места для первой поездки</p></div>
<div class="travel-place-grid" id="kc-travel-places-grid"><p class="travel-empty">Загружаем достопримечательности…</p></div>
</section>
<section class="travel-places ta-family-flight" id="china-flight-20261210" aria-labelledby="china-flight-title">
<div class="travel-places-head"><div><p class="eyebrow">СЕМЕЙНЫЙ МАРШРУТ · KCORE-TRAVEL-CN-FLIGHT-20261210-01</p><h2 id="china-flight-title">Полёт в Китай</h2></div><p>Два момента из окна самолёта</p></div>
<div class="ta-flight-gallery" aria-label="Два семейных фотокадра из полёта в Китай">
<figure class="ta-flight-frame" data-flight-frame>
<a href="{{ '/assets/media/photos/travel/china-flight/01_zasnezhennye-hrebty.jpg' | relative_url }}" target="_blank" rel="noopener" aria-label="Открыть кадр 01 в полном размере">
<img src="{{ '/assets/media/photos/travel/china-flight/01_zasnezhennye-hrebty.jpg' | relative_url }}" alt="Заснеженные горные хребты и синие долины, снятые из окна самолёта на фоне золотистой полосы заката" loading="lazy" decoding="async">
</a>
<div class="ta-flight-missing" role="status"><strong>Кадр 01 · Заснеженные хребты</strong><span>Фотография подготовлена в архиве проекта. Файл ещё не опубликован на сайте.</span></div>
<figcaption><small>Кадр 01 · заснеженные хребты</small><strong>Горы под золотой полосой заката</strong><span>Под облаками раскрываются белые горные гребни и глубокие синие долины. На горизонте небо подсвечено тонкой золотистой полосой.</span></figcaption>
</figure>
<figure class="ta-flight-frame" data-flight-frame>
<a href="{{ '/assets/media/photos/travel/china-flight/02_krylo-nad-gorami.jpg' | relative_url }}" target="_blank" rel="noopener" aria-label="Открыть кадр 02 в полном размере">
<img src="{{ '/assets/media/photos/travel/china-flight/02_krylo-nad-gorami.jpg' | relative_url }}" alt="Крыло самолёта над заснеженными горами и извилистыми долинами под розово-голубым небом" loading="lazy" decoding="async">
</a>
<div class="ta-flight-missing" role="status"><strong>Кадр 02 · Крыло над горами</strong><span>Фотография подготовлена в архиве проекта. Файл ещё не опубликован на сайте.</span></div>
<figcaption><small>Кадр 02 · крыло над горами</small><strong>Крыло навстречу новому маршруту</strong><span>На фоне розово-голубого неба крыло самолёта проходит над заснеженными склонами и извилистыми долинами.</span></figcaption>
</figure>
</div>
<p class="travel-note ta-flight-source">Обе фотографии — подготовленные кадры семейной истории <strong>KCORE-TRAVEL-CN-FLIGHT-20261210-01</strong>. Оригинальные файлы остаются в семейном архиве; на сайт выводятся отдельные веб-копии. Для семейных материалов открой <a href="https://drive.google.com/drive/folders/1iXA0hE5-mVWSON2MQFCCqT2az0uIsHDO?usp=drive_link" target="_blank" rel="noopener noreferrer">общую папку IRA KOMAROVA в Google Drive ↗</a>. Источник: <a href="https://t.me/irina_wecanship/s/537" target="_blank" rel="noopener">Telegram Story ↗</a>.</p>
</section>
<p class="travel-note">Выбери место, чтобы рассмотреть его ближе. Для прогулки по улицам открой городской гид.</p>
<noscript><div class="travel-fallback">Интерактивный глобус требует JavaScript. Названия городов и их описания выше доступны без него.</div></noscript>
</section>
<script>
(function(){
const root=document.getElementById('kc-travel');
if(!root)return;
root.querySelectorAll('[data-flight-frame] img').forEach(img=>{
 const frame=img.closest('[data-flight-frame]');
 const markMissing=()=>{if(frame)frame.classList.add('is-missing');};
 img.addEventListener('error',markMissing,{once:true});
 if(img.complete&&img.naturalWidth===0)markMissing();
});
})();
</script>
<link rel="stylesheet" href="{{ '/assets/css/travel-atlas.css' | relative_url }}?v=20261225-atlas-1">
<script src="{{ '/assets/js/travel-atlas.js' | relative_url }}?v=20261225-atlas-1" defer></script>
<script>
(function(){
'use strict';
const root=document.getElementById('kc-travel');
if(!root||root.dataset.ready==='1')return;
root.dataset.ready='1';
const canvas=root.querySelector('#kc-travel-globe');
const ctx=canvas&&canvas.getContext?canvas.getContext('2d'):null;
const status=root.querySelector('#kc-travel-status');
const spinButton=root.querySelector('#kc-travel-spin');
const cities=[
{name:'Пекин',lat:39.9042,lon:116.4074},
{name:'Венеция',lat:45.4408,lon:12.3155},
{name:'Москва',lat:55.7558,lon:37.6173},
{name:'Санкт-Петербург',lat:59.9343,lon:30.3351},
{name:'Владивосток',lat:43.1155,lon:131.8855},
{name:'Тбилиси',lat:41.7151,lon:44.8271}
];
const destinations=[
{city:'Пекин',caption:'Китай · императорская история и традиционная архитектура',places:[
['Запретный город','Бывший императорский дворцовый комплекс с парадными воротами, дворами и залами.','39.9163','116.3972'],
['Великая Китайская стена · Мутяньюй','Один из самых известных и хорошо оборудованных для посещения участков Великой стены.','40.4319','116.5704'],
['Храм Неба','Ансамбль алтарей и павильонов, связанный с императорскими обрядами.','39.8822','116.4066'],
['Летний дворец','Озёрно-парковая резиденция с мостами, павильонами и холмами.','39.9999','116.2755']]},
{city:'Венеция',caption:'Италия · площади, каналы и дворцы',places:[
['Площадь Сан-Марко','Главная историческая площадь города, окружённая аркадами и знаменитыми зданиями.','45.4345','12.3397'],
['Базилика Сан-Марко','Собор с византийскими мозаиками и богатым интерьером.','45.4345','12.3397'],
['Дворец дожей','Готическая резиденция правителей Венецианской республики.','45.4337','12.3403'],
['Мост Риальто','Знаменитый каменный мост через Большой канал.','45.4380','12.3359']]},
{city:'Москва',caption:'Россия · Кремль, площади и художественные коллекции',places:[
['Красная площадь','Историческое сердце Москвы рядом с Кремлём и собором Василия Блаженного.','55.7539','37.6208'],
['Московский Кремль','Крепостной ансамбль, соборы, дворцы и музеи в центре столицы.','55.7520','37.6175'],
['Собор Василия Блаженного','Архитектурный символ Москвы с многоцветными куполами.','55.7525','37.6231'],
['Государственная Третьяковская галерея','Одна из главных коллекций русского искусства.','55.7415','37.6208']]},
{city:'Санкт-Петербург',caption:'Россия · дворцы, соборы и набережные Невы',places:[
['Дворцовая площадь','Парадная площадь перед Зимним дворцом и Александровской колонной.','59.9398','30.3146'],
['Государственный Эрмитаж','Музейный комплекс с коллекциями мирового искусства в исторических дворцах.','59.9398','30.3146'],
['Петропавловская крепость','Историческое ядро города на Заячьем острове, собор и музейные пространства.','59.9500','30.3167'],
['Спас на Крови','Храм с мозаичным убранством на канале Грибоедова.','59.9407','30.3286'],
['Исаакиевский собор','Монументальный собор с колоннадой и панорамой центра города.','59.9341','30.3061']]},
{city:'Владивосток',caption:'Россия · бухты, мосты и морские виды',places:[
['Золотой мост','Вантовый мост через бухту Золотой Рог, один из символов города.','43.1056','131.9002'],
['Русский мост','Мост на остров Русский с панорамами пролива Босфор Восточный.','43.0634','131.8986'],
['Смотровая площадка на сопке Орлиное гнездо','Одна из известных обзорных точек над центром и бухтой.','43.1186','131.8869'],
['Токаревский маяк','Маяк у входа в бухту Золотой Рог и популярная морская прогулочная точка.','43.0762','131.8423']]},
{city:'Тбилиси',caption:'Грузия · старый город, крепость и серные бани',places:[
['Крепость Нарикала','Историческая крепость над старым городом с панорамными видами.','41.6879','44.8083'],
['Старый Тбилиси','Улицы с резными балконами, внутренними двориками и исторической застройкой.','41.6927','44.8015'],
['Мост Мира','Современный пешеходный мост через Куру рядом с парком Рике.','41.6934','44.8083'],
['Серные бани Абанотубани','Исторический квартал бань с характерными купольными крышами.','41.6888','44.8115']]}
];
const placesGrid=root.querySelector('#kc-travel-places-grid');
const placesCaption=root.querySelector('#kc-travel-places-caption');
const countryByCity=['Китай','Италия','Россия','Россия','Россия','Грузия'];
function renderPlaceCard(place,city,index){
const query=encodeURIComponent(place[0]+' '+city),point=place[2]+','+place[3];
return '<article class="travel-place"><small>'+city+' · МЕСТО '+String(index+1).padStart(2,'0')+'</small><h3>'+place[0]+'</h3><p>'+place[1]+'</p><details class="travel-place-map-options"><summary>Открыть в картографической системе</summary><div class="travel-map-links" aria-label="Карты для '+place[0]+'"><a href="https://maps.apple.com/?q='+query+'" target="_blank" rel="noopener">Apple Maps</a><a href="https://www.google.com/maps/search/?api=1&query='+query+'" target="_blank" rel="noopener">Google Maps</a><a href="https://uri.amap.com/search?keyword='+query+'" target="_blank" rel="noopener">高德地图 · Amap</a><a href="https://map.baidu.com/search/'+query+'" target="_blank" rel="noopener">百度地图 · Baidu</a><a href="https://www.openstreetmap.org/?mlat='+place[2]+'&mlon='+place[3]+'#map=16/'+point+'" target="_blank" rel="noopener">OpenStreetMap</a></div></details></article>';
}
function renderPlaces(index){
const destination=destinations[index];
if(!destination||!placesGrid)return;
if(placesCaption)placesCaption.textContent=destination.city+' · '+destination.caption;
placesGrid.innerHTML=destination.places.map((place,i)=>renderPlaceCard(place,destination.city,i)).join('');
}
function renderCountryPlaces(country){
const groups=destinations.map((destination,index)=>({destination,index})).filter(item=>countryByCity[item.index]===country);
if(!groups.length||!placesGrid)return;
if(placesCaption)placesCaption.textContent=country+' · главные достопримечательности городов';
placesGrid.innerHTML=groups.map(({destination})=>destination.places.map((place,i)=>renderPlaceCard(place,destination.city,i)).join('')).join('');
}
const routes=[[0,1],[0,2],[0,3],[0,4],[1,3],[2,3],[3,4],[3,5]];
let rotation=-20*Math.PI/180,tilt=0,zoom=1,selected=0,spinning=false,dragging=false,lastX=0,lastY=0,raf=0,lastFrame=0,width=0,height=0,dpr=1;
const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function say(message){if(status)status.textContent=message;}
function resize(){
if(!canvas||!ctx)return;
const rect=canvas.getBoundingClientRect();
if(!rect.width||!rect.height)return;
dpr=Math.min(window.devicePixelRatio||1,1.5);
width=rect.width;height=rect.height;
canvas.width=Math.max(1,Math.round(width*dpr));
canvas.height=Math.max(1,Math.round(height*dpr));
ctx.setTransform(dpr,0,0,dpr,0,0);
draw();
}
function project(lat,lon){
const p=lat*Math.PI/180;
const l=lon*Math.PI/180+rotation;
const x=Math.cos(p)*Math.sin(l);
const y=Math.sin(p)*Math.cos(tilt)-Math.cos(p)*Math.cos(l)*Math.sin(tilt);
const z=Math.sin(p)*Math.sin(tilt)+Math.cos(p)*Math.cos(l)*Math.cos(tilt);
const radius=Math.min(width,height)*.36*zoom;
return{x:width/2+x*radius,y:height/2-y*radius,z,radius};
}
function draw(){
if(!ctx||!width||!height)return;
ctx.clearRect(0,0,width,height);
const cx=width/2,cy=height/2,r=Math.min(width,height)*.36*zoom;
const glow=ctx.createRadialGradient(cx-r*.35,cy-r*.4,2,cx,cy,r*1.65);
glow.addColorStop(0,'#477e98');glow.addColorStop(.58,'#234b67');glow.addColorStop(1,'#101d34');
ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
const sphere=ctx.createRadialGradient(cx-r*.45,cy-r*.5,r*.05,cx,cy,r);
sphere.addColorStop(0,'#70a6ad');sphere.addColorStop(.65,'#34758a');sphere.addColorStop(1,'#183b59');
ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=sphere;ctx.fill();
ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
ctx.strokeStyle='rgba(225,242,241,.28)';ctx.lineWidth=1;
for(let lat=-60;lat<=60;lat+=30){
ctx.beginPath();let started=false;
for(let lon=-180;lon<=180;lon+=3){const p=project(lat,lon);if(p.z<0){started=false;continue;}if(!started){ctx.moveTo(p.x,p.y);started=true;}else ctx.lineTo(p.x,p.y);}
ctx.stroke();
}
for(let lon=-150;lon<=180;lon+=30){
ctx.beginPath();let started=false;
for(let lat=-88;lat<=88;lat+=3){const p=project(lat,lon);if(p.z<0){started=false;continue;}if(!started){ctx.moveTo(p.x,p.y);started=true;}else ctx.lineTo(p.x,p.y);}
ctx.stroke();
}
const land=[
[[-168,70],[-140,60],[-125,48],[-117,32],[-100,20],[-82,8],[-78,28],[-95,48],[-120,65],[-150,72]],
[[-82,12],[-70,-5],[-60,-20],[-68,-50],[-78,-30]],
[[-10,72],[35,70],[65,55],[90,58],[130,50],[160,60],[175,48],[145,35],[120,20],[100,5],[75,8],[55,25],[35,35],[10,36],[-10,50]],
[[-18,35],[15,37],[40,20],[50,-10],[30,-35],[15,-35],[-5,-5],[-15,15]],
[[112,-10],[150,-12],[155,-35],[130,-42],[115,-28]]
];
ctx.fillStyle='rgba(197,205,164,.36)';ctx.strokeStyle='rgba(224,226,194,.35)';ctx.lineWidth=1;
land.forEach(poly=>{ctx.beginPath();let open=false;poly.forEach(([lon,lat])=>{const p=project(lat,lon);if(p.z<=0)return;if(!open){ctx.moveTo(p.x,p.y);open=true;}else ctx.lineTo(p.x,p.y);});if(open){ctx.closePath();ctx.fill();ctx.stroke();}});
routes.forEach(([from,to])=>{
const a=cities[from],b=cities[to],steps=50;
ctx.beginPath();let open=false;
for(let i=0;i<=steps;i++){const t=i/steps;const lat=a.lat+(b.lat-a.lat)*t;let delta=b.lon-a.lon;if(delta>180)delta-=360;if(delta< -180)delta+=360;const lon=a.lon+delta*t;const p=project(lat,lon);if(p.z<=0){open=false;continue;}if(!open){ctx.moveTo(p.x,p.y);open=true;}else ctx.lineTo(p.x,p.y);}
ctx.strokeStyle='rgba(255,218,153,.78)';ctx.lineWidth=1.7;ctx.setLineDash([4,5]);ctx.stroke();ctx.setLineDash([]);
});
cities.forEach((city,i)=>{
const p=project(city.lat,city.lon);
if(p.z<=0)return;
ctx.beginPath();ctx.arc(p.x,p.y,i===selected?6:4,0,Math.PI*2);
ctx.fillStyle=i===selected?'#ffe39b':'#fff';ctx.fill();
if(i===selected){ctx.beginPath();ctx.arc(p.x,p.y,11,0,Math.PI*2);ctx.strokeStyle='rgba(255,227,155,.75)';ctx.lineWidth=1.5;ctx.stroke();}
});
ctx.restore();
ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle='rgba(230,243,245,.55)';ctx.lineWidth=1.4;ctx.stroke();
ctx.fillStyle='rgba(255,255,255,.9)';ctx.font='600 13px system-ui,sans-serif';ctx.textAlign='center';
ctx.fillText(cities[selected].name,cx,Math.min(height-18,cy+r+25));
}
function selectCity(index){
if(!Number.isInteger(index)||index<0||index>=cities.length)return;
selected=index;
renderPlaces(index);
const citySelect=root.querySelector('#kc-travel-city-select');const countrySelect=root.querySelector('#kc-travel-country');const currentCity=root.querySelector('#kc-travel-filter-current');if(citySelect)citySelect.value=String(selected);if(countrySelect)countrySelect.value=countryByCity[selected]||'all';if(currentCity)currentCity.textContent=cities[selected].name;
draw();
say('Выбран город: '+cities[selected].name+'. Его точка выделена на глобусе.');
}
function stopSpin(){spinning=false;if(raf)cancelAnimationFrame(raf);raf=0;lastFrame=0;if(spinButton){spinButton.textContent='Включить вращение';spinButton.setAttribute('aria-pressed','false');}}
function animate(time){
if(!spinning||document.hidden)return;
raf=requestAnimationFrame(animate);
if(time-lastFrame<45)return;
const delta=lastFrame?Math.min(time-lastFrame,100):45;lastFrame=time;
rotation+=delta*.00012;draw();
}
function startSpin(){
if(reduced){say('В системе включено уменьшение движения. Вращай глобус вручную.');return;}
spinning=!spinning;
if(spinButton){spinButton.textContent=spinning?'Остановить вращение':'Включить вращение';spinButton.setAttribute('aria-pressed',String(spinning));}
if(spinning){lastFrame=0;raf=requestAnimationFrame(animate);say('Глобус медленно вращается. Нажми кнопку ещё раз, чтобы остановить.');}
else{if(raf)cancelAnimationFrame(raf);raf=0;say('Вращение остановлено.');}
}
if(!ctx){say('Canvas недоступен в этом браузере. Список городов остаётся доступен.');return;}
const citySelect=root.querySelector('#kc-travel-city-select');const countrySelect=root.querySelector('#kc-travel-country');const currentCity=root.querySelector('#kc-travel-filter-current');const filter=root.querySelector('.travel-filter');const placesSection=root.querySelector('.travel-places');const revealPlaces=()=>{if(placesSection)placesSection.scrollIntoView({behavior:'smooth',block:'start'});};

if(citySelect)citySelect.addEventListener('change',()=>{if(citySelect.value==='all'){const country=countrySelect.value;if(country!=='all'){const first=countryByCity.findIndex(value=>value===country);if(first>=0){selected=first;draw();renderCountryPlaces(country);if(currentCity)currentCity.textContent=country+' · все города';if(filter)filter.open=false;revealPlaces();}}}else{selectCity(Number(citySelect.value));if(filter)filter.open=false;revealPlaces();}});
if(countrySelect)countrySelect.addEventListener('change',()=>{const country=countrySelect.value;const options=Array.from(citySelect.options);options.forEach((option,index)=>{if(option.value==='all'){option.hidden=country==='all';return;}option.hidden=country!=='all'&&countryByCity[index-1]!==country;});if(country==='all'){citySelect.value='0';selectCity(0);if(filter)filter.open=false;revealPlaces();return;}const first=countryByCity.findIndex(value=>value===country);if(first>=0){selected=first;citySelect.value='all';renderCountryPlaces(country);draw();if(currentCity)currentCity.textContent=country+' · все города';if(filter)filter.open=false;revealPlaces();}});
spinButton.addEventListener('click',startSpin);
root.querySelector('#kc-travel-home').addEventListener('click',()=>{stopSpin();rotation=-20*Math.PI/180;tilt=0;zoom=1;selectCity(0);say('Общий вид восстановлен.');});
root.querySelector('#kc-travel-zoom-in').addEventListener('click',()=>{zoom=Math.min(1.45,zoom+.1);draw();say('Масштаб увеличен.');});
root.querySelector('#kc-travel-zoom-out').addEventListener('click',()=>{zoom=Math.max(.75,zoom-.1);draw();say('Масштаб уменьшен.');});
canvas.addEventListener('pointerdown',event=>{dragging=true;lastX=event.clientX;lastY=event.clientY;stopSpin();if(canvas.setPointerCapture)canvas.setPointerCapture(event.pointerId);});
canvas.addEventListener('pointermove',event=>{if(!dragging)return;const dx=event.clientX-lastX,dy=event.clientY-lastY;rotation+=dx*.008;tilt=Math.max(-.55,Math.min(.55,tilt+dy*.004));lastX=event.clientX;lastY=event.clientY;draw();});
function endDrag(){dragging=false;}
['pointerup','pointercancel','lostpointercapture'].forEach(name=>canvas.addEventListener(name,endDrag));
canvas.addEventListener('wheel',event=>{event.preventDefault();zoom=Math.max(.75,Math.min(1.45,zoom+(event.deltaY<0?.06:-.06)));draw();},{passive:false});
if('ResizeObserver'in window){new ResizeObserver(resize).observe(canvas.parentElement);}else{window.addEventListener('resize',resize);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;}else if(spinning){lastFrame=0;raf=requestAnimationFrame(animate);}});
resize();
selectCity(0);
})();
</script>

<script>
(() => {
  const root=document.getElementById("kc-travel");
  const link=root&&root.querySelector("[data-city-map-link]");
  if(!link)return;
  const cities=[{name:"Пекин",lat:39.9042,lon:116.4074},{name:"Венеция",lat:45.4408,lon:12.3155},{name:"Москва",lat:55.7558,lon:37.6173},{name:"Санкт-Петербург",lat:59.9343,lon:30.3351},{name:"Владивосток",lat:43.1155,lon:131.8855},{name:"Тбилиси",lat:41.7151,lon:44.8271}];
  const base=(document.documentElement.dataset.baseurl||"").replace(/\/$/,"");
  const update=index=>{const c=cities[index]||cities[0];link.href=base+"/real-map/?lat="+c.lat+"&lon="+c.lon+"&zoom=13&city="+encodeURIComponent(c.name);link.textContent="Открыть настоящую карту · "+c.name+" ↗";};
  const citySelect=root.querySelector("#kc-travel-city-select");const countrySelect=root.querySelector("#kc-travel-country");if(citySelect)citySelect.addEventListener("change",()=>{if(citySelect.value!=="all")update(Number(citySelect.value));});if(countrySelect)countrySelect.addEventListener("change",()=>{const first={"Китай":0,"Италия":1,"Россия":2,"Грузия":5}[countrySelect.value];if(Number.isInteger(first))update(first);});
  const locate=root.querySelector("#kc-travel-locate");const locationStatus=root.querySelector("#kc-travel-location-status");if(locate)locate.addEventListener("click",()=>{if(!navigator.geolocation){if(locationStatus)locationStatus.textContent="Геолокация недоступна в этом браузере.";return;}if(locationStatus)locationStatus.textContent="Запрашиваем разрешение браузера…";navigator.geolocation.getCurrentPosition(position=>{const lat=position.coords.latitude.toFixed(6),lon=position.coords.longitude.toFixed(6);link.href=base+"/real-map/?lat="+lat+"&lon="+lon+"&zoom=15&city="+encodeURIComponent("Моё местоположение");link.textContent="Открыть карту от моего местоположения ↗";if(locationStatus)locationStatus.textContent="Координаты получены. Они не отправляются в семейный архив; карта откроется по отдельной ссылке.";},error=>{if(locationStatus)locationStatus.textContent=error.code===1?"Доступ к геолокации запрещён пользователем.":"Не удалось получить координаты: "+error.message;},{enableHighAccuracy:true,timeout:10000,maximumAge:60000});});
  update(0);
})();
</script>
