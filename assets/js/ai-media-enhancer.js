(() => {
  "use strict";

  const root = document.querySelector("[data-ai-media-lab]");
  if (!root) return;

  const MAX_BYTES = 100 * 1024 * 1024;
    const input = root.querySelector("[data-ai-file-input]");
  const upload = root.querySelector("[data-ai-upload]");
  const videoUpload = root.querySelector("[data-ai-upload-video]");
  const viewStage = root.querySelector("[data-ai-view]");
  const exportButton = root.querySelector("[data-ai-export]");
  const processButton = root.querySelector("[data-ai-process]");
  const consent = root.querySelector("[data-ai-consent]");
  const reset = root.querySelector("[data-ai-reset]");
  const info = root.querySelector("[data-ai-file-info]");
  const status = root.querySelector("[data-ai-status]");
  const mode = root.querySelector("[data-ai-mode]");
  const preview = root.querySelector("[data-ai-preview]");
  const originalImage = root.querySelector("[data-ai-original-preview]");
  const originalVideo = root.querySelector("[data-ai-video-preview]");
  const resultImage = root.querySelector("[data-ai-result-preview]");
  const resultVideo = root.querySelector("[data-ai-result-video]");
  const originalEmpty = root.querySelector("[data-ai-original-empty]");
  const resultEmpty = root.querySelector("[data-ai-result-empty]");
  const qualityControl = root.querySelector("[data-ai-quality]");
  const qualityValue = root.querySelector("[data-ai-quality-value]");
  const zoomControl = root.querySelector("[data-ai-zoom]");
  const zoomValue = root.querySelector("[data-ai-zoom-value]");
  const trimStart = root.querySelector("[data-ai-trim-start]");
  const trimEnd = root.querySelector("[data-ai-trim-end]");
  const cropX = root.querySelector("[data-ai-crop-x]");
  const cropY = root.querySelector("[data-ai-crop-y]");
  const cropWidth = root.querySelector("[data-ai-crop-width]");
  const cropHeight = root.querySelector("[data-ai-crop-height]");
  const audioEnhance = root.querySelector("[data-ai-audio-enhance]");
  const videoSettings = root.querySelector("[data-ai-video-settings]");
  const videoEditor = root.querySelector("[data-ai-video-editor]");
  const openVideoEditor = root.querySelector("[data-ai-open-video-editor]");
  const closeVideoEditor = root.querySelector("[data-ai-close-video-editor]");
  const reprocessButton = root.querySelector("[data-ai-reprocess]");
  const privateApi = window.KOMAROVA_CORE_PRIVATE_API || null;
  const viewTitle = viewStage.querySelector(".ai-media-action-title");
  const viewNote = viewStage.querySelector(".ai-media-action-note");

  let sourceFile = null;
  let sourceUrl = null;
  let resultFile = null;
  let resultUrl = null;
  let generation = 0;
  let processing = false;
  let archiveResult = null;
  let archiveOriginal = null;
  const STORAGE_DB = "komarova-core-ai-media";
  const STORAGE_STORE = "workspace";
  const STORAGE_KEY = "current";

  function openWorkspaceDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) return reject(new Error("Локальное хранилище IndexedDB недоступно."));
      const request = indexedDB.open(STORAGE_DB, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORAGE_STORE)) db.createObjectStore(STORAGE_STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Не удалось открыть локальное хранилище."));
    });
  }

  async function writeWorkspace(record) {
    const db = await openWorkspaceDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORAGE_STORE, "readwrite");
      tx.objectStore(STORAGE_STORE).put(record, STORAGE_KEY);
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = tx.onabort = () => { const error = tx.error; db.close(); reject(error || new Error("Не удалось сохранить рабочую область.")); };
    });
  }

  async function readWorkspace() {
    const db = await openWorkspaceDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORAGE_STORE, "readonly");
      const request = tx.objectStore(STORAGE_STORE).get(STORAGE_KEY);
      request.onsuccess = () => { const value = request.result || null; db.close(); resolve(value); };
      request.onerror = () => { const error = request.error; db.close(); reject(error || new Error("Не удалось прочитать рабочую область.")); };
    });
  }

  async function deleteWorkspace() {
    const db = await openWorkspaceDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORAGE_STORE, "readwrite");
      tx.objectStore(STORAGE_STORE).delete(STORAGE_KEY);
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = tx.onabort = () => { const error = tx.error; db.close(); reject(error || new Error("Не удалось очистить рабочую область.")); };
    });
  }

  async function persistWorkspace() {
    if (!sourceFile) return;
    const record = {
      version: 1,
      savedAt: Date.now(),
      original: sourceFile,
      originalName: sourceFile.name,
      originalType: sourceFile.type,
      originalLastModified: sourceFile.lastModified,
      result: resultFile || null,
      resultName: resultFile ? resultFile.name : "",
      resultType: resultFile ? resultFile.type : "",
      archiveOriginal: archiveOriginal || null,
      archiveResult: archiveResult || null,
      quality: qualityControl ? qualityControl.value : "65",
      zoom: zoomControl ? zoomControl.value : "100"
    };
    try {
      await writeWorkspace(record);
      if (info) info.textContent = (sourceFile.name || "Файл") + " · " + formatBytes(sourceFile.size) + " · сохранено в памяти этого браузера";
    } catch (error) {
      status.textContent = "Файл доступен в текущем сеансе, но браузер не смог сохранить его для следующего открытия: " + (error && error.message ? error.message : "недостаточно места или запрет хранилища") + ". Скачайте оригинал отдельно.";
    }
  }

  async function restoreWorkspace() {
    try {
      const saved = await readWorkspace();
      if (!saved || !saved.original) return;
      const original = saved.original instanceof File
        ? saved.original
        : new File([saved.original], saved.originalName || "saved-original", { type: saved.originalType || saved.original.type || "", lastModified: saved.originalLastModified || Date.now() });
      sourceFile = original;
      updateProcessButton();
      const restoredVideo = original.type.startsWith("video/");
      if (videoSettings) videoSettings.hidden = !restoredVideo;
      if (openVideoEditor) openVideoEditor.disabled = !restoredVideo;
      if (reprocessButton) reprocessButton.disabled = !restoredVideo;
      archiveOriginal = saved.archiveOriginal || null;
      archiveResult = saved.archiveResult || null;
      sourceUrl = URL.createObjectURL(original);
      preview.hidden = false;
      originalEmpty.hidden = true;
      originalImage.hidden = true;
      originalVideo.hidden = true;
      if (original.type.startsWith("image/")) {
        originalImage.src = sourceUrl;
        originalImage.hidden = false;
      } else if (original.type.startsWith("video/")) {
        originalVideo.src = sourceUrl;
        originalVideo.hidden = false;
      }
      if (saved.result) {
        const result = saved.result instanceof File
          ? saved.result
          : new File([saved.result], saved.resultName || "saved-result", { type: saved.resultType || saved.result.type || "", lastModified: Date.now() });
        resultFile = result;
        resultUrl = URL.createObjectURL(result);
        resultEmpty.hidden = true;
        if (result.type.startsWith("image/")) {
          resultImage.src = resultUrl;
          resultImage.hidden = false;
          resultVideo.hidden = true;
        } else if (result.type.startsWith("video/")) {
          resultVideo.src = resultUrl;
          resultVideo.hidden = false;
          resultImage.hidden = true;
        }
        exportButton.disabled = false;
        setStage("Сохранённая копия восстановлена", archiveResult ? "MATERIAL-ID: " + archiveResult.material_id : "Локальная копия · архивная запись не подтверждена");
        mode.textContent = archiveResult ? "КОПИЯ ЗАРЕГИСТРИРОВАНА В АРХИВЕ" : "ЛОКАЛЬНАЯ РАБОЧАЯ ОБЛАСТЬ";
      } else {
        setStage("Оригинал восстановлен", "Выберите обработку или замените исходный файл");
        mode.textContent = "ОРИГИНАЛ ВОССТАНОВЛЕН";
      }
      if (qualityControl && saved.quality) qualityControl.value = saved.quality;
      if (qualityValue && qualityControl) qualityValue.value = qualityControl.value + "%";
      if (zoomControl && saved.zoom) zoomControl.value = saved.zoom;
      applyZoom();
      info.textContent = original.name + " · " + formatBytes(original.size) + " · восстановлено из памяти этого браузера";
      status.textContent = archiveResult
        ? "Копия восстановлена. MATERIAL-ID " + archiveResult.material_id + " · оригинал " + archiveResult.original_material_id + ". Серверная запись остаётся в приватном архиве."
        : "Локальная рабочая область восстановлена. Это не заменяет постоянное хранение в приватном архиве.";
      reset.disabled = false;
    } catch (error) {
      status.textContent = "Не удалось восстановить локальную рабочую область. Возможно, браузер очистил данные или не поддерживает сохранение больших файлов.";
    }
  }

  function releaseUrl(url) {
    if (url) URL.revokeObjectURL(url);
  }

  function applyZoom() {
    const zoom = Math.max(100, Math.min(300, Number(zoomControl && zoomControl.value) || 100));
    if (zoomValue) zoomValue.value = zoom + "%";
    [originalImage, resultImage].forEach(image => {
      if (!image || image.hidden || !image.naturalWidth || !image.naturalHeight) return;
      const frame = image.parentElement;
      if (!frame) return;
      const availableWidth = Math.max(1, frame.clientWidth || frame.getBoundingClientRect().width);
      const fitScale = Math.min(availableWidth / image.naturalWidth, 360 / image.naturalHeight, 1);
      const displayWidth = Math.max(1, Math.round(image.naturalWidth * fitScale * zoom / 100));
      frame.style.display = "block";
      frame.style.width = "100%";
      frame.style.overflow = "auto";
      frame.style.maxHeight = "360px";
      image.style.display = "block";
      image.style.width = displayWidth + "px";
      image.style.maxWidth = "none";
      image.style.maxHeight = "none";
      image.style.height = "auto";
      image.style.marginInline = "auto";
      image.style.objectFit = "contain";
      image.style.imageRendering = "auto";
    });
    [originalVideo, resultVideo].forEach(video => {
      if (!video || video.hidden || !video.videoWidth || !video.videoHeight) return;
      const frame = video.parentElement;
      if (!frame) return;
      const availableWidth = Math.max(1, frame.clientWidth || frame.getBoundingClientRect().width);
      const fitScale = Math.min(availableWidth / video.videoWidth, 360 / video.videoHeight, 1);
      const displayWidth = Math.max(1, Math.round(video.videoWidth * fitScale * zoom / 100));
      frame.style.display = "block";
      frame.style.width = "100%";
      frame.style.overflow = "auto";
      frame.style.maxHeight = "360px";
      video.style.display = "block";
      video.style.width = displayWidth + "px";
      video.style.maxWidth = "none";
      video.style.maxHeight = "none";
      video.style.height = "auto";
      video.style.marginInline = "auto";
      video.style.objectFit = "contain";
    });
  }

  function setStage(title, note) {
    viewTitle.textContent = title;
    viewNote.textContent = note;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + " Б";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " КБ";
    return (bytes / (1024 * 1024)).toFixed(1) + " МБ";
  }

  function updateProcessButton() {
    if (processButton) processButton.disabled = !sourceFile || !consent || !consent.checked || processing;
    if (reprocessButton) reprocessButton.disabled = !sourceFile || !sourceFile.type.startsWith("video/") || processing;
  }

  function clearResult() {
    releaseUrl(resultUrl);
    resultUrl = null;
    resultFile = null;
    archiveResult = null;
    resultImage.removeAttribute("src");
    resultImage.hidden = true;
    resultVideo.pause();
    resultVideo.removeAttribute("src");
    resultVideo.load();
    resultVideo.hidden = true;
    resultEmpty.hidden = false;
    exportButton.disabled = true;
  }

  function clearWorkspace() {
    generation += 1;
    clearResult();
    releaseUrl(sourceUrl);
    sourceUrl = null;
    sourceFile = null;
    archiveOriginal = null;
    if (consent) consent.checked = false;
    updateProcessButton();
    if (videoSettings) videoSettings.hidden = true;
    if (videoEditor && videoEditor.open) videoEditor.close();
    if (openVideoEditor) openVideoEditor.disabled = true;
    if (reprocessButton) reprocessButton.disabled = true;
    input.value = "";
    originalImage.removeAttribute("src");
    originalImage.hidden = true;
    originalVideo.pause();
    originalVideo.removeAttribute("src");
    originalVideo.load();
    originalVideo.hidden = true;
    originalEmpty.hidden = false;
    preview.hidden = true;
    reset.disabled = true;
    mode.textContent = "AI-ДВИЖОК НЕ УСТАНОВЛЕН";
    setStage("Ожидается AI-движок", "Автоматическая проверка и Real-ESRGAN x4 будут запускаться внутри KOMAROVA_CORE");
    info.textContent = "Файл ещё не выбран. Выберите фотографию или видео.";
    status.textContent = "Файл не выбран. Серверная загрузка и AI-обработка не выполняются автоматически.";
    void deleteWorkspace().catch(() => {});
  }

  function showOriginal(file) {
    releaseUrl(sourceUrl);
    sourceFile = file;
    archiveOriginal = null;
    if (consent) consent.checked = false;
    const isVideo = file.type.startsWith("video/");
    if (videoSettings) videoSettings.hidden = !isVideo;
    if (openVideoEditor) openVideoEditor.disabled = !isVideo;
    if (reprocessButton) reprocessButton.disabled = !isVideo;
    sourceUrl = URL.createObjectURL(file);
    clearResult();
    preview.hidden = false;
    originalEmpty.hidden = true;
    originalImage.hidden = true;
    originalVideo.hidden = true;
    if (file.type.startsWith("image/")) {
      originalImage.src = sourceUrl;
      originalImage.hidden = false;
      applyZoom();
      mode.textContent = "ЛОКАЛЬНЫЙ ПРЕДПРОСМОТР";
    } else {
      originalVideo.src = sourceUrl;
      originalVideo.hidden = false;
      mode.textContent = "ВИДЕО · ПРОСМОТР ОРИГИНАЛА";
    }
    info.textContent = file.name + " · " + formatBytes(file.size) + " · " + (file.type || "тип не определён");
    reset.disabled = false;
    updateProcessButton();
    setStage("Предпросмотр готов", "Файл остаётся на устройстве. Серверная обработка ещё не запускалась");
    status.textContent = "Доступен только локальный предпросмотр. Файл не загружен, AI не запускался. Для обработки отметьте согласие и нажмите отдельную кнопку.";
  }


  async function privateApiRequest(path, options = {}) {
    if (!privateApi || typeof privateApi.request !== "function") {
      throw new Error("Приватный API и защищённая сессия не подключены к сайту.");
    }
    return privateApi.request(path, options);
  }

  async function runPrivateWorker(file, token) {
    if (!privateApi || typeof privateApi.request !== "function" || typeof privateApi.download !== "function") return null;
    if (!archiveOriginal) {
      const uploadForm = new FormData();
      uploadForm.append("file", file, file.name);
      uploadForm.append("title", file.name);
      setStage("Сохранение оригинала в архив", "Оригинал отправляется в приватное хранилище без преобразования");
      archiveOriginal = await privateApiRequest("/api/v1/archive/items", { method: "POST", body: uploadForm });
      await persistWorkspace();
    }
    if (archiveOriginal.record_status === "quarantined" || archiveOriginal.storage_state === "quarantined") {
      setStage("Антивирусная проверка", "Оригинал остаётся в карантине до подтверждения ClamAV");
      const scan = await privateApiRequest("/api/v1/archive/items/" + encodeURIComponent(archiveOriginal.archive_item_id) + "/scan", { method: "POST" });
      if (scan.scan_status !== "clean" || scan.record_status !== "available") {
        throw new Error("Оригинал не прошёл проверку ClamAV. Обработка не запускалась.");
      }
      archiveOriginal.record_status = scan.record_status;
      archiveOriginal.storage_state = scan.storage_state;
      await persistWorkspace();
    }
    if (archiveOriginal.record_status !== "available" || archiveOriginal.storage_state !== "verified") {
      throw new Error("Оригинал ещё не подтверждён сервером и не может быть обработан.");
    }

    const settings = new FormData();
    settings.append("strength", qualityControl ? qualityControl.value : "65");
    if (file.type.startsWith("video/")) {
      if (trimStart && trimStart.value !== "") settings.append("start_seconds", trimStart.value);
      if (trimEnd && trimEnd.value !== "") settings.append("end_seconds", trimEnd.value);
      const cropValues = [cropX, cropY, cropWidth, cropHeight];
      const filled = cropValues.filter(control => control && control.value !== "").length;
      if (filled !== 0 && filled !== 4) throw new Error("Для кадрирования заполните X, Y, ширину и высоту.");
      if (filled === 4) {
        settings.append("crop_x", cropX.value);
        settings.append("crop_y", cropY.value);
        settings.append("crop_width", cropWidth.value);
        settings.append("crop_height", cropHeight.value);
      }
      settings.append("enhance_audio", audioEnhance && audioEnhance.checked ? "true" : "false");
    }

    setStage("Серверная обработка", file.type.startsWith("video/") ? "Real-ESRGAN по кадрам · обрезка · обработка звука · новый MP4" : "Real-ESRGAN · коррекция выбранной силы · отдельный файл");
    const derivative = await privateApiRequest(
      "/api/v1/archive/items/" + encodeURIComponent(archiveOriginal.archive_item_id) + "/enhance",
      { method: "POST", body: settings }
    );
    const blob = await privateApi.download("/api/v1/archive/items/" + encodeURIComponent(derivative.archive_item_id) + "/content");
    const extension = file.type.startsWith("video/") ? "mp4" : "png";
    const name = file.name.replace(/\.[^.]+$/, "") + "-enhanced." + extension;
    return { file: new File([blob], name, { type: blob.type || (extension === "mp4" ? "video/mp4" : "image/png"), lastModified: Date.now() }), material: derivative };
  }

  async function displayResult(file, token, material) {
    if (token !== generation) return;
    resultFile = file;
    resultUrl = URL.createObjectURL(file);
    applyZoom();
    resultEmpty.hidden = true;
    if (file.type.startsWith("video/")) {
      resultVideo.src = resultUrl;
      resultVideo.hidden = false;
      resultImage.hidden = true;
    } else {
      resultImage.src = resultUrl;
      resultImage.hidden = false;
      resultVideo.hidden = true;
      applyZoom();
    }
    archiveResult = material || null;
    exportButton.disabled = false;
    mode.textContent = material ? "КОПИЯ СОХРАНЕНА В АРХИВЕ" : "ЛОКАЛЬНАЯ КОПИЯ ГОТОВА";
    setStage("Копия создана и проверена", material ? "MATERIAL-ID: " + material.material_id : "Локальный результат · постоянный MATERIAL-ID появится после подключения архива");
    status.textContent = material
      ? "Готово. MATERIAL-ID " + material.material_id + " связан с оригиналом " + material.original_material_id + ". Конвейер: " + material.engine + "."
      : "Готово. Создана отдельная локальная копия (" + formatBytes(file.size) + "). Оригинал не изменён. Постоянная архивная регистрация не выполнялась.";
    void persistWorkspace();
  }

  async function processSelected(file, token) {
    if (token !== generation) return;
    setStage("Серверная проверка оригинала", "Тип, размер, SHA-256 и ClamAV проверяются на сервере");
    status.textContent = "По вашему запросу оригинал отправляется в приватный серверный архив. На устройстве не выполняются хеширование или декодирование полного изображения.";
    try {
      const serverResult = await runPrivateWorker(file, token);
      if (token !== generation) return;
      if (serverResult) {
        await displayResult(serverResult.file, token, serverResult.material);
        return;
      }
      if (file.type.startsWith("video/")) {
        setStage("Серверная студия не подключена", "Видео не будет обрабатываться на устройстве");
        resultEmpty.textContent = "Для создания сохранённого MP4 требуется доступный приватный backend. Оригинал не изменён.";
        resultEmpty.hidden = false;
        status.textContent = "Приватный API/защищённая сессия не подключены. Файл не загружен, ClamAV и AI не запускались; локальная обработка не выполняется.";
        mode.textContent = "ОЖИДАЕТСЯ ПРИВАТНЫЙ BACKEND";
        return;
      }
      if (file.type.startsWith("image/")) {
        setStage("Серверная студия не подключена", "Не создаём локальную копию и не запускаем обработку на устройстве");
        resultEmpty.textContent = "Для сохранённой производной копии требуется доступный приватный backend.";
        resultEmpty.hidden = false;
        status.textContent = "Приватный API/защищённая сессия не подключены. Файл не загружен, серверная обработка не запускалась, постоянная копия и MATERIAL-ID не создавались.";
        mode.textContent = "ОЖИДАЕТСЯ ПРИВАТНЫЙ BACKEND";
        return;
      }
      setStage("Ожидается серверная среда", "Обработка доступна только через приватный backend");
      mode.textContent = "AI-ДВИЖОК НЕ УСТАНОВЛЕН";
      resultEmpty.textContent = "Для обработки требуется приватный серверный AI-worker. Локальная обработка отключена.";
      resultEmpty.hidden = false;
      status.textContent = "Серверный AI-worker недоступен. На устройстве обработка не запускается.";
      exportButton.disabled = true;
    } catch (error) {
      if (token !== generation) return;
      setStage("Обработка остановлена", "Оригинал сохранён без изменений");
      mode.textContent = "ОШИБКА ОБРАБОТКИ";
      status.textContent = "Не удалось создать проверенную копию: " + (error && error.message ? error.message : "неизвестная ошибка") + ". Исходный файл не изменён.";
    }
  }

  function requestProcessing() {
    if (!sourceFile) {
      status.textContent = "Сначала выберите файл для предпросмотра.";
      return;
    }
    if (!consent || !consent.checked) {
      status.textContent = "AI не запускался. Сначала подтвердите согласие на отправку выбранного файла в приватный серверный архив.";
      return;
    }
    if (processing) return;
    processing = true;
    generation += 1;
    const token = generation;
    clearResult();
    updateProcessButton();
    void processSelected(sourceFile, token).finally(() => {
      processing = false;
      updateProcessButton();
    });
  }

  if (processButton) processButton.addEventListener("click", requestProcessing);
  if (consent) consent.addEventListener("change", updateProcessButton);

  upload.addEventListener("click", () => {
    input.accept = "image/*";
    input.value = "";
    input.click();
  });
  if (videoUpload) videoUpload.addEventListener("click", () => {
    input.accept = "video/*";
    input.value = "";
    input.click();
  });
  input.addEventListener("change", () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!(file.type.startsWith("image/") || file.type.startsWith("video/"))) {
      status.textContent = "Файл не распознан как фотография или видео. Он не принят.";
      input.value = "";
      return;
    }
    if (!file.size || file.size > MAX_BYTES) {
      status.textContent = !file.size ? "Файл пустой." : "Файл превышает лимит 100 МБ.";
      input.value = "";
      return;
    }
    generation += 1;
    showOriginal(file);
  });

  exportButton.addEventListener("click", () => {
    if (!resultFile || !resultUrl) return;
    const link = document.createElement("a");
    link.href = resultUrl;
    link.download = resultFile.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    status.textContent = "Скачивание отдельной копии начато. Оригинал сохранён отдельно.";
  });

  reset.addEventListener("click", clearWorkspace);

  if (openVideoEditor) openVideoEditor.addEventListener("click", () => {
    if (!sourceFile || !sourceFile.type.startsWith("video/") || !videoEditor) return;
    if (typeof videoEditor.showModal === "function") videoEditor.showModal();
    else {
      status.textContent = "Этот браузер не поддерживает отдельное окно редактора. Обновите браузер или используйте встроенный просмотр.";
    }
    status.textContent = "Редактор видео открыт. Параметры применятся только при доступном приватном backend и установленном FFmpeg/AI-worker.";
  });
  if (closeVideoEditor) closeVideoEditor.addEventListener("click", () => {
    if (videoEditor && videoEditor.open) videoEditor.close();
  });
  if (reprocessButton) reprocessButton.addEventListener("click", requestProcessing);

  if (qualityControl) {
    if (qualityValue) qualityValue.value = qualityControl.value + "%";
    qualityControl.addEventListener("change", () => {
      if (qualityValue) qualityValue.value = qualityControl.value + "%";
      if (!sourceFile) return;
      clearResult();
      setStage("Параметры обновлены", "AI не запускается автоматически. Нажмите кнопку запуска после подтверждения согласия");
      status.textContent = "Параметры изменены. Для новой серверной копии требуется отдельное нажатие кнопки; автоматическая обработка отключена.";
    });
  }
  originalImage.addEventListener("load", applyZoom);
  resultImage.addEventListener("load", applyZoom);
  originalVideo.addEventListener("loadedmetadata", applyZoom);
  resultVideo.addEventListener("loadedmetadata", applyZoom);
  if (zoomControl) {
    zoomControl.addEventListener("input", () => {
      applyZoom();
      void persistWorkspace();
    });
    applyZoom();
  }

  exportButton.disabled = true;
  updateProcessButton();
  preview.hidden = true;
  mode.textContent = "AI-ДВИЖОК НЕ УСТАНОВЛЕН";
  setStage("Ожидается серверная среда", "AI запускается только после отдельного согласия и нажатия кнопки");
  void restoreWorkspace();
  window.addEventListener("pagehide", () => {
    releaseUrl(sourceUrl);
    releaseUrl(resultUrl);
  });
})();