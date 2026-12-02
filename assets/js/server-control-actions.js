(() => {
  const root = document.querySelector(".server-control-panel");
  if (!root) return;
  const state = root.querySelector("[data-server-control-state]");
  const controls = ["[data-server-connect]","[data-server-disconnect]","[data-server-switch]"].map(s => root.querySelector(s));
  // Keep controls disabled until an authenticated control API and owner-enrolled node exist.
  controls.forEach(button => { if (button) button.disabled = true; });
  if (state) state.textContent = "Нет зарегистрированного и проверенного узла. Подключение, отключение и переключение пока не имитируются.";
})();