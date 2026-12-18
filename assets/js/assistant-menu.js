(function(){
"use strict";
const spaces=[
{id:"home",icon:"⌂",name:"Главная",desc:"Главный экран и быстрый доступ ко всем направлениям",sections:[
{id:"overview",name:"Обзор системы",desc:"Главные события, избранное и недавняя работа",tools:[["Главная страница","/"],["Рабочие панели","/workspace/"],["Установка приложения","/install-app/"]]},
{id:"workspaces",name:"Рабочие пространства",desc:"Самостоятельные направления KOMAROVA_CORE",tools:[["Public Space · городская среда","/workspace/"],["City Architecture · карты и проекты","/cartography/"],["Interests / Hobbies","/projects/"],["Art Space","/ira-art/"],["AI & Knowledge","/books/"]]}]},
{id:"family",icon:"♡",name:"Семья",desc:"Семейная память, близкие и общий архив",sections:[
{id:"album",name:"Семейная память",desc:"Фотографии, поколения и памятные события",tools:[["Семейный альбом · до 7 фотографий на витрине","/media/"],["Семейная история","/family-board/"],["Поколения","/generations/"]]},
{id:"family-tools",name:"Семейные инструменты",desc:"Общие даты, карта и помощник",tools:[["Семейный календарь","/events/"],["Семейная карта","/family-board/#fb-map-panel"],["Семейный помощник","/"]]}]},
{id:"calendar",icon:"▦",name:"Календарь",desc:"Даты, события и семейные напоминания",sections:[
{id:"dates",name:"События и даты",desc:"Памятные дни и планы",tools:[["Календарь событий","/events/"],["Семейные даты","/family-board/"]]}]},
{id:"documents",icon:"▤",name:"Документы",desc:"Личные и семейные документы",sections:[
{id:"document-library",name:"Библиотека документов",desc:"Просмотр, хранение и материалы",tools:[["Документы","/documents/"]]}]},
{id:"tasks",icon:"✓",name:"Задачи",desc:"Планы, поручения и контроль выполнения",sections:[
{id:"task-board",name:"Планирование",desc:"Текущие дела и рабочие списки",tools:[["Мои задачи","/tasks/"],["Проекты","/projects/"]]}]},
{id:"notes",icon:"▧",name:"Заметки",desc:"Черновики, личные записи и истории",sections:[
{id:"notes-library",name:"Личные записи",desc:"Тексты и материалы",tools:[["Истории и рассказы","/journalism/"],["Рабочие заметки","/workspace/"]]}]},
{id:"knowledge",icon:"◈",name:"База знаний",desc:"Книги, обучение, творчество и справочные материалы",sections:[
{id:"reading",name:"Книжный мир",desc:"Электронные книги и личная полка",tools:[["Электронная библиотека","/books/"],["Книжные заметки","/books/#book-world-shelf"]]},
{id:"learning",name:"Наука и открытия",desc:"Космос, искусство и исследования",tools:[["Космическая обсерватория","/observatory/"],["Небесная карта и игра Таро","/sky-atlas/"],["Гороскоп","/horoscope/"],["Толкователь снов","/dreams/"],["Картина по номерам","/ira-art/#pbn-title"],["Музеи и искусство","/museums/"],["Art Space","/ira-art/"]]}]},
{id:"analytics",icon:"▥",name:"Аналитика и здоровье",desc:"Йога, питание, показатели, анализы, лекарства, сон и динамика самочувствия",sections:[
{id:"wellbeing",name:"Здоровье, движение и питание",desc:"Личные журналы здоровья и активности",tools:[["Показатели здоровья","/health/"],["Йога и тренировки","/movement/"],["Прогулки и дистанция за день","/movement/#walk-log-title"],["Питание и рацион","/health/#nutrition"],["Аналитика медицинских анализов","/health/#lab-results"],["План приёма лекарств","/health/#medication-plan"],["Сон и восстановление","/health/#sleep-log"],["Вода и водный баланс","/movement/#tools-title"],["Семейный доктор · защищённый контур","/health/#medical-record"]]},
{id:"system-analytics",name:"Состояние системы",desc:"Проверяемые сведения о работе приложения",tools:[["Статус системы","/status/"],["Подключения и хранилища","/server-control/"]]}]},
{id:"media",icon:"▣",name:"Медиатека",desc:"Семейные фотографии и облачный архив",sections:[
{id:"photo-video",name:"Фото и видео",desc:"Фотографии и семейные материалы в общем альбоме",tools:[["Семейный фотоальбом","/media/"],["Универсальный медиаплеер","/media-player/"]]},
{id:"sources",name:"Источники архива",desc:"Общие облачные папки и ссылки, подключаемые владельцем",tools:[["Google Drive и внешние источники","/media/#archive-storage"],["OneDrive и MEGA · подключение","/media/#archive-storage"]]}]},
{id:"player",icon:"♫",name:"Плеер",desc:"Музыка, аудиокниги, сказки и аудиоэкскурсии",sections:[
{id:"music",name:"Музыкальная комната",desc:"Небольшая личная подборка и локальный архив",tools:[["Музыка","/music/"]]},
{id:"spoken",name:"Аудио и рассказы",desc:"Отдельное воспроизведение, не копия семейного альбома",tools:[["Книжный мир и аудиокниги","/books/"],["Аудиогиды и прогулки","/walks-module/"],["Telegram · сказки и каналы","/telegram/"]]}]},
{id:"cloud",icon:"☁",name:"Облако",desc:"Провайдеры хранения и управляемая синхронизация",sections:[
{id:"providers",name:"Облачные хранилища",desc:"Подключения выполняются только после авторизации владельца",tools:[["Google Drive","/media/#archive-storage"],["OneDrive","/media/#archive-storage"],["MEGA","/media/#archive-storage"]]},
{id:"offline",name:"Локальный архив и синхронизация",desc:"Офлайн-доступ и контролируемая передача при появлении сети",tools:[["Состояние подключений","/server-control/"]]}]},
{id:"settings",icon:"⚙",name:"Настройки",desc:"Внешний вид, приватность и поведение приложения",sections:[
{id:"preferences",name:"Параметры приложения",desc:"Личные настройки и устройство",tools:[["Настройки","/settings/"],["Личный кабинет","/account/"],["Установка приложения","/install-app/"]]},
{id:"privacy",name:"Приватность и доступ",desc:"Раздельные права для семейных, личных и медицинских данных",tools:[["Политика конфиденциальности","/legal/#privacy"],["Правила использования","/legal/#terms"]]}]},
{id:"travel",icon:"⌖",name:"Путешествия",desc:"Отдельное пространство городов, маршрутов и знаменитых мест",sections:[
{id:"cities",name:"Города и маршруты",desc:"Глобус, города, маршруты и карта в едином экране",tools:[["Путешествия и города","/travel/"],["Картография","/cartography/"],["Городские прогулки · 2.5D","/walks-module/"]]},
{id:"sights",name:"Знаменитые места и экскурсии",desc:"Достопримечательности, музеи и аудиомаршруты",tools:[["Музеи и знаменитые места","/museums/"],["Аудиогиды","/walks-module/"],["Telegram · путевые истории","/telegram/"]]},
{id:"architecture",name:"Архитектура и планирование",desc:"Лёгкие карты, планировки помещений и участков",tools:[["Архитектурные проекты","/projects/"],["Городская карта","/walks-module/"]]}]}
];
function init(){
const drawer=document.querySelector("[data-kc-menu-drawer]"),toggle=document.querySelector("[data-kc-menu-toggle]"),backdrop=document.querySelector("[data-kc-menu-backdrop]");
if(!drawer||!toggle||!backdrop||drawer.dataset.controllerReady==="true")return;
drawer.dataset.controllerReady="true";
const one=s=>drawer.querySelector(s),screens=[...drawer.querySelectorAll("[data-kc-nav-screen]")],indicators=[...drawer.querySelectorAll("[data-kc-step-indicator]")];
const spacesRoot=one("[data-kc-nav-spaces]"),sectionsRoot=one("[data-kc-nav-sections]"),toolsRoot=one("[data-kc-nav-tools]");
// Replace the server-rendered fallback only after this controller has initialized.
spacesRoot.replaceChildren();
let previousFocus=null;
const base=document.documentElement.dataset.baseurl||"";
const go=path=>{location.href=base+path;};
function card(parent,{icon="›",name,desc="",action}){const b=document.createElement("button");b.type="button";b.className="kc-nav-card";const i=document.createElement("span");i.className="kc-nav-card-icon";i.textContent=icon;const copy=document.createElement("span");copy.className="kc-nav-card-copy";const strong=document.createElement("strong");strong.textContent=name;copy.append(strong);if(desc){const small=document.createElement("small");small.textContent=desc;copy.append(small);}const arrow=document.createElement("span");arrow.className="kc-nav-card-arrow";arrow.textContent="›";b.append(i,copy,arrow);b.addEventListener("click",action);parent.append(b);}
function show(step){screens.forEach(s=>{const active=s.dataset.kcNavScreen===String(step);s.hidden=!active;s.classList.toggle("is-active",active);});indicators.forEach(el=>{const active=el.dataset.kcStepIndicator===String(step);el.classList.toggle("is-current",active);el.classList.toggle("is-done",Number(el.dataset.kcStepIndicator)<step);});drawer.dataset.navStep=String(step);}
let lastGroup="";spaces.forEach(space=>{const group=space.id==="travel"?"travel":["analytics","media","player","cloud","settings"].includes(space.id)?"media":"core";if(group!==lastGroup){const heading=document.createElement("p");heading.className="kc-nav-group-label";heading.textContent=group==="core"?"ОСНОВНОЕ":group==="media"?"МЕДИА И СИСТЕМА":"ПУТЕШЕСТВИЯ";spacesRoot.append(heading);lastGroup=group;}card(spacesRoot,{icon:space.icon,name:space.name,desc:space.desc,action:()=>{one("[data-kc-nav-space-title]").textContent=space.name;one("[data-kc-nav-space-description]").textContent=space.desc;sectionsRoot.replaceChildren();space.sections.forEach(section=>card(sectionsRoot,{name:section.name,desc:section.desc,action:()=>{one("[data-kc-nav-section-title]").textContent=section.name;one("[data-kc-nav-section-description]").textContent=section.desc;toolsRoot.replaceChildren();section.tools.forEach(([name,path])=>card(toolsRoot,{name,desc:"Открыть раздел",action:()=>go(path)}));show(3);}}));show(2);}});});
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
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();