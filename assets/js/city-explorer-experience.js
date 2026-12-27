(() => {
"use strict";
const root=document.getElementById("spb-app");
const map=document.getElementById("spb-map");
const view=document.getElementById("spb-panorama-view");
const source=document.getElementById("spb-place-photo");
const status=document.getElementById("spb-status");
if(!root||!map||!view||root.dataset.cityExplorerReady==="true")return;
root.dataset.cityExplorerReady="true";
const style=document.createElement("style");
style.textContent="#spb-panorama-view .spb-city-explorer{position:absolute;inset:0;display:flex;flex-direction:column;background:#172b3b;color:#f8f4fb}#spb-panorama-view .spb-city-toolbar{position:relative;z-index:3;display:flex;flex-wrap:wrap;gap:8px;padding:12px;background:rgba(23,43,59,.94)}#spb-panorama-view .spb-city-toolbar button,#spb-panorama-view .spb-city-toolbar label{border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:9px 13px;background:#f8f4fb;color:#30263b;font:inherit;font-size:.82rem;cursor:pointer}#spb-panorama-view .spb-city-toolbar button[aria-pressed=true]{background:#d7b878;color:#241934}#spb-panorama-view .spb-city-toolbar input{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}#spb-panorama-view .spb-city-stage{position:relative;flex:1;min-height:260px;overflow:hidden;background:radial-gradient(ellipse at center,#607b88,#172b3b 78%);touch-action:pan-y}#spb-panorama-view .spb-city-stage img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;user-select:none;-webkit-user-drag:none}#spb-panorama-view #spb-city-2d{transform:scale(1.08);transition:transform .12s ease-out}#spb-panorama-view #spb-city-pano{width:200%;max-width:none;object-fit:cover;object-position:center;cursor:grab}#spb-panorama-view .spb-city-hint{position:absolute;z-index:2;left:12px;right:12px;bottom:12px;padding:9px 12px;border-radius:8px;background:rgba(23,43,59,.82);color:#fff;font-size:.78rem;line-height:1.45;pointer-events:none}#spb-panorama-view .spb-city-stage[hidden],#spb-panorama-view .spb-city-stage img[hidden]{display:none!important}#spb-panorama-view .spb-city-stage .spb-city-empty{position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center;color:#f8f4fb;line-height:1.6}#spb-panorama-view .spb-city-stage .spb-city-empty[hidden]{display:none!important}@media(max-width:650px){#spb-panorama-view .spb-city-toolbar{gap:6px;padding:9px}#spb-panorama-view .spb-city-toolbar button,#spb-panorama-view .spb-city-toolbar label{flex:1;text-align:center;padding:10px 8px;font-size:.74rem}}";
document.head.append(style);
const shell=document.createElement("section");
shell.className="spb-city-explorer";
shell.setAttribute("aria-label","Встроенный обзор CITY EXPLORER");
shell.innerHTML='<div class="spb-city-toolbar"><button type="button" data-city-explorer-mode="2.5d" aria-pressed="true">2.5D-обзор</button><button type="button" data-city-explorer-mode="360" aria-pressed="false">360°-панорама</button><button type="button" data-city-explorer-mode="map" aria-pressed="false">Вернуться к карте</button><label>Фото места<input type="file" accept="image/*" data-city-photo></label><label>Панорама 360°<input type="file" accept="image/*" data-city-panorama></label></div><div class="spb-city-stage" data-city-stage="2.5d"><img id="spb-city-2d" alt="Локальная фотография выбранной достопримечательности" draggable="false"><div class="spb-city-empty" data-city-empty="2.5d">Выберите место на карте или добавьте фотографию из устройства. Фото берётся из локальной коллекции KOMAROVA_CORE.</div><div class="spb-city-hint">2.5D · перемещайте указатель или палец, чтобы осмотреть фотографию</div></div><div class="spb-city-stage" data-city-stage="360" hidden><img id="spb-city-pano" alt="Локальная панорама 360 градусов" draggable="false" hidden><div class="spb-city-empty" data-city-empty="360">Добавьте панорамный снимок 2:1 с устройства или разместите его в assets/spb/panoramas/. Перетаскивайте изображение по горизонтали для кругового обзора.</div><div class="spb-city-hint">360° · горизонтальный обзор локальной сферической панорамы</div></div></section>';
view.replaceChildren(shell);
const photo=document.getElementById("spb-city-2d");
const pano=document.getElementById("spb-city-pano");
const stage2d=shell.querySelector('[data-city-stage="2.5d"]');
const stage360=shell.querySelector('[data-city-stage="360"]');
const empty2d=shell.querySelector('[data-city-empty="2.5d"]');
const empty360=shell.querySelector('[data-city-empty="360"]');
let mode="2.5d";
let photoUrl="";
let panoUrl="";
let drag=null;
let panoOffset=0;
let photoOffsetX=0;
let photoOffsetY=0;
const setStatus=text=>{if(status)status.textContent=text;};
function syncPhoto(){if(photoUrl)return;const src=source&&source.getAttribute("src");if(src){photo.src=src;empty2d.hidden=true;}else{photo.removeAttribute("src");empty2d.hidden=false;}}
function setMode(next){mode=next;map.classList.toggle("spb-panorama-active",next!=="map");shell.querySelectorAll("[data-city-explorer-mode]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.cityExplorerMode===next)));[mapButton,twoDButton,panoButton].forEach((button,index)=>{if(button)button.setAttribute("aria-pressed",String((index===0&&next==="map")||(index===1&&next==="2.5d")||(index===2&&next==="360")));});stage2d.hidden=next!=="2.5d";stage360.hidden=next!=="360";if(next==="2.5d"){syncPhoto();setStatus("Встроенный 2.5D-обзор · локальная фотография");}else if(next==="360"){setStatus(panoUrl?"Локальная панорама 360° · перетаскивайте для обзора":"Добавьте локальный панорамный снимок 360°");}else{setStatus("Локальная 3D-карта готова · выберите место");}}
function releaseUrl(value){if(value)URL.revokeObjectURL(value);}
function setLocalPhoto(file){if(!file||!file.type.startsWith("image/"))return;releaseUrl(photoUrl);photoUrl=URL.createObjectURL(file);photo.src=photoUrl;empty2d.hidden=true;setMode("2.5d");setStatus("Фотография добавлена локально · сетевое подключение не требуется");}
function setLocalPanorama(file){if(!file||!file.type.startsWith("image/"))return;releaseUrl(panoUrl);panoUrl=URL.createObjectURL(file);pano.src=panoUrl;pano.hidden=false;empty360.hidden=true;panoOffset=0;pano.style.transform="translateX(0)";setMode("360");setStatus("Панорама загружена локально · перетаскивайте по горизонтали");}
shell.querySelector('[data-city-photo]').addEventListener("change",event=>setLocalPhoto(event.target.files&&event.target.files[0]));
shell.querySelector('[data-city-panorama]').addEventListener("change",event=>setLocalPanorama(event.target.files&&event.target.files[0]));
shell.querySelectorAll("[data-city-explorer-mode]").forEach(button=>button.addEventListener("click",()=>setMode(button.dataset.cityExplorerMode)));
const mapButton=document.getElementById("spb-view-map");
const twoDButton=document.getElementById("spb-view-2-5d");
const panoButton=document.getElementById("spb-view-panorama");
if(twoDButton)twoDButton.addEventListener("click",event=>{event.preventDefault();event.stopImmediatePropagation();setMode("2.5d");},true);
if(panoButton)panoButton.addEventListener("click",event=>{event.preventDefault();event.stopImmediatePropagation();setMode("360");},true);
if(mapButton)mapButton.addEventListener("click",()=>setMode("map"));
root.querySelectorAll("[data-place]").forEach(button=>button.addEventListener("click",()=>{window.setTimeout(()=>{if(!photoUrl)syncPhoto();},0);}));
if(source){new MutationObserver(()=>{if(!photoUrl)syncPhoto();}).observe(source,{attributes:true,attributeFilter:["src"]});source.addEventListener("load",()=>{if(!photoUrl)syncPhoto();});}
function pointerStart(event,target){if(target.hidden)return;drag={x:event.clientX,y:event.clientY,offset:target===pano?panoOffset:photoOffsetX,offsetY:photoOffsetY,target,pointerId:event.pointerId};target.setPointerCapture(event.pointerId);}
function pointerMove(event){if(!drag)return;const delta=event.clientX-drag.x;if(drag.target===pano){const max=Math.max(0,pano.clientWidth/2);panoOffset=Math.max(-max,Math.min(0,drag.offset+delta));pano.style.transform="translateX("+panoOffset+"px)";}else{photoOffsetX=Math.max(-36,Math.min(36,drag.offset+delta));photoOffsetY=Math.max(-22,Math.min(22,drag.offsetY+event.clientY-drag.y));photo.style.transform="translate3d("+photoOffsetX+"px,"+photoOffsetY+"px,0) scale(1.12)";}}
[pano,photo].forEach(target=>{target.addEventListener("pointerdown",event=>pointerStart(event,target));target.addEventListener("pointermove",pointerMove);["pointerup","pointercancel","lostpointercapture"].forEach(name=>target.addEventListener(name,()=>{drag=null;}));});
if(source)syncPhoto();
setMode("map");
window.addEventListener("pagehide",()=>{releaseUrl(photoUrl);releaseUrl(panoUrl);style.remove();},{once:true});
})();