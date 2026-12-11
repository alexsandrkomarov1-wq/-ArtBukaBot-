(() => {
  "use strict";
  const selector = "details[data-kc-contextual]";
  const bind = panel => {
    if (panel.dataset.kcContextualReady === "1") return;
    panel.dataset.kcContextualReady = "1";
    panel.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && window.matchMedia("(hover:hover)").matches) panel.open = true;
    });
    panel.addEventListener("pointerleave", event => {
      if (event.pointerType === "mouse" && !panel.contains(document.activeElement)) panel.open = false;
    });
    panel.addEventListener("focusin", () => { panel.open = true; });
    panel.addEventListener("focusout", event => {
      if (!panel.contains(event.relatedTarget)) panel.open = false;
    });
    panel.addEventListener("change", () => {
      if (panel.hasAttribute("data-kc-close-on-change")) panel.open = false;
    });
  };
  document.querySelectorAll(selector).forEach(bind);
  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(selector).forEach(bind), { once: true });
})();
