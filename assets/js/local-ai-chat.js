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
  status("wait", "Проверяю…");
  try {
    const response = await fetch(endpoint + "/health", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || "Локальная модель не отвечает.");
    status("ok", "Модель подключена");
    $("ai-model-note").textContent = "Модель: " + data.model + " · сервер 127.0.0.1:8080";
    $("ai-connection").textContent = "Локальный мост работает. Вопросы обрабатываются на этом компьютере.";
  } catch (error) {
    const desktop = desktopChat();
    if (desktop) {
      status("ok", "Windows Desktop · локальный движок");
      $("ai-model-note").textContent = "Диалог идёт через встроенный Windows-мост к локальной модели.";
      $("ai-connection").textContent = "Используется уже существующее подключение Electron к 127.0.0.1:8080.";
    } else {
      status("error", "Локальный мост не найден");
      $("ai-model-note").textContent = error.message || "Нет ответа от локального моста.";
      $("ai-connection").textContent = "Запустите tools/local-ai-bridge.ps1 в PowerShell 7 на этом компьютере, затем повторите проверку. Если браузер спросит доступ к локальной сети, разрешите его для этого сайта.";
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
    let result;
    const desktop = desktopChat();
    if (desktop) {
      result = await desktop({ prompt, history });
    } else {
      const response = await fetch(endpoint + "/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, history })
      });
      result = await response.json();
      if (!response.ok && !result.message) throw new Error(result.error || "Локальный мост вернул HTTP " + response.status);
    }
    if (!result || !result.ok || !result.text) throw new Error(result?.message || result?.error || "Модель не вернула ответ.");
    history.push({ role: "user", content: prompt }, { role: "assistant", content: result.text });
    if (history.length > 20) history.splice(0, history.length - 20);
    $("ai-answer").textContent = result.text;
    $("ai-model-note").textContent = "Ответ получен от модели: " + (result.model || "локальный движок");
    $("ai-prompt").value = "";
    status("ok", "Ответ получен");
  } catch (error) {
    $("ai-answer").textContent = "Не удалось получить ответ.\n\n" + (error.message || String(error));
    status("error", "Ошибка подключения");
    $("ai-model-note").textContent = "Проверьте, что Qwen3 запущена на 127.0.0.1:8080 и локальный мост активен.";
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