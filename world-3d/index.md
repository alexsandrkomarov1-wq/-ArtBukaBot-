---
layout: default
title: Санкт-Петербург в 3D · KOMAROVA_CORE
permalink: /world-3d/
description: Интерактивная облегчённая 3D-карта Санкт-Петербурга с главными достопримечательностями.
---
<style>
#spb-app{color:var(--text-color);--spb-gold:#d7b878}
#spb-map{position:relative;height:min(72vh,720px);min-height:440px;overflow:hidden;border-radius:22px;background:#a8c4ce;isolation:isolate;border:1px solid #718c98}
#spb-canvas{display:block;width:100%;height:100%;outline:0;touch-action:none}
.spb-top{position:absolute;z-index:3;top:14px;left:14px;right:14px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;pointer-events:none}
.spb-brand,.spb-tools,.spb-info{background:#101f2ddd;color:#f6f1e7;border:1px solid #e5d5b455;backdrop-filter:blur(9px);border-radius:14px;padding:11px 13px}
.spb-brand b{display:block;color:var(--spb-gold);font-size:.7rem;letter-spacing:.13em}.spb-brand strong{display:block;font-size:1.08rem;margin-top:4px}
.spb-tools{display:flex;flex-wrap:wrap;gap:6px;pointer-events:auto}
#spb-app button{border:1px solid #d7bd82aa;background:#263d50;color:#fff;border-radius:999px;padding:8px 11px;font:inherit;font-size:.78rem;cursor:pointer}
#spb-app button:hover,#spb-app button[aria-pressed=true]{background:#806a43}
.spb-info{position:absolute;z-index:3;left:14px;bottom:14px;max-width:min(440px,calc(100% - 28px));pointer-events:none}
.spb-info small{color:#dfc58e;letter-spacing:.1em}.spb-info h2{font-size:1.12rem;margin:5px 0}.spb-info p{font-size:.83rem;margin:0;line-height:1.45}
.spb-status{position:absolute;z-index:3;right:14px;bottom:14px;background:#101f2ddd;color:#fff;border-radius:12px;padding:9px 11px;font-size:.75rem}
.spb-places{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px;margin:16px 0}
.spb-places button{text-align:left!important;border:1px solid var(--border-color,#aaa)!important;border-radius:13px!important;padding:12px!important;background:var(--card-bg,rgba(120,130,140,.08))!important;color:inherit!important}
.spb-places button[aria-pressed=true]{outline:2px solid #b99b62;background:rgba(185,155,98,.13)!important}
.spb-places b{display:block}.spb-places small{display:block;opacity:.72;margin-top:4px}
.spb-note{font-size:.86rem;opacity:.8}
#spb-view-switch{display:flex;gap:6px;flex-wrap:wrap;pointer-events:auto}
#spb-panorama-view{position:absolute;inset:0;z-index:2;background:#101f2d;color:#f6f1e7;display:none}
#spb-panorama-view iframe{display:block;width:100%;height:100%;border:0;background:#101f2d}
#spb-panorama-message{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;gap:12px;padding:24px;background:radial-gradient(ellipse at center,#29475a,#101f2d 72%)}
#spb-panorama-message p{max-width:560px;line-height:1.55;margin:0}
#spb-panorama-message a{display:inline-block;padding:10px 16px;border-radius:999px;background:#806a43;color:#fff;text-decoration:none}
#spb-map.spb-panorama-active #spb-canvas,#spb-map.spb-panorama-active .spb-info,#spb-map.spb-panorama-active #spb-status{display:none}
#spb-map.spb-panorama-active #spb-panorama-view{display:block}
#spb-map.spb-panorama-active .spb-top{z-index:5}
#spb-map.spb-panorama-active .spb-brand{display:none}
@media(max-width:650px){#spb-map{height:68vh;min-height:460px}.spb-top{display:block}.spb-tools{margin-top:8px}.spb-brand{display:inline-block}.spb-info{bottom:52px}.spb-status{bottom:10px}}

#spb-media{margin:18px 0 24px;padding:18px;border:1px solid var(--border-color,#9aa);border-radius:18px;background:var(--card-bg,rgba(120,130,140,.07))}
#spb-media h2{margin:0 0 6px}#spb-media-intro{margin:0 0 12px;opacity:.78;font-size:.9rem}
.spb-media-frame{position:relative;width:100%;aspect-ratio:16/9;min-height:260px;background:#172b3b;border-radius:14px;overflow:hidden}
.spb-media-frame iframe{width:100%;height:100%;border:0;background:#172b3b}
.spb-media-fallback{padding:18px;color:#fff}.spb-media-links{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 16px}
.spb-media-links a,.spb-photo-card a{display:inline-block;padding:8px 12px;border-radius:10px;background:#1769aa;color:#fff;text-decoration:none;font-size:.86rem}
.spb-photo-search{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:12px 0;padding:12px;border:1px solid var(--border-color,#aaa);border-radius:12px}
.spb-photo-search label{display:flex;flex-direction:column;gap:5px;font-size:.82rem}
.spb-photo-search input[type="search"],.spb-photo-search input[type="text"]{width:100%;min-width:0;padding:9px 10px;border:1px solid var(--border-color,#999);border-radius:8px;background:var(--card-bg,transparent);color:inherit;font:inherit}
.spb-photo-search .spb-photo-check{flex-direction:row;align-items:center;gap:8px}
.spb-photo-search button{align-self:end;justify-self:start}
#spb-photo-status{font-size:.85rem;opacity:.75;margin:10px 0}
#spb-photo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}
.spb-photo-card{min-width:0;border:1px solid var(--border-color,#aaa);border-radius:12px;overflow:hidden;background:var(--card-bg,rgba(120,130,140,.08))}
.spb-photo-card img{display:block;width:100%;height:150px;object-fit:cover;background:#d6d6d6;cursor:zoom-in}.spb-photo-zoom{display:block;overflow:hidden}.spb-photo-zoom:focus-visible{outline:3px solid #d7b878;outline-offset:2px}
.spb-photo-card div{padding:9px;font-size:.78rem;line-height:1.4;overflow-wrap:anywhere}
.spb-photo-card small{display:block;opacity:.75;margin:5px 0}
.spb-media-credit{font-size:.78rem;opacity:.75;margin-top:12px}
</style>

<section id="spb-app">
<p class="eyebrow">KOMAROVA_CORE · ЖИВАЯ 3D-КАРТА</p>
<h1>Санкт-Петербург · город на Неве</h1>
<p><a href="{{ '/world-3d/panoramas/' | relative_url }}" style="display:inline-block;padding:10px 16px;border-radius:12px;background:#1769aa;color:#fff;font-weight:700;text-decoration:none">Открыть реальные панорамы города и музеев ↗</a></p>
<p>Поворачивайте карту, приближайте улицы и выбирайте места. Каталог загружается с API KOMAROVA_CORE только после явной настройки адреса для целевого проекта. Пока адрес не настроен, используется встроенный локальный список из десяти мест. Это авторская 3D-схема, а не точная навигационная карта. Публичные места не означают, что семья их посещала.</p>
<div id="spb-map">
<canvas id="spb-canvas" aria-label="Трёхмерная схема центра Санкт-Петербурга"></canvas>
<div id="spb-panorama-view" aria-label="Просмотр панорамы 360 градусов">
 <div id="spb-panorama-message">
  <strong id="spb-panorama-heading">Панорама 360°</strong>
  <p id="spb-panorama-text">Для показа панорамы внутри CITY EXPLORER нужен официальный embed-код 360Cities. Обычная ссылка на страницу не является кодом встроенного просмотрщика.</p>
  <a id="spb-panorama-open" href="https://www.360cities.net/en/image/palace_square" target="_blank" rel="noopener noreferrer">Открыть панораму на 360Cities ↗</a>
 </div>
</div>
<div class="spb-top">
 <div class="spb-brand"><b>KOMAROVA_CORE / CITY EXPLORER</b><strong>Санкт-Петербург</strong></div>
 <div class="spb-tools">
  <div id="spb-view-switch" aria-label="Режим просмотра">
   <button id="spb-view-map" type="button" aria-pressed="true">3D-карта</button>
   <button id="spb-view-panorama" type="button" aria-pressed="false">Панорама 360°</button>
  </div>
  <button id="spb-home" type="button">Общий вид</button>
  <button id="spb-rotate" type="button" aria-pressed="true">Вращение: вкл.</button>
  <button id="spb-quality" type="button">Графика: сбалансированная</button>
 </div>
</div>
<div class="spb-info" aria-live="polite"><small id="spb-category">ГОРОДСКАЯ ДОСТОПРИМЕЧАТЕЛЬНОСТЬ</small><h2 id="spb-name">Дворцовая площадь</h2><p id="spb-description">Сердце парадного Петербурга. Отсюда открывается вид на Зимний дворец и Александровскую колонну.</p></div>
<div class="spb-status" id="spb-status" role="status">Загрузка 3D-карты…</div>
</div>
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
</div>

<section id="spb-media" aria-live="polite" aria-label="Реальные панорамы и фотографии выбранного места">
 <h2 id="spb-media-title">Реальная панорама и фотографии</h2>
 <p id="spb-media-intro">Выберите достопримечательность на карте или в списке. Здесь появятся материалы внешних источников, отдельно от авторской 3D-схемы.</p>
 <div class="spb-media-frame" id="spb-media-frame"><div class="spb-media-fallback">Загрузка панорамы…</div></div>
 <div class="spb-media-links" id="spb-media-links"></div>
 <h3>Фотографии места</h3>
 <div class="spb-photo-search" aria-label="Параметры поиска фотографий">
  <label>Ключевые слова<input id="spb-photo-keywords" type="search" placeholder="Например: Winter Palace, Palace Square"></label>
  <label>Расположение<input id="spb-photo-location" type="text" value="Санкт-Петербург" placeholder="Город или место"></label>
  <label>Участник<input id="spb-photo-participant" type="search" placeholder="Имя автора фотографии"></label>
  <label class="spb-photo-check"><input id="spb-photo-licensed" type="checkbox"> Показывать только контент с указанными условиями лицензии</label>
  <label class="spb-photo-check"><input id="spb-photo-live" type="checkbox"> Показать предварительные просмотры в прямом эфире</label>
  <button id="spb-photo-search" type="button">Найти фотографии</button>
 </div>
 <p id="spb-photo-status" role="status">Подготовка поиска фотографий…</p>
 <div id="spb-photo-grid"></div>
 <p class="spb-media-credit">Изображения загружаются с внешних сайтов. Авторство и лицензия показываются по данным источника. Файлы не копируются в KOMAROVA_CORE и не добавляются в семейный архив.</p>
</section>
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
 {name:'Аничков мост',cat:'НЕВСКИЙ ПРОСПЕКТ',desc:'Знаменитый мост через Фонтанку, известный скульптурными группами коней.',pos:[5.1,1.3]}
];
const WORLD3D_API=window.KOMAROVA_CORE_CONFIG?.world3dApi||null;
let apiConnected=false;
try {
 if(!WORLD3D_API) throw new Error("KOMAROVA_CORE world-3d API endpoint is not configured for the target project");
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),7000);
 let response;
 try {
  response=await fetch(WORLD3D_API,{method:"GET",headers:{Accept:"application/json"},signal:controller.signal,cache:"no-store"});
 } finally { clearTimeout(timer); }
 if(!response.ok) throw new Error("API HTTP "+response.status);
 const payload=await response.json();
 if(payload.ok!==true||!Array.isArray(payload.places)||payload.places.length===0) throw new Error("Некорректный ответ каталога API");
 places.splice(0,places.length,...payload.places.map(p=>({
  id:String(p.id),name:String(p.name),cat:String(p.category||"ДОСТОПРИМЕЧАТЕЛЬНОСТЬ"),
  desc:String(p.description||""),pos:Array.isArray(p.position)?p.position:[0,0]
 })));
 const placeList=document.querySelector(".spb-places");
 if(placeList){
  placeList.replaceChildren();
  places.forEach((p,i)=>{
   const button=document.createElement("button");
   button.type="button";button.dataset.place=String(i);button.dataset.placeId=p.id;
   button.setAttribute("aria-pressed",String(i===0));
   const title=document.createElement("b");title.textContent=p.name;
   const details=document.createElement("small");details.textContent=p.id+" · "+p.cat;
   button.append(title,details);placeList.append(button);
  });
 }
 apiConnected=true;
}catch(error){console.warn("KOMAROVA_CORE world-3d API unavailable; using local fallback catalog:",error);}
let THREE,renderer,scene,camera,city,markers=[],pickTargets=[],selected=0,rot=-.32,autoRotate=true,drag=false,pointerMoved=false,lastX=0,lastY=0,zoom=1,quality=1,raycaster,pointer;
const setStatus=t=>status.textContent=t;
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
 6:{kind:'360',title:'Панорама Невы · исторический центр',url:'https://www.360cities.net/ru/image/nevskaya-panorama-st-petersburg',credit:'Эндрю Бодров · 360Cities',note:'Общий панорамный вид Адмиралтейства и центральной акватории Невы.'}
};
const mediaFrame=document.getElementById('spb-media-frame'),mediaLinks=document.getElementById('spb-media-links'),photoGrid=document.getElementById('spb-photo-grid'),photoStatus=document.getElementById('spb-photo-status');
const photoKeywords=document.getElementById('spb-photo-keywords'),photoLocation=document.getElementById('spb-photo-location'),photoParticipant=document.getElementById('spb-photo-participant'),photoLicensed=document.getElementById('spb-photo-licensed'),photoLive=document.getElementById('spb-photo-live');
let photoRequest=0,liveSearchTimer=null;
const photoCache=new Map();
function addMediaLink(label,url){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;mediaLinks.append(a)}
function photoCacheKey(place){return String(place.id||('local-place:'+place.name.trim().toLocaleLowerCase('ru-RU')))+'|'+JSON.stringify([photoKeywords.value.trim(),photoLocation.value.trim()]);}
function renderPhotoCache(entry){
 photoGrid.replaceChildren();
 let shown=0;
 entry.nodes.forEach(node=>{
  const author=(node.dataset.author||'').toLocaleLowerCase('ru-RU');
  const license=node.dataset.license||'';
  const participant=photoParticipant.value.trim().toLocaleLowerCase('ru-RU');
  if(participant&&!author.includes(participant))return;
  if(photoLicensed.checked&&!license)return;
  photoGrid.append(node.cloneNode(true));shown++;
 });
 const filters=[];
 if(photoParticipant.value.trim())filters.push('автор: '+photoParticipant.value.trim());
 if(photoLicensed.checked)filters.push('только файлы с указанной лицензией');
 photoStatus.textContent=entry.status+(filters.length?' Фильтры: '+filters.join('; ')+'.':'')+' Результаты сохранены в кэше страницы.';
 if(entry.searchUrl&&!entry.nodes.length)addMediaLink('Открыть поиск фотографий ↗',entry.searchUrl);
 if(entry.nodes.length&&!shown)photoStatus.textContent+=' По заданным фильтрам совпадений нет.';
}
function searchPhotos(i,force=false){
 const p=places[i]||places[0],key=photoCacheKey(p),cached=photoCache.get(key);
 if(cached&&!force){renderPhotoCache(cached);return;}
 const request=++photoRequest;
 const terms=[photoKeywords.value.trim()||p.name,photoLocation.value.trim()].filter(Boolean);
 const searchText=terms.join(' ');
 const encoded=encodeURIComponent(searchText);
 const api='https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encoded+'&gsrnamespace=6&gsrlimit=30&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=900&format=json&origin=*';
 photoGrid.replaceChildren();photoStatus.textContent='Ищем фотографии: '+searchText+'…';
 fetch(api,{headers:{Accept:'application/json'}}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(data=>{
  if(request!==photoRequest)return;
  const nodes=[];
  for(const page of Object.values(data.query?.pages||{})){
   const info=page.imageinfo?.[0];if(!info)continue;
   const meta=info.extmetadata||{},card=document.createElement('article');card.className='spb-photo-card';
   const authorText=meta.Artist?.value?.replace(/<[^>]*>/g,'').trim()||'не указан в метаданных';
   const licenseText=meta.LicenseShortName?.value||meta.UsageTerms?.value||'';
   card.dataset.author=authorText==='не указан в метаданных'?'':authorText;
   card.dataset.license=licenseText;
   const img=document.createElement('img');img.loading='lazy';img.src=info.thumburl||info.url;img.alt=page.title.replace(/^File:/,'');
   const body=document.createElement('div'),title=document.createElement('strong');title.textContent=page.title.replace(/^File:/,'');
   const author=document.createElement('small');author.textContent='Автор: '+authorText;
   const license=document.createElement('small');license.textContent='Лицензия: '+(licenseText||'не указана в метаданных, проверьте страницу файла');
   const link=document.createElement('a');link.href=info.descriptionurl;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Источник и условия ↗';
   body.append(title,author,license,link);
   const zoomLink=document.createElement('a');zoomLink.className='spb-photo-zoom';zoomLink.href=info.url;zoomLink.target='_blank';zoomLink.rel='noopener noreferrer';zoomLink.title='Открыть фотографию в полном размере';zoomLink.append(img);
   card.append(zoomLink,body);nodes.push(card);
  }
  const resultStatus=nodes.length?'Найдено фотографий: '+nodes.length+'. Проверьте лицензию и условия на странице каждого файла.':'Подходящие фотографии не найдены. Измените ключевые слова или расположение.';
  const searchUrl='https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search='+encoded;
  const entry={nodes,status:resultStatus,searchUrl:nodes.length?null:searchUrl};
  photoCache.set(key,entry);renderPhotoCache(entry);
  if(!nodes.length)addMediaLink('Открыть поиск фотографий ↗',searchUrl);
 }).catch(error=>{
  if(request!==photoRequest)return;
  photoStatus.textContent='Не удалось загрузить фотографии автоматически: '+error.message+'. Повторите поиск или откройте внешний источник.';
  addMediaLink('Искать фотографии ↗','https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search='+encoded);
 });
}
function showMedia(i){
 const p=places[i]||places[0],source=mediaSources[i];
 document.getElementById('spb-media-title').textContent='Реальная панорама / фото · '+p.name;
 mediaLinks.replaceChildren();mediaFrame.replaceChildren();
 if(source){
  document.getElementById('spb-media-intro').textContent=source.note+' Источник: '+source.credit+'.';
  if(source.kind==='360'){
   addMediaLink('Открыть официальный сайт 360Cities ↗','https://www.360cities.net/');
   const fallback=document.createElement('div');fallback.className='spb-media-fallback';
   const heading=document.createElement('strong');heading.textContent='Интерактивная сферическая панорама 360°';
   const note=document.createElement('p');note.textContent='Панорама открывается на сайте автора/площадки, где доступны вращение и увеличение. Встраивание без выданного 360Cities embed-кода не выполняется.';
   fallback.append(heading,note);mediaFrame.append(fallback);addMediaLink('Открыть панораму 360° ↗',source.url);
  }else{
   const frame=document.createElement('iframe');frame.title=source.title;frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allow='fullscreen; gyroscope; accelerometer';frame.allowFullscreen=true;frame.src=source.url;
   const fallback=document.createElement('div');fallback.className='spb-media-fallback';fallback.textContent='Если музейный сайт запрещает встраивание, откройте официальный тур отдельно по кнопке ниже.';
   mediaFrame.append(frame,fallback);addMediaLink('Открыть официальный виртуальный тур ↗',source.url);
  }
 }else{
  document.getElementById('spb-media-intro').textContent='Для этого места показываем найденные фотографии с указанием автора и лицензии. Панорама 360° будет отмечена отдельно, когда найдётся подтверждённый источник.';
  const fallback=document.createElement('div');fallback.className='spb-media-fallback';fallback.textContent='Для выбранного места пока нет проверенной встроенной панорамы. Ниже загружаются фотографии.';mediaFrame.append(fallback);
 }
 photoKeywords.value=p.name;
 photoLocation.value='Санкт-Петербург';
 searchPhotos(i);
}
document.getElementById('spb-photo-search').addEventListener('click',()=>searchPhotos(selected,true));
photoParticipant.addEventListener('input',()=>{const p=places[selected]||places[0],entry=photoCache.get(photoCacheKey(p));if(entry)renderPhotoCache(entry)});
photoLicensed.addEventListener('change',()=>{const p=places[selected]||places[0],entry=photoCache.get(photoCacheKey(p));if(entry)renderPhotoCache(entry)});
[photoKeywords,photoLocation].forEach(input=>input.addEventListener('input',()=>{
 if(!photoLive.checked)return;
 clearTimeout(liveSearchTimer);liveSearchTimer=setTimeout(()=>searchPhotos(selected,true),550);
}));
photoLive.addEventListener('change',()=>{
 if(photoLive.checked){clearTimeout(liveSearchTimer);liveSearchTimer=setTimeout(()=>searchPhotos(selected,true),150);}
});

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
  open.href=source.url;open.textContent='Открыть панораму на 360Cities ↗';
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
   const link=document.createElement('a');link.href=source.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Открыть панораму на 360Cities ↗';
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
function selectPlace(i){selected=(i+places.length)%places.length;const p=places[selected];document.getElementById('spb-name').textContent=p.name;document.getElementById('spb-category').textContent=p.cat;document.getElementById('spb-description').textContent=p.desc;document.querySelectorAll('[data-place]').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===selected)));if(markers[selected]){const [x,z]=p.pos;target.set(x,0,z)}showMedia(selected);if(document.getElementById('spb-map').classList.contains('spb-panorama-active'))setViewMode('panorama')}
let target=null;
document.querySelectorAll('[data-place]').forEach(b=>b.addEventListener('click',()=>selectPlace(Number(b.dataset.place))));
document.getElementById('spb-home').addEventListener('click',()=>{zoom=1;target.set(0,0,0);camera.position.set(20,22,27);camera.lookAt(0,0,0)});
document.getElementById('spb-rotate').addEventListener('click',e=>{autoRotate=!autoRotate;e.currentTarget.textContent=autoRotate?'Вращение: вкл.':'Вращение: выкл.';e.currentTarget.setAttribute('aria-pressed',String(autoRotate))});
document.getElementById('spb-quality').addEventListener('click',e=>{quality=(quality+1)%3;e.currentTarget.textContent=['Графика: высокая','Графика: сбалансированная','Графика: совместимость'][quality];if(renderer){renderer.setPixelRatio([1,.7,.5][quality]);renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)}});
try{
 if(!window.WebGLRenderingContext)throw new Error('WebGL unavailable');
 THREE=await import('https://cdn.jsdelivr.net/npm/three@0.124.0/build/three.module.js');
 goldMat=material(0xc8a45c);
 renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power',precision:'mediump'});
 renderer.setPixelRatio(.7);renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
 scene=new THREE.Scene();scene.background=new THREE.Color(0xa9c5d0);scene.fog=new THREE.Fog(0xa9c5d0,38,85);
 camera=new THREE.PerspectiveCamera(42,canvas.clientWidth/canvas.clientHeight,.1,130);camera.position.set(20,22,27);camera.lookAt(0,0,0);target=new THREE.Vector3(0,0,0);raycaster=new THREE.Raycaster();pointer=new THREE.Vector2();
 scene.add(new THREE.HemisphereLight(0xf4f5e8,0x59616a,1.65));const sun=new THREE.DirectionalLight(0xffedcf,1.2);sun.position.set(-15,28,12);scene.add(sun);
 makeCity();
 let last=0;function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(autoRotate&&!drag)city.rotation.y+=dt*.035;city.rotation.y+=(rot-city.rotation.y)*.035;for(let i=0;i<markers.length;i++){if(markers[i])markers[i].halo.material.color.setHex(i===selected?0xffd36d:0x8e9b91);if(markers[i])markers[i].halo.scale.setScalar(i===selected?1.22:0.72)}const desired=new THREE.Vector3(target.x+20*zoom,22*zoom,target.z+27*zoom);camera.position.lerp(desired,.035);camera.lookAt(target);renderer.render(scene,camera)}requestAnimationFrame(frame);
 const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};window.addEventListener('resize',resize,{passive:true});
 canvas.addEventListener('pointerdown',e=>{drag=true;pointerMoved=false;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>4)pointerMoved=true;rot+=dx*.006;target.z+=dy*.025;lastX=e.clientX;lastY=e.clientY});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>canvas.addEventListener(ev,()=>drag=false));
 canvas.addEventListener('click',e=>{if(pointerMoved){pointerMoved=false;return;}const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;pointer.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);city.updateMatrixWorld(true);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(pickTargets,false)[0];if(hit)selectPlace(hit.object.userData.placeIndex);});
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.55,Math.min(1.8,zoom+e.deltaY*.001));},{passive:false});
 canvas.addEventListener('dblclick',()=>{zoom=1;target.set(0,0,0)});
 selectPlace(0);setStatus(apiConnected?'СЕРВЕР ПОДКЛЮЧЁН · API · WebGL':(WORLD3D_API?'API НЕДОСТУПЕН · ЛОКАЛЬНЫЙ КАТАЛОГ · WebGL':'API НЕ НАСТРОЕН · ЛОКАЛЬНЫЙ КАТАЛОГ · WebGL'));
}catch(err){console.warn('3D city map fallback:',err);canvas.style.display='none';const f=document.createElement('div');f.style.cssText='position:absolute;inset:0;background:linear-gradient(160deg,#a8c4ce 0 42%,#6399aa 42% 52%,#d1c9b8 52%);display:grid;place-items:center;color:#172c3b;text-align:center;padding:24px';f.innerHTML='<div><strong style="font-size:1.5rem">Санкт-Петербург</strong><p>WebGL недоступен в этом браузере.<br>Список достопримечательностей ниже остаётся доступен.</p></div>';document.getElementById('spb-map').prepend(f);setStatus('Режим совместимости · без 3D')}
</script>
