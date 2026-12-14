(() => {
  "use strict";
  const themes = [
    { id: "garden", label: "Цветущий сад" },
    { id: "sea", label: "Морской берег" },
    { id: "lavender", label: "Лавандовое поле" },
    { id: "mountains", label: "Горное озеро" },
    { id: "city", label: "Уютный город" }
  ];
  const storageKey = "ira-desktop-wallpaper-v1";
  const init = () => {
    const body = document.body;
    const toggle = document.querySelector("[data-atmosphere-toggle]");
    const next = document.querySelector("[data-wallpaper-next]");
    const status = document.querySelector("[data-wallpaper-status]");
    const apply = id => {
      const theme = themes.find(item => item.id === id) || themes[0];
      body.dataset.wallpaper = theme.id;
      if (status) status.textContent = "Атмосфера: " + theme.label;
      if (toggle) {
        toggle.setAttribute("aria-label", "Текущий фон: " + theme.label + ". Сменить фон");
        toggle.setAttribute("aria-pressed", "true");
      }
      try { window.localStorage.setItem(storageKey, theme.id); } catch (_) { /* Private browsing may disable storage. */ }
    };
    let saved = "";
    try { saved = window.localStorage.getItem(storageKey) || ""; } catch (_) { /* Use the default theme. */ }
    apply(saved || "garden");
    const cycle = () => {
      const current = themes.findIndex(item => item.id === body.dataset.wallpaper);
      apply(themes[(current + 1) % themes.length].id);
    };
    if (toggle) toggle.addEventListener("click", cycle);
    if (next) next.addEventListener("click", cycle);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
