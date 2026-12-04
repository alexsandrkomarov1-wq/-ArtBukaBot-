(() => {
"use strict";
const base=(document.documentElement.dataset.baseurl||"").replace(/\/$/,"");
const makeButton=(label,icon,action)=>{const button=document.createElement("button");button.type="button";button.className="kc-city-drawer-item";button.textContent=icon+" "+label;button.addEventListener("click",action);return button;};
function enhanceGallery(){
const gallery=document.querySelector(".archive-gallery");
if(!gallery)return;
const labelButton=(button,label,icon)=>{if(button.dataset.kcLabeled==="true")return;button.dataset.kcLabeled="true";button.textContent=icon+" "+label;button.setAttribute("aria-label",label);button.classList.add("kc-gallery-nav-button");};
document.querySelectorAll("[data-archive-gallery-prev]").forEach(button=>labelButton(button,"Предыдущие фото","←"));
document.querySelectorAll("[data-archive-gallery-next]").forEach(button=>labelButton(button,"Следующие фото","→"));
const player=document.querySelector(".archive-player-gallery");
if(player){const pause=player.querySelector("[data-archive-gallery-toggle]");if(pause){pause.textContent=pause.getAttribute("aria-pressed")==="true"?"Ⅱ Пауза слайдшоу":"▶ Запустить слайдшоу";pause.setAttribute("aria-label","Запустить или остановить слайдшоу");}}
const heading=gallery.querySelector(".archive-gallery-heading");
if(heading&&!heading.querySelector("[data-kc-open-25d]")){const link=document.createElement("a");link.href=base+"/world-3d/";link.className="kc-gallery-25d-link";link.dataset.kcOpen25d="true";link.textContent="Открыть 2.5D-пространство ↗";link.setAttribute("aria-label","Перейти в интерактивное 2.5D-пространство");heading.append(link);}
const previous=document.getElementById("media-prev");
const next=document.getElementById("media-next");
const slideshow=document.getElementById("media-slideshow");
const fullscreen=document.getElementById("media-fullscreen");
if(previous){previous.textContent="← Предыдущее";previous.setAttribute("aria-label","Предыдущий материал");}
if(next){next.textContent="Следующее →";next.setAttribute("aria-label","Следующий материал");}
if(slideshow){slideshow.textContent="▶ Слайдшоу";slideshow.setAttribute("aria-label","Запустить или остановить слайдшоу");}
if(fullscreen){fullscreen.textContent="⛶ На весь экран";fullscreen.setAttribute("aria-label","Открыть просмотр на весь экран");}
}
function enhanceCity(){
const root=document.getElementById("spb-app");
const shell=document.querySelector("#spb-panorama-view .spb-city-explorer");
if(!root||!shell||shell.dataset.kcUxReady==="true")return;
shell.dataset.kcUxReady="true";
const stage=shell.querySelector('[data-city-stage="2.5d"]');
const photo=document.getElementById("spb-city-2d");
if(!stage||!photo)return;
const info=document.createElement("aside");
info.id="object_info";
info.className="kc-object-info";
info.setAttribute("aria-live","polite");
info.innerHTML='<div class="kc-object-info-copy"><small data-kc-info-category></small><h2 data-kc-info-title></h2><p data-kc-info-description></p></div><button type="button" data-kc-info-toggle aria-expanded="true">Скрыть текст</button>';
stage.append(info);
const category=document.getElementById("spb-category");
const title=document.getElementById("spb-name");
const description=document.getElementById("spb-description");
const copy=()=>{info.querySelector("[data-kc-info-category]").textContent=category?.textContent||"ГОРОД И ИСКУССТВО";info.querySelector("[data-kc-info-title]").textContent=title?.textContent||"Выбранный объект";info.querySelector("[data-kc-info-description]").textContent=description?.textContent||"Описание появится после выбора объекта.";};
[category,title,description].filter(Boolean).forEach(node=>new MutationObserver(copy).observe(node,{childList:true,characterData:true,subtree:true}));
copy();
const toggle=info.querySelector("[data-kc-info-toggle]");
toggle.addEventListener("click",()=>{const collapsed=info.classList.toggle("is-collapsed");toggle.textContent=collapsed?"Показать текст":"Скрыть текст";toggle.setAttribute("aria-expanded",String(!collapsed));});
const toolbar=shell.querySelector(".spb-city-toolbar");
const places=[...root.querySelectorAll(".spb-places [data-place]")];
if(toolbar&&places.length){
const toggleDrawer=document.createElement("button");
toggleDrawer.type="button";
toggleDrawer.className="kc-city-edge-toggle";
toggleDrawer.textContent="☷ Места";
toggleDrawer.setAttribute("aria-expanded","false");
toggleDrawer.setAttribute("aria-controls","kc-city-place-drawer");
const drawer=document.createElement("aside");
drawer.id="kc-city-place-drawer";
drawer.className="kc-city-place-drawer";
drawer.hidden=true;
drawer.setAttribute("aria-label","Выбор достопримечательности");
const head=document.createElement("div");
head.className="kc-city-drawer-head";
const heading=document.createElement("strong");
heading.textContent="Выбрать место";
const close=document.createElement("button");
close.type="button";
close.textContent="Закрыть";
close.setAttribute("aria-label","Закрыть список мест");
head.append(heading,close);
drawer.append(head);
places.forEach(source=>{const label=source.querySelector("b")?.textContent||"Место";drawer.append(makeButton(label,"⌖",()=>{source.click();drawer.hidden=true;toggleDrawer.setAttribute("aria-expanded","false");}));});
const closeDrawer=()=>{drawer.hidden=true;toggleDrawer.setAttribute("aria-expanded","false");};
toggleDrawer.addEventListener("click",()=>{drawer.hidden=!drawer.hidden;toggleDrawer.setAttribute("aria-expanded",String(!drawer.hidden));});
close.addEventListener("click",closeDrawer);
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeDrawer();});
shell.append(toggleDrawer,drawer);
}
const fit=()=>{if(!photo.naturalWidth||!photo.naturalHeight)return;const ratio=photo.naturalWidth/photo.naturalHeight;stage.style.setProperty("--kc-frame-ratio",String(ratio));stage.dataset.frameRatio=String(ratio);};
photo.addEventListener("load",fit);
if(photo.complete)fit();
const observer=new MutationObserver(()=>{if(photo.complete)fit();});
observer.observe(photo,{attributes:true,attributeFilter:["src"]});
}
function start(){enhanceGallery();enhanceCity();const observer=new MutationObserver(()=>enhanceCity());observer.observe(document.body,{childList:true,subtree:true});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();