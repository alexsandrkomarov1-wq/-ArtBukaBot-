---
layout: default
title: Санкт-Петербург в 3D · KOMAROVA_CORE
permalink: /world-3d/
description: Интерактивная облегчённая 3D-карта Санкт-Петербурга с главными достопримечательностями.
---
<style>
#spb-app{color:var(--text-color);--spb-gold:#d7b878}
#spb-map{position:relative;height:min(72vh,720px);min-height:440px;overflow:hidden;border-radius:22px;background:#dfeaf0;isolation:isolate;border:1px solid rgba(150,130,170,.28);box-shadow:0 18px 44px rgba(75,62,94,.12)}
#spb-canvas{position:absolute;inset:0;z-index:0;display:block;width:100%;height:100%;outline:0;touch-action:none;opacity:.18}
#spb-photo-stage{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none;background:transparent}
#spb-photo-stage img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 48%;opacity:1;transform:translate3d(var(--spb-photo-x,0px),var(--spb-photo-y,0px),0) scale(1.08);transition:transform .24s ease,opacity .35s ease;will-change:transform}
#spb-photo-stage img.is-loading{opacity:.2}
#spb-photo-stage::after{content:none}
#spb-canvas{display:block;width:100%;height:100%;outline:0;touch-action:none}
.spb-top{position:absolute;z-index:3;top:14px;left:14px;right:14px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;pointer-events:none}
.spb-brand,.spb-tools{background:transparent;color:#30263b;border:0;backdrop-filter:none;-webkit-backdrop-filter:none;border-radius:0;padding:0;text-shadow:0 1px 8px rgba(255,255,255,.8)}
.spb-brand b{display:block;color:var(--spb-gold);font-size:.7rem;letter-spacing:.13em}.spb-brand strong{display:block;font-size:1.08rem;margin-top:4px}
.spb-tools{display:flex;flex-wrap:wrap;gap:6px;pointer-events:auto}
#spb-app button{border:1px solid rgba(112,88,143,.28);background:rgba(251,249,254,.96);color:#30263b;border-radius:999px;padding:8px 11px;font:inherit;font-size:.78rem;cursor:pointer;box-shadow:0 4px 14px rgba(65,48,78,.08)}
#spb-app button:hover,#spb-app button[aria-pressed=true]{background:#e9def3;color:#30263b}
.spb-info{position:relative;z-index:1;max-width:900px;margin:14px auto 8px;padding:14px 18px;border:1px solid rgba(150,130,170,.2);border-radius:16px;background:rgba(252,250,255,.86);color:#30263b;pointer-events:none}
.spb-info small{color:#8066a0;letter-spacing:.1em}.spb-info h2{font-size:1.12rem;margin:5px 0;color:#30263b}.spb-info p{font-size:.9rem;margin:0;line-height:1.55;color:#4c4357}
.spb-status{position:absolute;z-index:3;right:14px;bottom:14px;background:transparent;color:#51445f;border:0;border-radius:12px;padding:9px 11px;font-size:.75rem;pointer-events:none;text-shadow:0 1px 8px rgba(255,255,255,.9)}
.spb-places{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px;margin:16px 0}
.spb-places button{text-align:left!important;border:1px solid var(--border-color,#aaa)!important;border-radius:13px!important;padding:12px!important;background:var(--card-bg,rgba(120,130,140,.08))!important;color:inherit!important}
.spb-places button[aria-pressed=true]{outline:2px solid #b99b62;background:rgba(185,155,98,.13)!important}
.spb-places b{display:block}.spb-places small{display:block;opacity:.72;margin-top:4px}
.spb-note{font-size:.86rem;opacity:.8}
#spb-view-switch{display:flex;gap:6px;flex-wrap:wrap;pointer-events:auto}
#spb-panorama-view{position:absolute;inset:0;z-index:2;background:#f8f4fb;color:#30263b;display:none}
#spb-panorama-view iframe{display:block;width:100%;height:100%;border:0;background:#f8f4fb}
#spb-panorama-message{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;gap:12px;padding:24px;background:#f8f4fb;color:#30263b}
#spb-panorama-message p{max-width:560px;line-height:1.55;margin:0}
#spb-panorama-message a{display:inline-block;padding:10px 16px;border-radius:999px;background:#8066a0;color:#fff;text-decoration:none}
#spb-map.spb-panorama-active #spb-canvas,#spb-map.spb-panorama-active .spb-info,#spb-map.spb-panorama-active #spb-status{display:none}
#spb-map.spb-panorama-active #spb-panorama-view{display:block}
#spb-map.spb-panorama-active .spb-top{z-index:5}
#spb-map.spb-panorama-active .spb-brand{display:none}
@media(max-width:650px){#spb-map{height:68vh;min-height:460px}.spb-top{display:block}.spb-tools{margin-top:8px}.spb-brand{display:inline-block}.spb-info{margin:10px 0}.spb-status{bottom:10px}}
/* Page atmosphere: background and milk-lavender veil stay behind CITY EXPLORER. */
body:has(#spb-app) .kc-architecture-backdrop{z-index:-2!important;pointer-events:none!important}
body:has(#spb-app) .kc-architecture-backdrop__veil{display:none!important}
body:has(#spb-app)::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(247,244,252,.20),rgba(242,237,250,.20) 52%,rgba(238,231,248,.20));-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
body:has(#spb-app) .kc-architecture-backdrop::before,body:has(#spb-app) .kc-architecture-backdrop::after{pointer-events:none!important}
body:has(#spb-app) .page-content::before{display:none!important}
/* CITY EXPLORER is a clear viewing screen above both page-background layers. */
body:has(#spb-app) #spb-map{
  position:relative!important;z-index:0!important;isolation:isolate!important;
  background:transparent!important;overflow:hidden!important;
  -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
}
body:has(#spb-app) #spb-map::before,
body:has(#spb-app) #spb-map::after,
body:has(#spb-app) #spb-photo-stage::before,
body:has(#spb-app) #spb-photo-stage::after{
  content:none!important;display:none!important;background:none!important;
  -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
}
body:has(#spb-app) #spb-canvas{
  z-index:0!important;background:transparent!important;opacity:1!important;
  -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
}
body:has(#spb-app) #spb-photo-stage{
  z-index:1!important;background:transparent!important;
  -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
}
body:has(#spb-app) .spb-top,
body:has(#spb-app) .spb-status{z-index:3!important}
/* The viewer and its canvas are intentionally clear: no frosted-glass layer here. */
body:has(#spb-app) #spb-map,body:has(#spb-app) #spb-canvas,body:has(#spb-app) #spb-photo-stage{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
#spb-wiki-summary{margin:8px 0 22px;padding:16px 18px;border:1px solid rgba(150,130,170,.2);border-radius:16px;background:rgba(252,250,255,.86);color:#4c4357;line-height:1.6}
#spb-wiki-summary h2{margin:0 0 6px;color:#30263b;font-size:1.1rem}
#spb-wiki-summary p{margin:0}
#spb-photo-credit{display:block;margin-top:8px;font-size:.76rem;color:#756783}
#spb-photo-credit a{color:#765b9a}

#spb-media{margin:18px 0 24px;padding:18px;border:1px solid var(--border-color,#9aa);border-radius:18px;background:var(--card-bg,rgba(120,130,140,.07))}
#spb-media h2{margin:0 0 6px}#spb-media-intro{margin:0 0 12px;opacity:.78;font-size:.9rem}
.spb-media-frame{position:relative;width:100%;aspect-ratio:16/9;min-height:260px;background:#172b3b;border-radius:14px;overflow:hidden}
.spb-media-frame iframe{width:100%;height:100%;border:0;background:#172b3b}
.spb-media-fallback{padding:18px;color:#fff}.spb-media-links{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 16px}
</style>

<section id="spb-app">
<p class="eyebrow">KOMAROVA_CORE · ЖИВАЯ 3D-КАРТА</p>
<h1>Санкт-Петербург · город на Неве</h1>

<p>Выбирайте достопримечательность, рассматривайте фотографию с мягким 2.5D-движением и читайте краткую справку прямо здесь. Интерактивная схема работает локально, без отдельного сервера.</p>
<div id="spb-map">
<canvas id="spb-canvas" aria-label="Трёхмерная схема центра Санкт-Петербурга"></canvas>
<div id="spb-photo-stage" aria-hidden="true"><img id="spb-place-photo" alt="" decoding="async" fetchpriority="high"></div>
<div id="spb-panorama-view" aria-label="Просмотр панорамы 360 градусов">
 <div id="spb-panorama-message">
  <strong id="spb-panorama-heading">Панорама 360°</strong>
  <p id="spb-panorama-text">Локальная панорама 360° появится после добавления файла в семейную коллекцию. В автономном режиме внешние панорамные сервисы не открываются.</p>
  
 </div>
</div>
<div class="spb-top">
 <div class="spb-brand"><b>KOMAROVA_CORE / CITY EXPLORER</b><strong>Санкт-Петербург</strong></div>
 <div class="spb-tools">
  <div id="spb-view-switch" aria-label="Режим просмотра">
   <button id="spb-view-map" type="button" aria-pressed="true">3D-карта</button>
   <button id="spb-view-panorama" type="button" aria-pressed="false" disabled>360° · локальные файлы</button>
  </div>
  <button id="spb-home" type="button">Общий вид</button>
  <button id="spb-rotate" type="button" aria-pressed="true">Вращение: вкл.</button>
  <button id="spb-quality" type="button">Графика: сбалансированная</button>
 </div>
</div>
<div class="spb-status" id="spb-status" role="status">Интерактивная карта готова · выберите место</div>
</div>
<div class="spb-info" aria-live="polite"><small id="spb-category">ГОРОДСКАЯ ДОСТОПРИМЕЧАТЕЛЬНОСТЬ</small><h2 id="spb-name">Дворцовая площадь</h2><p id="spb-description">Сердце парадного Петербурга. Отсюда открывается вид на Зимний дворец и Александровскую колонну.</p><small id="spb-photo-credit">Локальные фотографии города</small></div><label class="spb-photo-upload" style="display:inline-flex;gap:8px;align-items:center;margin:8px 0;padding:9px 13px;border-radius:999px;background:#eee6f6;color:#40334e;cursor:pointer">＋ Загрузить фото этого места<input id="spb-photo-upload" type="file" accept="image/*" hidden></label><small id="spb-photo-upload-status" role="status">Фотография используется только в текущем браузере. Для постоянной публикации поместите файл в assets/spb/ с указанным именем.</small>
<section id="spb-wiki-summary" aria-live="polite" aria-labelledby="spb-wiki-title"><h2 id="spb-wiki-title">О месте</h2><p id="spb-wiki-text">Выберите достопримечательность, чтобы прочитать подробный рассказ.</p></section>
<h2>Выберите место на карте</h2>
<div class="spb-places" aria-label="Достопримечательности Санкт-Петербурга">
 <button type="button" data-place="0" aria-pressed="true"><b>🏛 Дворцовая площадь</b><small>Зимний дворец · Александровская колонна</small></button>
 <button type="button" data-place="1" aria-pressed="false"><b>🎨 Эрмитаж</b><small>Главный музейный комплекс</small></button>
 <button type="button" data-place="2" aria-pressed="false"><b>⛪ Исаакиевский собор</b><small>Золотой купол и колоннада</small></button>
 <button type="button" data-place="3" aria-pressed="false"><b>🩸 Спас на Крови</b><small>Мозаики и разноцветные купола</small></button>
 <button type="button" data-place="4" aria-pressed="false"><b>🏰 Петропавловская крепость</b><small>Заячий остров и соборный шпиль</small></button>
 <button type="button" data-place="5" aria-pressed="false"><b>🌉 Стрелка Васильевского острова</b><small>Ростральные колонны и Биржа</small></button>
 <button type="button" data-place="6" aria-pressed="false"><b>🚢 Адмиралтейство</b><small>Шпиль и историческая верфь</small></button>
 <button type="button" data-place="7" aria-pressed="false"><b>🌳 Летний сад</b><small>Аллеи и Летний дворец</small></button>
 <button type="button" data-place="8" aria-pressed="false"><b>🎭 Мариинский театр</b><small>Театральная площадь</small></button>
 <button type="button" data-place="9" aria-pressed="false"><b>🌉 Аничков мост</b><small>Невский проспект и кони Клодта</small></button>
 <button type="button" data-place="10" aria-pressed="false"><b>🌐 Сенная площадь</b><small>Открыть сферическую панораму 360°</small></button>
</div>


<p class="spb-note">Управление: перетаскивание мышью или пальцем — поворот; колесо или жест масштабирования — приближение. Кнопка «Общий вид» возвращает карту к центру. Вращение можно остановить. Для слабых видеокарт предусмотрен облегчённый режим.</p>
</section>

<script type="module">
const canvas=document.getElementById('spb-canvas'),status=document.getElementById('spb-status');
const places=[
 {name:'Дворцовая площадь',cat:'ПАРАДНЫЙ ЦЕНТР',desc:'Сердце парадного Петербурга. Просторная площадь, Зимний дворец и Александровская колонна.',pos:[-1.2,0.2]},
 {name:'Эрмитаж',cat:'МУЗЕЙ И ИСТОРИЯ',desc:'Один из крупнейших художественных музеев мира. Главный комплекс расположен в зданиях Зимнего дворца на берегу Невы.',pos:[-2.7,-1.7]},
 {name:'Исаакиевский собор',cat:'АРХИТЕКТУРА',desc:'Монументальный собор с золочёным куполом и колоннадой. Один из главных силуэтов города.',pos:[-1.4,4.0]},
 {name:'Спас на Крови',cat:'ХРАМ И МОЗАИКИ',desc:'Храм с яркими луковичными куполами и богатым мозаичным убранством на канале Грибоедова.',pos:[1.7,-2.0]},
 {name:'Петропавловская крепость',cat:'ИСТОКИ ГОРОДА',desc:'Историческое ядро Петербурга на Заячьем острове. Узнаваемый шпиль собора виден издалека.',pos:[2.0,-7.0]},
 {name:'Стрелка Васильевского острова',cat:'НЕВСКИЕ ПРОСТОРЫ',desc:'Архитектурный ансамбль у разделения Большой и Малой Невы, Ростральные колонны и здание Биржи.',pos:[-7.3,-2.7]},
 {name:'Адмиралтейство',cat:'МОРСКАЯ ИСТОРИЯ',desc:'Историческое здание Адмиралтейства со знаменитым золотым корабликом на шпиле.',pos:[-4.0,2.1]},
 {name:'Летний сад',cat:'САДЫ И ПАРКИ',desc:'Старейший сад Петербурга с прямыми аллеями, скульптурами и фонтанами.',pos:[2.0,-3.9]},
 {name:'Мариинский театр',cat:'ТЕАТР И МУЗЫКА',desc:'Знаменитая сцена оперы и балета на Театральной площади.',pos:[-5.5,8.0]},
 {name:'Аничков мост',cat:'НЕВСКИЙ ПРОСПЕКТ',desc:'Знаменитый мост через Фонтанку, известный скульптурными группами коней.',pos:[5.1,1.3]},
 {name:'Сенная площадь',cat:'ГОРОДСКАЯ ПАНОРАМА 360°',desc:'Сферическая панорама исторической городской площади. Вращаемый обзор доступен в разделе панорам.',pos:[3.0,6.0]}
];
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData=Boolean(navigator.connection&&navigator.connection.saveData);
const memory=navigator.deviceMemory||4,cores=navigator.hardwareConcurrency||4;
const lowPower=saveData||memory<=2||cores<=4||Math.min(innerWidth,innerHeight)<430;
let THREE,renderer,scene,camera,city,markers=[],pickTargets=[],selected=0,rot=-.32,autoRotate=!reduceMotion&&!lowPower,drag=false,pointerMoved=false,lastX=0,lastY=0,zoom=1,quality=lowPower?2:1,raycaster,pointer,rafId=0,frameAverage=16,frameSamples=0;
const setStatus=t=>{if(status)status.textContent=t;};
const placeMedia=[
 {file:'Palace_Square_Saint_Petersburg.jpg',credit:'Palace Square Saint Petersburg.jpg',wiki:'Дворцовая_площадь'},
 {file:'Exterior_of_Hermitage_Museum.jpg',credit:'Exterior of Hermitage Museum.jpg',wiki:'Государственный_Эрмитаж'},
 {file:"Saint_Isaacs_cathedral_Southern_facade.jpg",credit:"Saint Isaacs cathedral Southern facade.jpg",wiki:'Исаакиевский_собор'},
 {file:'Church_of_the_Saviour_on_the_Blood,_Saint_Petersburg,_Russia.jpg',credit:'Church of the Saviour on the Blood, Saint Petersburg, Russia.jpg',wiki:'Храм_Спаса_на_Крови'},
 {file:'Peter_and_Paul_Fortress,_Saint_Petersburg,_Russia.jpg',credit:'Peter and Paul Fortress, Saint Petersburg, Russia.jpg',wiki:'Петропавловская_крепость_(Санкт-Петербург)'},
 {file:'Rostral_columns_in_Saint_Petersburg.jpg',credit:'Rostral columns in Saint Petersburg.jpg',wiki:'Стрелка_Васильевского_острова'},
 {file:'Admiralty_building.jpg',credit:'Admiralty building.jpg',wiki:'Адмиралтейство_(Санкт-Петербург)'},
 {file:'Summer_Garden._Saint_Petersburg.jpg',credit:'Summer Garden. Saint Petersburg.jpg',wiki:'Летний_сад_(Санкт-Петербург)'},
 {file:'Mariinsky_Theatre-1.jpg',credit:'Mariinsky Theatre-1.jpg',wiki:'Мариинский_театр'},
 {file:'Anichkov_Bridge_SPB.jpg',credit:'Anichkov Bridge SPB.jpg',wiki:'Аничков_мост'},
 {file:'Санкт-Петербург,_Сенная_площадь_сверху.jpg',credit:'Санкт-Петербург, Сенная площадь сверху.jpg',wiki:'Сенная_площадь_(Санкт-Петербург)'}
];
const photo=document.getElementById('spb-place-photo'),wikiText=document.getElementById('spb-wiki-text'),photoCredit=document.getElementById('spb-photo-credit');
let summaryRequest=0;
function loadPlaceMedia(index){
 const item=placeMedia[index];if(!item||!photo)return;
 photo.classList.add('is-loading');photo.alt=places[index].name;
 photo.onload=()=>photo.classList.remove('is-loading');photo.onerror=()=>{photo.classList.remove('is-loading');photo.removeAttribute('src');photo.alt=places[index].name+' · фотография временно недоступна';};
 const slug=['palace-square','hermitage','isaac-cathedral','savior-blood','peter-paul-fortress','vasilyevsky-spit','admiralty','summer-garden','mariinsky-theatre','anichkov-bridge','sennaya-square'][index];
 photo.src='{{ \'/assets/spb/\' | relative_url }}'+slug+'.webp';
 photo.onerror=()=>{photo.classList.remove('is-loading');photo.removeAttribute('src');photo.alt=places[index].name+' · загрузите фотографию';photo.style.backgroundImage='url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#d8d2e8"/><stop offset="1" stop-color="#f0e5d7"/></linearGradient></defs><rect width="1200" height="675" fill="url(#s)"/><path d="M0 470 Q180 430 350 470 T700 455 T1200 465 V675 H0Z" fill="#a8c4c4" opacity=".7"/><path d="M0 520 Q250 490 500 520 T1000 510 T1200 520 V675 H0Z" fill="#d8c7b4"/><g fill="#f8f4eb" stroke="#9b8e9e" stroke-width="5"><path d="M330 470V260h60V215h40v45h60v210zM530 470V300h100v-55h50v55h100v170z"/><path d="M355 260l55-80 55 80M560 300l95-95 95 95"/></g><g fill="#c8a45c"><path d="M400 135l18-38 18 38zM630 160l18-42 18 42z"/></g><text x="600" y="610" font-family="Georgia,serif" font-size="34" text-anchor="middle" fill="#51445f">Санкт-Петербург · акварельный эскиз</text></svg>')+'")';};
 if(photoCredit)photoCredit.textContent='Локальная фотография: assets/spb/'+slug+'.webp · можно заменить своим снимком ниже.';
 const request=++summaryRequest;
 const descriptions=[
 'Дворцовая площадь сформировалась как парадный центр императорской столицы. В центре возвышается Александровская колонна, установленная в память о победе в Отечественной войне 1812 года. С одной стороны площади находится Зимний дворец, с другой её замыкает здание Главного штаба с триумфальной аркой. Пройдите по периметру и обратите внимание, как архитектура объединяет площадь в единый ансамбль.',
 'Государственный Эрмитаж занимает несколько исторических зданий на берегу Невы. Главный корпус, Зимний дворец, был официальной резиденцией российских императоров. Сегодня музей хранит коллекции живописи, скульптуры, археологии и прикладного искусства. Для первого знакомства стоит увидеть парадные залы дворца и пройти вдоль Дворцовой набережной.',
 'Исаакиевский собор строился в XIX веке по проекту архитектора Огюста Монферрана. Его монументальный купол покрыт позолоченными листами, а фасады украшены колоннами и скульптурой. Внутри соединены мрамор, малахит, лазурит и мозаики. Колоннада собора позволяет увидеть исторический центр с высоты.',
 'Храм Спаса на Крови возведён на месте смертельного ранения императора Александра II. Его архитектура обращается к образцам московского и ярославского зодчества XVII века. Снаружи храм узнаётся по разноцветным куполам, а внутри находится огромный ансамбль мозаик, покрывающий стены и своды.',
 'Петропавловская крепость заложена Петром I в 1703 году на Заячьем острове. С этой крепости началась история Санкт-Петербурга. В ансамбль входят бастионы, равелины, Петропавловский собор с высоким шпилем и исторические здания. С крепостных стен открываются виды на Неву и противоположные набережные.',
 'Стрелка Васильевского острова образует выразительный ансамбль у разделения Большой и Малой Невы. Здесь расположены здание Биржи и две Ростральные колонны, которые исторически служили маяками. Это одна из лучших точек для обзора Дворцовой набережной, Петропавловской крепости и панорамы Невы.',
 'Адмиралтейство создавалось как центр кораблестроения российского флота. Современный облик здания сложился в первой половине XIX века. Его длинный фасад, колоннады и знаменитый шпиль с корабликом стали одним из главных символов города. От Адмиралтейства расходятся три центральные магистрали Петербурга.',
 'Летний сад основан по повелению Петра I в начале XVIII века. Его планировка строилась по регулярному принципу: прямые аллеи, геометрические пространства, фонтаны и скульптуры. Прогулка по саду позволяет увидеть исторические ограды, памятники и Летний дворец Петра I.',
 'Мариинский театр открылся в 1860 году и стал одной из важнейших музыкальных сцен России. С его историей связаны премьеры опер и балетов, имена композиторов, дирижёров, певцов и танцовщиков. Театральная площадь и окружающие улицы сохраняют особую атмосферу петербургского музыкального квартала.',
 'Аничков мост пересекает реку Фонтанку на Невском проспекте. Его главная особенность — четыре скульптурные группы «Укрощение коня» работы Петра Клодта. Мост неоднократно перестраивался, а скульптуры стали одним из самых узнаваемых городских образов.',
 'Сенная площадь — исторический городской узел, связанный с торговлей и повседневной жизнью Петербурга. Вокруг площади сходятся улицы и транспортные маршруты, а соседние кварталы сохраняют следы старой городской застройки. Отсюда удобно продолжить прогулку к каналам, Садовой улице и центру города.'
 ];
 if(request===summaryRequest&&wikiText)wikiText.textContent=descriptions[index]||places[index].desc;
}
const photoStage=document.getElementById('spb-photo-stage');
photoStage?.parentElement?.addEventListener('pointermove',event=>{const rect=photoStage.getBoundingClientRect();if(!rect.width||!rect.height)return;const x=(event.clientX-rect.left)/rect.width-.5,y=(event.clientY-rect.top)/rect.height-.5;photoStage.style.setProperty('--spb-photo-x',(x*-14).toFixed(1)+'px');photoStage.style.setProperty('--spb-photo-y',(y*-10).toFixed(1)+'px');},{passive:true});
photoStage?.parentElement?.addEventListener('pointerleave',()=>{photoStage.style.setProperty('--spb-photo-x','0px');photoStage.style.setProperty('--spb-photo-y','0px');},{passive:true});
const localPhotoInput=document.getElementById('spb-photo-upload'),localPhotoStatus=document.getElementById('spb-photo-upload-status');let localPhotoUrl=null;localPhotoInput?.addEventListener('change',()=>{const file=localPhotoInput.files&&localPhotoInput.files[0];if(!file||!file.type.startsWith('image/'))return;if(localPhotoUrl)URL.revokeObjectURL(localPhotoUrl);localPhotoUrl=URL.createObjectURL(file);photo.src=localPhotoUrl;photo.style.background='transparent';photo.classList.remove('is-loading');if(localPhotoStatus)localPhotoStatus.textContent='Показано выбранное фото: '+file.name+'. Оно не отправлено на сервер и исчезнет после закрытия страницы.';});
function material(color,extra={}){return new THREE.MeshLambertMaterial({color,...extra})}
function box(parent,x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o}
function cylinder(parent,x,y,z,r1,r2,h,m,segments=12){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),m);o.position.set(x,y,z);parent.add(o);return o}
function sphere(parent,x,y,z,r,m,segments=12){const o=new THREE.Mesh(new THREE.SphereGeometry(r,segments,8),m);o.position.set(x,y,z);parent.add(o);return o}
function road(parent,x,z,w,d,angle=0){const o=box(parent,x,.09,z,w,.035,d,material(0xc9c3b4));o.rotation.y=angle;return o}
function landmark(i){const [x,z]=places[i].pos,g=new THREE.Group();g.position.set(x,0,z);city.add(g);const stone=material(0xd8c6a5),white=material(0xe6dfcd),roof=material(0x405e65),gold=material(0xd7ad48),red=material(0x9d493d),dark=material(0x59666a);
 if(i===0||i===1){box(g,0,.65,0,2.8,1.3,1.6,material(0xe4cfa8));box(g,0,1.35,0,3,.18,1.8,white);for(let k=-1;k<=1;k++){box(g,k*.7,.55,.84,.22,.85,.1,dark)}}
 if(i===0){cylinder(g,0,2.4,0,.13,.13,1.9,gold,10);sphere(g,0,3.45,0,.18,gold)}
 if(i===1){box(g,0,1.05,0,3.8,2.1,1.7,stone);for(let k=-2;k<=2;k++)box(g,k*.65,.8,.88,.18,1.15,.12,white)}
 if(i===2){box(g,0,.9,0,2.5,1.8,2.2,white);cylinder(g,0,2.2,0,.95,.8,.75,gold,20);sphere(g,0,2.85,0,.8,gold,16);cylinder(g,0,3.7,0,.12,.08,1.2,gold,10)}
 if(i===3){box(g,0,.75,0,2.5,1.5,2,white);for(let k=-1;k<=1;k++){const dome=sphere(g,k*.7,2,0,.48,red,10);dome.scale.y=1.35;cylinder(g,k*.7,2.75,0,.06,.02,.65,gold,8)}}
 if(i===4){box(g,0,.5,0,3.7,1,2.8,material(0xd8bd83));box(g,0,1.1,0,2.5,.3,1.7,white);cylinder(g,0,2.7,0,.09,.04,3,gold,8);const sp=cylinder(g,0,4.25,0,.02,0,1.2,gold,8);sp.rotation.z=.08}
 if(i===5){box(g,0,.7,0,3,1.4,2.2,white);for(let k=-1;k<=1;k+=2){cylinder(g,k*1.35,1.45,0,.25,.19,1.5,red,12);sphere(g,k*1.35,2.25,0,.22,gold)}}
 if(i===6){box(g,0,.8,0,3.4,1.6,1.4,stone);box(g,0,1.7,0,3.6,.18,1.6,white);cylinder(g,0,2.7,0,.08,.04,2,gold,8);sphere(g,0,3.75,0,.13,gold)}
 if(i===7){box(g,0,.25,0,3,.5,2,material(0xd8c7a6));for(let k=-1;k<=1;k++){cylinder(g,k*.9,1.5,0,.05,.05,2,material(0x68805a),7);sphere(g,k*.9,2.5,0,.7,material(0x527653),8)}}
 if(i===8){box(g,0,.8,0,3.5,1.6,2,material(0xc5a77e));box(g,0,1.7,0,3.7,.18,2.1,white);for(let k=-1;k<=1;k++)box(g,k*.8,.75,1.04,.28,1.1,.12,dark)}
 if(i===9){box(g,0,.2,0,3,.25,1.2,material(0xaaa79a));for(let k=-1;k<=1;k+=2){const horse=sphere(g,k*.8,.8,0,.35,material(0x665d4f),8);horse.scale.set(1.4,.7,.7)}}
 const halo=new THREE.Mesh(new THREE.TorusGeometry(1.15,.055,5,28),material(0xe3bd69));halo.rotation.x=Math.PI/2;halo.position.y=.2;g.add(halo);markers[i]={group:g,halo};const hit=new THREE.Mesh(new THREE.SphereGeometry(2.1,10,8),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));hit.position.set(0,1.8,0);hit.userData.placeIndex=i;g.add(hit);pickTargets.push(hit);return g;
}
function makeCity(){
 city=new THREE.Group();scene.add(city);
 const land=material(0xcac5b2),water=material(0x6399aa),park=material(0x829a76),block=material(0xd8d0bd),street=material(0xaaa99c);
 box(city,0,-.35,0,36,.55,30,land);
 // Neva and its branches form the recognizable water framework of the centre.
 box(city,-1,-.02,-4.8,42,.12,4.2,water);box(city,-12,-.01,-1.6,13,.12,3.4,water);box(city,10,-.01,-1.5,15,.12,3.2,water);
 box(city,-9,-.005,3.2,3,.1,17,water);box(city,8,-.005,5.4,2.2,.1,13,water);
 // Islands and embankments.
 for(const [x,z,w,d] of [[-8,-2,8,7],[1,1,16,12],[9,-7,8,7],[0,9,20,7]])box(city,x,.015,z,w,.12,d,land);
 // Street grid and blocks.
 for(let z=-12;z<=12;z+=3.2)road(city,0,z,34,.16);
 for(let x=-16;x<=16;x+=3.5)road(city,x,3, .16,24);
 for(let x=-14;x<=14;x+=3.6){for(let z=-12;z<=12;z+=3.2){if(Math.abs(x)<4&&Math.abs(z)<5)continue;const b=box(city,x,.28,z,2.1,.55,1.7,block);b.position.y=.29;}}
 // Parks.
 for(const [x,z,w,d] of [[2,-4,4,4],[-12,6,3,4],[12,7,3,3]]){box(city,x,.12,z,w,.12,d,park);for(let k=0;k<6;k++){const tx=x+(Math.random()-.5)*w*.8,tz=z+(Math.random()-.5)*d*.8;cylinder(city,tx,.6,tz,.07,.07,1,material(0x70553c),6);sphere(city,tx,1.35,tz,.55,material(0x4c7558),7)}}
 // Bridges over the Neva.
 for(const x of [-12,-4,4,12]){box(city,x,.17,-4.8,1.2,.22,4.8,material(0x777e7a));for(let s of [-1,1])cylinder(city,x+s*.42,.55,-4.8,.045,.045,.8,goldMat,6)}
 // Main city landmarks.
 for(let i=0;i<places.length;i++)landmark(i);
}
const goldMatPlaceholder=0xd0b06a;
let goldMat;

const mediaSources={
 0:{kind:'360',title:'Дворцовая площадь · сферическая панорама',url:'https://www.360cities.net/en/image/palace-square-saint-petersburg',credit:'Сергей Журов · 360Cities',note:'Сферическая панорама Дворцовой площади и Зимнего дворца.'},
 1:{kind:'site',title:'Государственный Эрмитаж · виртуальные панорамы',url:'https://www.hermitagemuseum.org/panorama?l=&lng=en',credit:'Государственный Эрмитаж',note:'Официальные виртуальные туры по залам и зданиям музея.'},
 4:{kind:'site',title:'Петропавловская крепость · 3D-панорамы',url:'https://spbmuseum.ru/themuseum/museum_complex/peterpaul_fortress/panorams/',credit:'Государственный музей истории Санкт-Петербурга',note:'Официальный музейный раздел панорам крепости.'},
 5:{kind:'360',title:'Панорама Невы · исторический центр',url:'https://www.360cities.net/ru/image/nevskaya-panorama-st-petersburg',credit:'Эндрю Бодров · 360Cities',note:'Сферический обзор с высоты Петропавловской крепости: Нева, Адмиралтейство, Исаакиевский собор и мосты.'},
 6:{kind:'360',title:'Панорама Невы · исторический центр',url:'https://www.360cities.net/ru/image/nevskaya-panorama-st-petersburg',credit:'Эндрю Бодров · 360Cities',note:'Общий панорамный вид Адмиралтейства и центральной акватории Невы.'},
 10:{kind:'360',title:'Сенная площадь · сферическая панорама 360°',url:'https://commons.wikimedia.org/wiki/File:%D0%A1%D0%B0%D0%BD%D0%BA%D1%82-%D0%9F%D0%B5%D1%82%D0%B5%D1%80%D0%B1%D1%83%D1%80%D0%B3,_Сенная_площадь_сферопанорама.jpg',embedUrl:'https://panoviewer.toolforge.org/#%D0%A1%D0%B0%D0%BD%D0%BA%D1%82-%D0%9F%D0%B5%D1%82%D0%B5%D1%80%D0%B1%D1%83%D1%80%D0%B3%2C_%D0%A1%D0%B5%D0%BD%D0%BD%D0%B0%D1%8F_%D0%BF%D0%BB%D0%BE%D1%89%D0%B0%D0%B4%D1%8C_%D1%81%D1%84%D0%B5%D1%80%D0%BE%D0%BF%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0.jpg',credit:'Nikolai Bulykin · Wikimedia Commons · CC BY-SA 4.0',note:'Сферическая панорама Сенной площади, Санкт-Петербург.'}
};
let panoramaEmbedFrame=null;
function setViewMode(mode){
 const map=document.getElementById('spb-map'),isPanorama=mode==='panorama';
 map.classList.toggle('spb-panorama-active',isPanorama);
 document.getElementById('spb-view-map').setAttribute('aria-pressed',String(!isPanorama));
 document.getElementById('spb-view-panorama').setAttribute('aria-pressed',String(isPanorama));
 if(!isPanorama)return;
 const source=mediaSources[selected],heading=document.getElementById('spb-panorama-heading'),message=document.getElementById('spb-panorama-text'),open=document.getElementById('spb-panorama-open'),view=document.getElementById('spb-panorama-view');
 if(source?.kind==='360'){
  heading.textContent=source.title;
  open.href=source.url;open.textContent='Открыть панораму отдельно ↗';
  if(source.embedUrl){
   if(!panoramaEmbedFrame||panoramaEmbedFrame.dataset.src!==source.embedUrl){
    view.replaceChildren();panoramaEmbedFrame=document.createElement('iframe');
    panoramaEmbedFrame.title=source.title;panoramaEmbedFrame.src=source.embedUrl;
    panoramaEmbedFrame.allow='fullscreen; gyroscope; accelerometer';panoramaEmbedFrame.allowFullscreen=true;
    panoramaEmbedFrame.referrerPolicy='strict-origin-when-cross-origin';panoramaEmbedFrame.dataset.src=source.embedUrl;
    view.append(panoramaEmbedFrame);
   }
  }else{
   view.replaceChildren();
   const panel=document.createElement('div');panel.id='spb-panorama-message';
   const title=document.createElement('strong');title.id='spb-panorama-heading';title.textContent=source.title;
   const note=document.createElement('p');note.textContent='360Cities пока не передал разрешённый embed-код для этой панорамы. Поэтому здесь не подменяется вращаемый просмотрщик обычной веб-страницей. Добавьте официальный embed URL в поле embedUrl источника, и панорама откроется прямо в этом окне.';
   const link=document.createElement('a');link.href=source.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Открыть панораму отдельно ↗';
   panel.append(title,note,link);view.append(panel);panoramaEmbedFrame=null;
  }
 }else{
  heading.textContent='Для выбранного места нет панорамы 360°';
  message.textContent='Выберите Дворцовую площадь или другое место с подтверждённым источником панорамы.';
  open.href='https://www.360cities.net/';open.textContent='Перейти на 360Cities ↗';
  view.replaceChildren();const panel=document.createElement('div');panel.id='spb-panorama-message';
  const title=document.createElement('strong');title.textContent=heading.textContent;
  const note=document.createElement('p');note.textContent=message.textContent;
  const link=document.createElement('a');link.href=open.href;link.target='_blank';link.rel='noopener noreferrer';link.textContent=open.textContent;
  panel.append(title,note,link);view.append(panel);panoramaEmbedFrame=null;
 }
}
document.getElementById('spb-view-map').addEventListener('click',()=>setViewMode('map'));
document.getElementById('spb-view-panorama').addEventListener('click',()=>setViewMode('panorama'));
function selectPlace(i){selected=(i+places.length)%places.length;const p=places[selected];document.getElementById('spb-name').textContent=p.name;document.getElementById('spb-category').textContent=p.cat;document.getElementById('spb-description').textContent=p.desc;document.querySelectorAll('[data-place]').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===selected)));loadPlaceMedia(selected);if(markers[selected]){const [x,z]=p.pos;target.set(x,0,z)}if(document.getElementById('spb-map').classList.contains('spb-panorama-active'))setViewMode('panorama')}
let target=null;
document.querySelectorAll('[data-place]').forEach(b=>b.addEventListener('click',()=>selectPlace(Number(b.dataset.place))));
document.getElementById('spb-home').addEventListener('click',()=>{zoom=1;target.set(0,0,0);camera.position.set(20,22,27);camera.lookAt(0,0,0)});
document.getElementById('spb-rotate').addEventListener('click',e=>{autoRotate=!autoRotate;e.currentTarget.textContent=autoRotate?'Вращение: вкл.':'Вращение: выкл.';e.currentTarget.setAttribute('aria-pressed',String(autoRotate))});
document.getElementById('spb-quality').addEventListener('click',e=>{quality=(quality+1)%3;e.currentTarget.textContent=['Графика: высокая','Графика: сбалансированная','Графика: совместимость'][quality];if(renderer){renderer.setPixelRatio([Math.min(devicePixelRatio||1,1.25),Math.min(devicePixelRatio||1,.75),Math.min(devicePixelRatio||1,.5)][quality]);renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)}});
try{
 if(!window.WebGLRenderingContext)throw new Error('WebGL unavailable');
 throw new Error('Включён автономный режим: используется встроенная облегчённая карта без внешней библиотеки.');
 goldMat=material(0xc8a45c);
 renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power',precision:'mediump'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,lowPower ? 0.55 : 1));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
 scene=new THREE.Scene();scene.background=new THREE.Color(0xa9c5d0);scene.fog=new THREE.Fog(0xa9c5d0,38,85);
 camera=new THREE.PerspectiveCamera(42,canvas.clientWidth/canvas.clientHeight,.1,130);camera.position.set(20,22,27);camera.lookAt(0,0,0);target=new THREE.Vector3(0,0,0);raycaster=new THREE.Raycaster();pointer=new THREE.Vector2();
 scene.add(new THREE.HemisphereLight(0xf4f5e8,0x59616a,1.65));const sun=new THREE.DirectionalLight(0xffedcf,1.2);sun.position.set(-15,28,12);scene.add(sun);
 makeCity();
 let last=0,lastRender=0;function frame(t){if(document.hidden)return;rafId=requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(t-lastRender< (lowPower?40:24))return;lastRender=t;if(frameSamples>8&&frameAverage>32&&quality<2){quality=2;renderer.setPixelRatio(Math.min(devicePixelRatio||1,.5));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);setStatus('Автоэкономия · снижена нагрузка на устройство');}frameAverage=frameAverage*.92+dt*1000*.08;frameSamples++;if(autoRotate&&!drag)city.rotation.y+=dt*.035;city.rotation.y+=(rot-city.rotation.y)*.035;for(let i=0;i<markers.length;i++){if(markers[i])markers[i].halo.material.color.setHex(i===selected?0xffd36d:0x8e9b91);if(markers[i])markers[i].halo.scale.setScalar(i===selected?1.22:0.72)}const desired=new THREE.Vector3(target.x+20*zoom,22*zoom,target.z+27*zoom);camera.position.lerp(desired,.035);camera.lookAt(target);renderer.render(scene,camera)}rafId=requestAnimationFrame(frame);document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(rafId);rafId=0;}else if(!rafId){last=0;rafId=requestAnimationFrame(frame);}});
 const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};window.addEventListener('resize',resize,{passive:true});
 canvas.addEventListener('pointerdown',e=>{drag=true;pointerMoved=false;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>4)pointerMoved=true;rot+=dx*.006;target.z+=dy*.025;lastX=e.clientX;lastY=e.clientY});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>canvas.addEventListener(ev,()=>drag=false));
 canvas.addEventListener('click',e=>{if(pointerMoved){pointerMoved=false;return;}const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;pointer.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);city.updateMatrixWorld(true);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(pickTargets,false)[0];if(hit)selectPlace(hit.object.userData.placeIndex);});
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.55,Math.min(1.8,zoom+e.deltaY*.001));},{passive:false});
 canvas.addEventListener('dblclick',()=>{zoom=1;target.set(0,0,0)});
 selectPlace(0);setStatus('Карта готова · выберите место');
}catch(err){
 console.warn('3D city map fallback:',err);
 const fallback=document.createElement('canvas');fallback.id='spb-canvas-fallback';fallback.setAttribute('aria-label','Облегчённая интерактивная изометрическая карта Санкт-Петербурга');fallback.style.cssText='display:block;width:100%;height:100%;touch-action:none;outline:0';
 canvas.replaceWith(fallback);
 const ctx=fallback.getContext('2d');
 if(!ctx){setStatus('Карта недоступна в этом браузере');}else{
 let w=0,h=0,dpr=1,yaw=-.28,scale=1,down=false,moved=false,lastX=0,lastY=0;
 const project=(x,z,y=0)=>{const cs=Math.cos(yaw),sn=Math.sin(yaw),xx=x*cs-z*sn,zz=x*sn+z*cs;return [w/2+xx*scale,h*.48+zz*scale*.43-y*scale*.78]};
 function poly(points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>{const q=project(p[0],p[1],p[2]||0);if(i)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1]);});ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
 function building(x,z,bw,bd,bh,color){const a=[x-bw/2,z-bd/2],b=[x+bw/2,z-bd/2],d=[x-bw/2,z+bd/2],e=[x+bw/2,z+bd/2];poly([[a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],bh],[a[0],a[1],bh]],'#b9b3a5');poly([[b[0],b[1],0],[e[0],e[1],0],[e[0],e[1],bh],[b[0],b[1],bh]],'#918c83');poly([[a[0],a[1],bh],[b[0],b[1],bh],[e[0],e[1],bh],[d[0],d[1],bh]],color);}
 function draw(){const r=fallback.getBoundingClientRect();const nw=Math.max(1,Math.round(r.width*dpr)),nh=Math.max(1,Math.round(r.height*dpr));if(nw!==fallback.width||nh!==fallback.height){fallback.width=nw;fallback.height=nh;}w=nw;h=nh;ctx.clearRect(0,0,w,h);const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#b9d0d4');bg.addColorStop(1,'#e0d8c8');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);scale=Math.min(w/45,h/39)*.92*zoom;
 poly([[-22,-16,0],[22,-16,0],[22,16,0],[-22,16,0]],'#d6cfbd');
 poly([[-22,-7,0],[22,-7,0],[22,-2.5,0],[-22,-2.5,0]],'#679eae');
 poly([[-13,-7,0],[-9,-7,0],[-9,16,0],[-13,16,0]],'#679eae');
 poly([[6,-7,0],[9,-7,0],[9,16,0],[6,16,0]],'#679eae');
 for(let z=-14;z<=14;z+=3.2){const a=project(-21,z,.04),b=project(21,z,.04);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=Math.max(1,scale*.035);ctx.stroke();}
 for(let x=-18;x<=18;x+=3.5){const a=project(x,-15,.04),b=project(x,15,.04);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=Math.max(1,scale*.035);ctx.stroke();}
 for(let x=-15;x<=15;x+=3.7)for(let z=-13;z<=13;z+=3.3){if(Math.abs(x)<4&&Math.abs(z)<5)continue;building(x,z,1.9,1.6,.8+((Math.abs(x*3+z*7)%5)*.28),'#d9c6a6');}
 const order=places.map((p,i)=>({p,i})).sort((a,b)=>(a.p.pos[0]+a.p.pos[1])-(b.p.pos[0]+b.p.pos[1]));
 order.forEach(({p,i})=>{const [x,z]=p.pos;building(x,z,2.2,1.8,2.1,i===selected?'#d5a65c':'#8e9fa1');const q=project(x,z,2.6);ctx.beginPath();ctx.arc(q[0],q[1],Math.max(4,scale*.22),0,Math.PI*2);ctx.fillStyle=i===selected?'#f5c96e':'#f8f2df';ctx.fill();ctx.strokeStyle='#314b62';ctx.lineWidth=2;ctx.stroke();if(i===selected){ctx.font='bold '+Math.max(11,scale*.72)+'px system-ui';ctx.textAlign='center';ctx.fillStyle='#1b3445';ctx.fillText(p.name,q[0],q[1]-13);}});
 ctx.font='bold '+Math.max(10,scale*.6)+'px system-ui';ctx.textAlign='left';ctx.fillStyle='#294b5c';ctx.fillText('САНКТ-ПЕТЕРБУРГ · ОБЛЕГЧЁННАЯ 3D-КАРТА',14*dpr,24*dpr);
 }
 function resize(){const rect=fallback.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,1.5);fallback.width=Math.max(1,Math.round(rect.width*dpr));fallback.height=Math.max(1,Math.round(rect.height*dpr));draw();}
 fallback.addEventListener('pointerdown',e=>{down=true;moved=false;lastX=e.clientX;lastY=e.clientY;fallback.setPointerCapture(e.pointerId);});
 fallback.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;yaw+=dx*.008;lastX=e.clientX;lastY=e.clientY;if(moved)draw();});
 fallback.addEventListener('pointerup',e=>{down=false;if(!moved){const rect=fallback.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top;let best=-1,dist=Infinity;places.forEach((p,i)=>{const q=project(p.pos[0],p.pos[1],2.6),d=Math.hypot(q[0]/dpr-px,q[1]/dpr-py);if(d<dist){dist=d;best=i;}});if(best>=0&&dist<48)selectPlace(best);}else draw();});
 fallback.addEventListener('pointercancel',()=>down=false);
 fallback.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.7,Math.min(1.7,zoom+e.deltaY*.001));draw();},{passive:false});
 window.addEventListener('resize',resize,{passive:true});resize();
 selectPlace(0);setStatus('Лёгкая карта готова · фотографии и справки доступны');
 }
}
</script>
