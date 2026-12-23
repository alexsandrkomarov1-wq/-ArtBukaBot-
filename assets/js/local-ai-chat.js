(() => {
"use strict";
const $ = id => document.getElementById(id);
const endpoint = "http://127.0.0.1:8765";
const history = [];
let busy = false;
function status(state, message) {
  const node = $("ai-status");
  node.dataset.state = state;
  node.textContent = message;
}
function desktopChat() {
  return window.komarovaDesktop && typeof window.komarovaDesktop.chat === "function"
    ? window.komarovaDesktop.chat.bind(window.komarovaDesktop) : null;
}
async function check() {
  status("wait", "Проверяю локальную модель…");
  try {
    const response = await fetch(endpoint + "/health", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || "Локальная модель пока не отвечает.");
    status("ok", "Локальная модель подключена");
    $("ai-model-note").textContent = "Модель: " + data.model + " · локальный сервер 127.0.0.1:8080";
    $("ai-connection").textContent = "Локальный мост работает. Запросы обрабатываются на этом компьютере и не уходят в облако.";
  } catch (error) {
    const desktop = desktopChat();
    if (desktop) {
      status("wait", "Проверяю встроенный Windows-мост…");
      try {
        if (typeof window.komarovaDesktop.diagnostics !== "function") throw new Error("Диагностика Windows-моста недоступна.");
        const diagnostics = await window.komarovaDesktop.diagnostics();
        const localModel = diagnostics?.localModel;
        if (diagnostics?.ok && localModel?.available) {
          status("ok", "Windows Desktop · локальный движок");
          $("ai-model-note").textContent = "Модель: " + localModel.model + " · сервер 127.0.0.1:8080";
          $("ai-connection").textContent = "Используется встроенный Windows-мост. Запросы остаются на этом компьютере.";
          return;
        }
        throw new Error(localModel?.error || diagnostics?.message || "Qwen3 не отвечает.");
      } catch (desktopError) {
        status("error", "Локальная модель недоступна");
        $("ai-model-note").textContent = desktopError.message || error.message;
        $("ai-connection").textContent = "Проверьте запуск локальной модели. В обычном браузере скачайте local-ai-bridge.ps1 и запустите его в PowerShell 7. Скрипт сам запустит локальную модель и локальный мост.";
      }
    } else {
      status("error", "Локальный мост не найден");
      $("ai-model-note").textContent = error.message || "Нет ответа от локального моста.";
      $("ai-connection").textContent = "Скачайте local-ai-bridge.ps1 по ссылке ниже и запустите в PowerShell 7. Скрипт автоматически запустит локальную модель (если она ещё не запущена), дождётся загрузки и откроет мост на 127.0.0.1:8765. Окно PowerShell оставьте открытым.";
    }
  }
}
async function send() {
  if (busy) return;
  const prompt = $("ai-prompt").value.trim();
  if (!prompt) return;
  busy = true;
  $("ai-send").disabled = true;
  $("ai-answer").textContent = "Модель формирует ответ…";
  try {
    const localRequest = async () => {
      const desktop = desktopChat();
      if (desktop) return await desktop({ prompt, history, context: window.KCIraPageContext?.capture?.() || null });
      const response = await fetch(endpoint + "/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, history, context: window.KCIraPageContext?.capture?.() || null }),
        cache: "no-store"
      });
      const localResult = await response.json();
      if (!response.ok || !localResult.ok) throw new Error(localResult.error || localResult.message || "Локальный мост вернул HTTP " + response.status);
      return localResult;
    };
    const result = window.KCIraAI
      ? await window.KCIraAI.ask(prompt, localRequest)
      : await localRequest();
    if (!result || !result.ok || !result.text) throw new Error(result?.message || result?.error || "Модель не вернула ответ.");
    history.push({ role: "user", content: prompt }, { role: "assistant", content: result.text });
    if (history.length > 20) history.splice(0, history.length - 20);
    $("ai-answer").textContent = result.text;
    $("ai-model-note").textContent = "Ответ получен через " + (result.mode === "internet" ? "интернет-модель" : "локальную модель") + ": " + (result.model || "движок");
    $("ai-prompt").value = "";
    status("ok", "Ответ получен");
  } catch (error) {
    $("ai-answer").textContent = "Не удалось получить ответ.\n\n" + (error.message || String(error));
    status("error", "Ошибка подключения");
    $("ai-model-note").textContent = "Проверьте, что Qwen3 и локальный мост доступны. Если окно моста уже открыто, не запускайте второй экземпляр.";
  } finally {
    busy = false;
    $("ai-send").disabled = false;
  }
}
$("ai-send").addEventListener("click", send);
$("ai-prompt").addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(); }
});
$("ai-check").addEventListener("click", check);
$("ai-clear").addEventListener("click", () => { history.length = 0; $("ai-answer").textContent = "Диалог очищен."; });
$("ai-speak").addEventListener("click", () => {
  const text = $("ai-answer").textContent.trim();
  if (!text || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ru-RU";
  speechSynthesis.speak(utterance);
});
check();
})();
