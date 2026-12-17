(() => {
  "use strict";
  let installPrompt = null;
  const installButton = document.querySelector("[data-pwa-install]");
  const installStatus = document.querySelector("[data-pwa-status]");
  const installHelp = document.querySelector("[data-pwa-help]");
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isIOS = () => /iPhone|iPad|iPod/.test(window.navigator.userAgent) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
  const isSafari = () => /Safari/.test(window.navigator.userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/.test(window.navigator.userAgent);
  const say = message => { if (installStatus) installStatus.textContent = message; };
  const refresh = () => {
    if (!installButton) return;
    installButton.hidden = false;
    if (isStandalone()) {
      installButton.hidden = true;
      say("Приложение уже установлено на этом устройстве.");
    } else if (isIOS()) {
      installButton.hidden = true;
      say(isSafari()
        ? "На iPhone: нажмите «Поделиться» в Safari → «На экран Домой» → «Добавить». Если появится переключатель «Открывать как веб-приложение», включите его."
        : "Для установки на iPhone откройте эту страницу именно в Safari: «Поделиться» → «На экран Домой» → «Добавить».");
    } else if (installPrompt) {
      installButton.hidden = false;
      installButton.disabled = false;
      say("Приложение готово к установке.");
    } else {
      installButton.hidden = false;
      installButton.disabled = false;
      say("Автоматическое окно установки не появилось. Нажмите кнопку для пошаговой инструкции установки через меню браузера.");
    }
  };
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    refresh();
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    refresh();
    say("Ярлык приложения добавлен на устройство.");
  });
  if (installButton) {
    installButton.addEventListener("click", async () => {
      if (!installPrompt) {
        if (installHelp) {
          installHelp.hidden = !installHelp.hidden;
          if (!installHelp.hidden) installHelp.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
        say("Инструкция открыта. На Android используйте Chrome → меню ⋮ → «Установить приложение» или «Добавить на главный экран».");
        return;
      }
      installButton.disabled = true;
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      say(choice && choice.outcome === "accepted"
        ? "Запрос установки принят браузером."
        : "Установка пока не подтверждена. Её можно выполнить позже из меню браузера.");
      refresh();
    });
  }
  if ("serviceWorker" in navigator && window.isSecureContext) {
    const baseSegments = (document.documentElement.dataset.baseurl || "").split("/").filter(Boolean);
    const isWorkerHost = location.hostname === "artbukabot.alexsandr-komarov1.workers.dev";
    const basePath = isWorkerHost ? "" : (baseSegments.length ? "/" + baseSegments.join("/") : "");
    const workerPath = `${basePath}/service-worker.js`;
    const workerScope = `${basePath}/`;
    window.addEventListener("load", () => navigator.serviceWorker.register(workerPath, {scope: workerScope}).then(async registration => {
      if (isWorkerHost) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.filter(item => item !== registration &&
          new URL(item.scope).pathname === "/-ArtBukaBot-/").map(item => item.unregister()));
      }
      return registration;
    }).catch(() => {
      say("Локальная оболочка доступна. Фоновое кэширование браузера на этой платформе недоступно.");
    }));
  }
  refresh();
})();
