(() => {
 "use strict";
 if (window.__KCMobileDockReady || document.documentElement.dataset.kcNoMobileDock === "true") return;
 window.__KCMobileDockReady = true;
 const base=(document.documentElement.dataset.baseurl||"").replace(/\/$/,"");
 const groups=[
  {id:"memory",icon:"♡",name:"Память и медиа",links:[["Наша память","/family-board/"],["Семейный альбом","/media/"],["Семейные даты","/events/"],["История поколений","/generations/"],["Фото и видео","/media/"],["Облачный архив","/media/#archive-storage"]]},
  {id:"walks",icon:"⌖",name:"Прогулки и звук",links:[["Путешествия","/travel/"],["Маршруты и аудиогиды","/walks-module/"],["Музыка","/music/"],["Аудиокниги","/books/"],["Самочувствие","/health/"],["Движение","/movement/"]]},
  {id:"leisure",icon:"✧",name:"Досуг и творчество",links:[["Книжный клуб","/books/"],["Истории и записи","/journalism/"],["Творческая мастерская","/ira-art/"],["Художественная галерея","/art-gallery/"],["Проекты","/projects/"]]},
  {id:"system",icon:"⌘",name:"Дела и система",links:[["Мои задачи","/tasks/"],["Заметки и тексты","/journalism/"],["Рабочее пространство","/workspace/"],["Настройки","/settings/"],["Приватность","/legal/#privacy"]]}
 ];
 const dock=document.createElement("nav");dock.className="kc-mobile-dock";dock.setAttribute("aria-label","Нижняя навигация");
 const home=document.createElement("a");home.className="kc-mobile-dock__action";home.href=base+"/";home.innerHTML="<span aria-hidden='true'>⌂</span><span>Мой мир</span>";
 const open=document.createElement("button");open.type="button";open.className="kc-mobile-dock__action";open.setAttribute("aria-label","Открыть разделы");open.setAttribute("aria-controls","kc-mobile-sections");open.setAttribute("aria-expanded","false");open.innerHTML="<span aria-hidden='true'>☷</span><span>Разделы</span>";
 dock.append(home,open);
 const sheet=document.createElement("div");sheet.id="kc-mobile-sections";sheet.className="kc-mobile-sections";sheet.hidden=true;sheet.setAttribute("aria-hidden","true");
 const panel=document.createElement("section");panel.className="kc-mobile-sections__sheet";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-labelledby","kc-mobile-sections-title");
 const grab=document.createElement("div");grab.className="kc-mobile-sections__grab";grab.setAttribute("aria-hidden","true");
 const head=document.createElement("header");head.className="kc-mobile-sections__head";
 const title=document.createElement("h2");title.id="kc-mobile-sections-title";title.textContent="Разделы KOMAROVA_CORE";
 const close=document.createElement("button");close.type="button";close.className="kc-mobile-sections__close";close.setAttribute("aria-label","Закрыть разделы");close.textContent="×";
 head.append(title,close);
 const grid=document.createElement("div");grid.className="kc-mobile-sections__grid";
 const links=document.createElement("div");links.className="kc-mobile-sections__links";links.hidden=true;
 const back=document.createElement("button");back.type="button";back.className="kc-mobile-sections__back";back.textContent="← Все категории";back.hidden=true;
 const hint=document.createElement("p");hint.className="kc-mobile-sections__hint";hint.textContent="Выберите направление. Внутри собраны связанные семейные разделы.";
 panel.append(grab,head,back,grid,links,hint);sheet.append(panel);
 document.body.append(dock,sheet);
 function showGroup(group){
  title.textContent=group.name;grid.hidden=true;hint.hidden=true;links.replaceChildren();links.hidden=false;back.hidden=false;
  group.links.forEach(([label,path])=>{const a=document.createElement("a");a.className="kc-mobile-sections__link";a.href=base+path;a.textContent=label;a.addEventListener("click",closeSheet);links.append(a);});
 }
 function showCategories(){title.textContent="Разделы KOMAROVA_CORE";grid.hidden=false;hint.hidden=false;links.hidden=true;back.hidden=true;}
 groups.forEach(group=>{const b=document.createElement("button");b.type="button";b.className="kc-mobile-sections__category";const icon=document.createElement("span");icon.className="kc-mobile-sections__icon";icon.textContent=group.icon;const label=document.createElement("span");label.textContent=group.name;b.append(icon,label);b.addEventListener("click",()=>showGroup(group));grid.append(b);});
 function openSheet(){sheet.hidden=false;requestAnimationFrame(()=>sheet.classList.add("is-open"));sheet.setAttribute("aria-hidden","false");document.body.classList.add("kc-mobile-sheet-open");open.setAttribute("aria-expanded","true");showCategories();close.focus();}
 function closeSheet(){sheet.classList.remove("is-open");sheet.setAttribute("aria-hidden","true");document.body.classList.remove("kc-mobile-sheet-open");open.setAttribute("aria-expanded","false");window.setTimeout(()=>{if(!sheet.classList.contains("is-open"))sheet.hidden=true;},220);open.focus();}
 open.addEventListener("click",openSheet);close.addEventListener("click",closeSheet);back.addEventListener("click",showCategories);
 sheet.addEventListener("click",e=>{if(e.target===sheet)closeSheet();});
 document.addEventListener("keydown",e=>{
  if(sheet.hidden)return;
  if(e.key==="Escape"){closeSheet();return;}
  if(e.key==="Tab"){
   const focusable=[...panel.querySelectorAll('button:not([hidden]),a[href]:not([hidden])')].filter(el=>!el.disabled&&el.offsetParent!==null);
   if(!focusable.length)return;
   const first=focusable[0],last=focusable[focusable.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
 });
 let startY=null;panel.addEventListener("touchstart",e=>{if(e.touches.length===1)startY=e.touches[0].clientY;},{passive:true});
 panel.addEventListener("touchend",e=>{if(startY!==null&&e.changedTouches[0].clientY-startY>85)closeSheet();startY=null;},{passive:true});
 const launcher=document.querySelector(".kc-ira-launcher");
 if(launcher){launcher.setAttribute("aria-label","Открыть чат с Ирочкой");launcher.setAttribute("title","Чат с Ирочкой");}
})();
