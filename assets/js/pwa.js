(() => {
  const installButton = document.getElementById("install-app");
  let installPrompt = null;
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (installButton) {
    if (isStandalone()) {
      installButton.textContent = "Приложение установлено";
      installButton.disabled = true;
      installButton.hidden = false;
    } else {
      installButton.hidden = false;
      installButton.addEventListener("click", async () => {
        if (installPrompt) {
          installPrompt.prompt();
          const choice = await installPrompt.userChoice;
          if (choice && choice.outcome === "accepted") {
            installButton.textContent = "Установка приложения…";
          }
          installPrompt = null;
          return;
        }
        const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
        const message = isIOS
          ? "В Safari нажмите «Поделиться», затем «На экран Домой»."
          : "В Chrome откройте меню ⋮ и выберите «Установить приложение» или «Добавить на главный экран».";
        window.alert(message);
      });
    }
  }
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    if (installButton) {
      installButton.textContent = "Установить на экран";
      installButton.hidden = false;
    }
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    if (installButton) {
      installButton.textContent = "Приложение установлено";
      installButton.disabled = true;
    }
  });
  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/-ArtBukaBot-/service-worker.js", {scope: "/-ArtBukaBot-/"})
        .catch(error => console.warn("KOMAROVA_CORE offline shell registration failed", error));
    });
  }
})();
