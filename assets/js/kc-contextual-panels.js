(() => {
  "use strict";
  const selector = "details[data-kc-contextual]";
  const bind = panel => {
    if (panel.dataset.kcContextualReady === "1") return;
    panel.dataset.kcContextualReady = "1";
    panel.addEventListener("focusin", () => { panel.open = true; });
    panel.addEventListener("change", () => {
      if (panel.hasAttribute("data-kc-close-on-change")) panel.open = false;
    });
  };
  document.querySelectorAll(selector).forEach(bind);
  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(selector).forEach(bind), { once: true });
})();
