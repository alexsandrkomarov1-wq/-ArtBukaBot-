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
    let walkX = 0;
    let walkDirection = 1;
    let lastFrame = 0;
    let walkFrame = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const walk = timestamp => {
      if (!lastFrame) lastFrame = timestamp;
      const elapsed = Math.min((timestamp - lastFrame) / 1000, 0.05);
      lastFrame = timestamp;
      const paused = !panel.hidden || document.hidden || reducedMotion.matches || launch.matches(":hover") || launch.matches(":focus-visible");
      if (!paused) {
        const maxX = Math.max(0, window.innerWidth - root.getBoundingClientRect().width - 28);
        walkX += walkDirection * 58 * elapsed;
        if (walkX >= maxX) { walkX = maxX; walkDirection = -1; }
        if (walkX <= 0) { walkX = 0; walkDirection = 1; }
        root.style.transform = "translate3d(" + walkX.toFixed(1) + "px,0,0)";
      }
      walkFrame = window.requestAnimationFrame(walk);
    };
    window.addEventListener("resize", () => {
      const maxX = Math.max(0, window.innerWidth - root.getBoundingClientRect().width - 28);
      walkX = Math.min(walkX, maxX);
    }, {passive:true});
    reducedMotion.addEventListener?.("change", () => { if (reducedMotion.matches) root.style.transform = "none"; });
    walkFrame = window.requestAnimationFrame(walk);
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