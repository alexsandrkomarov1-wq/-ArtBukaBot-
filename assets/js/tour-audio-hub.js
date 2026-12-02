(() => {
  "use strict";
  const root = document.querySelector("[data-tour-audio-hub]");
  if (!root) return;

  const form = root.querySelector("[data-tour-audio-form]");
  const titleInput = root.querySelector("[data-tour-audio-title]");
  const urlInput = root.querySelector("[data-tour-audio-url]");
  const audio = root.querySelector("[data-tour-audio-element]");
  const status = root.querySelector("[data-tour-audio-status]");
  const clear = root.querySelector("[data-tour-audio-clear]");
  const queue = root.querySelector("[data-tour-audio-queue]");
  const items = [];

  const safeAudioUrl = (value) => {
    try {
      const url = new URL(value.trim());
      return url.protocol === "https:" ? url.href : null;
    } catch (_) {
      return null;
    }
  };

  function renderQueue() {
    queue.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "media-list-empty";
      empty.textContent = "Список появится после добавления прямой HTTPS-ссылки на аудиофайл.";
      queue.append(empty);
      return;
    }
    items.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "media-item";
      button.setAttribute("aria-label", "Воспроизвести: " + item.title);
      const icon = document.createElement("span");
      icon.className = "media-item-preview";
      icon.textContent = "♫";
      const info = document.createElement("span");
      info.className = "media-item-info";
      const name = document.createElement("strong");
      name.textContent = item.title;
      const meta = document.createElement("small");
      meta.textContent = "Аудиоэкскурсия · " + (index + 1);
      info.append(name, meta);
      button.append(icon, info);
      button.addEventListener("click", () => loadItem(index));
      queue.append(button);
    });
  }

  function loadItem(index) {
    const item = items[index];
    if (!item) return;
    audio.pause();
    audio.src = item.url;
    audio.load();
    status.textContent = "Подготовлен трек: " + item.title + ". Нажмите Play. Воспроизведение начнётся только по вашему действию.";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const url = safeAudioUrl(urlInput.value);
    if (!url) {
      status.textContent = "Нужна корректная прямая HTTPS-ссылка на аудиофайл. Обычная ссылка на страницу экскурсии сюда не подойдёт.";
      return;
    }
    const title = titleInput.value.trim() || "Аудиоэкскурсия " + (items.length + 1);
    items.push({ title, url });
    renderQueue();
    loadItem(items.length - 1);
    urlInput.value = "";
    titleInput.value = "";
  });

  clear.addEventListener("click", () => {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    items.length = 0;
    renderQueue();
    status.textContent = "Список и текущий аудиопоток очищены. Ничего не сохранялось в архив.";
  });

  audio.addEventListener("error", () => {
    status.textContent = "Не удалось воспроизвести источник. Проверьте прямую ссылку, доступность файла и аудиокодек. Некоторые сервисы разрешают прослушивание только внутри собственного приложения.";
  });

  audio.addEventListener("playing", () => {
    status.textContent = "Аудио воспроизводится. Плеер не запрашивает геолокацию и не отправляет маршрут или данные архива.";
  });

  renderQueue();
})();
