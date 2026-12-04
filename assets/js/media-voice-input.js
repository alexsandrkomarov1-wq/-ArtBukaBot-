(() => {
  "use strict";

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let active = null;

  document.querySelectorAll("[data-voice-target]").forEach((button) => {
    const targetId = button.dataset.voiceTarget;
    const target = document.getElementById(targetId);
    const status = document.getElementById(button.dataset.voiceStatus || "");
    if (!target) {
      button.disabled = true;
      return;
    }
    if (!Recognition) {
      button.addEventListener("click", () => {
        if (status) status.textContent = "Голосовой ввод не поддерживается этим браузером. Откройте страницу в Chrome на Android или используйте клавиатуру с голосовым вводом.";
      });
      return;
    }

    button.addEventListener("click", () => {
      if (active && active.button === button) {
        active.recognition.stop();
        return;
      }
      if (active) {
        try { active.recognition.stop(); } catch (_) {}
      }
      const recognition = new Recognition();
      recognition.lang = "ru-RU";
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;
      active = { recognition, button };
      button.setAttribute("aria-pressed", "true");
      button.textContent = "■ Остановить диктовку";
      if (status) status.textContent = "Слушаю… Разрешите доступ к микрофону, если браузер спросит.";
      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const phrase = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalText += phrase;
          else interimText += phrase;
        }
        if (finalText.trim()) {
          const separator = target.value && !/\s$/.test(target.value) ? " " : "";
          target.value += separator + finalText.trim();
          target.dispatchEvent(new Event("input", { bubbles: true }));
          target.dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (status) status.textContent = interimText
          ? "Распознано: " + interimText
          : (finalText ? "Текст добавлен в поле." : "Распознаю речь…");
      };
      recognition.onerror = (event) => {
        if (status) {
          const message = event.error === "not-allowed"
            ? "Доступ к микрофону запрещён. Разрешите микрофон для сайта в настройках Chrome."
            : event.error === "no-speech"
              ? "Речь не обнаружена. Нажмите кнопку и повторите."
              : "Ошибка голосового ввода: " + event.error;
          status.textContent = message;
        }
      };
      recognition.onend = () => {
        button.setAttribute("aria-pressed", "false");
        button.textContent = "🎙 " + (targetId === "media-vault-search" ? "Голосовой поиск" : "Надиктовать описание");
        if (active && active.button === button) active = null;
      };
      try {
        recognition.start();
      } catch (error) {
        button.setAttribute("aria-pressed", "false");
        button.textContent = "🎙 " + (targetId === "media-vault-search" ? "Голосовой поиск" : "Надиктовать описание");
        active = null;
        if (status) status.textContent = "Не удалось запустить микрофон: " + error.message;
      }
    });
  });
})();