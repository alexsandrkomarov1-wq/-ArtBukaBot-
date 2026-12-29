(() => {
  "use strict";
  const API = "https://artbukabot.alexsandr-komarov1.workers.dev";
  const MiB = 1024 * 1024;
  const chunkSizeFor = channel => {
    const networkSize = channel.channel === "wifi" || channel.channel === "ethernet" ? 8 * MiB : channel.channel === "cellular" ? 1 * MiB : channel.effective_type === "slow-2g" || channel.effective_type === "2g" ? 256 * 1024 : channel.effective_type === "3g" ? 1 * MiB : 2 * MiB;
    const tier = window.KomCoreDeviceProfile?.get?.().tier || "balanced";
    const deviceLimit = tier === "lite" ? 1 * MiB : tier === "balanced" ? 4 * MiB : 8 * MiB;
    return Math.min(networkSize, deviceLimit);
  };
  const byId = id => document.getElementById(id);
  const ui = {
    signIn: byId("kc-drive-google-signin"), authorize: byId("kc-drive-authorize"),
    folder: byId("kc-drive-folder"), refresh: byId("kc-drive-refresh"),
    status: byId("kc-drive-status"), state: document.querySelector("[data-drive-connection-state]"),
    upload: byId("kc-drive-upload"), uploadButton: byId("kc-drive-upload-button"),
    list: byId("kc-drive-file-list")
  };
  if (!ui.signIn || !ui.status || !ui.uploadButton) return;
  const session = { idToken: "", email: "", accessToken: "", folderId: "", tokenClient: null, pendingFiles: [] };
  const ART_DB = "kcore-ira-art";
  const ART_QUEUE = "cloud_queue";
  const openArtQueue = () => new Promise((resolve, reject) => {
    const request = indexedDB.open(ART_DB, 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("works")) { const store = db.createObjectStore("works", { keyPath: "revision_id" }); store.createIndex("material_id", "material_id"); }
      if (!db.objectStoreNames.contains(ART_QUEUE)) db.createObjectStore(ART_QUEUE, { keyPath: "queue_id" });
      if (!db.objectStoreNames.contains("settings")) db.createObjectStore("settings", { keyPath: "key" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Не удалось открыть очередь IRA ART SPACE."));
  });
  const listArtQueue = async () => {
    try { const db = await openArtQueue(); return await new Promise((resolve, reject) => { const r = db.transaction(ART_QUEUE, "readonly").objectStore(ART_QUEUE).getAll(); r.onsuccess = () => resolve(r.result || []); r.onerror = () => reject(r.error); }); }
    catch (error) { console.warn("IRA ART queue unavailable:", error.message); return []; }
  };
  const removeArtQueueItem = async id => {
    const db = await openArtQueue();
    return new Promise((resolve, reject) => { const tx = db.transaction(ART_QUEUE, "readwrite"); tx.objectStore(ART_QUEUE).delete(id); tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); });
  };

  const setStatus = (message, error = false) => {
    ui.status.textContent = message;
    ui.status.dataset.state = error ? "error" : "ok";
  };
  const setConnected = value => { if (ui.state) ui.state.textContent = value; };
  const networkSelect = document.createElement("select");
  networkSelect.setAttribute("aria-label", "Канал передачи данных");
  networkSelect.innerHTML = '<option value="auto">Канал: определить автоматически</option><option value="wifi">Wi-Fi</option><option value="cellular">Мобильная сеть</option><option value="ethernet">Проводная сеть</option><option value="unknown">Неизвестно</option>';
  const networkLabel = document.createElement("label");
  networkLabel.append("Канал передачи · ", networkSelect);
  networkLabel.className = "kc-drive-network-channel";
  ui.status.insertAdjacentElement("afterend", networkLabel);
  const ledgerPanel = document.createElement("p");
  ledgerPanel.className = "kc-drive-transfer-ledger";
  ledgerPanel.setAttribute("role", "status");
  ledgerPanel.setAttribute("aria-live", "polite");
  const ledgerRefresh = document.createElement("button");
  ledgerRefresh.type = "button";
  ledgerRefresh.textContent = "Обновить учёт передачи";
  const ledgerLabel = document.createElement("span");
  ledgerLabel.append(ledgerRefresh);
  networkLabel.insertAdjacentElement("afterend", ledgerPanel);
  ledgerPanel.insertAdjacentElement("afterend", ledgerLabel);
  const formatBytes = value => value >= MiB ? (value / MiB).toFixed(2) + " MiB" : (value / 1024).toFixed(1) + " KiB";
  const renderTransferLedger = async () => {
    const api = window.KomCoreSystem;
    if (!api || typeof api.listTransfers !== "function") {
      ledgerPanel.textContent = "Локальный учёт передачи пока недоступен в этом браузере.";
      return;
    }
    try {
      const records = await api.listTransfers(1000);
      const totals = records.filter(item => item.direction === "upload").reduce((sum, item) => {
        sum.attempted += item.bytes_attempted || 0;
        sum.confirmed += item.bytes_confirmed || 0;
        sum.retried += item.bytes_retried || 0;
        return sum;
      }, { attempted: 0, confirmed: 0, retried: 0 });
      ledgerPanel.textContent = "Локальный журнал на этом устройстве · записей: " + records.length +
        " · попытки: " + formatBytes(totals.attempted) +
        " · подтверждено Drive: " + formatBytes(totals.confirmed) +
        " · повторы/неподтверждённое: " + formatBytes(totals.retried) +
        ". Это не счётчик тарификации оператора.";
    } catch (error) {
      ledgerPanel.textContent = "Не удалось прочитать локальный журнал: " + error.message;
    }
  };
  ledgerRefresh.addEventListener("click", renderTransferLedger);
  const connectionInfo = () => {
    const info = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
    const manual = networkSelect.value !== "auto";
    const channel = manual ? networkSelect.value : (info && ["wifi", "cellular", "ethernet"].includes(info.type) ? info.type : "unknown");
    return {
      channel,
      channel_source: manual ? "owner_selected" : info && info.type ? "browser_reported" : "unknown",
      effective_type: info && info.effectiveType || null,
      save_data: Boolean(info && info.saveData)
    };
  };
  const prepareUploadFile = async file => {
    if (!String(file.type || "").startsWith("image/")) return file;
    const compressor = window.KCMediaStorage;
    if (!compressor || typeof compressor.prepareImage !== "function") throw new Error("Модуль сжатия фото не загрузился. Файл не отправлен; обновите страницу и повторите выбор.");
    const prepared = await compressor.prepareImage(file);
    const percent = file.size ? Math.max(0, Math.round((1 - prepared.size / file.size) * 100)) : 0;
    setStatus("Фото подготовлено: " + file.name + " · " + Math.round(file.size / 1024) + " КБ → " + Math.round(prepared.size / 1024) + " КБ · уменьшение " + percent + "%. Оригинал на устройстве не изменён.");
    return prepared;
  };
  const transferKey = file => "kcore-drive-upload:" + encodeURIComponent(file.name) + ":" + file.size + ":" + file.lastModified;
  const fileFingerprint = async file => {
    if (!window.KCDriveFingerprint || typeof window.KCDriveFingerprint.fingerprint !== "function") {
      throw new Error("Модуль проверки содержимого не загрузился. Обновите страницу и повторите попытку.");
    }
    return window.KCDriveFingerprint.fingerprint(file, progress => {
      const percent = progress.total ? Math.round(progress.processed / progress.total * 100) : 100;
      setStatus("Проверка файла «" + file.name + "»: " + percent + "% · " + (progress.processed / MiB).toFixed(1) + " / " + (progress.total / MiB).toFixed(1) + " МБ. Передача ещё не началась.");
    });
  };
  const readTransfer = key => {
    try { return JSON.parse(sessionStorage.getItem(key) || "null"); } catch { return null; }
  };
  const writeTransfer = (key, value) => {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch {}
  };
  const clearTransfer = key => { try { sessionStorage.removeItem(key); } catch {} };
  const delay = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const request = async (path, options = {}) => {
    const headers = new Headers(options.headers || {});
    if (session.idToken) headers.set("Authorization", "Bearer " + session.idToken);
    if (session.accessToken) headers.set("X-Google-Drive-Token", session.accessToken);
    const body = options.body;
    if (body && !(body instanceof FormData) && !(body instanceof Blob) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    const method = String(options.method || "GET").toUpperCase();
    const retryable = method === "GET" || path === "/api/drive/upload/status";
    const maxAttempts = retryable ? 3 : 1;
    const timeoutMs = path === "/api/drive/upload/chunk" ? 120000 : 45000;
    let lastError = null;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
      let response;
      try {
        response = await fetch(API + path, { ...options, headers, cache: "no-store", signal: controller.signal });
      } catch (error) {
        lastError = controller.signal.aborted
          ? new Error("Истекло время ожидания ответа Cloudflare/Google (" + Math.round(timeoutMs / 1000) + " с).")
          : new Error("Сетевая ошибка при обращении к Cloudflare/Google: " + (error.message || "соединение прервано"));
        if (attempt < maxAttempts) {
          setStatus("Связь с хранилищем прервалась. Повторная безопасная проверка " + (attempt + 1) + " из " + maxAttempts + "…", true);
          await delay(Math.min(1000 * (2 ** (attempt - 1)), 4000));
          continue;
        }
        throw new Error(lastError.message + " Повторите проверку после восстановления соединения; подтверждённые части загрузки не отправляются повторно вслепую.");
      } finally {
        window.clearTimeout(timeoutId);
      }
      if (retryable && [408, 429, 500, 502, 503, 504].includes(response.status) && attempt < maxAttempts) {
        setStatus("Сервис временно отвечает ошибкой " + response.status + ". Повторная проверка " + (attempt + 1) + " из " + maxAttempts + "…", true);
        await delay(Math.min(1000 * (2 ** (attempt - 1)), 4000));
        continue;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Запрос к Google Drive завершился ошибкой (" + response.status + ").");
      return data;
    }
    throw lastError || new Error("Не удалось связаться с Google Drive.");
  };
  const loadGoogleIdentity = () => new Promise((resolve, reject) => {
    if (window.google && google.accounts && google.accounts.id && google.accounts.oauth2) return resolve();
    const existing = document.querySelector('script[data-kc-google-identity]');
    if (existing) { existing.addEventListener("load", resolve, { once: true }); existing.addEventListener("error", () => reject(new Error("Не удалось загрузить официальный модуль Google.")), { once: true }); return; }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.dataset.kcGoogleIdentity = "true";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Не удалось загрузить официальный модуль Google."));
    document.head.append(script);
  });
  const waitForGoogle = () => new Promise((resolve, reject) => {
    const started = Date.now();
    const check = () => {
      if (window.google && google.accounts && google.accounts.id && google.accounts.oauth2) return resolve();
      if (Date.now() - started > 12000) return reject(new Error("Не загрузился официальный модуль входа Google. Проверьте соединение и обновите страницу."));
      window.setTimeout(check, 120);
    };
    check();
  });
  const waitForPicker = async () => {
    if (!window.gapi) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://apis.google.com/js/api.js";
        script.async = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error("Не загрузился Google Picker."));
        document.head.append(script);
      });
    }
    await new Promise((resolve, reject) => {
      window.gapi.load("picker", { callback: resolve, onerror: reject, timeout: 10000, ontimeout: () => reject(new Error("Google Picker не ответил вовремя.")) });
    });
    if (!window.google || !google.picker) throw new Error("Google Picker недоступен.");
  };
  const downloadDriveFile = async item => {
    try {
      setStatus("Скачиваю копию «" + (item.name || "файл") + "» из Google Drive…");
      const headers = new Headers();
      if (session.idToken) headers.set("Authorization", "Bearer " + session.idToken);
      if (session.accessToken) headers.set("X-Google-Drive-Token", session.accessToken);
      const response = await fetch(API + "/api/drive/download?id=" + encodeURIComponent(item.id) + "&name=" + encodeURIComponent(item.name || "drive-file.bin"), { headers, cache: "no-store" });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Ошибка скачивания (" + response.status + ")");
      }
      const blob = await response.blob();
      const expected = item.appProperties && item.appProperties.kcoreContentFingerprint;
      if (expected) {
        const actual = await fileFingerprint(blob);
        if (actual !== expected) throw new Error("Контрольная сумма копии не совпала с исходной. Файл не будет сохранён как проверенный.");
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = item.name || "drive-file.bin";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      setStatus(expected
        ? "Копия скачана и проверена по SHA-256 chunk fingerprint: " + a.download + ". Облачный оригинал не изменён."
        : "Копия скачана: " + a.download + ". Для этого ранее загруженного файла контрольная сумма не зарегистрирована, поэтому целостность не подтверждена.");
    } catch (error) {
      setStatus("Не удалось скачать проверенную копию: " + error.message, true);
    }
  };
  const renderFiles = items => {
    ui.list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "media-list-empty";
      empty.textContent = "Папка подключена. Пока в ней нет файлов.";
      ui.list.append(empty);
      return;
    }
    items.forEach(item => {
      const row = document.createElement("article");
      row.className = "kc-drive-file";
      const info = document.createElement("span");
      const name = document.createElement("strong");
      name.textContent = item.name || "Файл без названия";
      const meta = document.createElement("small");
      const bytes = Number(item.size || 0);
      meta.textContent = (bytes ? (bytes / 1048576).toFixed(2) + " МБ · " : "") + (item.modifiedTime ? new Date(item.modifiedTime).toLocaleString("ru-RU") : item.mimeType || "");
      info.append(name, meta);
      const link = document.createElement("a");
      link.href = item.webViewLink || "https://drive.google.com/open?id=" + encodeURIComponent(item.id);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Открыть ↗";
      const download=document.createElement("button");download.type="button";download.className="media-button";download.textContent="Скачать копию";download.addEventListener("click",()=>downloadDriveFile(item));row.append(info,link);if(Number(item.size||0)<=50*1024*1024)row.append(download);else{const note=document.createElement("small");note.textContent="Большой файл: откройте его в Drive для прямого скачивания.";row.append(note);}
      ui.list.append(row);
    });
  };
  const refreshFiles = async () => {
    if (!session.folderId) return;
    ui.refresh.disabled = true;
    try {
      const files = [];
      let pageToken = "";
      do {
        const params = new URLSearchParams({ parentId: session.folderId });
        if (pageToken) params.set("pageToken", pageToken);
        const data = await request("/api/drive/files?" + params.toString());
        files.push(...(data.files || []));
        pageToken = data.nextPageToken || "";
      } while (pageToken);
      renderFiles(files);
      setStatus("Google Диск подключён. В выбранной папке доступно файлов: " + files.length + ".");
    } catch (error) {
      setStatus(error.message, true);
    } finally {
      ui.refresh.disabled = false;
    }
  };
  const connectFolder = async () => {
    ui.folder.disabled = true;
    try {
      if (!config.pickerApiKey) throw new Error("В Cloudflare Worker ещё не задан GOOGLE_PICKER_API_KEY. Папка не изменена.");
      await waitForPicker();
      const view = new google.picker.DocsView(google.picker.ViewId.FOLDERS)
        .setIncludeFolders(true)
        .setSelectFolderEnabled(true);
      const picker = new google.picker.PickerBuilder()
        .addView(view)
        .setOAuthToken(session.accessToken)
        .setDeveloperKey(config.pickerApiKey)
        .setTitle("Выберите папку IRA KOMAROVA")
        .setCallback(async data => {
          if (data.action === google.picker.Action.CANCEL) {
            ui.folder.disabled = false;
            return;
          }
          if (data.action !== google.picker.Action.PICKED) return;
          const selected = data.docs && data.docs[0];
          if (!selected || !selected.id || (selected.mimeType && selected.mimeType !== "application/vnd.google-apps.folder")) {
            ui.folder.disabled = false;
            setStatus("Нужно выбрать папку Google Drive, а не отдельный файл.", true);
            return;
          }
          session.folderId = selected.id;
          ui.folder.dataset.folderId = session.folderId;
          ui.upload.hidden = false;
          ui.refresh.disabled = false;
          const queuedArt = await listArtQueue();
          ui.uploadButton.disabled = !(session.pendingFiles.length || queuedArt.length);
          setConnected("Google Drive подключён");
          setStatus("Выбрана папка «" + (selected.name || "IRA KOMAROVA") + "». Файлы будут загружаться непосредственно в неё. Существующие материалы не затронуты." + (queuedArt.length ? " Очередь IRA ART SPACE: " + queuedArt.length + " файлов." : ""));
          await refreshFiles();
          ui.folder.disabled = false;
        })
        .build();
      picker.setVisible(true);
    } catch (error) {
      setStatus(error.message, true);
      ui.folder.disabled = false;
    }
  };
  const queryUpload = (uploadUrl, totalBytes) => request("/api/drive/upload/status", {
    method: "POST", body: JSON.stringify({ uploadUrl, totalBytes })
  });
  const createUpload = async (file, fingerprint) => {
    const result = await request("/api/drive/upload/start", {
      method: "POST",
      body: JSON.stringify({
        name: file.name, parentId: session.folderId,
        size: file.size, mimeType: file.type || "application/octet-stream", contentFingerprint: fingerprint
      })
    });
    return {
      uploadUrl: result.uploadUrl, fileName: file.name, size: file.size,
      lastModified: file.lastModified, fingerprint, nextOffset: 0, bytesAttempted: 0,
      startedAtUtc: new Date().toISOString(), transferId: crypto.randomUUID ? crypto.randomUUID() : String(Date.now())
    };
  };
  const saveTransfer = async (state, status, channel) => {
    const ledger = window.KomCoreSystem && window.KomCoreSystem.recordTransfer;
    if (typeof ledger !== "function") return;
    try {
      await ledger({
        transfer_id: state.transferId, direction: "upload", provider: "google_drive",
        channel: channel.channel, channel_source: channel.channel_source,
        effective_type: channel.effective_type, save_data: channel.save_data, bytes_attempted: state.bytesAttempted,
        bytes_confirmed: state.nextOffset, bytes_retried: Math.max(0, state.bytesAttempted - state.nextOffset),
        started_at_utc: state.startedAtUtc, ended_at_utc: new Date().toISOString(),
        status, source: "media-google-drive-resumable"
      });
      await renderTransferLedger();
    } catch (error) {
      console.warn("KOMAROVA_CORE transfer ledger unavailable:", error.message);
    }
  };
  const uploadDriveFile = async (file, channel) => {
    const key = transferKey(file);
    const fingerprint = await fileFingerprint(file);
    let state = readTransfer(key);
    if (!state || state.fileName !== file.name || state.size !== file.size || state.lastModified !== file.lastModified || state.fingerprint !== fingerprint) {
      state = await createUpload(file, fingerprint);
      writeTransfer(key, state);
    } else {
      const saved = await queryUpload(state.uploadUrl, file.size);
      if (saved.complete) {
        clearTransfer(key);
        state.nextOffset = file.size;
        await saveTransfer(state, "drive_upload_completed", channel);
        return saved.file;
      }
      if (saved.expired) {
        clearTransfer(key);
        state = await createUpload(file, fingerprint);
      } else {
        state.nextOffset = saved.nextOffset || 0;
      }
      writeTransfer(key, state);
    }
    let retries = 0;
    let chunkSize = chunkSizeFor(channel);
    let recentRate = 0;
    try {
      while (state.nextOffset < file.size) {
        const start = state.nextOffset;
        const end = Math.min(start + chunkSize, file.size);
        const chunkStartedAt = performance.now();
        const chunk = file.slice(start, end, file.type || "application/octet-stream");
        state.bytesAttempted += chunk.size;
        writeTransfer(key, state);
        try {
          const result = await request("/api/drive/upload/chunk", {
            method: "PUT",
            headers: {
              "X-Drive-Upload-Session": state.uploadUrl,
              "Content-Range": "bytes " + start + "-" + (end - 1) + "/" + file.size
            },
            body: chunk
          });
          if (result.complete) {
            state.nextOffset = file.size;
            clearTransfer(key);
            await saveTransfer(state, "drive_upload_completed", channel);
            return result.file;
          }
          if (!Number.isSafeInteger(result.nextOffset) || result.nextOffset < start || result.nextOffset > end) {
            throw new Error("Google Drive вернул некорректное подтверждение диапазона.");
          }
          state.nextOffset = result.nextOffset;
          retries = 0;
          const elapsedSeconds = Math.max(0.05, (performance.now() - chunkStartedAt) / 1000);
          const confirmedBytes = Math.max(0, state.nextOffset - start);
          recentRate = confirmedBytes / elapsedSeconds;
          const nextChunkSize = recentRate >= 5 * MiB ? 8 * MiB : recentRate >= MiB ? 4 * MiB : recentRate >= 256 * 1024 ? MiB : 256 * 1024;
          chunkSize = Math.min(nextChunkSize, chunkSizeFor({ ...channel, channel: channel.channel === "wifi" || channel.channel === "ethernet" ? "wifi" : channel.channel }));
          writeTransfer(key, state);
          setStatus("Передача «" + file.name + "»: " + (state.nextOffset / MiB).toFixed(1) + " / " + (file.size / MiB).toFixed(1) + " МБ · " + (recentRate / MiB).toFixed(2) + " МБ/с · следующий фрагмент " + (chunkSize / 1024).toFixed(0) + " КиБ.");
        } catch (error) {
          retries += 1;
          if (retries > 5) throw error;
          const status = await queryUpload(state.uploadUrl, file.size);
          if (status.complete) {
            state.nextOffset = file.size;
            clearTransfer(key);
            await saveTransfer(state, "drive_upload_completed", channel);
            return status.file;
          }
          if (status.expired) throw new Error("Сессия Google Drive истекла. Повторно выберите файл для новой передачи.");
          state.nextOffset = status.nextOffset || 0;
          writeTransfer(key, state);
          await new Promise(resolve => window.setTimeout(resolve, Math.min(1000 * (2 ** (retries - 1)), 8000)));
        }
      }
      throw new Error("Передача завершилась без подтверждения Google Drive.");
    } catch (error) {
      await saveTransfer(state, "interrupted", channel);
      throw error;
    }
  };
  const emailFromIdToken = token => {
    try {
      const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const claims = JSON.parse(atob(payload.padEnd(Math.ceil(payload.length / 4) * 4, "=")));
      return typeof claims.email === "string" ? claims.email : "";
    } catch { return ""; }
  };
  const authorizeDrive = () => {
    if (!session.idToken || !session.tokenClient) return;
    const request = { prompt: "" };
    if (session.email) request.login_hint = session.email;
    session.tokenClient.requestAccessToken(request);
  };
  const initialize = async () => {
    try {
      const config = await request("/api/drive/config");
      if (!config.configured || !config.clientId) {
        setConnected("Настройка не завершена");
        setStatus("В Cloudflare Worker ещё не задан Google Client ID. Подключение Google включится после настройки входа.", true);
        return;
      }
      await loadGoogleIdentity();
      await waitForGoogle();
      google.accounts.id.initialize({
        client_id: config.clientId,
        callback: response => {
          if (!response.credential) return setStatus("Google не вернул подтверждение входа.", true);
          session.idToken = response.credential;
          session.email = emailFromIdToken(response.credential);
          ui.authorize.disabled = false;
          setConnected(session.email ? "Аккаунт подтверждён: " + session.email : "Аккаунт подтверждён");
          setStatus("Аккаунт Google подтверждён. Доступ к Google Диску будет запрошен для этого же аккаунта.");
        }
      });
      google.accounts.id.renderButton(ui.signIn, { theme: "outline", size: "large", text: "signin_with", shape: "pill", locale: "ru" });
      session.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: config.clientId,
        scope: "openid email profile https://www.googleapis.com/auth/drive.file",
        callback: response => {
          if (response.error || !response.access_token) {
            setStatus("Google не выдал разрешение на Google Диск: " + (response.error_description || response.error || "нет токена"), true);
            return;
          }
          session.accessToken = response.access_token;
          ui.folder.disabled = !config.pickerApiKey;
          setConnected("Разрешение Google Drive получено");
          setStatus(config.pickerApiKey ? "Доступ разрешён. Выберите папку IRA KOMAROVA." : "Доступ разрешён, но для выбора существующей папки требуется GOOGLE_PICKER_API_KEY в Cloudflare Worker.", !config.pickerApiKey);
        }
      });
      ui.authorize.addEventListener("click", authorizeDrive);
      ui.folder.addEventListener("click", connectFolder);
      ui.refresh.addEventListener("click", refreshFiles);
      ui.uploadButton.addEventListener("click", async () => {
        const queuedArt = await listArtQueue();
        const files = session.pendingFiles.map(file => ({ file, queueId: null })).concat(queuedArt.map(item => ({
          file: new File([item.blob], item.name, { type: item.mime_type || item.blob.type || "application/octet-stream", lastModified: Date.now() }),
          queueId: item.queue_id
        })));
        if (!files.length || !session.folderId) return;
        const channel = connectionInfo();
        if (channel.channel === "cellular" && !window.confirm("Передача пойдёт через мобильную сеть. Она может расходовать платный пакет данных или роуминг. Продолжить?")) return;
        if (channel.channel === "unknown" && !window.confirm("Браузер не смог определить канал. Если сейчас используется мобильная сеть, передача может расходовать платный пакет или роуминг. Проверьте Wi-Fi или выберите канал вручную. Продолжить?")) return;
        if (channel.save_data && !window.confirm("На устройстве включён режим экономии данных. Продолжить передачу?")) return;
        ui.uploadButton.disabled = true;
        let uploaded = 0;
        let uploadFailure = "";
        for (let fileIndex = 0; fileIndex < files.length; fileIndex += 1) {
          const entry = files[fileIndex];
          try {
            const result = await uploadDriveFile(entry.file, channel);
            uploaded += 1;
            if (entry.queueId) await removeArtQueueItem(entry.queueId);
            setStatus("Сохранено в Google Drive: " + result.name + " (" + (entry.file.size / 1048576).toFixed(1) + " МБ).");
          } catch (error) {
            session.pendingFiles = files.slice(fileIndex).filter(item => !item.queueId).map(item => item.file);
            uploadFailure = "Не удалось завершить «" + entry.file.name + "»: " + error.message + ". Выбранные файлы сохранены в очереди интерфейса; подтверждённые части можно продолжить после повторного выбора или запуска передачи.";
            break;
          }
        }
        if (!uploadFailure) session.pendingFiles = [];
        const remainingArt = await listArtQueue();
        ui.uploadButton.disabled = !(session.pendingFiles.length || remainingArt.length);
        await refreshFiles();
        if (uploadFailure) setStatus(uploadFailure, true);
        else if (uploaded === files.length && uploaded) setStatus("Загрузка завершена. Файлов сохранено: " + uploaded + ". Очередь рисунков: " + remainingArt.length + ". Исходные версии не изменены.");
      });
      setConnected("Ожидает входа");
      setStatus("Настройки OAuth найдены. Войдите в Google и отдельно разрешите Google Drive. Большие видео передаются частями с возобновлением после сетевого обрыва; исходники не перемещаются и не перезаписываются.");
    } catch (error) {
      setConnected("Не настроен");
      setStatus(error.message, true);
    }
  };
  [byId("media-file-input"), byId("media-folder-input")].forEach(input => {
    if (!input) return;
    input.addEventListener("change", () => {
      const selected = Array.from(input.files || []);
      session.pendingFiles = [];
      ui.uploadButton.disabled = true;
      (async () => {
        const prepared = [];
        for (const file of selected) {
          try { prepared.push(await prepareUploadFile(file)); }
          catch (error) { setStatus("Не удалось подготовить «" + file.name + "»: " + error.message, true); return; }
        }
        session.pendingFiles = prepared;
        const queued = await listArtQueue();
        ui.uploadButton.disabled = !session.folderId || !(session.pendingFiles.length || queued.length);
        if (session.pendingFiles.length || queued.length) setStatus("Подготовлено файлов: " + session.pendingFiles.length + ". Фото сжаты до целевого размера 380 КБ (максимум 400 КБ); видео и документы передаются без перекодирования. Оригиналы на устройстве не изменяются. Очередь IRA ART SPACE: " + queued.length + ".");
      })();
    });
  });
  [byId("kc-telegram-import-files"),byId("kc-mega-import-files")].forEach(input=>{if(!input)return;input.addEventListener("change",()=>{const picked=Array.from(input.files||[]);if(!picked.length)return;session.pendingFiles=[];ui.uploadButton.disabled=true;(async()=>{const prepared=[];for(const file of picked){try{prepared.push(await prepareUploadFile(file));}catch(error){setStatus("Не удалось подготовить «"+file.name+"»: "+error.message,true);return;}}session.pendingFiles=prepared;const queued=await listArtQueue();ui.uploadButton.disabled=!session.folderId||!(session.pendingFiles.length||queued.length);setStatus("Подготовлено файлов из "+(input.id==="kc-telegram-import-files"?"Telegram Web":"MEGA")+": "+prepared.length+". Фото сжаты; видео и документы оставлены без изменений. Оригиналы источника не изменяются.");})();});});
  window.addEventListener("offline", () => {
    setConnected("Нет соединения · локальные файлы доступны");
    setStatus("Соединение потеряно. Локальный просмотр и сохранённые альбомы продолжают работать. Передача в Google Drive не считается завершённой; после восстановления сети проверьте очередь и статус загрузки.", true);
  });
  window.addEventListener("online", () => {
    setConnected("Сеть восстановлена · проверяем Drive");
    if (session.folderId) void refreshFiles();
    else setStatus("Сеть восстановлена. Доступ к Google Drive будет перепроверен при обновлении списка или повторном входе.");
  });
  const connectStart = byId("kc-drive-connect-start");
  if (connectStart) connectStart.addEventListener("click", async () => {
    if (connectStart.dataset.started === "true") return;
    connectStart.dataset.started = "true";
    connectStart.disabled = true;
    connectStart.textContent = "Подключаем Google…";
    await initialize();
    connectStart.textContent = "Google Drive · подключение запущено";
  });
  const ledgerButton = document.createElement("button");
  ledgerButton.type = "button";
  ledgerButton.className = "media-button";
  ledgerButton.textContent = "Показать локальный журнал передачи";
  ledgerButton.addEventListener("click", renderTransferLedger);
  ui.status.insertAdjacentElement("afterend", ledgerButton);
  if (location.hash === "#archive-storage") {
    const target = document.getElementById("archive-storage");
    const details = target && target.closest("details");
    if (details) details.open = true;
    window.setTimeout(() => target && target.scrollIntoView({ behavior: "auto", block: "start" }), 180);
  }
})();