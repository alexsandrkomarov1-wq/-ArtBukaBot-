(() => {
  "use strict";
  const button = document.getElementById("media-assistant-voice");
  const status = document.getElementById("media-assistant-status");
  const search = document.getElementById("media-session-search");
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!button || !status || !search) return;
  const say = (message) => { status.textContent = message; };
  const filterBy = (kind) => document.querySelector('[data-filter="' + kind + '"]')?.click();
  const activePlayer = () => {
    const video = document.getElementById("media-video");
    const audio = document.getElementById("media-audio");
    return [video, audio].find((player) => player && !player.hidden) || null;
  };
  const searchFor = (term, openFirst) => {
    search.value = term;
    search.dispatchEvent(new Event("input", { bubbles: true }));
    const first = document.querySelector("#media-list .media-item");
    if (openFirst && first) first.click();
    const count = document.querySelectorAll("#media-list .media-item").length;
    say(count ? (openFirst ? "Открыт первый найденный материал." : "Найдено материалов: " + count + ".")
      : "Совпадений нет. Проверь название или выбери папку с файлами.");
  };
  const execute = (raw) => {
    const command = String(raw || "").toLocaleLowerCase("ru").trim().replace(/[.!?,;:]+$/g, "");
    if (!command) { say("Команда не распознана. Повтори запрос."); return; }
    if (/^(покажи|открой|выбери)?\s*(все|всё|все файлы|всё содержимое)$/.test(command)) {
      searchFor("", false); filterBy("all"); return;
    }
    const type = command.match(/^(?:покажи\s+|отфильтруй\s+)?(фото|фотографии|картинки|видео|ролики|аудио|музыку|документы)$/);
    if (type) {
      const kind = /^(фото|фотографии|картинки)$/.test(type[1]) ? "image"
        : /^(видео|ролики)$/.test(type[1]) ? "video"
        : /^(аудио|музыку)$/.test(type[1]) ? "audio" : "document";
      searchFor("", false); filterBy(kind); say("Показываю: " + type[1] + "."); return;
    }
    if (/^(следующее|дальше|следующий файл)$/.test(command)) {
      document.getElementById("media-next")?.click(); say("Следующий материал."); return;
    }
    if (/^(предыдущее|предыдущий файл|назад)$/.test(command)) {
      document.getElementById("media-prev")?.click(); say("Предыдущий материал."); return;
    }
    if (/^(пауза|приостанови|останови воспроизведение|стоп)$/.test(command)) {
      const player = activePlayer(); if (player) player.pause();
      say(player ? "Воспроизведение приостановлено." : "Сейчас нет активного аудио или видео."); return;
    }
    if (/^(включи|продолжи|воспроизведи|играй)$/.test(command)) {
      const player = activePlayer();
      if (player) player.play().then(() => say("Воспроизведение запущено."))
        .catch(() => say("Нажми кнопку воспроизведения на плеере."));
      else say("Сначала открой видео или аудио.");
      return;
    }
    if (/^(на весь экран|полный экран|разверни)$/.test(command)) {
      document.getElementById("media-fullscreen")?.click(); say("Переключаю полноэкранный режим."); return;
    }
    if (/^(слайдшоу|запусти слайдшоу|останови слайдшоу)$/.test(command)) {
      document.getElementById("media-slideshow")?.click(); say("Переключаю слайдшоу."); return;
    }
    const openMatch = command.match(/^(?:открой|открой файл|покажи файл)\s+(.+)$/);
    const findMatch = command.match(/^(?:найди|найти|ищи|поиск|поищи)\s+(.+)$/);
    if (openMatch) { searchFor(openMatch[1], true); return; }
    if (findMatch) { searchFor(findMatch[1], false); return; }
    searchFor(command, false);
  };
  button.addEventListener("click", () => {
    if (!Recognition) { say("Голосовые команды не поддерживаются этим браузером. Используй поле поиска."); return; }
    const recognition = new Recognition();
    recognition.lang = "ru-RU"; recognition.interimResults = true;
    recognition.continuous = false; recognition.maxAlternatives = 1;
    button.disabled = true; say("Слушаю команду. Разреши доступ к микрофону, если Chrome спросит.");
    recognition.onresult = (event) => {
      const result = event.results[event.resultIndex]; if (!result) return;
      const transcript = result[0].transcript;
      if (result.isFinal) execute(transcript); else say("Слышу: " + transcript);
    };
    recognition.onerror = (event) => {
      say(event.error === "not-allowed" ? "Нет доступа к микрофону. Разреши его для сайта в настройках Chrome."
        : event.error === "no-speech" ? "Речь не обнаружена. Нажми кнопку и повтори."
        : "Голосовой ввод недоступен: " + event.error);
    };
    recognition.onend = () => { button.disabled = false; };
    try { recognition.start(); }
    catch (error) { button.disabled = false; say("Не удалось запустить микрофон: " + error.message); }
  });
})();