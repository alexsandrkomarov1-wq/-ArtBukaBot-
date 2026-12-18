(() => {
  const root = document.querySelector(".server-control-panel");
  if (!root) return;

  const state = root.querySelector("[data-server-control-state]");
  const controls = [
    root.querySelector("[data-server-connect]"),
    root.querySelector("[data-server-disconnect]"),
    root.querySelector("[data-server-switch]")
  ].filter(Boolean);

  // Fail closed: the static catalogue is not a control plane.
  controls.forEach((button) => {
    button.disabled = true;
    button.setAttribute("aria-disabled", "true");
  });

  if (state) {
    state.setAttribute("data-control-plane-state", "NOT_IMPLEMENTED");
    state.textContent =
      "Управляющий API и CORE NODE AGENT не подключены. " +
      "Нет подтверждённого ENROLLED-узла, подписанного heartbeat и AUDIT_LOG. " +
      "Команды управления заблокированы; каталог остаётся доступен только для просмотра.";
  }
})();