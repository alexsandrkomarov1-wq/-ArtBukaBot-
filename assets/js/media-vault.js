(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const fileInput = $("media-file-input");
  const folderInput = $("media-folder-input");
  const saveButton = $("media-vault-save");
  if (!fileInput || !saveButton) return;

  const ui = {
    album: $("media-vault-album"),
    search: $("media-vault-search"),
    status: $("media-vault-status"),
    list: $("media-vault-list")
  };
  const DB_NAME = "komarova-core-photo-vault";
  const STORE = "items";
  let db = null;
  let pending = [];
  let saved = [];
  let objectUrls = [];

  const openDb = () => new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) return reject(new Error("Браузер не поддерживает локальное хранилище IndexedDB."));
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Не удалось открыть локальную библиотеку."));
  });
  const run = (mode, action) => new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    let result;
    try { result = action(tx.objectStore(STORE)); } catch (error) { reject(error); return; }
    tx.oncomplete = () => resolve(result && result.result !== undefined ? result.result : result);
    tx.onerror = () => reject(tx.error || new Error("Ошибка локальной библиотеки."));
    tx.onabort = () => reject(tx.error || new Error("Операция отменена."));
  });
  const size = (bytes) => bytes < 1024 * 1024 ? Math.round(bytes / 1024) + " КБ" : (bytes / 1024 / 1024).toFixed(1) + " МБ";

  function capture(event) {
    pending = Array.from(event.target.files || []).filter((file) =>
      file.type.startsWith("image/") || file.type.startsWith("video/") || file.type.startsWith("audio/") ||
      /\.(jpg|jpeg|png|gif|webp|bmp|avif|heic|heif|tif|tiff|mp4|m4v|webm|mov|mp3|wav|ogg|m4a|aac|flac|pdf)$/i.test(file.name)
    );
    saveButton.disabled = pending.length === 0;
    ui.status.textContent = pending.length
      ? "Выбрано файлов для локальной библиотеки: " + pending.length + ". Нажми «Сохранить выбранные файлы»."
      : "Выбери поддерживаемые фото, видео, аудио или PDF-файлы в медиатеке выше.";
  }
  fileInput.addEventListener("change", capture);
  if (folderInput) folderInput.addEventListener("change", capture);
  window.addEventListener("komarova:add-to-vault", (event) => {
    const file = event.detail && event.detail.file;
    if (!(file instanceof File)) return;
    const duplicate = pending.some(item => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified);
    if (!duplicate) pending.push(file);
    saveButton.disabled = pending.length === 0;
    ui.status.textContent = "В локальную подборку добавлено файлов: " + pending.length + ". Нажмите «Сохранить выбранные файлы», чтобы записать копии в IndexedDB этого браузера.";
  });

  async function load() {
    saved = await run("readonly", (store) => store.getAll());
    saved.sort((a, b) => b.savedAt - a.savedAt);
    render();
  }
  function render() {
    objectUrls.forEach((url) => URL.revokeObjectURL(url));
    objectUrls = [];
    const query = ui.search.value.trim().toLocaleLowerCase("ru");
    const items = saved.filter((item) => (item.fileName + " " + item.album).toLocaleLowerCase("ru").includes(query));
    ui.list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "media-list-empty";
      empty.textContent = saved.length ? "Ничего не найдено." : "Локальная библиотека пока пуста.";
      ui.list.append(empty);
      return;
    }
    items.forEach((item) => {
      const row = document.createElement("article");
      row.className = "media-item media-vault-item";
      const info = document.createElement("span");
      info.className = "media-item-info";
      const title = document.createElement("strong");
      title.textContent = item.fileName;
      const meta = document.createElement("small");
      meta.textContent = item.album + " · " + size(item.size) + " · " + new Date(item.savedAt).toLocaleDateString("ru-RU");
      info.append(title, meta);
      const actions = document.createElement("span");
      actions.className = "media-vault-actions";
      const url = URL.createObjectURL(item.blob);
      objectUrls.push(url);
      const open = document.createElement("a");
      open.className = "media-button";
      open.href = url;
      open.target = "_blank";
      open.rel = "noopener noreferrer";
      open.textContent = "Открыть";
      const download = document.createElement("a");
      download.className = "media-button";
      download.href = url;
      download.download = item.fileName;
      download.textContent = "Скачать";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "media-button";
      remove.textContent = "Удалить копию";
      remove.addEventListener("click", () => void removeItem(item));
      actions.append(open, download, remove);
      row.append(info, actions);
      ui.list.append(row);
    });
  }
  async function removeItem(item) {
    await run("readwrite", (store) => store.delete(item.id));
    await load();
    ui.status.textContent = "Локальная копия удалена из этого браузера. Облачные оригиналы не затрагиваются.";
  }

  saveButton.addEventListener("click", async () => {
    if (!pending.length) return;
    saveButton.disabled = true;
    const album = ui.album.value.trim().slice(0, 100) || "Без альбома";
    try {
      const records = await Promise.all(pending.map(async (file) => {
        const ext = (file.name.split(".").pop() || "").toLowerCase();
        const isImage = file.type.startsWith("image/") || /^(jpg|jpeg|png|webp|bmp|avif|heic|heif|tif|tiff)$/i.test(ext);
        const stored = isImage && window.KCMediaStorage
          ? await window.KCMediaStorage.prepareImage(file, { maxBytes: 400 * 1024, targetBytes: 380 * 1024, maxDimension: 2400 })
          : file;
        return {
          id: crypto.randomUUID(),
          fileName: stored.name || file.name,
          mimeType: stored.type || file.type || "application/octet-stream",
          size: stored.size,
          album,
          folderPath: file.webkitRelativePath || "",
          savedAt: Date.now(),
          originalSize: file.size,
          blob: stored
        };
      }));
      await run("readwrite", (store) => records.forEach((record) => store.add(record)));
      pending = [];
      fileInput.value = "";
      if (folderInput) folderInput.value = "";
      ui.status.textContent = "Сохранено локальных копий: " + records.length + " · фото сжаты до 400 КБ или меньше · видео и аудио сохранены без перекодирования · альбом «" + album + "». Данные остались на этом устройстве.";
      await load();
    } catch (error) {
      ui.status.textContent = "Не удалось сохранить: " + (error && error.name === "QuotaExceededError" ? "в браузере недостаточно свободного места." : error.message);
    } finally {
      saveButton.disabled = pending.length === 0;
    }
  });
  ui.search.addEventListener("input", render);
  openDb().then(async (database) => {
    db = database;
    await load();
  }).catch((error) => {
    ui.status.textContent = error.message;
    saveButton.disabled = true;
  });
  window.addEventListener("pagehide", () => objectUrls.forEach((url) => URL.revokeObjectURL(url)));
})();
