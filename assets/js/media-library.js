(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const input = byId("media-file-input");
  if (!input) return;

  const ui = {
    folderInput: byId("media-folder-input"),
    folderTree: byId("media-folder-tree"),
    status: byId("media-status"),
    empty: byId("media-empty"),
    stage: byId("media-stage"),
    image: byId("media-image"),
    video: byId("media-video"),
    videoSpeedControls: byId("media-video-speed-controls"),
    audio: byId("media-audio"),
    document: byId("media-document"),
    documentOpen: byId("media-document-open"),
    name: byId("media-current-name"),
    meta: byId("media-current-meta"),
    download: byId("media-download"),
    counter: byId("media-counter"),
    list: byId("media-list"),
    previous: byId("media-prev"),
    next: byId("media-next"),
    slideshow: byId("media-slideshow"),
    fullscreen: byId("media-fullscreen"),
    viewer: byId("media-viewer"),
    share: byId("media-share"),
    addToVault: byId("media-add-to-vault"),
    filmstrip: byId("media-filmstrip"),
    search: byId("media-session-search")
  };

  let files = [];
  let visible = [];
  let current = -1;
  let filter = "all";
  let searchTerm = "";
  let activeFolder = "all";
  let slideshowTimer = null;

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " Б";
    const units = ["КБ", "МБ", "ГБ", "ТБ"];
    let size = bytes / 1024;
    let unit = 0;
    while (size >= 1024 && unit < units.length - 1) {
      size /= 1024;
      unit += 1;
    }
    return size.toFixed(size >= 10 ? 1 : 2) + " " + units[unit];
  };

  const kindOf = (file) => {
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("video/")) return "video";
    if (file.type.startsWith("audio/")) return "audio";
    const ext = file.name.split(".").pop().toLowerCase();
    if (/^(jpg|jpeg|png|gif|webp|bmp|avif|heic|heif|tif|tiff)$/.test(ext)) return "image";
    if (/^(mp4|m4v|webm|ogv|mov|mkv|avi|mpeg|mpg|3gp)$/.test(ext)) return "video";
    if (/^(mp3|wav|ogg|oga|opus|m4a|aac|flac|wma)$/.test(ext)) return "audio";
    if (/^(pdf|txt|rtf|doc|docx|odt|xls|xlsx|ods|ppt|pptx|odp)$/.test(ext)) return "document";
    return null;
  };

  ui.image.addEventListener("error", () => {
    ui.status.textContent = "Браузер не смог декодировать это изображение. Возможно, формат HEIC/HEIF не поддерживается. Оригинал не изменён.";
  });
  ui.audio.addEventListener("error", () => {
    ui.status.textContent = "Браузер не смог воспроизвести аудиофайл или не поддерживает его кодек. Оригинал не изменён.";
  });
  ui.video.addEventListener("error", () => {
    const code = ui.video.error ? ui.video.error.code : 0;
    const reason = code === 4
      ? "Формат контейнера или видеокодек не поддерживается этим браузером."
      : "Браузер не смог прочитать или декодировать видео.";
    ui.status.textContent = reason + " Оригинальный файл не изменён.";
  });

  const setVideoSpeed = (speed) => {
    if (!ui.video || !Number.isFinite(speed)) return;
    ui.video.playbackRate = speed;
    if (ui.videoSpeedControls) {
      ui.videoSpeedControls.querySelectorAll("[data-video-speed]").forEach((button) => {
        const active = Number(button.dataset.videoSpeed) === speed;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    }
    ui.status.textContent = speed < 1
      ? "Замедленное воспроизведение: " + speed.toLocaleString("ru-RU") + "×. Исходный файл не изменён."
      : speed > 1
        ? "Ускоренное воспроизведение: " + speed.toLocaleString("ru-RU") + "×. Исходный файл не изменён."
        : "Обычная скорость воспроизведения. Исходный файл не изменён.";
  };

  if (ui.videoSpeedControls) {
    ui.videoSpeedControls.querySelectorAll("[data-video-speed]").forEach((button) => {
      button.addEventListener("click", () => setVideoSpeed(Number(button.dataset.videoSpeed)));
    });
  }

  const stopSlideshow = () => {
    if (slideshowTimer !== null) window.clearInterval(slideshowTimer);
    slideshowTimer = null;
    ui.slideshow.textContent = "▶ Слайдшоу";
    ui.slideshow.setAttribute("aria-pressed", "false");
  };

  const revokeFiles = () => {
    files.forEach((item) => URL.revokeObjectURL(item.url));
    files = [];
    visible = [];
    current = -1;
  };

  const renderFolderTree = () => {
    if (!ui.folderTree) return;
    ui.folderTree.replaceChildren();
    const counts = new Map();
    files.forEach((item) => counts.set(item.folderPath, (counts.get(item.folderPath) || 0) + 1));
    if (!counts.size) {
      ui.folderTree.hidden = true;
      return;
    }
    ui.folderTree.hidden = false;
    const addFolderButton = (label, path, count) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "media-folder-node" + (activeFolder === path ? " is-active" : "");
      button.setAttribute("aria-pressed", String(activeFolder === path));
      const name = document.createElement("span");
      name.textContent = label;
      const total = document.createElement("small");
      total.textContent = String(count);
      button.append(name, total);
      button.addEventListener("click", () => {
        activeFolder = path;
        applyFilter();
      });
      ui.folderTree.append(button);
    };
    addFolderButton("Все папки", "all", files.length);
    [...counts.keys()].sort((a, b) => a.localeCompare(b, "ru")).forEach((path) => {
      addFolderButton("▰ " + path, path, counts.get(path));
    });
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
      button.className = "media-item" + (index === current ? " is-current" : "");
      button.setAttribute("aria-pressed", index === current ? "true" : "false");
      const preview = document.createElement("span");
      preview.className = "media-item-preview";
      preview.textContent = item.kind === "video" ? "▶" : item.kind === "audio" ? "♫" : item.kind === "document" ? "▤" : "▧";
      const info = document.createElement("span");
      info.className = "media-item-info";
      const name = document.createElement("strong");
      name.textContent = item.file.name;
      const meta = document.createElement("small");
      meta.textContent = ({ image: "Фото", video: "Видео", audio: "Аудио", document: "Документ" }[item.kind]) + " · " + formatSize(item.file.size) + " · " + item.folderPath;
      info.append(name, meta);
      button.append(preview, info);
      button.addEventListener("click", () => show(index));
      ui.list.append(button);
    });
  };

  const applyFilter = () => {
    const selected = current >= 0 ? visible[current] : null;
    visible = files.filter((item) =>
      (filter === "all" || item.kind === filter) &&
      (activeFolder === "all" || item.folderPath === activeFolder) &&
      (!searchTerm || (item.file.name + " " + item.folderPath).toLocaleLowerCase("ru").includes(searchTerm))
    );
    current = selected ? visible.indexOf(selected) : (visible.length ? 0 : -1);
    renderFolderTree();
    renderList();
    if (current >= 0) renderCurrent();
    else {
      stopSlideshow();
      ui.stage.hidden = true;
      ui.empty.hidden = false;
      ui.counter.textContent = "0 / 0";
      ui.previous.disabled = true;
      ui.next.disabled = true;
      ui.fullscreen.disabled = !files.length;
    }
  };

  const renderFilmstrip = () => {
    if (!ui.filmstrip) return;
    ui.filmstrip.replaceChildren();
    const photoIndexes = visible.map((item, index) => item.kind === "image" ? index : -1).filter(index => index >= 0);
    if (!photoIndexes.length) {
      ui.filmstrip.hidden = true;
      return;
    }
    let center = photoIndexes.indexOf(current);
    if (center < 0) {
      center = photoIndexes.reduce((best, value, index) =>
        Math.abs(value - current) < Math.abs(photoIndexes[best] - current) ? index : best, 0);
    }
    const selected = photoIndexes.length <= 3
      ? photoIndexes
      : [-1, 0, 1].map(offset => photoIndexes[(center + offset + photoIndexes.length) % photoIndexes.length]);
    selected.forEach(index => {
      const item = visible[index];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "media-filmstrip-item" + (index === current ? " is-current" : "");
      button.setAttribute("aria-label", "Открыть фотографию " + item.file.name);
      const image = document.createElement("img");
      image.src = item.url;
      image.alt = item.file.name;
      image.loading = "lazy";
      button.append(image);
      button.addEventListener("click", () => show(index));
      ui.filmstrip.append(button);
    });
    ui.filmstrip.hidden = false;
  };

  const renderCurrent = () => {
    const item = visible[current];
    if (!item) return;
    ui.empty.hidden = true;
    ui.stage.hidden = false;
    ui.image.hidden = item.kind !== "image";
    ui.video.hidden = item.kind !== "video";
    if (ui.videoSpeedControls) ui.videoSpeedControls.hidden = item.kind !== "video";
    if (item.kind === "video") setVideoSpeed(1);
    ui.audio.hidden = item.kind !== "audio";
    ui.document.hidden = item.kind !== "document";
    ui.video.pause();
    ui.audio.pause();
    ui.image.removeAttribute("src");
    ui.video.removeAttribute("src");
    ui.audio.removeAttribute("src");
    if (item.kind === "image") {
      ui.image.src = item.url;
      ui.image.alt = item.file.name;
    } else if (item.kind === "video") {
      ui.video.src = item.url;
      ui.video.load();
    } else if (item.kind === "audio") {
      ui.audio.src = item.url;
      ui.audio.load();
    } else {
      ui.documentOpen.href = item.url;
      ui.documentOpen.textContent = "Открыть " + item.file.name;
      const isPdf = item.file.type === "application/pdf" || item.file.name.toLowerCase().endsWith(".pdf");
      if (isPdf) {
        const frame = document.createElement("iframe");
        frame.title = "Предпросмотр PDF: " + item.file.name;
        frame.src = item.url;
        frame.className = "media-document-frame";
        ui.document.querySelector("iframe")?.remove();
        ui.document.insertBefore(frame, ui.documentOpen);
      } else {
        ui.document.querySelector("iframe")?.remove();
      }
    }
    ui.name.textContent = item.file.name;
    ui.meta.textContent = ({ image: "Фото", video: "Видео", audio: "Аудио", document: "Документ" }[item.kind]) + " · " + formatSize(item.file.size) + " · " + item.folderPath + " · " + (item.file.type || "тип не определён");
    ui.download.href = item.url;
    ui.download.download = item.file.name;
    if (ui.share) ui.share.disabled = false;
    if (ui.addToVault) ui.addToVault.disabled = false;
    renderFilmstrip();
    ui.counter.textContent = (current + 1) + " / " + visible.length;
    ui.previous.disabled = visible.length < 2;
    ui.next.disabled = visible.length < 2;
    ui.fullscreen.disabled = false;
    renderList();
  };

  const show = (index) => {
    if (!visible.length) return;
    current = (index + visible.length) % visible.length;
    renderCurrent();
  };

  const move = (step) => show(current + step);

  const ingestFiles = (fileList) => {
    stopSlideshow();
    revokeFiles();
    const accepted = Array.from(fileList || []).map((file) => {
      const kind = kindOf(file);
      if (!kind) return null;
      const relativePath = file.webkitRelativePath || "";
      const folderPath = relativePath.includes("/")
        ? relativePath.split("/").slice(0, -1).join("/")
        : "Отдельные файлы";
      return { file, kind, folderPath, url: URL.createObjectURL(file) };
    }).filter(Boolean);
    files = accepted;
    filter = "all";
    searchTerm = "";
    if (ui.search) ui.search.value = "";
    activeFolder = "all";
    if (ui.search) {
    ui.search.addEventListener("input", () => {
      searchTerm = ui.search.value.trim().toLocaleLowerCase("ru");
      applyFilter();
    });
  }

  document.querySelectorAll("[data-filter]").forEach((button) => {
      const active = button.dataset.filter === "all";
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    ui.status.textContent = files.length
      ? "Выбрано файлов: " + files.length + ". Папки и файлы доступны только в этом сеансе; они не загружены на сервер."
      : "Поддерживаемые фото, видео, аудио или документы не найдены.";
    ui.slideshow.disabled = !files.some((item) => item.kind === "image");
    ui.fullscreen.disabled = !files.length;
    applyFilter();
  };

  input.addEventListener("change", () => {
    ingestFiles(input.files);
    input.value = "";
  });
  if (ui.folderInput) {
    ui.folderInput.addEventListener("change", () => {
      ingestFiles(ui.folderInput.files);
      ui.folderInput.value = "";
    });
  }

  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      filter = button.dataset.filter || "all";
      document.querySelectorAll("[data-filter]").forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      applyFilter();
    });
  });

  ui.previous.addEventListener("click", () => move(-1));
  ui.next.addEventListener("click", () => move(1));
  if (ui.share) ui.share.addEventListener("click", async () => {
    const item = visible[current];
    if (!item) return;
    try {
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [item.file] })) {
        await navigator.share({ files: [item.file], title: item.file.name });
        ui.status.textContent = "Открыто системное меню «Поделиться». Выберите мессенджер или почту.";
      } else {
        ui.status.textContent = "Передача файла из этого браузера не поддерживается. Нажмите «Скачать файл», затем откройте Галерею/Файлы и используйте системную кнопку «Поделиться».";
      }
    } catch (error) {
      if (error && error.name !== "AbortError") ui.status.textContent = "Не удалось открыть меню отправки: " + error.message;
    }
  });
  if (ui.addToVault) ui.addToVault.addEventListener("click", () => {
    const item = visible[current];
    if (!item) return;
    window.dispatchEvent(new CustomEvent("komarova:add-to-vault", { detail: { file: item.file } }));
    ui.status.textContent = "Материал добавлен в локальную подборку. Чтобы сохранить копию в браузере, нажмите «Сохранить выбранные файлы» в блоке «Сохранённые альбомы».";
  });
  ui.slideshow.addEventListener("click", () => {
    if (slideshowTimer !== null) {
      stopSlideshow();
      return;
    }
    const photos = visible.filter((item) => item.kind === "image");
    if (!photos.length) return;
    if (visible[current]?.kind !== "image") show(visible.indexOf(photos[0]));
    ui.slideshow.textContent = "Ⅱ Остановить";
    ui.slideshow.setAttribute("aria-pressed", "true");
    slideshowTimer = window.setInterval(() => {
      let next = current;
      for (let i = 0; i < visible.length; i += 1) {
        next = (next + 1) % visible.length;
        if (visible[next].kind === "image") break;
      }
      show(next);
    }, 5000);
  });
  ui.fullscreen.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) await ui.viewer.requestFullscreen();
      else await document.exitFullscreen();
    } catch (_) {
      ui.status.textContent = "Полноэкранный режим недоступен в этом браузере.";
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
    if (event.key === "ArrowLeft" && visible.length > 1) move(-1);
    if (event.key === "ArrowRight" && visible.length > 1) move(1);
    if (event.key === "Escape") stopSlideshow();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopSlideshow();
  });
  window.addEventListener("beforeunload", () => {
    stopSlideshow();
    revokeFiles();
  });
})();