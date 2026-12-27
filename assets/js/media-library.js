(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const input = byId("media-file-input");
  if (!input) return;

  const ui = {
    folderInput: byId("media-folder-input"), folderTree: byId("media-folder-tree"),
    status: byId("media-status"), empty: byId("media-empty"), stage: byId("media-stage"),
    image: byId("media-image"), video: byId("media-video"),
    videoSpeedControls: byId("media-video-speed-controls"), audio: byId("media-audio"),
    document: byId("media-document"), documentOpen: byId("media-document-open"),
    name: byId("media-current-name"), meta: byId("media-current-meta"),
    download: byId("media-download"), counter: byId("media-counter"),
    list: byId("media-list"), previous: byId("media-prev"), next: byId("media-next"),
    slideshow: byId("media-slideshow"), fullscreen: byId("media-fullscreen"),
    viewer: byId("media-viewer"), share: byId("media-share"),
    addToVault: byId("media-add-to-vault"), filmstrip: byId("media-filmstrip"),
    search: byId("media-session-search")
  };

  let files = [];
  let visible = [];
  let currentIndex = -1;
  let filter = "all";
  let searchTerm = "";
  let activeFolder = "all";
  let slideshowTimer = null;
  let renderSequence = 0;
  if (ui.viewer && ui.stage) {
    ui.viewer.dataset.kcMediaEngine = "2.5d";
    ui.stage.dataset.kcMediaEngine = "2.5d";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion) {
      let touchStartX = 0, touchStartY = 0;
      ui.stage.addEventListener("pointermove", event => {
        if (event.pointerType !== "mouse") return;
        const rect = ui.stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / Math.max(1, rect.width) - .5;
        const y = (event.clientY - rect.top) / Math.max(1, rect.height) - .5;
        ui.stage.style.setProperty("--kc-media-viewer-x", (y * -2.4).toFixed(2) + "deg");
        ui.stage.style.setProperty("--kc-media-viewer-y", (x * 3.2).toFixed(2) + "deg");
      });
      const resetViewerTilt = () => {
        ui.stage.style.setProperty("--kc-media-viewer-x", "0deg");
        ui.stage.style.setProperty("--kc-media-viewer-y", "0deg");
      };
      ui.stage.addEventListener("pointerleave", resetViewerTilt);
      ui.stage.addEventListener("pointerdown", event => {
        if (event.pointerType === "touch" && !event.target.closest("video, audio, button, a")) {
          touchStartX = event.clientX; touchStartY = event.clientY;
        }
      });
      ui.stage.addEventListener("pointerup", event => {
        if (event.pointerType !== "touch" || event.target.closest("video, audio, button, a")) return;
        const dx = event.clientX - touchStartX, dy = event.clientY - touchStartY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25 && visible.length > 1) show(currentIndex + (dx < 0 ? 1 : -1));
      });
      ui.stage.addEventListener("pointercancel", resetViewerTilt);
    }
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " Б";
    const units = ["КБ", "МБ", "ГБ", "ТБ"];
    let size = bytes / 1024, unit = 0;
    while (size >= 1024 && unit < units.length - 1) { size /= 1024; unit += 1; }
    return size.toFixed(size >= 10 ? 1 : 2) + " " + units[unit];
  };

  const extension = (file) => file.name.split(".").pop().toLowerCase();
  const kindOf = (file) => {
    const ext = extension(file);
    if (file.type.startsWith("image/") || /^(jpg|jpeg|png|gif|webp|bmp|avif|heic|heif|tif|tiff)$/.test(ext)) return "image";
    if (file.type.startsWith("video/") || /^(mp4|m4v|webm|ogv|mov|mkv|avi|mpeg|mpg|3gp)$/.test(ext)) return "video";
    if (file.type.startsWith("audio/") || /^(mp3|wav|ogg|oga|opus|m4a|aac|flac|wma)$/.test(ext)) return "audio";
    if (/^(pdf|txt|rtf|doc|docx|odt|xls|xlsx|ods|ppt|pptx|odp)$/.test(ext)) return "document";
    return null;
  };

  const loadHeic2any = () => {
    if (window.KCMediaStorage && typeof window.KCMediaStorage.loadHeic2any === "function") {
      return window.KCMediaStorage.loadHeic2any();
    }
    if (typeof window.heic2any === "function") return Promise.resolve(window.heic2any);
    return Promise.reject(new Error("HEIC-конвертер не подключён. Остальные форматы медиатеки доступны."));
  };

  const stopSlideshow = () => {
    if (slideshowTimer !== null) window.clearInterval(slideshowTimer);
    slideshowTimer = null;
    ui.slideshow.textContent = "▶ Слайдшоу";
    ui.slideshow.setAttribute("aria-pressed", "false");
  };

  const releaseFiles = () => {
    renderSequence += 1;
    files.forEach((item) => {
      if (!item.remote) URL.revokeObjectURL(item.url);
      if (item.previewUrl && item.previewUrl !== item.url) URL.revokeObjectURL(item.previewUrl);
      if (item.textPreviewUrl) URL.revokeObjectURL(item.textPreviewUrl);
    });
    files = [];
    visible = [];
    currentIndex = -1;
  };

  const setVideoSpeed = (speed) => {
    if (!ui.video || !Number.isFinite(speed)) return;
    ui.video.playbackRate = speed;
    if (ui.videoSpeedControls) ui.videoSpeedControls.querySelectorAll("[data-video-speed]").forEach((button) => {
      const active = Number(button.dataset.videoSpeed) === speed;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    ui.status.textContent = "Скорость видео: " + speed.toLocaleString("ru-RU") + "×.";
  };

  if (ui.videoSpeedControls) {
    ui.videoSpeedControls.querySelectorAll("[data-video-speed]").forEach((button) => {
      button.addEventListener("click", () => setVideoSpeed(Number(button.dataset.videoSpeed)));
    });
  }

  const renderFolderTree = () => {
    if (!ui.folderTree) return;
    ui.folderTree.replaceChildren();
    const counts = new Map();
    files.forEach((item) => counts.set(item.folderPath, (counts.get(item.folderPath) || 0) + 1));
    ui.folderTree.hidden = !counts.size;
    if (!counts.size) return;
    const add = (label, path, count) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "media-folder-node" + (activeFolder === path ? " is-active" : "");
      button.setAttribute("aria-pressed", String(activeFolder === path));
      const name = document.createElement("span"), total = document.createElement("small");
      name.textContent = label; total.textContent = String(count);
      button.append(name, total);
      button.addEventListener("click", () => { activeFolder = path; applyFilter(); });
      ui.folderTree.append(button);
    };
    add("Все папки", "all", files.length);
    [...counts.keys()].sort((a, b) => a.localeCompare(b, "ru")).forEach((path) => add("▰ " + path, path, counts.get(path)));
  };

  const renderList = () => {
    ui.list.replaceChildren();
    if (!visible.length) {
      const empty = document.createElement("p");
      empty.className = "media-list-empty";
      empty.textContent = searchTerm ? "По запросу ничего не найдено." : files.length ? "В этой папке нет файлов выбранного типа." : "Здесь появятся выбранные файлы.";
      ui.list.append(empty);
      return;
    }
    visible.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "media-item" + (index === currentIndex ? " is-current" : "");
      button.setAttribute("aria-pressed", String(index === currentIndex));
      const preview = document.createElement("span"), info = document.createElement("span");
      const name = document.createElement("strong"), meta = document.createElement("small");
      preview.className = "media-item-preview";
      preview.textContent = item.kind === "video" ? "▶" : item.kind === "audio" ? "♫" : item.kind === "document" ? "▤" : "▧";
      info.className = "media-item-info";
      name.textContent = item.file.name;
      meta.textContent = ({image:"Фото",video:"Видео",audio:"Аудио",document:"Документ"}[item.kind]) + " · " + formatSize(item.file.size) + " · " + item.folderPath;
      info.append(name, meta); button.append(preview, info);
      button.addEventListener("click", () => show(index));
      ui.list.append(button);
    });
  };

  const renderFilmstrip = () => {
    if (!ui.filmstrip) return;
    ui.filmstrip.replaceChildren();
    const indexes = visible.map((item, index) => item.kind === "image" ? index : -1).filter(index => index >= 0);
    if (!indexes.length) { ui.filmstrip.hidden = true; return; }
    const center = Math.max(0, indexes.indexOf(currentIndex));
    const selected = indexes.length <= 3 ? indexes : [-1, 0, 1].map(offset => indexes[(center + offset + indexes.length) % indexes.length]);
    selected.forEach((index) => {
      const item = visible[index], button = document.createElement("button"), image = document.createElement("img");
      button.type = "button"; button.className = "media-filmstrip-item" + (index === currentIndex ? " is-current" : "");
      button.setAttribute("aria-label", "Открыть фотографию " + item.file.name);
      image.src = item.previewUrl || item.url; image.alt = item.file.name; image.loading = "lazy";
      button.append(image); button.addEventListener("click", () => show(index)); ui.filmstrip.append(button);
    });
    ui.filmstrip.hidden = false;
  };

  const clearDocumentFrame = () => {
    const old = ui.document.querySelector("iframe");
    if (old) old.remove();
    files.forEach((item) => {
      if (item.textPreviewUrl) {
        URL.revokeObjectURL(item.textPreviewUrl);
        item.textPreviewUrl = null;
      }
    });
  };

  const renderCurrent = async () => {
    const requestId = ++renderSequence;
    const item = visible[currentIndex];
    if (!item) return;
    const isCurrent = () => requestId === renderSequence && visible[currentIndex] === item;
    ui.empty.hidden = true;
    ui.stage.hidden = false;
    ui.image.hidden = item.kind !== "image";
    ui.video.hidden = item.kind !== "video";
    ui.audio.hidden = item.kind !== "audio";
    ui.document.hidden = item.kind !== "document";
    if (ui.videoSpeedControls) ui.videoSpeedControls.hidden = item.kind !== "video";
    ui.video.pause(); ui.audio.pause();
    ui.video.removeAttribute("src"); ui.video.load();
    ui.audio.removeAttribute("src"); ui.audio.load();
    ui.image.removeAttribute("src");
    clearDocumentFrame();

    if (item.kind === "image") {
      if (/^(heic|heif)$/.test(extension(item.file))) {
        ui.status.textContent = "Преобразуем HEIC/HEIF для просмотра…";
        try {
          const convert = await loadHeic2any();
          if (!isCurrent()) return;
          const result = await convert({ blob: item.file, toType: "image/jpeg", quality: 0.92 });
          if (!isCurrent()) return;
          const jpeg = Array.isArray(result) ? result[0] : result;
          if (item.previewUrl && item.previewUrl !== item.url) URL.revokeObjectURL(item.previewUrl);
          item.previewUrl = URL.createObjectURL(jpeg);
          ui.image.src = item.previewUrl;
          ui.status.textContent = "Фото HEIC/HEIF преобразовано для предпросмотра. Оригинал сохранён без изменений.";
        } catch (error) {
          if (!isCurrent()) return;
          ui.status.textContent = "Не удалось преобразовать HEIC/HEIF: " + (error && error.message ? error.message : String(error)) + ". Оригинал не изменён.";
          ui.image.hidden = true;
        }
      } else {
        ui.image.src = item.url;
      }
      ui.image.alt = item.file.name;
    } else if (item.kind === "video") {
      ui.video.src = item.url;
      ui.video.load();
      setVideoSpeed(1);
    } else if (item.kind === "audio") {
      ui.audio.src = item.url;
      ui.audio.load();
    } else {
      const isPdf = extension(item.file) === "pdf";
      const isText = extension(item.file) === "txt";
      if (isPdf || isText) {
        const frame = document.createElement("iframe");
        frame.title = "Предпросмотр документа: " + item.file.name;
        frame.className = "media-document-frame";
        if (isText) {
          const text = await item.file.text();
          if (!isCurrent()) return;
          item.textPreviewUrl = URL.createObjectURL(new Blob([text], {type:"text/html;charset=utf-8"}));
          frame.src = item.textPreviewUrl;
        } else frame.src = item.url;
        ui.document.insertBefore(frame, ui.documentOpen);
      }
      ui.documentOpen.href = item.url;
      ui.documentOpen.textContent = "Открыть " + item.file.name + " в новой вкладке";
    }

    ui.name.textContent = item.file.name;
    ui.meta.textContent = ({image:"Фото",video:"Видео",audio:"Аудио",document:"Документ"}[item.kind]) + " · " + formatSize(item.file.size) + " · " + item.folderPath + " · " + (item.file.type || "тип не определён");
    ui.download.href = item.url;
    ui.download.download = item.file.name;
    if (ui.share) ui.share.disabled = false;
    if (ui.addToVault) ui.addToVault.disabled = false;
    ui.counter.textContent = (currentIndex + 1) + " / " + visible.length;
    ui.previous.disabled = visible.length < 2;
    ui.next.disabled = visible.length < 2;
    ui.fullscreen.disabled = false;
    renderFilmstrip();
    renderList();
  };

  const show = (index) => {
    if (!visible.length) return;
    currentIndex = (index + visible.length) % visible.length;
    void renderCurrent();
  };

  const applyFilter = () => {
    renderSequence += 1;
    const selected = currentIndex >= 0 ? visible[currentIndex] : null;
    visible = files.filter((item) =>
      (filter === "all" || item.kind === filter) &&
      (activeFolder === "all" || item.folderPath === activeFolder) &&
      (!searchTerm || (item.file.name + " " + item.folderPath).toLocaleLowerCase("ru").includes(searchTerm))
    );
    const selectedIndex = selected ? visible.indexOf(selected) : -1;
    currentIndex = selectedIndex >= 0 ? selectedIndex : (visible.length ? 0 : -1);
    renderFolderTree();
    if (currentIndex >= 0) void renderCurrent();
    else {
      stopSlideshow(); ui.stage.hidden = true; ui.empty.hidden = false;
      ui.counter.textContent = "0 / 0"; ui.previous.disabled = true; ui.next.disabled = true;
      ui.fullscreen.disabled = !files.length; renderList();
    }
  };

  const ingestFiles = (fileList) => {
    stopSlideshow(); releaseFiles();
    files = Array.from(fileList || []).map((file) => {
      const kind = kindOf(file);
      if (!kind) return null;
      const relativePath = file.webkitRelativePath || "";
      const folderPath = relativePath.includes("/") ? relativePath.split("/").slice(0, -1).join("/") : "Отдельные файлы";
      return {file, kind, folderPath, url:URL.createObjectURL(file), previewUrl:null};
    }).filter(Boolean);
    filter = "all"; searchTerm = ""; activeFolder = "all";
    if (ui.search) ui.search.value = "";
    document.querySelectorAll("[data-filter]").forEach((button) => {
      const active = button.dataset.filter === "all";
      button.classList.toggle("is-active", active); button.setAttribute("aria-pressed", String(active));
    });
    ui.status.textContent = files.length
      ? "Выбрано файлов: " + files.length + ". Первый файл открыт в предпросмотре. Файлы остаются на устройстве и не загружены на сервер."
      : "Поддерживаемые фото, видео, аудио или документы не найдены.";
    ui.slideshow.disabled = !files.some((item) => item.kind === "image");
    ui.fullscreen.disabled = !files.length;
    applyFilter();
  };

  const sourceUrlInput = byId("media-source-url");
  const sourceOpenButton = byId("media-source-open");
  if (sourceUrlInput && sourceOpenButton) {
    sourceOpenButton.addEventListener("click", () => {
      let url;
      try { url = new URL(sourceUrlInput.value.trim()); }
      catch (_) { ui.status.textContent = "Вставьте полную прямую HTTPS-ссылку на видео или аудио."; return; }
      if (url.protocol !== "https:") { ui.status.textContent = "Для внешних материалов разрешены только HTTPS-ссылки."; return; }
      const path = decodeURIComponent(url.pathname || "");
      const ext = (path.split("/").pop().split(".").pop() || "").toLowerCase();
      const videoExt = /^(mp4|m4v|webm|ogv|mov|3gp|mpeg|mpg)$/;
      const audioExt = /^(mp3|wav|ogg|oga|opus|m4a|aac|flac)$/;
      const kind = videoExt.test(ext) ? "video" : audioExt.test(ext) ? "audio" : null;
      if (!kind) { ui.status.textContent = "Не удалось определить формат. Нужна прямая ссылка на файл .mp4, .webm, .mp3, .ogg и т. п., а не страница сайта."; return; }
      stopSlideshow(); releaseFiles();
      const fallbackName = kind === "video" ? "Внешнее видео." + ext : "Внешнее аудио." + ext;
      const name = path.split("/").pop() || fallbackName;
      const file = { name, type: kind === "video" ? (ext === "webm" ? "video/webm" : "video/" + ext) : (ext === "mp3" ? "audio/mpeg" : "audio/" + ext), size: 0, lastModified: 0 };
      files = [{ file, kind, folderPath: "Внешние источники", url: url.href, previewUrl: null, remote: true }];
      filter = "all"; searchTerm = ""; activeFolder = "all";
      if (ui.search) ui.search.value = "";
      document.querySelectorAll("[data-filter]").forEach(button => { const active = button.dataset.filter === "all"; button.classList.toggle("is-active", active); button.setAttribute("aria-pressed", String(active)); });
      ui.status.textContent = "Открыта внешняя ссылка. Если файл не запускается, источник может запрещать прямое воспроизведение или использовать неподдерживаемый браузером кодек.";
      ui.slideshow.disabled = true; ui.fullscreen.disabled = false;
      applyFilter();
    });
  }
  input.addEventListener("change", () => { ingestFiles(input.files); input.value = ""; });
  if (ui.folderInput) ui.folderInput.addEventListener("change", () => { ingestFiles(ui.folderInput.files); ui.folderInput.value = ""; });
  const bindCameraImport = (buttonId, inputId, expectedType) => {
    const button = byId(buttonId);
    const cameraInput = byId(inputId);
    if (!button || !cameraInput) return;
    button.addEventListener("click", () => cameraInput.click());
    cameraInput.addEventListener("change", () => {
      const file = cameraInput.files && cameraInput.files[0];
      if (!file) return;
      if (!file.type.startsWith(expectedType)) {
        ui.status.textContent = "Камера вернула неподдерживаемый тип файла. Выберите " + (expectedType === "image/" ? "фото" : "видео") + ".";
        cameraInput.value = "";
        return;
      }
      ingestFiles([file]);
      cameraInput.value = "";
      ui.status.textContent = "Материал с камеры открыт для просмотра. Он остаётся на устройстве; сохранение в архив или облако не выполняется автоматически.";
    });
  };
  bindCameraImport("media-camera-photo", "media-camera-photo-input", "image/");
  bindCameraImport("media-camera-video", "media-camera-video-input", "video/");

  if (ui.search) ui.search.addEventListener("input", () => {
    searchTerm = ui.search.value.trim().toLocaleLowerCase("ru");
    applyFilter();
  });

  document.querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => {
    filter = button.dataset.filter || "all";
    document.querySelectorAll("[data-filter]").forEach((item) => {
      const active = item === button; item.classList.toggle("is-active", active); item.setAttribute("aria-pressed", String(active));
    });
    applyFilter();
  }));

  ui.previous.addEventListener("click", () => show(currentIndex - 1));
  ui.next.addEventListener("click", () => show(currentIndex + 1));

  if (ui.share) ui.share.addEventListener("click", async () => {
    const item = visible[currentIndex]; if (!item) return;
    try {
      if (navigator.share && navigator.canShare && navigator.canShare({files:[item.file]})) {
        await navigator.share({files:[item.file], title:item.file.name});
        ui.status.textContent = "Открыто системное меню «Поделиться».";
      } else ui.status.textContent = "Поделиться напрямую не поддерживается. Скачайте файл и отправьте его через приложение устройства.";
    } catch (error) { if (error.name !== "AbortError") ui.status.textContent = "Не удалось открыть меню отправки: " + error.message; }
  });

  if (ui.addToVault) ui.addToVault.addEventListener("click", () => {
    const item = visible[currentIndex]; if (!item) return;
    window.dispatchEvent(new CustomEvent("komarova:add-to-vault", {detail:{file:item.file}}));
    ui.status.textContent = "Материал передан в локальную подборку.";
  });

  ui.slideshow.addEventListener("click", () => {
    if (slideshowTimer !== null) { stopSlideshow(); return; }
    const photos = visible.map((item, index) => item.kind === "image" ? index : -1).filter(index => index >= 0);
    if (!photos.length) return;
    let position = photos.indexOf(currentIndex);
    if (position < 0) { position = 0; show(photos[position]); }
    ui.slideshow.textContent = "Ⅱ Остановить";
    ui.slideshow.setAttribute("aria-pressed", "true");
    slideshowTimer = window.setInterval(() => {
      position = (position + 1) % photos.length;
      show(photos[position]);
    }, 4000);
  });

  ui.fullscreen.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) await ui.viewer.requestFullscreen();
      else await document.exitFullscreen();
    } catch (_) { ui.status.textContent = "Полноэкранный режим недоступен в этом браузере."; }
  });

  ["dragenter","dragover"].forEach((type) => ui.viewer.addEventListener(type, (event) => {
    event.preventDefault(); event.stopPropagation(); ui.viewer.classList.add("is-dragover");
  }));
  ["dragleave","drop"].forEach((type) => ui.viewer.addEventListener(type, (event) => {
    event.preventDefault(); event.stopPropagation(); ui.viewer.classList.remove("is-dragover");
  }));
  ui.viewer.addEventListener("drop", (event) => {
    const dropped = event.dataTransfer && event.dataTransfer.files;
    if (dropped && dropped.length) ingestFiles(dropped);
  });

  ui.image.addEventListener("error", () => { ui.status.textContent = "Браузер не смог декодировать это изображение. Оригинал не изменён."; });
  ui.audio.addEventListener("error", () => { ui.status.textContent = "Аудиоформат или кодек не поддерживается этим браузером."; });
  ui.video.addEventListener("error", () => {
    const code = ui.video.error ? ui.video.error.code : 0;
    ui.status.textContent = (code === 4 ? "Формат видео или кодек не поддерживается этим браузером." : "Браузер не смог прочитать видео.") + " Оригинал не изменён.";
  });

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || (event.target && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))) return;
    if (event.key === "ArrowLeft" && visible.length > 1) show(currentIndex - 1);
    if (event.key === "ArrowRight" && visible.length > 1) show(currentIndex + 1);
    if (event.key === "Escape") stopSlideshow();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopSlideshow(); });
  window.addEventListener("beforeunload", () => {
    stopSlideshow(); releaseFiles();
    files.forEach((item) => { if (item.textPreviewUrl) URL.revokeObjectURL(item.textPreviewUrl); });
  });
})();