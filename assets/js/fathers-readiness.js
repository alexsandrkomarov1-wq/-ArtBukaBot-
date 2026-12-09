(() => {
  "use strict";
  const root = document.querySelector("[data-fathers-readiness]");
  if (!root) return;
  const find = (selector) => root.querySelector(selector);
  const refresh = find("[data-readiness-refresh]");
  const current = find("[data-readiness-current]");
  const ua = (navigator.userAgent || "").toLowerCase();
  let browser = "Не определён";
  let row = "";
  if (ua.includes("edg/")) { browser = "Edge"; row = "edge-windows"; }
  else if (ua.includes("samsungbrowser")) { browser = "Samsung Internet"; row = "samsung-internet"; }
  else if (ua.includes("firefox")) { browser = "Firefox"; row = "firefox"; }
  else if (ua.includes("chrome") && ua.includes("android")) { browser = "Chrome Android"; row = "chrome-android"; }
  else if (ua.includes("chrome") && ua.includes("windows")) { browser = "Chrome Windows"; row = "chrome-windows"; }
  else if (ua.includes("safari") && (ua.includes("iphone") || ua.includes("ipad"))) { browser = "Safari iPhone/iPad"; row = "safari-ios"; }
  else if (ua.includes("safari") && ua.includes("macintosh")) { browser = "Safari Mac"; row = "safari-mac"; }
  function mark(node, state, value) {
    if (!node) return;
    node.textContent = value;
    node.dataset.state = state;
  }
  async function probe(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(url, { cache: "no-store", mode: url.includes("github.io") ? "no-cors" : "cors", signal: controller.signal });
      if (response.type === "opaque") return { ok: true, opaque: true, status: null, payload: null };
      return { ok: response.ok, status: response.status, payload: response.headers.get("content-type")?.includes("application/json") ? await response.json() : null };
    } catch (error) {
      return { ok: false, error: error && error.name === "AbortError" ? "Тайм-аут" : "Нет ответа или CORS" };
    } finally { clearTimeout(timeout); }
  }
  async function run() {
    if (refresh) refresh.disabled = true;
    if (current) current.textContent = "Проверка сайта и API на этом устройстве…";
    const endpoints = Array.from(root.querySelectorAll("[data-core-endpoint]"));
    await Promise.all(endpoints.map(async (tr) => {
      const kind = tr.dataset.coreEndpoint;
      const url = kind === "page" ? location.href : tr.dataset.coreEndpointUrl;
      const state = tr.querySelector("[data-core-endpoint-state]");
      const detail = tr.querySelector("[data-core-endpoint-reason]");
      const result = await probe(url);
      let ok = result.ok;
      let message = result.error || ("HTTP " + result.status);
      if (kind === "health" && ok) {
        ok = !!(result.payload && result.payload.ok === true);
        message = ok ? "Worker отвечает. AI: " + (result.payload.aiConfigured ? "настроен" : "не настроен") + "; Google OAuth: " + (result.payload.googleConfigured ? "параметры заданы" : "не настроен") + "; Telegram: " + (result.payload.telegramConfigured ? "настроен" : "не настроен") + "." : "Worker вернул неожиданный health-ответ.";
      } else if (kind === "drive" && ok) {
        ok = !!(result.payload && result.payload.configured && result.payload.clientId);
        message = ok ? "OAuth Client ID и список разрешённых аккаунтов заданы. Фактический вход и загрузку нужно проверить в блоке Google Drive." : "Worker API доступен, но OAuth Client ID или список разрешённых аккаунтов не настроены.";
      } else if (kind === "pages" && ok) {
        message = result.opaque ? "Сетевой запрос к GitHub Pages завершился. Браузер не раскрывает HTTP-код; содержимое и работа API этим способом не подтверждаются. Это только статическая копия." : "GitHub Pages отвечает HTTP " + result.status + ". Это статическая копия, без синхронизации Google Drive.";
      } else if (kind === "page" && ok) {
        message = "Текущая страница отвечает HTTP " + result.status + ".";
      }
      mark(state, result.opaque ? "partial" : ok ? "pass" : "fail", result.opaque ? "~ Запрос завершён" : ok ? "+ Работает" : "− Не подтверждено");
      if (detail) detail.textContent = message;
    }));
    const features = [
      ["IndexedDB", "indexedDB" in window],
      ["Service Worker", "serviceWorker" in navigator],
      ["File API", "File" in window && "FileReader" in window],
      ["WebGL", (() => { try { return !!document.createElement("canvas").getContext("webgl"); } catch (_) { return false; } })()]
    ];
    if (row) {
      const tr = root.querySelector('[data-browser-row="' + row + '"]');
      if (tr) {
        const status = tr.querySelector("td:nth-child(2)");
        const detail = tr.querySelector("td:nth-child(3)");
        const available = features.filter((item) => item[1]).length;
        mark(status, available === features.length ? "pass" : "partial", "API " + available + "/" + features.length);
        if (detail) detail.textContent = "Определён текущий браузер. Проверены IndexedDB, Service Worker, File API и WebGL. Это не заменяет ручную проверку интерфейса.";
      }
    }
    const browserInfo = find("[data-readiness-browser]");
    if (browserInfo) browserInfo.textContent = "Текущий браузер: " + browser + ". Базовые API: " + features.map((item) => item[0] + " " + (item[1] ? "+" : "−")).join(" · ") + ".";
    if (current) current.textContent = "Проверка завершена: " + new Date().toLocaleString("ru-RU") + ".";
    if (refresh) refresh.disabled = false;
  }
  if (refresh) refresh.addEventListener("click", run);
  const details = root.closest("details");
  if (details) details.addEventListener("toggle", () => { if (details.open) run(); });
  if (!details || details.open) run();
  window.addEventListener("online", run);
  window.addEventListener("offline", () => {
    if (current) current.textContent = "Устройство сообщает об отсутствии сети.";
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && details && details.open) run(); });
})();