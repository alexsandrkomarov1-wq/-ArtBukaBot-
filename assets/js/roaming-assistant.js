(() => {
  "use strict";
  const init = () => {
    const root = document.querySelector("[data-kc-robo]");
    if (!root) return;
    const launch = root.querySelector("[data-robo-toggle]");
    const panel = root.querySelector("[data-robo-panel]");
    const close = root.querySelector("[data-robo-close]");
    const status = root.querySelector("[data-robo-status]");
    const input = root.querySelector("[data-robo-input]");
    const send = root.querySelector("[data-robo-send]");
    if (!launch || !panel || !close || !status || !input || !send) return;
    const base = (document.documentElement.dataset.baseurl || "").replace(/\/+$/, "");
    const routes = {home:base+"/",media:base+"/media/",events:base+"/events/",map:base+"/family-board/",status:base+"/status/",help:base+"/ai-control/"};
    const open = () => {panel.hidden=false;launch.setAttribute("aria-expanded","true");input.focus();};
    const shut = () => {panel.hidden=true;launch.setAttribute("aria-expanded","false");launch.focus();};
    const say = message => {status.textContent=message;};
    const run = raw => {
      const command=String(raw||"").trim().toLocaleLowerCase("ru");
      if(!command){say("Напишите короткое поручение.");return;}
      if(/архив|фото|видео|медиатек/.test(command)){location.href=routes.media;return;}
      if(/событи|календар|хронолог/.test(command)){location.href=routes.events;return;}
      if(/карт|географ|мест/.test(command)){location.href=routes.map;return;}
      if(/статус|состояни|провер/.test(command)){location.href=routes.status;return;}
      if(/помощ|ии|управлен/.test(command)){location.href=routes.help;return;}
      if(/главн|домой/.test(command)){location.href=routes.home;return;}
      if(/наверх|вверх|начало страниц/.test(command)){window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});say("Переместился в начало страницы.");return;}
      if(/закрой|скройся/.test(command)){shut();return;}
      if(/привет|здравств/.test(command)){say("Привет! Могу открыть архив, события, карту, состояние проекта или раздел помощи.");return;}
      say("Пока умею выполнять простые локальные команды: открыть архив, события, карту, статус, помощь или перейти наверх. Внешний поиск и управление файлами не подключены.");
    };
    launch.addEventListener("click",()=>panel.hidden?open():shut());
    close.addEventListener("click",shut);
    root.querySelectorAll("[data-robo-command]").forEach(button=>button.addEventListener("click",()=>run(button.dataset.roboCommand)));
    send.addEventListener("click",()=>{run(input.value);input.value="";});
    input.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();send.click();}});
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!panel.hidden)shut();});
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();