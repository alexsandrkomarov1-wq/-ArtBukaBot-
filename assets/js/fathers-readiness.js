(() => {
  "use strict";
  const root = document.querySelector("[data-fathers-readiness]");
  if (!root) return;
  const find = (selector) => root.querySelector(selector);
  const mode = find("[data-readiness-vpn]");
  const refresh = find("[data-readiness-refresh]");
  const current = find("[data-readiness-current]");
  let samples = {};
  try { samples = JSON.parse(localStorage.getItem("kc-readiness-network-samples") || "{}"); } catch (_) {}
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
  function mark(selector, state, value) {
    const node = find(selector);
    if (!node) return;
    node.textContent = value;
    node.dataset.state = state;
  }
  function renderSamples() {
    ["without-vpn", "with-vpn"].forEach((key) => {
      const sample = samples[key];
      mark("[data-readiness-" + key + "]", sample ? (sample.ok ? "pass" : "fail") : "unknown", sample ? (sample.ok ? "+" : "−") : "?");
      const reason = find("[data-readiness-" + key + "-reason]");
      if (reason) reason.textContent = sample ? "Проверено: " + new Date(sample.at).toLocaleString() + ". " + sample.reason : "Отдельный прогон не выполнен.";
    });
  }
  async function probe(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    try {
      await fetch(url, { method: "GET", mode: "no-cors", cache: "no-store", signal: controller.signal });
      return true;
    } catch (_) { return false; }
    finally { clearTimeout(timeout); }
  }
  async function run() {
    if (refresh) refresh.disabled = true;
    if (current) current.textContent = "Проверка текущей сети и сайтов облачных провайдеров…";
    const online = navigator.onLine !== false;
    const siteOk = online && await probe(location.origin + "/");
    mark("[data-readiness-current-state]", siteOk ? "pass" : "fail", siteOk ? "+" : "−");
    const reason = find("[data-readiness-current-reason]");
    if (reason) reason.textContent = siteOk ? "Сетевой запрос к домену завершился. Из-за no-cors браузер не раскрывает HTTP-код и содержимое страницы." : "Сетевой запрос не завершился. Возможны DNS, TLS или сетевое ограничение.";
    if (mode && mode.value !== "unknown") {
      samples[mode.value] = { ok: siteOk, at: new Date().toISOString(), reason: siteOk ? "Сетевой запрос завершился; HTTP-код не проверен." : "Сетевой запрос не завершился." };
      try { localStorage.setItem("kc-readiness-network-samples", JSON.stringify(samples)); } catch (_) {}
    }
    renderSamples();
    const endpoints = Array.from(root.querySelectorAll("[data-core-endpoint]"));
    await Promise.all(endpoints.map(async (tr) => {
      const kind = tr.dataset.coreEndpoint;
      const url = tr.dataset.coreEndpointUrl;
      const cell = tr.querySelector("[data-core-endpoint-state]");
      const detail = tr.querySelector("[data-core-endpoint-reason]");
      let ok = false;
      let message = "Проверка не выполнена.";
      if (kind === "health") {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6000);
        try {
          const response = await fetch(url, { cache: "no-store", signal: controller.signal });
          const payload = await response.json();
          ok = response.ok && payload.ok === true;
          message = ok
            ? "Worker API подтвердил health. AI: " + (payload.aiConfigured ? "настроен" : "не настроен") + "; семейный вход Google: " + (payload.googleConfigured ? "настроен" : "не настроен") + "; Telegram: " + (payload.telegramConfigured ? "настроен" : "не настроен") + "."
            : "Worker вернул HTTP " + response.status + " или неподтверждённый health-ответ.";
        } catch (_) {
          message = "Нет подтверждённого ответа API. Возможны TLS, DNS, CORS или сетевое ограничение.";
        } finally { clearTimeout(timeout); }
      } else {
        ok = await probe(url);
        message = ok
          ? (kind === "pages" ? "Сетевой запрос к GitHub Pages завершился. HTTP-код, содержимое и работа API этим способом не подтверждаются; это только статическая резервная копия." : "Сетевой запрос к публичной странице завершился. HTTP-код и корректность содержимого этим способом не подтверждаются.")
          : "Сетевой запрос не завершился за отведённое время. Регион и причина сбоя не определяются.";
      }
      if (cell) {
        cell.textContent = ok ? (kind === "health" ? "+ API подтвердил health" : "+ Запрос завершён") : "− Нет ответа";
        cell.dataset.state = ok ? "pass" : "fail";
      }
      if (detail) detail.textContent = message;
    }));
    const providers = Array.from(root.querySelectorAll("[data-cloud-probe]"));
    await Promise.all(providers.map(async (tr) => {
      const ok = await probe(tr.dataset.cloudProbe);
      const cell = tr.querySelector("[data-cloud-state]");
      if (cell) {
        cell.textContent = ok ? "+ Запрос завершён" : "− Нет ответа";
        cell.dataset.state = ok ? "pass" : "fail";
        cell.title = ok ? "Браузер завершил запрос. HTTP-код, авторизация и доступность семейных файлов не проверены." : "Запрос не завершился. Возможны тайм-аут, DNS, TLS или блокировка; точная причина браузеру неизвестна.";
      }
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
        const available = features.filter((x) => x[1]).length;
        if (status) { status.textContent = "API " + available + "/" + features.length; status.dataset.state = available === features.length ? "pass" : "partial"; }
        if (detail) detail.textContent = "Браузер определён автоматически. Проверены IndexedDB, Service Worker, File API и WebGL. Полный интерфейсный прогон этим тестом не подтверждается.";
      }
    }
    const browserInfo = find("[data-readiness-browser]");
    if (browserInfo) browserInfo.textContent = "Текущий браузер: " + browser + ". Базовые API: " + features.map((x) => x[0] + " " + (x[1] ? "+" : "−")).join(" · ") + ".";
    if (current) current.textContent = "Последняя проверка: " + new Date().toLocaleString() + ". Режим сети: " + (mode.value === "with-vpn" ? "VPN" : mode.value === "without-vpn" ? "без VPN" : "не указан") + ".";
    if (refresh) refresh.disabled = false;
  }
  renderSamples();
  mark("[data-readiness-russia]", "unknown", "?");
  mark("[data-readiness-china]", "unknown", "?");
  mark("[data-readiness-world]", "unknown", "?");
  if (refresh) refresh.addEventListener("click", run);
  if (mode) mode.addEventListener("change", run);
  window.addEventListener("online", run);
  window.addEventListener("offline", () => {
    mark("[data-readiness-current-state]", "fail", "−");
    const reason = find("[data-readiness-current-reason]");
    if (reason) reason.textContent = "Устройство сообщает об отсутствии сети.";
  });
  const details = root.closest("details");
  let refreshTimer = null;
  const syncRefreshTimer = () => {
    if (details && details.open && !refreshTimer) refreshTimer = setInterval(run, 300000);
    if ((!details || !details.open) && refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }
  };
  if (details) details.addEventListener("toggle", () => { if (details.open) run(); syncRefreshTimer(); });
  syncRefreshTimer();
  document.addEventListener("visibilitychange", () => { if (!document.hidden && details && details.open) run(); });
})();