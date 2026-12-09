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
<script>
(() => {
"use strict";
const $=id=>document.getElementById(id);
const cities={"Пекин":[39.9042,116.4074],"Венеция":[45.4408,12.3155],"Москва":[55.7558,37.6173],"Санкт-Петербург":[59.9398,30.3146],"Владивосток":[43.1155,131.8855],"Тбилиси":[41.7151,44.8271],"Кронштадт":[59.98926,29.76240]};
const stops=[["Дворцовая площадь",59.9398,30.3146],["Эрмитаж",59.9400,30.3133],["Адмиралтейство",59.9375,30.3086],["Исаакиевский собор",59.9340,30.3060],["Казанский собор",59.9343,30.3247],["Спас на Крови",59.9400,30.3286],["Петропавловская крепость",59.9500,30.3167],["Стрелка Васильевского острова",59.9445,30.3061],["Летний сад",59.9444,30.3377],["Мариинский театр",59.9250,30.2989],["Аничков мост",59.9342,30.3350]];
const params=new URLSearchParams(location.search),read=(key)=>params.has(key)?Number(params.get(key)):NaN;
if(params.has("city")&&cities[params.get("city")])$("real-map-city").value=params.get("city");
const initial=cities[$("real-map-city").value]||cities["Санкт-Петербург"],initialLat=read("lat"),initialLon=read("lon"),initialZoom=read("zoom");
const lat=Number.isFinite(initialLat)&&Math.abs(initialLat)<=90?initialLat:initial[0],lon=Number.isFinite(initialLon)&&Math.abs(initialLon)<=180?initialLon:initial[1],zoom=Number.isFinite(initialZoom)?Math.min(19,Math.max(2,initialZoom)):15;
if(!window.L){$("real-map-status").textContent="Карта не загрузилась. Проверь подключение к интернету.";return;}
const map=L.map("real-map",{zoomControl:true,scrollWheelZoom:true}).setView([lat,lon],zoom);
const osm=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
const satellite=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Tiles © Esri"});
osm.addTo(map);
const marker=L.marker([lat,lon],{draggable:true}).addTo(map).bindPopup("Выбранная точка");
const route=L.polyline(stops.map(s=>[s[1],s[2]]),{color:"#8066a0",weight:5,opacity:.8});
const datum=L.circleMarker([59.98926,29.76240],{radius:10,color:"#fff",weight:3,fillColor:"#bd9252",fillOpacity:1}).addTo(map).bindPopup("<strong>Нуль Кронштадтского футштока</strong><br>БСВ-77 · 0,000 м<br>Постоянный высотный эталон, не начало маршрута и не текущий уровень воды.");
stops.forEach((s,i)=>{const m=L.circleMarker([s[1],s[2]],{radius:7,color:"#fff",weight:2,fillColor:"#8066a0",fillOpacity:1}).bindPopup("<strong>"+s[0]+"</strong><br>"+s[1].toFixed(5)+", "+s[2].toFixed(5)).addTo(map);const b=document.createElement("button");b.type="button";b.textContent=(i+1)+". "+s[0];b.addEventListener("click",()=>{map.flyTo([s[1],s[2]],18,{duration:.7});m.openPopup();sync([s[1],s[2]]);});$("real-map-points").append(b);});
function sync(coords){$("real-map-lat").value=coords[0].toFixed(6);$("real-map-lon").value=coords[1].toFixed(6);$("real-map-zoom").value=map.getZoom();}
function go(){const a=Number($("real-map-lat").value),b=Number($("real-map-lon").value),z=Math.min(19,Math.max(2,Number($("real-map-zoom").value)||15));if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a)>90||Math.abs(b)>180){$("real-map-status").textContent="Проверь координаты: широта от −90 до 90, долгота от −180 до 180.";return;}map.flyTo([a,b],z,{duration:.8});marker.setLatLng([a,b]).bindPopup("Точка "+a.toFixed(6)+", "+b.toFixed(6));$("real-map-status").textContent="Карта приближена к координатам "+a.toFixed(6)+", "+b.toFixed(6)+". Масштаб "+z+".";sync([a,b]);}
$("real-map-go").addEventListener("click",go);
$("real-map-city").addEventListener("change",()=>{const p=cities[$("real-map-city").value];$("real-map-lat").value=p[0];$("real-map-lon").value=p[1];$("real-map-zoom").value=13;go();});
$("real-map-layer").addEventListener("click",()=>{const active=map.hasLayer(satellite);if(active){map.removeLayer(satellite);osm.addTo(map);$("real-map-layer").textContent="Спутник";$("real-map-layer").setAttribute("aria-pressed","false");}else{map.removeLayer(osm);satellite.addTo(map);$("real-map-layer").textContent="Схема";$("real-map-layer").setAttribute("aria-pressed","true");}});
$("real-map-route").addEventListener("click",()=>{const active=map.hasLayer(route);if(active){map.removeLayer(route);$("real-map-route").setAttribute("aria-pressed","false");$("real-map-status").textContent="Линия маршрута скрыта.";}else{route.addTo(map);map.fitBounds(route.getBounds(),{padding:[24,24]});$("real-map-route").setAttribute("aria-pressed","true");$("real-map-status").textContent="Показана последовательность 11 остановок исторического центра Петербурга. Линия соединяет точки и не является дорожной навигацией."; }});
$("real-map-reset").addEventListener("click",()=>{map.setView([59.9398,30.3146],15);sync([59.9398,30.3146]);});
$("real-map-datum").addEventListener("click",()=>{map.flyTo([59.98926,29.76240],17,{duration:.8});datum.openPopup();sync([59.98926,29.76240]);$("real-map-status").textContent="Показан постоянный нуль Кронштадтского футштока · БСВ-77 · 0,000 м. Он не включён в пешеходный маршрут.";});
$("real-map-gps").addEventListener("click",()=>{if(!navigator.geolocation){$("real-map-status").textContent="Геолокация не поддерживается.";return;}$("real-map-status").textContent="Ожидаем разрешение на местоположение…";navigator.geolocation.getCurrentPosition(p=>{const c=[p.coords.latitude,p.coords.longitude];map.flyTo(c,17,{duration:.8});marker.setLatLng(c).bindPopup("Вы здесь").openPopup();sync(c);$("real-map-status").textContent="Показано ваше текущее местоположение. Координаты не сохраняются.";},e=>{$("real-map-status").textContent=e.code===1?"Доступ к геолокации не разрешён.":"Не удалось получить координаты.";},{enableHighAccuracy:true,timeout:12000,maximumAge:30000});});
map.on("click",e=>{marker.setLatLng(e.latlng).bindPopup("Выбранная точка").openPopup();sync([e.latlng.lat,e.latlng.lng]);$("real-map-status").textContent="Точка выбрана на карте.";});
marker.on("dragend",e=>sync([e.target.getLatLng().lat,e.target.getLatLng().lng]));
map.on("zoomend",()=>$("real-map-zoom").value=map.getZoom());
sync([lat,lon]);$("real-map-status").textContent="Карта готова · "+$("real-map-city").value+" · "+lat.toFixed(5)+", "+lon.toFixed(5);
})();
</script>
