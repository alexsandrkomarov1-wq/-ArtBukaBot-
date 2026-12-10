(() => {
  "use strict";
  const root = document.querySelector("[data-region-resilience]");
  if (!root) return;
  const apiBase = (root.dataset.apiBase || "https://artbukabot.alexsandr-komarov1.workers.dev").replace(/\/$/, "");
  const button = root.querySelector("[data-region-refresh]");
  const summary = root.querySelector("[data-region-summary]");
  const set = (key, state, message) => {
    const row = root.querySelector('[data-region-check="' + key + '"]');
    if (!row) return;
    const value = row.querySelector("[data-region-value]");
    const detail = row.querySelector("[data-region-detail]");
    if (value) value.textContent = state;
    if (detail) detail.textContent = message;
    row.dataset.state = state === "ДОСТУПЕН" || state === "НАСТРОЙКА ЕСТЬ" ? "ok" : state === "НЕТ ОТВЕТА" ? "error" : "pending";
  };
  async function getJson(path) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(apiBase + path, {
        method: "GET",
        cache: "no-store",
        credentials: "omit",
        headers: { Accept: "application/json" },
        signal: controller.signal
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      return await response.json();
    } finally {
      window.clearTimeout(timeout);
    }
  }
  async function check() {
    if (button) button.disabled = true;
    set("site", "ДОСТУПЕН", "Эта страница уже загружена с " + window.location.origin + ".");
    set("worker", "ПРОВЕРЯЕТСЯ", "Проверяю API из текущей сети, без геолокации и передачи личных данных.");
    set("drive", "НЕ ПРОВЕРЕНО", "Проверка входа и чтения файлов выполняется отдельно.");
    if (navigator.onLine === false) {
      set("worker", "НЕТ ОТВЕТА", "Устройство сообщает об отсутствии сети. Локально загруженная страница остаётся доступной.");
      if (summary) summary.textContent = "Нет сетевого соединения. Статическая резервная публикация указана ниже; приватное облако сейчас не проверено.";
      if (button) button.disabled = false;
      return;
    }
    try {
      const health = await getJson("/health");
      if (health.ok !== true) throw new Error("API ответил без признака готовности");
      set("worker", "ДОСТУПЕН", "Worker отвечает из текущей сети. Это проверка API health, а не проверка всех операций.");
      try {
        const drive = await getJson("/api/drive/config");
        if (drive.configured === true && typeof drive.clientId === "string" && drive.clientId) {
          set("drive", "НАСТРОЙКА ЕСТЬ", "Google OAuth настроен. Фактический вход, список файлов, загрузка и обратная проверка этим запросом не подтверждаются.");
        } else {
          set("drive", "НЕ ПРОВЕРЕНО", "Worker доступен, но наличие рабочей OAuth-конфигурации не подтверждено.");
        }
      } catch (error) {
        set("drive", "НЕТ ОТВЕТА", "Не удалось проверить конфигурацию Google Drive: " + error.message + ".");
      }
      if (summary) summary.textContent = "Проверка выполнена из текущей сети. Повторите её отдельно в России, Китае, Европе и США: результат одного региона не доказывает доступность в остальных.";
    } catch (error) {
      set("worker", "НЕТ ОТВЕТА", "API не ответил из текущей сети: " + error.message + ". Статический сайт может продолжить работу через резервную публикацию.");
      if (summary) summary.textContent = "Основной API недоступен из текущей сети. Откройте резервную статическую публикацию ниже. Семейные облачные операции не считаются доступными до восстановления API.";
    } finally {
      if (button) button.disabled = false;
    }
  }
  button?.addEventListener("click", check);
  window.addEventListener("online", check);
  check();
})();