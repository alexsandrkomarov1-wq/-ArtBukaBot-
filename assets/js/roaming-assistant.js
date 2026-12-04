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
    const routes = {
      home: base + "/", media: base + "/media/", events: base + "/events/", atelier: base + "/artbuk/",
      map: base + "/family-board/", status: base + "/status/", help: base + "/ai-control/"
    };
    const open = () => { panel.hidden = false; launch.setAttribute("aria-expanded", "true"); input.focus(); };
    const shut = () => { panel.hidden = true; launch.setAttribute("aria-expanded", "false"); launch.focus(); };
    const say = message => { status.textContent = message; };

    // The mascot moves only inside the visible viewport. It never scans page content.
    let x = 14, y = Math.max(90, Math.min(150, window.innerHeight * 0.35));
    let vx = 43, vy = 29, lastFrame = 0, walkFrame = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const bounds = () => ({
      maxX: Math.max(8, window.innerWidth - root.getBoundingClientRect().width - 8),
      maxY: Math.max(76, window.innerHeight - root.getBoundingClientRect().height - 12)
    });
    const walk = timestamp => {
      if (!lastFrame) lastFrame = timestamp;
      const elapsed = Math.min((timestamp - lastFrame) / 1000, 0.05);
      lastFrame = timestamp;
      const paused = !panel.hidden || document.hidden || reducedMotion.matches ||
        launch.matches(":hover") || launch.matches(":focus-visible");
      if (!paused) {
        const edge = bounds();
        x += vx * elapsed;
        y += vy * elapsed;
        if (x >= edge.maxX) { x = edge.maxX; vx = -Math.abs(vx); }
        if (x <= 8) { x = 8; vx = Math.abs(vx); }
        if (y >= edge.maxY) { y = edge.maxY; vy = -Math.abs(vy); }
        if (y <= 76) { y = 76; vy = Math.abs(vy); }
        root.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      }
      walkFrame = window.requestAnimationFrame(walk);
    };
    window.addEventListener("resize", () => {
      const edge = bounds();
      x = Math.min(x, edge.maxX);
      y = Math.min(y, edge.maxY);
    }, { passive: true });
    reducedMotion.addEventListener?.("change", () => {
      if (reducedMotion.matches) root.style.transform = "none";
      else lastFrame = 0;
    });
    walkFrame = window.requestAnimationFrame(walk);

    const search = provider => {
      const query = input.value.trim();
      if (!query) { say("Сначала напишите, что нужно найти."); input.focus(); return; }
      const encoded = encodeURIComponent(query);
      const url = provider === "yandex"
        ? "https://yandex.ru/search/?text=" + encoded
        : "https://www.google.com/search?q=" + encoded;
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) say("Браузер заблокировал новую вкладку. Разрешите всплывающие окна или нажмите поиск ещё раз.");
      else say(provider === "yandex" ? "Открываю результаты Яндекса в новой вкладке." :
        provider === "chrome" ? "Открываю Google в новой вкладке браузера по умолчанию (например, Chrome)." :
        "Открываю результаты Google в новой вкладке.");
    };

    const run = raw => {
      const command = String(raw || "").trim().toLocaleLowerCase("ru");
      if (!command) { say("Напишите короткое поручение или поисковый запрос."); return; }
      const find = command.match(/^(?:найди|поищи|поиск|ищи)\s+(.+)$/i);
      if (find) { input.value = find[1]; search("google"); return; }
      if (/мастерск|артбук|артём|творческ.*пространств/.test(command)) { location.href = routes.atelier; return; }
      if (/архив|фото|видео|медиатек/.test(command)) { location.href = routes.media; return; }
      if (/событи|календар|хронолог/.test(command)) { location.href = routes.events; return; }
      if (/карт|географ|мест/.test(command)) { location.href = routes.map; return; }
      if (/статус|состояни|провер/.test(command)) { location.href = routes.status; return; }
      if (/помощ|ии|управлен/.test(command)) { location.href = routes.help; return; }
      if (/главн|домой/.test(command)) { location.href = routes.home; return; }
      if (/наверх|вверх|начало страниц/.test(command)) {
        window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
        say("Переместился в начало страницы."); return;
      }
      if (/закрой|скройся/.test(command)) { shut(); return; }
      if (/привет|здравств/.test(command)) {
        say("Привет! Я могу открыть разделы сайта или найти информацию через Google и Яндекс."); return;
      }
      say("Пока доступны переходы по сайту и внешний поиск. Для поиска введите запрос и выберите Google, Яндекс или Chrome/браузер.");
    };

    launch.addEventListener("click", () => panel.hidden ? open() : shut());
    close.addEventListener("click", shut);
    root.querySelectorAll("[data-robo-command]").forEach(button =>
      button.addEventListener("click", () => run(button.dataset.roboCommand)));
    root.querySelectorAll("[data-robo-search-provider]").forEach(button =>
      button.addEventListener("click", () => search(button.dataset.roboSearchProvider)));
    send.addEventListener("click", () => { run(input.value); });
    input.addEventListener("keydown", event => {
      if (event.key === "Enter") { event.preventDefault(); run(input.value); }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !panel.hidden) shut();
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();