(() => {
"use strict";
const root=document.querySelector(".archive-hero");
const gallery=document.querySelector(".archive-gallery");
if(!root||!gallery)return;
const $=(selector,scope=document)=>scope.querySelector(selector);
const drawer=$("[data-archive-drawer]",root);
const toggle=$("[data-archive-menu-toggle]",root);
const scrim=$("[data-archive-menu-scrim]",root);
const assistant=document.querySelector(".media-assistant-bar");
const assistantSlot=$("[data-archive-assistant-slot]",drawer);
const filesInput=document.getElementById("media-file-input");
const folderInput=document.getElementById("media-folder-input");
const mediaToolbar=document.querySelector(".media-toolbar");
const filesSlot=document.querySelector("[data-archive-files-slot]");
const folderSlot=document.querySelector("[data-archive-folder-slot]");
const folderTree=document.getElementById("media-folder-tree");
const folderTreeSlot=$("[data-archive-folder-tree-slot]",drawer);
const photoList=(gallery.dataset.galleryPhotos||"").split("|").filter(Boolean);
const frames=[...gallery.querySelectorAll("[data-archive-frame]")];
const book=$(".archive-book-spread");
const bookCaption=$("[data-archive-book-caption]");
const status=$("[data-archive-gallery-status]");
const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const stage=$(".archive-gallery-stage",gallery);
let position=0,timer=null;
if(stage){
stage.setAttribute("data-kc-media-engine","2.5d");
stage.setAttribute("aria-label","Интерактивная 2.5D-галерея: проведите пальцем для перелистывания");
if(!reduce){
let startX=0,startY=0;
stage.addEventListener("pointermove",event=>{
if(event.pointerType!=="mouse")return;
const rect=stage.getBoundingClientRect();
const x=(event.clientX-rect.left)/Math.max(1,rect.width)-.5;
const y=(event.clientY-rect.top)/Math.max(1,rect.height)-.5;
stage.style.setProperty("--kc-media-tilt-x",(y*-3.2).toFixed(2)+"deg");
stage.style.setProperty("--kc-media-tilt-y",(x*4.2).toFixed(2)+"deg");
});
const resetTilt=()=>{stage.style.setProperty("--kc-media-tilt-x","0deg");stage.style.setProperty("--kc-media-tilt-y","0deg");};
stage.addEventListener("pointerleave",resetTilt);
stage.addEventListener("pointerdown",event=>{if(event.pointerType==="touch"){startX=event.clientX;startY=event.clientY;}});
stage.addEventListener("pointerup",event=>{
if(event.pointerType!=="touch")return;
const dx=event.clientX-startX,dy=event.clientY-startY;
if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.2)paint(dx<0?1:-1);
});
stage.addEventListener("pointercancel",resetTilt);
}
}
const paint=(step=1)=>{
if(!photoList.length||frames.length!==3)return;
position=(position+step+photoList.length)%photoList.length;
const indices=[position,(position+1)%photoList.length,(position+2)%photoList.length];
const update=()=>{
frames.forEach((img,i)=>{img.src=photoList[indices[i]];img.alt=["Семейная фотография","Город и путешествие","Страница семейного альбома"][i];});
if(bookCaption)bookCaption.textContent="Страница "+String(indices[2]+1).padStart(2,"0")+" · семейная коллекция";
if(status)status.textContent="Кадры "+(indices[0]+1)+"–"+(indices[2]+1)+" из "+photoList.length;
};
if(book&&!reduce){book.classList.add("is-turning");window.setTimeout(()=>{update();book.classList.remove("is-turning");},360);}else update();
};
const stop=()=>{if(timer!==null)window.clearInterval(timer);timer=null;const b=$("[data-archive-gallery-toggle]");if(b){b.textContent="▶ Слайдшоу";b.setAttribute("aria-pressed","false");}};
const start=()=>{if(reduce||timer!==null)return;const b=$("[data-archive-gallery-toggle]");if(b){b.textContent="Ⅱ Пауза";b.setAttribute("aria-pressed","true");}timer=window.setInterval(()=>paint(1),6500);};
const closeMenu=()=>{drawer.hidden=true;scrim.hidden=true;toggle.setAttribute("aria-expanded","false");document.body.classList.remove("archive-menu-open");};
const openMenu=()=>{drawer.hidden=false;scrim.hidden=false;toggle.setAttribute("aria-expanded","true");document.body.classList.add("archive-menu-open");$("[data-archive-menu-close]",drawer).focus();};
toggle.addEventListener("click",()=>drawer.hidden?openMenu():closeMenu());
$("[data-archive-menu-close]",drawer).addEventListener("click",closeMenu);
scrim.addEventListener("click",closeMenu);
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!drawer.hidden)closeMenu();});
drawer.querySelectorAll("[data-archive-open]").forEach(link=>link.addEventListener("click",event=>{
const target=document.querySelector(link.getAttribute("href"));
if(!target)return;
event.preventDefault();
const details=target.closest("details");
if(details)details.open=true;
target.classList.add("is-archive-visible");
if(target.id==="media-platform-status")document.querySelector(".media-technical-details")?.classList.add("is-archive-visible");
closeMenu();
window.setTimeout(()=>target.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"}),30);
}));
if(assistant&&assistantSlot)assistantSlot.append(assistant);
if(folderTree&&folderTreeSlot)folderTreeSlot.append(folderTree);
if(mediaToolbar){
const fileLabel=mediaToolbar.querySelector('label[for="media-file-input"]');
const folderLabel=mediaToolbar.querySelector('label[for="media-folder-input"]');
const slideshow=document.getElementById("media-slideshow");
const fullscreen=document.getElementById("media-fullscreen");
if(fileLabel&&filesInput){filesSlot.append(fileLabel,filesInput);}
if(folderLabel&&folderInput){folderSlot.append(folderLabel,folderInput);}
if(slideshow)document.querySelector(".archive-player-gallery").append(slideshow);
if(fullscreen)document.querySelector(".archive-player-gallery").append(fullscreen);
mediaToolbar.hidden=true;
}
$("[data-archive-pick-files]",drawer).addEventListener("click",()=>filesInput?.click());
$("[data-archive-pick-folder]",drawer).addEventListener("click",()=>folderInput?.click());
$("[data-archive-open-viewer]").addEventListener("click",()=>{const section=document.getElementById("local-media-workspace");section.classList.add("is-archive-visible");section.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});});
[filesInput,folderInput].forEach(input=>input?.addEventListener("change",()=>{if(input.files&&input.files.length){const section=document.getElementById("local-media-workspace");section.classList.add("is-archive-visible");section.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});}}));
$("[data-archive-gallery-toggle]").addEventListener("click",()=>timer===null?start():stop());
document.querySelectorAll("[data-archive-gallery-prev]").forEach(b=>b.addEventListener("click",()=>paint(-1)));
document.querySelectorAll("[data-archive-gallery-next]").forEach(b=>b.addEventListener("click",()=>paint(1)));
const musicInput=document.getElementById("archive-music-file");
const music=$("[data-archive-music]");
musicInput.addEventListener("change",()=>{const file=musicInput.files&&musicInput.files[0];if(!file)return;if(music.dataset.objectUrl)URL.revokeObjectURL(music.dataset.objectUrl);const url=URL.createObjectURL(file);music.dataset.objectUrl=url;music.src=url;music.load();music.play().catch(()=>{});});
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
window.addEventListener("pagehide",()=>{stop();if(music.dataset.objectUrl)URL.revokeObjectURL(music.dataset.objectUrl);});
frames.forEach(img=>{img.style.filter="url(#archive-photo-sharpen) contrast(1.07) saturate(1.04)";});
if(reduce){const button=$("[data-archive-gallery-toggle]");button.textContent="▶ Слайдшоу";button.setAttribute("aria-pressed","false");}
paint(0);
if(!reduce)start();
})();