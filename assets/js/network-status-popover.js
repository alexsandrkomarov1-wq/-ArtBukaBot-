(() => {
  "use strict";
  const root = document.querySelector("[data-core-network-popover]");
  if (!root) return;
  const state = root.querySelector("[data-network-state]");
  const label = root.querySelector("[data-network-label]");
  const indicator = root.querySelector("[data-network-indicator]");
  if (!state || !label || !indicator) return;

  function update() {
    const online = navigator.onLine !== false;
    state.textContent = online
      ? "Сетевой интерфейс устройства сообщает о подключении; доступность сервисов проверяется отдельно"
      : "Устройство сообщает, что соединение отсутствует; локальные разделы продолжают работать";
    label.textContent = online ? "Есть сеть" : "Офлайн";
    label.classList.toggle("is-ready", online);
    label.classList.toggle("is-pending", !online);
    indicator.classList.toggle("is-online", online);
    indicator.classList.toggle("is-offline", !online);
  }
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && root.open) {
      root.open = false;
      root.querySelector("summary")?.focus();
    }
  });
  document.addEventListener("click", event => {
    if (root.open && !root.contains(event.target)) root.open = false;
  });
  update();
})();