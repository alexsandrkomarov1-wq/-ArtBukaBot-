(() => {
  "use strict";
  const input = document.getElementById("kc-native-media-files");
  const audio = document.getElementById("kc-native-audio");
  const video = document.getElementById("kc-native-video");
  const image = document.getElementById("kc-native-image");
  const list = document.getElementById("kc-native-playlist");
  const status = document.getElementById("kc-native-status");
  const title = document.getElementById("kc-native-title");
  const urlInput = document.getElementById("kc-native-url");
  const openUrl = document.getElementById("kc-native-open-url");
  if (!input || !audio || !video || !list || !status) return;
  let items = [];
  let active = -1;
  const revoke = () => items.forEach(item => { if (item.local) URL.revokeObjectURL(item.url); });
  const stop = () => { audio.pause(); video.pause(); audio.removeAttribute("src"); video.removeAttribute("src"); audio.load(); video.load(); audio.hidden = true; video.hidden = true; image.hidden = true; };
  const kind = file => {
    const type = (file.type || "").toLowerCase();
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (type.startsWith("video/") || /^(mp4|m4v|webm|ogv|mov|mpeg|mpg|3gp)$/.test(ext)) return "video";
    if (type.startsWith("audio/") || /^(mp3|wav|ogg|oga|opus|m4a|aac|flac)$/.test(ext)) return "audio";
    if (type.startsWith("image/") || /^(jpg|jpeg|png|gif|webp|avif|bmp)$/.test(ext)) return "image";
    return "";
  };
  const show = index => {
    if (!items.length) return;
    active = (index + items.length) % items.length;
    const item = items[active];
    stop();
    title.textContent = item.name;
    if (item.kind === "video") { video.hidden = false; video.src = item.url; video.load(); }
    else if (item.kind === "audio") { audio.hidden = false; audio.src = item.url; audio.load(); }
    else if (item.kind === "image") { image.hidden = false; image.src = item.url; image.alt = item.name; }
    status.textContent = "Файл открыт во встроенном проигрывателе Chromium. " + (active + 1) + " из " + items.length + ".";
    [...list.children].forEach((node, i) => { node.setAttribute("aria-current", i === active ? "true" : "false"); });
  };
  const render = () => {
    list.replaceChildren();
    items.forEach((item, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "kc-native-media-item";
      button.textContent = (item.kind === "video" ? "▶ Видео · " : item.kind === "audio" ? "♫ Аудио · " : "▧ Фото · ") + item.name;
      button.setAttribute("aria-current", i === active ? "true" : "false");
      button.addEventListener("click", () => show(i));
      list.append(button);
    });
  };
  const addFiles = files => {
    revoke(); stop(); items = []; active = -1;
    Array.from(files || []).forEach(file => {
      const type = kind(file);
      if (type) items.push({name:file.name, kind:type, url:URL.createObjectURL(file), local:true});
    });
    render();
    if (items.length) show(0);
    else status.textContent = "Поддерживаемые аудио-, видео- и фотофайлы не найдены.";
  };
  input.addEventListener("change", () => { addFiles(input.files); input.value = ""; });
  document.getElementById("kc-native-prev")?.addEventListener("click", () => show(active - 1));
  document.getElementById("kc-native-next")?.addEventListener("click", () => show(active + 1));
  openUrl?.addEventListener("click", () => {
    let url;
    try { url = new URL(urlInput.value.trim()); } catch (_) { status.textContent = "Введи полную прямую HTTPS-ссылку на медиафайл."; return; }
    if (url.protocol !== "https:") { status.textContent = "Разрешены только HTTPS-ссылки."; return; }
    revoke(); stop(); items = [{name:decodeURIComponent(url.pathname.split("/").pop() || "Внешний медиафайл"),kind:/\.(mp3|wav|ogg|oga|opus|m4a|aac|flac)$/i.test(url.pathname)?"audio":"video",url:url.href,local:false}];
    render(); show(0);
    status.textContent = "Открыта прямая ссылка. Доступность зависит от сервера источника, MIME-типа и поддерживаемого кодека.";
  });
  [audio, video].forEach(player => player.addEventListener("error", () => {
    const err = player.error;
    status.textContent = err && err.code === 4 ? "Chrome не поддерживает кодек или формат этого файла." : "Не удалось получить или прочитать медиафайл. Проверь источник и подключение.";
  }));
  window.addEventListener("pagehide", () => { stop(); revoke(); });
})();