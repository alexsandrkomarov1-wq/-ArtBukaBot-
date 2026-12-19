(() => {
  "use strict";
  const input = document.getElementById("kc-native-media-files");
  const list = document.getElementById("kc-native-playlist");
  const status = document.getElementById("kc-native-status");
  const title = document.getElementById("kc-native-title");
  const urlInput = document.getElementById("kc-native-url");
  const openUrl = document.getElementById("kc-native-open-url");
  const launch = document.getElementById("kc-native-launch");
  if (!input || !list || !status || !title || !launch) return;

  let items = [];
  let active = -1;
  const objectUrls = new Set();

  const kindFrom = (name, mime = "") => {
    const ext = (name.split(".").pop() || "").toLowerCase();
    if (mime.startsWith("audio/") || /^(mp3|wav|ogg|oga|opus|m4a|aac|flac)$/.test(ext)) return "audio";
    if (mime.startsWith("image/") || /^(jpg|jpeg|png|gif|webp|avif|bmp|svg)$/.test(ext)) return "image";
    if (mime.startsWith("video/") || /^(mp4|m4v|webm|ogv|mov|mpeg|mpg|3gp|mkv)$/.test(ext)) return "video";
    return "media";
  };

  const selectItem = index => {
    if (!items.length) return;
    active = (index + items.length) % items.length;
    const item = items[active];
    title.textContent = item.name;
    launch.disabled = false;
    status.textContent = (item.local ? "Локальный файл выбран. " : "Ссылка подготовлена. ") +
      "Нажми «Открыть в Chrome», чтобы запустить отдельный встроенный просмотрщик браузера.";
    [...list.children].forEach((node, i) => node.setAttribute("aria-current", i === active ? "true" : "false"));
  };

  const render = () => {
    list.replaceChildren();
    items.forEach((item, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "kc-native-media-item";
      const prefix = item.kind === "video" ? "Видео · " : item.kind === "audio" ? "Аудио · " : item.kind === "image" ? "Фото · " : "Файл · ";
      button.textContent = prefix + item.name;
      button.setAttribute("aria-current", i === active ? "true" : "false");
      button.addEventListener("click", () => selectItem(i));
      list.append(button);
    });
  };

  const addFiles = files => {
    const added = [];
    Array.from(files || []).forEach(file => {
      const kind = kindFrom(file.name, (file.type || "").toLowerCase());
      if (kind === "media" && !file.type) return;
      const url = URL.createObjectURL(file);
      objectUrls.add(url);
      added.push({ name: file.name, kind, url, local: true });
    });
    if (added.length) {
      items = added;
      active = -1;
      render();
      selectItem(0);
    } else {
      status.textContent = "Не удалось определить тип выбранного файла.";
    }
  };

  input.addEventListener("change", () => {
    addFiles(input.files);
    input.value = "";
  });

  openUrl?.addEventListener("click", () => {
    let url;
    try { url = new URL(urlInput.value.trim()); }
    catch (_) { status.textContent = "Введи полную прямую HTTPS-ссылку на файл."; return; }
    if (url.protocol !== "https:") {
      status.textContent = "Разрешены только HTTPS-ссылки.";
      return;
    }
    const name = decodeURIComponent(url.pathname.split("/").pop() || "Внешний файл");
    items = [{ name, kind: kindFrom(name), url: url.href, local: false }];
    active = -1;
    render();
    selectItem(0);
  });

  launch.addEventListener("click", () => {
    if (active < 0 || !items[active]) return;
    const opened = window.open(items[active].url, "_blank");
    if (opened) status.textContent = "Файл передан отдельной вкладке Chrome. Воспроизведение выполняет встроенный просмотрщик браузера.";
    else status.textContent = "Браузер заблокировал новую вкладку. Разреши всплывающие окна для этого сайта и повтори запуск.";
  });

  document.getElementById("kc-native-prev")?.addEventListener("click", () => selectItem(active - 1));
  document.getElementById("kc-native-next")?.addEventListener("click", () => selectItem(active + 1));
  window.addEventListener("pagehide", () => objectUrls.forEach(url => URL.revokeObjectURL(url)));
})();