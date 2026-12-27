(() => {
  "use strict";
  const root = document.querySelector(".assistant");
  if (!root || root.dataset.companionReady) return;
  root.dataset.companionReady = "true";
  const byId = id => document.getElementById(id);
  const mode = byId("ira-ai-mode");
  const modeStatus = byId("ira-ai-mode-status");
  const mic = byId("assistant-mic");
  const voiceNote = byId("assistant-voice-note");
  const avatar = root.querySelector(".assistant-avatar");
  const capability = document.createElement("p");
  capability.className = "assistant-note ira-voice-capability";
  capability.id = "ira-voice-capability";
  capability.setAttribute("aria-live", "polite");
  const recognition = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const nativeVoice = !!(window.KCNativeVoiceBridge && typeof window.KCNativeVoiceBridge.startListening === "function");
  const tts = !!(window.KCNativeVoiceBridge && typeof window.KCNativeVoiceBridge.speak === "function") ||
    ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
  capability.textContent = "Голосовой ввод: " + (nativeVoice ? "системный модуль Android" : recognition ? "поддерживается браузером, разрешение запрашивается при нажатии" : "не поддерживается в этом окружении") +
    ". Озвучивание: " + (tts ? "доступен голос устройства" : "не поддерживается") + ".";
  if (voiceNote) voiceNote.insertAdjacentElement("afterend", capability);
  const updateMode = () => {
    if (!mode) return;
    const label = mode.options[mode.selectedIndex]?.textContent?.trim() || "не выбран";
    root.dataset.aiMode = mode.value;
    root.dataset.aiModeLabel = label;
  };
  mode?.addEventListener("change", updateMode);
  updateMode();
  const reflectStatus = () => {
    if (!modeStatus) return;
    const status = modeStatus.textContent.trim();
    root.dataset.aiStatus = status.slice(0, 180);
    const live = byId("assistant-live-state");
    if (live && status) live.title = status;
  };
  if (modeStatus && window.MutationObserver) {
    new MutationObserver(reflectStatus).observe(modeStatus, { childList: true, characterData: true, subtree: true, attributes: true });
    reflectStatus();
  }
  if (mic) {
    mic.setAttribute("aria-pressed", "false");
    mic.addEventListener("click", () => {
      window.setTimeout(() => {
        const listening = mic.dataset.listening === "true" || avatar?.classList.contains("is-listening");
        mic.setAttribute("aria-pressed", String(!!listening));
      }, 0);
    });
  }
  byId("assistant-stop")?.addEventListener("click", () => {
    mic?.setAttribute("aria-pressed", "false");
    if (mic) delete mic.dataset.listening;
  });
  const answer = byId("assistant-answer");
  answer?.setAttribute("aria-label", "История разговора с Ирочкой");
  byId("assistant-input")?.setAttribute("aria-label", "Введите сообщение Ирочке. Enter отправляет, Shift плюс Enter переносит строку.");
  root.querySelectorAll("[data-assistant-prompt]").forEach(button => {
    button.setAttribute("aria-label", button.textContent.trim() + ". Отправить Ирочке запрос на открытие раздела.");
  });
})();