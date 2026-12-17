(() => {
"use strict";
const gallery=document.querySelector(".archive-gallery");
if(!gallery)return;
const controls=gallery.parentElement;
const photos=(gallery.dataset.galleryPhotos||"").split("|").filter(Boolean);
const frames=[...gallery.querySelectorAll("[data-archive-frame]")];
const book=gallery.querySelector(".archive-book-spread");
const caption=gallery.querySelector("[data-archive-book-caption]");
const status=gallery.querySelector("[data-archive-gallery-status]");
const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const stage=gallery.querySelector(".archive-gallery-stage");
let position=0,timer=null;
const paint=(step=0)=>{
if(!photos.length||frames.length!==3)return;
position=(position+step+photos.length)%photos.length;
const indexes=[position,(position+1)%photos.length,(position+2)%photos.length];
const update=()=>{
frames.forEach((img,i)=>{img.src=photos[indexes[i]];img.alt=["Семейный портрет","Семейная история","Память поколений"][i];});
if(caption)caption.textContent="Страница "+String(indexes[2]+1).padStart(2,"0")+" · семейная коллекция";
if(status)status.textContent="Кадры "+(indexes[0]+1)+"–"+(indexes[2]+1)+" из "+photos.length;
};
if(book&&!reduce&&step!==0){book.classList.add("is-turning");window.setTimeout(()=>{update();book.classList.remove("is-turning");},360);}else update();
};
const toggle=controls.querySelector("[data-archive-gallery-toggle]");
const stop=()=>{if(timer!==null)window.clearInterval(timer);timer=null;if(toggle){toggle.textContent="▶ Слайдшоу";toggle.setAttribute("aria-pressed","false");}};
const start=()=>{if(reduce||timer!==null)return;if(toggle){toggle.textContent="Ⅱ Пауза";toggle.setAttribute("aria-pressed","true");}timer=window.setInterval(()=>paint(1),6500);};
controls.querySelectorAll("[data-archive-gallery-prev]").forEach(button=>button.addEventListener("click",()=>paint(-1)));
controls.querySelectorAll("[data-archive-gallery-next]").forEach(button=>button.addEventListener("click",()=>paint(1)));
if(toggle)toggle.addEventListener("click",()=>timer===null?start():stop());
if(stage&&!reduce){
stage.setAttribute("data-kc-media-engine","2.5d");
let startX=0,startY=0;
stage.addEventListener("pointermove",event=>{if(event.pointerType!=="mouse")return;const rect=stage.getBoundingClientRect();const x=(event.clientX-rect.left)/Math.max(1,rect.width)-.5;const y=(event.clientY-rect.top)/Math.max(1,rect.height)-.5;stage.style.setProperty("--kc-media-tilt-x",(y*-2.5).toFixed(2)+"deg");stage.style.setProperty("--kc-media-tilt-y",(x*3.2).toFixed(2)+"deg");});
stage.addEventListener("pointerleave",()=>{stage.style.setProperty("--kc-media-tilt-x","0deg");stage.style.setProperty("--kc-media-tilt-y","0deg");});
stage.addEventListener("pointerdown",event=>{if(event.pointerType==="touch"){startX=event.clientX;startY=event.clientY;}});
stage.addEventListener("pointerup",event=>{if(event.pointerType!=="touch")return;const dx=event.clientX-startX,dy=event.clientY-startY;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.2)paint(dx<0?1:-1);});
}
const viewer=controls.querySelector("[data-archive-open-viewer]");
if(viewer)viewer.addEventListener("click",()=>{const base=document.documentElement.dataset.baseurl||"";location.assign(base+"/media-player/#local-media-workspace");});
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(!reduce)start();});
window.addEventListener("pagehide",stop);
paint(0);
if(!reduce)start();
})();