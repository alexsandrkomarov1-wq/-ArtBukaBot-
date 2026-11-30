(() => {
  "use strict";
  const init = () => {
    const toggle = document.querySelector("[data-atmosphere-toggle]");
    if (!toggle) return;
    toggle.addEventListener("click", () => {
      const calm = document.body.dataset.atmosphere !== "calm";
      document.body.dataset.atmosphere = calm ? "calm" : "dynamic";
      toggle.setAttribute("aria-pressed", String(calm));
      toggle.textContent = calm ? "Спокойный фон" : "Атмосфера";
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();