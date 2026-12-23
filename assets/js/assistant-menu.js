(function(){
"use strict";
// Release marker: validate the unified 1.2.18 companion catalog, multilingual voice routing, locale switching and multilingual live updater.
const spaces=[
{id:"home",icon:"⌂",name:"Мой мир",desc:"Главный экран и быстрые переходы",sections:[{id:"start",name:"Главная",desc:"Домашний экран и рабочие панели",tools:[["Мой мир","/"],["Рабочее пространство","/workspace/"]]}]},
{id:"family",icon:"♡",name:"Наша память",desc:"Семейный альбом, фотографии, памятные даты и истории",sections:[{id:"memories",name:"Альбом и воспоминания",desc:"Фотографии, семейная история и поколения",tools:[["Семейный альбом","/media/"],["Семейная история","/family-board/"],["Поколения","/generations/"]]},{id:"dates",name:"Семейные даты",desc:"Памятные дни и общие планы",tools:[["Семейный календарь","/events/"],["Семейная карта","/family-board/#fb-map-panel"]]}]},
{id:"travel",icon:"⌖",name:"Прогулки с Ирой",desc:"Города, архитектура и аудиогиды",sections:[{id:"trips",name:"Городские прогулки",desc:"Маршруты, архитектура и открытия",tools:[["Путешествия","/travel/"],["Архитектура городов","/world-3d/"],["Картография","/cartography/"],["Аудиогиды","/walks-module/"]]},{id:"places",name:"Места и экскурсии",desc:"Культура, музеи и прогулки",tools:[["Музеи и искусство","/museums/"],["Пешеходные маршруты","/walk/"],["Обсерватория","/observatory/"]]}]},
{id:"books",icon:"◈",name:"Книжный клуб на двоих",desc:"Читаем, слушаем и обсуждаем истории",sections:[{id:"reading",name:"Книжный мир",desc:"Электронная библиотека и личная полка",tools:[["Книжный мир","/books/"],["Книжные заметки","/books/#book-world-shelf"]]},{id:"writing",name:"Истории и записи",desc:"Тексты и документы",tools:[["Журналистика и истории","/journalism/"],["Документы","/documents/"]]}]},
{id:"creative",icon:"✎",name:"Творчество",desc:"Рисование, проекты и галерея",sections:[{id:"atelier",name:"Творческая мастерская",desc:"Создание и сохранение работ",tools:[["Творческая мастерская","/ira-art/"],["Художественная галерея","/art-gallery/"],["Проекты","/projects/"]]}]},
{id:"media",icon:"▣",name:"Медиатека",desc:"Фото, видео и семейный архив",sections:[{id:"photo-video",name:"Фото и видео",desc:"Семейные материалы и просмотр",tools:[["Семейный альбом","/media/"],["Медиаплеер","/media-player/"]]},{id:"archive",name:"Облачный архив",desc:"Подключаемые владельцем папки",tools:[["Google Drive и папки","/media/#archive-storage"]]}]},
{id:"music",icon:"♫",name:"Музыка и аудиогиды",desc:"Музыка, чтение вслух и прогулки со звуком",sections:[{id:"sound",name:"Музыкальная комната",desc:"Звук и аудиоматериалы",tools:[["Музыка","/music/"],["Аудиокниги","/books/"],["Аудиогиды","/walks-module/"],["Telegram","/telegram/"]]}]},
{id:"wellbeing",icon:"♡",name:"Ритм дня и советы",desc:"Прогулки, движение и мягкие персональные подсказки",sections:[{id:"health",name:"Самочувствие и движение",desc:"Здоровье и повседневная активность",tools:[["Здоровье","/health/"],["Прогулки и движение","/movement/#walk-log-title"],["Натальная карта и подсказка дня","/sky-atlas/"]]}]},
{id:"tasks",icon:"✓",name:"Заметки и задачи",desc:"Планы, поручения и личные записи",sections:[{id:"daily",name:"Повседневные дела",desc:"Задачи и рабочие материалы",tools:[["Мои задачи","/tasks/"],["Заметки и тексты","/journalism/"],["Рабочее пространство","/workspace/"]]}]},
{id:"settings",icon:"⚙",name:"Настройки",desc:"Параметры приложения и приватность",sections:[{id:"personal",name:"Приложение",desc:"Личные параметры и устройство",tools:[["Настройки","/settings/"],["Личный кабинет","/account/"],["Установка приложения","/install/"]]},{id:"privacy",name:"Приватность",desc:"Правила и доступ",tools:[["Политика конфиденциальности","/legal/#privacy"],["Условия использования","/legal/#terms"]]}]}
];
const tr=(key,fallback)=>window.KC_LOCALE&&typeof window.KC_LOCALE.t==="function"?window.KC_LOCALE.t(key,fallback):fallback;
function init(){
const drawer=document.querySelector("[data-kc-menu-drawer]"),toggle=document.querySelector("[data-kc-menu-toggle]"),backdrop=document.querySelector("[data-kc-menu-backdrop]");
if(!drawer||!toggle||!backdrop||drawer.dataset.controllerReady==="true")return;
drawer.dataset.controllerReady="true";
const one=s=>drawer.querySelector(s),screens=[...drawer.querySelectorAll("[data-kc-nav-screen]")],indicators=[...drawer.querySelectorAll("[data-kc-step-indicator]")];
const spacesRoot=one("[data-kc-nav-spaces]"),sectionsRoot=one("[data-kc-nav-sections]"),toolsRoot=one("[data-kc-nav-tools]"),sectionBack=one('[data-kc-nav-screen="3"] [data-kc-nav-back]');
// Replace the server-rendered fallback only after this controller has initialized.
spacesRoot.replaceChildren();
let previousFocus=null;
const base=document.documentElement.dataset.baseurl||"";
const go=path=>{location.href=base+path;};
function card(parent,{icon="›",name,desc="",action}){const b=document.createElement("button");b.type="button";b.className="kc-nav-card";const i=document.createElement("span");i.className="kc-nav-card-icon";i.textContent=icon;const copy=document.createElement("span");copy.className="kc-nav-card-copy";const strong=document.createElement("strong");strong.textContent=name;copy.append(strong);if(desc){const small=document.createElement("small");small.textContent=desc;copy.append(small);}const arrow=document.createElement("span");arrow.className="kc-nav-card-arrow";arrow.textContent="›";b.append(i,copy,arrow);b.addEventListener("click",action);parent.append(b);}
function show(step){screens.forEach(s=>{const active=s.dataset.kcNavScreen===String(step);s.hidden=!active;s.classList.toggle("is-active",active);});indicators.forEach(el=>{const active=el.dataset.kcStepIndicator===String(step);el.classList.toggle("is-current",active);el.classList.toggle("is-done",Number(el.dataset.kcStepIndicator)<step);});drawer.dataset.navStep=String(step);}
// Single-subsection categories open their tools directly; multi-subsection categories retain the middle screen.
spaces.forEach(space=>{card(spacesRoot,{icon:space.icon,name:tr("menu.space."+space.id+".name",space.name),desc:tr("menu.space."+space.id+".desc",space.desc),action:()=>{one("[data-kc-nav-space-title]").textContent=space.name;one("[data-kc-nav-space-description]").textContent=space.desc;sectionsRoot.replaceChildren();const openSection=section=>{one("[data-kc-nav-section-title]").textContent=section.name;one("[data-kc-nav-section-description]").textContent=section.desc;toolsRoot.replaceChildren();section.tools.forEach(([name,path])=>card(toolsRoot,{name:tr("menu.tool."+path,name),desc:tr("menu.open","Открыть раздел"),action:()=>go(path)}));sectionBack.dataset.kcNavBack=space.sections.length===1?"1":"2";show(3);};if(space.sections.length===1){openSection(space.sections[0]);}else{space.sections.forEach(section=>card(sectionsRoot,{name:tr("menu.section."+section.id+".name",section.name),desc:tr("menu.section."+section.id+".desc",section.desc),action:()=>openSection(section)}));show(2);}}});});
drawer.querySelectorAll("[data-kc-nav-back]").forEach(b=>b.addEventListener("click",()=>show(Number(b.dataset.kcNavBack))));
function setOpen(value){backdrop.hidden=!value;if(!value){drawer.classList.remove("is-dragged");drawer.style.removeProperty("--kc-drag-x");drawer.style.removeProperty("--kc-drag-y");one(".kc-menu-head")?.classList.remove("is-dragging");drawer.setAttribute("inert","");}else drawer.removeAttribute("inert");drawer.classList.toggle("is-open",value);drawer.setAttribute("aria-hidden",String(!value));toggle.setAttribute("aria-expanded",String(value));document.body.classList.toggle("kc-menu-open",value);if(value){previousFocus=document.activeElement;show(1);toggle.setAttribute("aria-expanded","true");spacesRoot.querySelector("button")?.focus();}else if(previousFocus?.focus)previousFocus.focus();}
toggle.addEventListener("click",()=>setOpen(!drawer.classList.contains("is-open")));
drawer.querySelector("[data-kc-menu-close]")?.addEventListener("click",()=>setOpen(false));
backdrop.addEventListener("click",()=>setOpen(false));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&drawer.classList.contains("is-open"))setOpen(false);});
const dragHandle=one(".kc-menu-head");
if(dragHandle){
let drag=null;
dragHandle.addEventListener("pointerdown",e=>{if(e.button!==0||e.target.closest("button,a,input,select")||!drawer.classList.contains("is-open"))return;const rect=drawer.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,left:rect.left,top:rect.top};drawer.classList.add("is-dragged");dragHandle.setPointerCapture(e.pointerId);dragHandle.classList.add("is-dragging");});
dragHandle.addEventListener("pointermove",e=>{if(!drag)return;const rect=drawer.getBoundingClientRect();const left=Math.max(0,Math.min(window.innerWidth-rect.width,drag.left+e.clientX-drag.x));const top=Math.max(0,Math.min(window.innerHeight-Math.min(rect.height,window.innerHeight),drag.top+e.clientY-drag.y));drawer.style.setProperty("--kc-drag-x",left+"px");drawer.style.setProperty("--kc-drag-y",top+"px");});
const stopDrag=e=>{if(!drag)return;drag=null;dragHandle.classList.remove("is-dragging");if(dragHandle.hasPointerCapture(e.pointerId))dragHandle.releasePointerCapture(e.pointerId);};
dragHandle.addEventListener("pointerup",stopDrag);dragHandle.addEventListener("pointercancel",stopDrag);
}
}
const start=()=>Promise.resolve(window.KC_LOCALE_READY).catch(()=>{}).then(init);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();