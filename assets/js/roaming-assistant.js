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
    const signIn = root.querySelector("[data-robo-ai-signin]");
    if (!launch || !panel || !close || !status || !input || !send) return;

    const aiEndpoint = (root.dataset.aiEndpoint || "").replace(/\\/+$/, "");
    const googleClientId = (root.dataset.googleClientId || "").trim();
    let googleIdToken = "";
    let aiRequestPending = false;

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
      askAI(command);
    };

    async function askAI(message) {
      if (!aiEndpoint) {
        say("Облачный ИИ пока не настроен. После подключения Worker и Google-входа появится возможность задавать вопросы.");
        return;
      }
      if (!googleClientId) {
        say("Для безопасного входа в ИИ ещё не настроен Google OAuth Client ID.");
        return;
      }
      if (!googleIdToken) {
        say("Сначала войдите через Google в блоке ниже. Токен хранится только в памяти этой вкладки.");
        return;
      }
      if (aiRequestPending) return;
      aiRequestPending = true;
      send.disabled = true;
      say("Обращаюсь к облачному помощнику…");
      try {
        const response = await fetch(aiEndpoint + "/api/ai/chat", {
          method: "POST",
          headers: { "Authorization": "Bearer " + googleIdToken, "Content-Type": "application/json" },
          body: JSON.stringify({ message })
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error || "Сервис ИИ ответил с ошибкой (" + response.status + ").");
        if (typeof payload.answer !== "string" || !payload.answer.trim()) throw new Error("ИИ вернул пустой ответ.");
        say(payload.answer.trim());
      } catch (error) {
        say(error instanceof Error ? error.message : "Не удалось связаться с облачным помощником.");
      } finally {
        aiRequestPending = false;
        send.disabled = false;
      }
    }

    function setupGoogleSignIn() {
      if (!signIn) return;
      if (!aiEndpoint) {
        signIn.textContent = "Облачный помощник пока не подключён.";
        return;
      }
      if (!googleClientId) {
        signIn.textContent = "Вход Google ещё не настроен администратором.";
        return;
      }
      signIn.textContent = "Загружаем безопасный вход Google…";
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (!window.google?.accounts?.id) {
          signIn.textContent = "Не удалось загрузить безопасный вход Google.";
          return;
        }
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: credential => {
            googleIdToken = credential && credential.credential ? credential.credential : "";
            say(googleIdToken ? "Вход выполнен. Можно задавать вопросы облачному ИИ." : "Google не выдал токен входа.");
          }
        });
        window.google.accounts.id.renderButton(signIn, { theme: "outline", size: "large", text: "signin_with", shape: "pill" });
      };
      script.onerror = () => { signIn.textContent = "Не удалось загрузить Google Identity Services."; };
      document.head.appendChild(script);
    }

    setupGoogleSignIn();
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