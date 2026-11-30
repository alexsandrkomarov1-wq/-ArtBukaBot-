(() => {
  "use strict";
  let installPrompt = null;
  const installButton = document.querySelector("[data-pwa-install]");
  const installStatus = document.querySelector("[data-pwa-status]");
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const say = message => { if (installStatus) installStatus.textContent = message; };
  const refresh = () => {
    if (!installButton) return;
    if (isStandalone()) {
      installButton.hidden = true;
      say("Приложение уже установлено на этом устройстве.");
    } else if (installPrompt) {
      installButton.hidden = false;
      installButton.disabled = false;
      say("Приложение готово к установке.");
    } else {
      installButton.hidden = false;
      installButton.disabled = true;
      say("Если кнопка недоступна, откройте меню браузера и выберите «Установить приложение» или «Добавить на главный экран».");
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
        say("Откройте меню Chrome или Edge и выберите установку приложения. На Android: меню ⋮ → «Установить приложение» или «Добавить на главный экран».");
        return;
      }
      installButton.disabled = true;
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      say(choice && choice.outcome === "accepted" ? "Запрос установки принят браузером." : "Установка пока не подтверждена. Её можно выполнить позже из меню браузера.");
      refresh();
    });
  }
  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", () => navigator.serviceWorker.register("/-ArtBukaBot-/service-worker.js", {scope: "/-ArtBukaBot-/"}).catch(() => say("Установка через браузер доступна, но фоновая регистрация приложения не удалась.")));
  }
  refresh();
})();