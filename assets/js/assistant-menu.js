(function(){
"use strict";
const spaces=[
{id:"public",icon:"⌖",name:"Public Space",desc:"Исследование общественной среды и городских объектов",sections:[
{id:"research",name:"Исследования и среда",desc:"Места, объекты, наблюдения и сравнения",tools:[["Общественные пространства","/workspace/"],["Объекты и инфраструктура","/workspace/"],["Сравнение территорий","/workspace/"]]},
{id:"proposals",name:"Предложения и проекты",desc:"Идеи улучшения, сценарии и результаты",tools:[["Проекты улучшения","/workspace/"],["Предложения и обсуждения","/workspace/"]]}]},
{id:"city",icon:"⌂",name:"City Architecture",desc:"Карты, сканирование, реконструкция и проектирование",sections:[
{id:"maps",name:"Карты и территории",desc:"Городские карты, маршруты и спутниковый слой",tools:[["Глобус Земли · карты городов · карта неба","/cartography/"],["Путешествия и города","/travel/"],["Городской гид","/walks-module/"],["Карты и маршруты","/walks-module/"]]},
{id:"models",name:"Модели и реконструкция",desc:"Сканирование, 2.5D/3D, проектирование и экспорт",tools:[["Музеи и панорамы","/museums/"],["Архитектурные проекты","/projects/"]]}]},
{id:"hobbies",icon:"✿",name:"Interests / Hobbies",desc:"Личные интересы, коллекции, материалы и проекты",sections:[
{id:"collections",name:"Коллекции и материалы",desc:"Личные собрания, книги и тематические подборки",tools:[["Книжный мир","/books/"],["Документы и материалы","/documents/"]]},
{id:"projects",name:"Личные проекты",desc:"Заметки, задачи и авторские истории",tools:[["Задачи","/tasks/"],["Журналистика и истории","/journalism/"],["Календарь","/events/"]]}]},
{id:"media",icon:"♫",name:"Media Player",desc:"Локальная медиатека и воспроизведение",sections:[
{id:"library",name:"Медиатека",desc:"Фотографии, видео, аудио и семейный архив",tools:[["Семейный альбом · фото и видео","/media/"],["Семейная доска и карта","/family-board/"],["Поколения","/generations/"]]},
{id:"playback",name:"Воспроизведение",desc:"Музыка, аудиоистории и городские маршруты",tools:[["Музыкальная комната","/music/"],["Аудиогид","/walks-module/"]]}]},
{id:"art",icon:"✧",name:"Art Space",desc:"Создание, изучение, сохранение и показ творчества",sections:[
{id:"gallery",name:"Галерея и коллекции",desc:"Произведения, авторы, выставки и подборки",tools:[["Art Space","/ira-art/"],["Музеи и искусство","/museums/"]]},
{id:"atelier",name:"Мастерская",desc:"Творческие проекты, материалы и публикации",tools:[["Творческие проекты","/projects/"],["Книги и истории","/books/"]]}]},
{id:"family",icon:"♡",name:"Семья и память",desc:"Общее семейное пространство KOMAROVA_CORE",sections:[
{id:"family-archive",name:"Семейный архив",desc:"Поколения, документы, памятные даты",tools:[["Семейный альбом · фото и видео","/media/"],["Семейная история","/family-board/"],["Поколения","/generations/"],["Документы","/documents/"],["Календарь","/events/"]]},
{id:"management",name:"Облако и управление",desc:"Хранилища и личные настройки",tools:[["Облачные хранилища","/media/#archive-storage"],["Настройки","/settings/"],["Личный кабинет","/account/"],["Telegram","/telegram/"]]}]}
];
function init(){
const drawer=document.querySelector("[data-kc-menu-drawer]"),toggle=document.querySelector("[data-kc-menu-toggle]"),backdrop=document.querySelector("[data-kc-menu-backdrop]");
if(!drawer||!toggle||!backdrop||drawer.dataset.controllerReady==="true")return;
drawer.dataset.controllerReady="true";
const one=s=>drawer.querySelector(s),screens=[...drawer.querySelectorAll("[data-kc-nav-screen]")],indicators=[...drawer.querySelectorAll("[data-kc-step-indicator]")];
const spacesRoot=one("[data-kc-nav-spaces]"),sectionsRoot=one("[data-kc-nav-sections]"),toolsRoot=one("[data-kc-nav-tools]");
let selectedSpace=null,selectedSection=null,previousFocus=null;
const base=document.documentElement.dataset.baseurl||"";
const go=(path)=>{location.href=base+path;};
function card(parent,{icon="›",name,desc="",action}){const b=document.createElement("button");b.type="button";b.className="kc-nav-card";const i=document.createElement("span");i.className="kc-nav-card-icon";i.textContent=icon;const copy=document.createElement("span");copy.className="kc-nav-card-copy";const strong=document.createElement("strong");strong.textContent=name;copy.append(strong);if(desc){const small=document.createElement("small");small.textContent=desc;copy.append(small);}const arrow=document.createElement("span");arrow.className="kc-nav-card-arrow";arrow.textContent="›";b.append(i,copy,arrow);b.addEventListener("click",action);parent.append(b);}
function show(step){screens.forEach(s=>{const active=s.dataset.kcNavScreen===String(step);s.hidden=!active;s.classList.toggle("is-active",active);});indicators.forEach(el=>{const active=el.dataset.kcStepIndicator===String(step);el.classList.toggle("is-current",active);el.classList.toggle("is-done",Number(el.dataset.kcStepIndicator)<step);});drawer.dataset.navStep=String(step);}
spaces.forEach(space=>card(spacesRoot,{icon:space.icon,name:space.name,desc:space.desc,action:()=>{selectedSpace=space;one("[data-kc-nav-space-title]").textContent=space.name;one("[data-kc-nav-space-description]").textContent=space.desc;sectionsRoot.replaceChildren();space.sections.forEach(section=>card(sectionsRoot,{name:section.name,desc:section.desc,action:()=>{selectedSection=section;one("[data-kc-nav-section-title]").textContent=section.name;one("[data-kc-nav-section-description]").textContent=section.desc;toolsRoot.replaceChildren();section.tools.forEach(([name,path])=>card(toolsRoot,{name,desc:"Открыть рабочий инструмент",action:()=>go(path)}));show(3);}}));show(2);}}));
drawer.querySelectorAll("[data-kc-nav-back]").forEach(b=>b.addEventListener("click",()=>show(Number(b.dataset.kcNavBack))));
function setOpen(value){if(!value){drawer.classList.remove("is-dragged");drawer.style.removeProperty("--kc-drag-x");drawer.style.removeProperty("--kc-drag-y");one(".kc-menu-head")?.classList.remove("is-dragging");drawer.setAttribute("inert","");}else{drawer.removeAttribute("inert");}drawer.classList.toggle("is-open",value);drawer.setAttribute("aria-hidden",String(!value));toggle.setAttribute("aria-expanded",String(value));document.body.classList.toggle("kc-menu-open",value);if(value){previousFocus=document.activeElement;show(1);toggle.setAttribute("aria-expanded","true");drawer.querySelector("[data-kc-nav-spaces] button")?.focus();}else if(previousFocus?.focus)previousFocus.focus();}
toggle.addEventListener("click",()=>setOpen(!drawer.classList.contains("is-open")));
drawer.querySelector("[data-kc-menu-close]")?.addEventListener("click",()=>setOpen(false));
backdrop.addEventListener("click",()=>setOpen(false));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&drawer.classList.contains("is-open"))setOpen(false);});
const dragHandle=one(".kc-menu-head");
if(dragHandle){
let drag=null;
dragHandle.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"||e.button!==0||e.target.closest("button,a,input,select"))return;if(!drawer.classList.contains("is-open"))return;const rect=drawer.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,left:rect.left,top:rect.top};drawer.classList.add("is-dragged");dragHandle.setPointerCapture(e.pointerId);dragHandle.classList.add("is-dragging");});
dragHandle.addEventListener("pointermove",e=>{if(!drag)return;const rect=drawer.getBoundingClientRect();const left=Math.max(0,Math.min(window.innerWidth-rect.width,drag.left+e.clientX-drag.x));const top=Math.max(0,Math.min(window.innerHeight-Math.min(rect.height,window.innerHeight),drag.top+e.clientY-drag.y));drawer.style.setProperty("--kc-drag-x",left+"px");drawer.style.setProperty("--kc-drag-y",top+"px");});
const stopDrag=e=>{if(!drag)return;drag=null;dragHandle.classList.remove("is-dragging");if(dragHandle.hasPointerCapture(e.pointerId))dragHandle.releasePointerCapture(e.pointerId);};
dragHandle.addEventListener("pointerup",stopDrag);dragHandle.addEventListener("pointercancel",stopDrag);
}

}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();