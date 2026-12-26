(() => {
 "use strict";
 const $ = id => document.getElementById(id);
 const root = document.querySelector(".assistant");
 const panel = $("ira-settings-panel");
 const toggle = $("ira-settings-toggle");
 if (!root || !panel || !toggle) return;
 const STORE = "kc-ira-assistant-settings-v1";
 const defaults = { wakeWord: false, newsSource: "rbc", theme: "auto" };
 let settings = { ...defaults };
 try { settings = { ...defaults, ...JSON.parse(localStorage.getItem(STORE) || "{}") }; } catch (_) {}
 const save = () => { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (_) {} };
 const status = (id, message, state) => {
  const node = $(id); if (!node) return;
  node.textContent = message;
  if (state) node.dataset.state = state;
 };
 const openPanel = () => {
  panel.hidden = false;
  toggle.setAttribute("aria-expanded", "true");
  $("ira-settings-close")?.focus();
  checkNetwork();
 };
 const closePanel = () => {
  panel.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
  toggle.focus();
 };
 toggle.addEventListener("click", () => panel.hidden ? openPanel() : closePanel());
 $("ira-settings-close")?.addEventListener("click", closePanel);
 document.addEventListener("keydown", event => { if (event.key === "Escape" && !panel.hidden) closePanel(); });
 const releaseUrl = new URL($("ira-network-retry")?.dataset.releaseUrl || "/release.json", location.href).href;
 async function checkNetwork() {
  const button = $("ira-network-retry");
  if (button) button.disabled = true;
  if (!navigator.onLine) {
   status("ira-network-status", "Отсутствует подключение к сети.", "failure");
   if (button) button.disabled = false;
   return false;
  }
  status("ira-network-status", "Проверяю доступ к сервисам…", "pending");
  try {
   const response = await fetch(releaseUrl, { method: "GET", cache: "no-store", credentials: "omit" });
   if (!response.ok) throw new Error("HTTP " + response.status);
   await response.json();
   status("ira-network-status", "Подключение к сети доступно.", "success");
   return true;
  } catch (error) {
   status("ira-network-status", "Отсутствует подключение к сети или сервис недоступен. " + (error?.message || ""), "failure");
   return false;
  } finally { if (button) button.disabled = false; }
 }
 $("ira-network-retry")?.addEventListener("click", checkNetwork);
 async function checkLocalAI() {
  status("ira-local-ai-status", "Проверяю локальную ИИ на этом устройстве…", "pending");
  const desktop = window.komarovaDesktop;
  try {
   if (desktop && typeof desktop.diagnostics === "function") {
    const result = await desktop.diagnostics();
    if (result?.ok && result.localModel?.available) {
     status("ira-local-ai-status", "Локальная ИИ подключена: " + result.localModel.model, "success");
     status("ira-devices-status", "На этом устройстве локальная ИИ доступна. Общий список других устройств пока не подключён.", "success");
     return true;
    }
    throw new Error(result?.localModel?.error || result?.message || "Локальная модель не обнаружена.");
   }
   const controller = new AbortController();
   const timer = setTimeout(() => controller.abort(), 3500);
   try {
    const response = await fetch("http://127.0.0.1:8766/health", { cache: "no-store", credentials: "omit", signal: controller.signal });
    const health = await response.json().catch(() => ({}));
    if (!response.ok || health.ok !== true || !health.model) throw new Error(health.error || "Локальный мост не подтвердил готовность.");
    status("ira-local-ai-status", "Локальная ИИ подключена: " + health.model, "success");
    status("ira-devices-status", "Локальная ИИ доступна на этом устройстве. Общий список других устройств пока не подключён.", "success");
    return true;
   } finally { clearTimeout(timer); }
  } catch (error) {
   const message = error?.name === "AbortError" ? "Время ожидания локального моста истекло." : (error?.message || String(error));
   status("ira-local-ai-status", "Локальная ИИ не подключена. " + message, "failure");
   status("ira-devices-status", "Это устройство пока не подтвердило локальное подключение. Общий реестр устройств ещё не развёрнут.", "failure");
   return false;
  }
 }
 function selectLocalMode() {
  const select = $("ira-ai-mode");
  if (select && [...select.options].some(option => option.value === "local")) {
   select.value = "local";
   select.dispatchEvent(new Event("change", { bubbles: true }));
  }
 }
 $("ira-local-ai-connect")?.addEventListener("click", () => { selectLocalMode(); checkLocalAI(); });
 $("ira-devices-connect")?.addEventListener("click", () => { selectLocalMode(); checkLocalAI(); });
 function applyTheme() {
  const dark = settings.theme === "dark" || (settings.theme === "auto" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("ira-assistant-dark", !!dark);
  root.dataset.theme = settings.theme;
 }
 const themeSelect = $("ira-theme");
 if (themeSelect) {
  themeSelect.value = settings.theme;
  themeSelect.addEventListener("change", () => { settings.theme = themeSelect.value; save(); applyTheme(); });
 }
 window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (settings.theme === "auto") applyTheme(); });
 applyTheme();
 const newsSelect = $("ira-news-source");
 if (newsSelect) {
  newsSelect.value = settings.newsSource === "rbc" ? "rbc" : "rbc";
  newsSelect.addEventListener("change", () => { settings.newsSource = newsSelect.value; save(); });
 }
 let wakeRecognition = null;
 let wakeRestartTimer = null;
 let wakeActive = false;
 let wakeAllowed = !new URLSearchParams(location.search).has("embed");
 function stopWakeWord() {
  wakeActive = false;
  if (wakeRestartTimer) clearTimeout(wakeRestartTimer);
  wakeRestartTimer = null;
  try { wakeRecognition?.stop(); } catch (_) {}
 }
 function startWakeWord() {
  if (!settings.wakeWord || !wakeAllowed || document.visibilityState === "hidden" || wakeActive) return;
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) {
   settings.wakeWord = false; save();
   const checkbox = $("ira-wake-word"); if (checkbox) checkbox.checked = false;
   status("ira-wake-status", "В этом браузере нет распознавания речи для активации по имени.", "failure");
   return;
  }
  try {
   wakeRecognition = new Speech();
   wakeRecognition.lang = "ru-RU";
   wakeRecognition.continuous = true;
   wakeRecognition.interimResults = false;
   wakeRecognition.onresult = event => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
     const phrase = String(event.results[i][0]?.transcript || "").toLocaleLowerCase("ru-RU").replace(/ё/g, "е");
     if (/(^|[^\\p{L}])ирочк[аеиу]?($|[^\\p{L}])/u.test(phrase)) {
      stopWakeWord();
      status("ira-wake-status", "Услышала имя. Включаю голосовой диалог.", "success");
      $("assistant-mic")?.click();
      break;
     }
    }
   };
   wakeRecognition.onerror = event => {
    if (event.error === "not-allowed" || event.error === "service-not-allowed") {
     settings.wakeWord = false; save();
     const checkbox = $("ira-wake-word"); if (checkbox) checkbox.checked = false;
     status("ira-wake-status", "Нет разрешения на микрофон. Активация по имени выключена.", "failure");
    } else status("ira-wake-status", "Распознавание временно недоступно: " + event.error, "failure");
   };
   wakeRecognition.onend = () => {
    wakeActive = false;
    if (settings.wakeWord && wakeAllowed && document.visibilityState !== "hidden" && $("assistant-mic")?.dataset.listening !== "true") {
     wakeRestartTimer = setTimeout(startWakeWord, 900);
    }
   };
   wakeRecognition.start();
   wakeActive = true;
   status("ira-wake-status", "Ирочка слушает имя, пока открыто это окно.", "success");
  } catch (error) {
   wakeActive = false;
   status("ira-wake-status", "Не удалось включить распознавание: " + (error?.message || String(error)), "failure");
  }
 }
 const wakeCheckbox = $("ira-wake-word");
 if (wakeCheckbox) {
  wakeCheckbox.checked = !!settings.wakeWord;
  wakeCheckbox.addEventListener("change", () => {
   settings.wakeWord = wakeCheckbox.checked; save();
   if (settings.wakeWord) startWakeWord();
   else { stopWakeWord(); status("ira-wake-status", "Активация по имени выключена."); }
  });
 }
 $("assistant-mic")?.addEventListener("click", stopWakeWord);
 window.addEventListener("message", event => {
  if (event.origin !== location.origin || event.source !== window.parent || event.data?.type !== "kc-ira-panel-visibility") return;
  wakeAllowed = event.data.visible === true;
  if (wakeAllowed) startWakeWord();
  else stopWakeWord();
 });
 document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") stopWakeWord();
  else if (settings.wakeWord) startWakeWord();
 });
 window.addEventListener("pagehide", stopWakeWord);
 if (settings.wakeWord) startWakeWord();
 $("ira-clear-history")?.addEventListener("click", async () => {
  if (!window.confirm("Удалить историю диалога, поисковые запросы и кэш Ирочки на этом устройстве? Семейные карточки и файлы не затрагиваются.")) return;
  const patterns = [/^kc-ira-(dialogue|draft|search|search-history)/i, /^kc-search-(history|queries)/i, /^ira-search-/i];
  try {
   for (const storage of [window.localStorage, window.sessionStorage]) {
    const keys = [];
    for (let i = 0; i < storage.length; i++) { const key = storage.key(i); if (key && patterns.some(pattern => pattern.test(key))) keys.push(key); }
    keys.forEach(key => storage.removeItem(key));
   }
  } catch (_) {}
  try {
   if ("caches" in window) {
    const names = await caches.keys();
    await Promise.all(names.filter(name => /ira-assistant|ira-search/i.test(name)).map(name => caches.delete(name)));
   }
  } catch (_) {}
  status("ira-network-status", "История Ирочки и поисковые запросы очищены. Перезагружаю помощника…", "success");
  setTimeout(() => location.reload(), 650);
 });
 checkNetwork();
 checkLocalAI();
})();