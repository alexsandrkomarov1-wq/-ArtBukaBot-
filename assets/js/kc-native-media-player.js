(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const input = byId("kc-native-media-files");
  const folderInput = byId("kc-native-media-folder");
  const list = byId("kc-native-playlist");
  const albums = byId("kc-native-albums");
  const status = byId("kc-native-status");
  const title = byId("kc-native-title");
  const urlInput = byId("kc-native-url");
  const openUrl = byId("kc-native-open-url");
  const launch = byId("kc-native-launch");
  const stage = byId("kc-native-stage");
  const image = byId("kc-native-image");
  const video = byId("kc-native-video");
  const audio = byId("kc-native-audio");
  const empty = byId("kc-native-empty");
  const counter = byId("kc-native-counter");
  const previous = byId("kc-native-prev");
  const next = byId("kc-native-next");
  const zoomIn = byId("kc-native-zoom-in");
  const zoomOut = byId("kc-native-zoom-out");
  const zoomReset = byId("kc-native-zoom-reset");
  const slideshow = byId("kc-native-slideshow");
  const clear = byId("kc-native-clear");
  if (!input || !folderInput || !list || !status || !title || !launch || !stage) return;
  const applyDeviceMediaProfile = () => { const preference = window.KomCoreDeviceProfile?.getVideoPreference?.(); if (video && preference) video.preload = preference.preload; };
  applyDeviceMediaProfile();
  window.addEventListener("kcore:device-profile-change", applyDeviceMediaProfile);

  let items = [];
  let visible = [];
  let active = -1;
  let activeFolder = "Все папки";
  let zoom = 1;
  let slideshowTimer = null;
  const objectUrls = new Set();
  const pointers = new Map();
  let pointerStart = null;
  let pinchStartDistance = 0;
  let pinchStartZoom = 1;

  const kindFrom = (name, mime = "") => {
    const ext = (name.split(".").pop() || "").toLowerCase();
    if (mime.startsWith("audio/") || /^(mp3|wav|ogg|oga|opus|m4a|aac|flac|wma)$/.test(ext)) return "audio";
    if (mime.startsWith("image/") || /^(jpg|jpeg|png|gif|webp|avif|bmp|svg|heic|heif|tif|tiff)$/.test(ext)) return "image";
    if (mime.startsWith("video/") || /^(mp4|m4v|webm|ogv|mov|mpeg|mpg|3gp|mkv|avi)$/.test(ext)) return "video";
    return null;
  };
  const formatSize = bytes => {
    if (!Number.isFinite(bytes)) return "";
    if (bytes < 1024) return bytes + " Б";
    const units = ["КБ", "МБ", "ГБ"];
    let size = bytes / 1024, unit = 0;
    while (size >= 1024 && unit < units.length - 1) { size /= 1024; unit++; }
    return size.toFixed(1) + " " + units[unit];
  };
  const stopSlideshow = () => {
    if (slideshowTimer !== null) window.clearInterval(slideshowTimer);
    slideshowTimer = null;
    slideshow.textContent = "▶ Слайдшоу";
    slideshow.setAttribute("aria-pressed", "false");
  };
  const setZoom = value => {
    zoom = Math.max(1, Math.min(5, value));
    image.style.transform = "scale(" + zoom + ")";
    zoomReset.textContent = Math.round(zoom * 100) + "%";
  };
  const releaseUrls = () => {
    objectUrls.forEach(url => URL.revokeObjectURL(url));
    objectUrls.clear();
    items = [];
    visible = [];
    active = -1;
  };
  const applyFilter = () => {
    const selected = active >= 0 ? visible[active] : null;
    visible = items.filter(item => activeFolder === "Все папки" || item.folder === activeFolder);
    const nextIndex = selected ? visible.indexOf(selected) : -1;
    active = nextIndex >= 0 ? nextIndex : (visible.length ? 0 : -1);
    renderAlbums();
    renderList();
    if (active >= 0) show(active);
    else renderEmpty();
  };
  const renderAlbums = () => {
    albums.replaceChildren();
    const folders = ["Все папки", ...new Set(items.map(item => item.folder).filter(Boolean).sort((a,b) => a.localeCompare(b,"ru")))];
    folders.forEach(folder => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = folder + (folder === "Все папки" ? " (" + items.length + ")" : " (" + items.filter(item => item.folder === folder).length + ")");
      button.setAttribute("aria-pressed", String(activeFolder === folder));
      button.addEventListener("click", () => { activeFolder = folder; applyFilter(); });
      albums.append(button);
    });
  };
  const renderList = () => {
    list.replaceChildren();
    visible.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "kc-native-media-item";
      button.textContent = ({image:"Фото",video:"Видео",audio:"Аудио"}[item.kind]) + " · " + item.name + " · " + formatSize(item.file?.size || 0);
      button.setAttribute("aria-current", String(index === active));
      button.addEventListener("click", () => { stopSlideshow(); show(index); });
      list.append(button);
    });
  };
  const renderEmpty = () => {
    image.hidden = true; video.hidden = true; audio.hidden = true; empty.hidden = false;
    title.textContent = "Сейчас ничего не выбрано";
    counter.textContent = "0 / 0";
    previous.disabled = true; next.disabled = true; launch.disabled = true;
    zoomIn.disabled = true; zoomOut.disabled = true; zoomReset.disabled = true; slideshow.disabled = true;
  };
  const show = index => {
    if (!visible.length) { renderEmpty(); return; }
    active = (index + visible.length) % visible.length;
    const item = visible[active];
    video.pause(); audio.pause();
    video.removeAttribute("src"); video.load();
    audio.removeAttribute("src"); audio.load();
    image.removeAttribute("src");
    image.hidden = item.kind !== "image";
    video.hidden = item.kind !== "video";
    audio.hidden = item.kind !== "audio";
    empty.hidden = true;
    setZoom(1);
    title.textContent = item.name;
    if (item.kind === "image") image.src = item.url;
    if (item.kind === "video") { video.src = item.url; video.load(); }
    if (item.kind === "audio") { audio.src = item.url; audio.load(); }
    counter.textContent = (active + 1) + " / " + visible.length;
    previous.disabled = visible.length < 2; next.disabled = visible.length < 2;
    launch.disabled = false;
    zoomIn.disabled = item.kind !== "image"; zoomOut.disabled = item.kind !== "image"; zoomReset.disabled = item.kind !== "image";
    slideshow.disabled = !visible.some(entry => entry.kind === "image");
    renderList();
    status.textContent = item.folder + " · " + ({image:"Фотография",video:"Видео",audio:"Аудио"}[item.kind]) + ". Локальный оригинал не изменяется.";
  };
  const addFiles = fileList => {
    stopSlideshow();
    const added = [];
    Array.from(fileList || []).forEach(file => {
      const kind = kindFrom(file.name, (file.type || "").toLowerCase());
      if (!kind) return;
      const folder = file.webkitRelativePath && file.webkitRelativePath.includes("/")
        ? file.webkitRelativePath.split("/").slice(0, -1).join("/")
        : "Отдельные файлы";
      const identity = [file.name, file.size, file.lastModified, folder].join("|");
      if (items.some(item => item.identity === identity)) return;
      const url = URL.createObjectURL(file);
      objectUrls.add(url);
      added.push({ name:file.name, kind, file, url, folder, identity, local:true });
    });
    if (!added.length) {
      status.textContent = "Новых поддерживаемых фото, видео или аудио не найдено.";
      return;
    }
    items = items.concat(added);
    activeFolder = "Все папки";
    renderAlbums();
    applyFilter();
    show(visible.length - added.length);
    status.textContent = "Добавлено файлов: " + added.length + ". Всего в подборке: " + items.length + ". Файлы остаются на устройстве.";
  };
  input.addEventListener("change", () => { addFiles(input.files); input.value = ""; });
  folderInput.addEventListener("change", () => { addFiles(folderInput.files); folderInput.value = ""; });

  openUrl?.addEventListener("click", () => {
    stopSlideshow();
    let url;
    try { url = new URL(urlInput.value.trim()); }
    catch (_) { status.textContent = "Введи полную прямую HTTPS-ссылку на файл."; return; }
    if (url.protocol !== "https:") { status.textContent = "Разрешены только HTTPS-ссылки."; return; }
    const name = decodeURIComponent(url.pathname.split("/").pop() || "Внешний файл");
    const kind = kindFrom(name);
    if (!kind) { status.textContent = "Поддерживаются ссылки на фото, видео и аудио."; return; }
    items.push({ name, kind, url:url.href, folder:"Внешние источники", identity:url.href, file:{size:0}, local:false });
    activeFolder = "Все папки";
    applyFilter();
    show(visible.length - 1);
  });

  previous.addEventListener("click", () => { stopSlideshow(); show(active - 1); });
  next.addEventListener("click", () => { stopSlideshow(); show(active + 1); });
  zoomIn.addEventListener("click", () => setZoom(zoom + .25));
  zoomOut.addEventListener("click", () => setZoom(zoom - .25));
  zoomReset.addEventListener("click", () => setZoom(1));
  clear.addEventListener("click", () => {
    stopSlideshow(); releaseUrls(); activeFolder = "Все папки";
    renderAlbums(); renderList(); renderEmpty();
    status.textContent = "Подборка очищена. Файлы на устройстве не затронуты.";
  });
  launch.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) await stage.requestFullscreen();
      else await document.exitFullscreen();
    } catch (_) { status.textContent = "Полноэкранный режим недоступен. Просмотр остаётся в этом окне."; }
  });
  slideshow.addEventListener("click", () => {
    if (slideshowTimer !== null) { stopSlideshow(); return; }
    const photos = visible.map((item,index) => item.kind === "image" ? index : -1).filter(index => index >= 0);
    if (!photos.length) return;
    let position = photos.indexOf(active);
    if (position < 0) position = 0;
    show(photos[position]);
    slideshow.textContent = "Ⅱ Пауза";
    slideshow.setAttribute("aria-pressed","true");
    slideshowTimer = window.setInterval(() => {
      position = (position + 1) % photos.length;
      show(photos[position]);
    }, 4500);
  });

  stage.addEventListener("pointerdown", event => {
    if (event.target.closest("button,video,audio")) return;
    pointers.set(event.pointerId, {x:event.clientX,y:event.clientY});
    if (pointers.size === 1) pointerStart = {x:event.clientX,y:event.clientY};
    if (pointers.size === 2) {
      pointerStart = null;
      const points = [...pointers.values()];
      pinchStartDistance = Math.hypot(points[0].x-points[1].x, points[0].y-points[1].y);
      pinchStartZoom = zoom;
    }
  });
  stage.addEventListener("pointermove", event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, {x:event.clientX,y:event.clientY});
    if (pointers.size >= 2 && pinchStartDistance > 0) {
      const points = [...pointers.values()];
      const distance = Math.hypot(points[0].x-points[1].x, points[0].y-points[1].y);
      setZoom(pinchStartZoom * distance / pinchStartDistance);
    }
  });
  const finishPointer = event => {
    const start = pointerStart;
    const point = pointers.get(event.pointerId);
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinchStartDistance = 0;
    if (start && point && pointers.size === 0 && Math.abs(point.x-start.x) > 55 && Math.abs(point.x-start.x) > Math.abs(point.y-start.y)*1.25 && visible.length > 1) {
      stopSlideshow(); show(active + (point.x < start.x ? 1 : -1));
    }
    if (!pointers.size) pointerStart = null;
  };
  stage.addEventListener("pointerup", finishPointer);
  stage.addEventListener("pointercancel", finishPointer);
  stage.addEventListener("wheel", event => {
    if (visible[active]?.kind === "image" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      setZoom(zoom + (event.deltaY < 0 ? .15 : -.15));
    }
  }, {passive:false});

  document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "")) return;
    if (event.key === "ArrowLeft" && visible.length > 1) { stopSlideshow(); show(active - 1); }
    if (event.key === "ArrowRight" && visible.length > 1) { stopSlideshow(); show(active + 1); }
    if (event.key === "Escape") stopSlideshow();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopSlideshow(); });
  window.addEventListener("pagehide", () => { stopSlideshow(); releaseUrls(); });
  renderEmpty();
})();
