(() => {
  "use strict";
  const API = "https://artbukabot.alexsandr-komarov1.workers.dev";
  const byId = (id) => document.getElementById(id);
  const ui = {
    signIn: byId("kc-drive-google-signin"), authorize: byId("kc-drive-authorize"),
    folder: byId("kc-drive-folder"), refresh: byId("kc-drive-refresh"),
    status: byId("kc-drive-status"), state: document.querySelector("[data-drive-connection-state]"),
    upload: byId("kc-drive-upload"),
    uploadButton: byId("kc-drive-upload-button"), list: byId("kc-drive-file-list")
  };
  if (!ui.signIn || !ui.status) return;
  const session = { idToken: "", accessToken: "", folderId: "", tokenClient: null, pendingFiles: [] };
  [document.getElementById("media-file-input"), document.getElementById("media-folder-input")].forEach((input) => {
    if (!input) return;
    input.addEventListener("change", () => {
      session.pendingFiles = Array.from(input.files || []);
      ui.uploadButton.disabled = !session.folderId || !session.pendingFiles.length;
      if (session.pendingFiles.length) setStatus("Выбрано файлов для Google Drive: " + session.pendingFiles.length + ". Можно загрузить отдельные копии в папку KOMAROVA_CORE/Полет в Китай.");
    });
  });
  const setStatus = (message, error = false) => {
    ui.status.textContent = message;
    ui.status.dataset.state = error ? "error" : "ok";
  };
  const setConnected = (value) => {
    if (ui.state) ui.state.textContent = value;
  };
  const request = async (path, options = {}) => {
    const headers = new Headers(options.headers || {});
    if (session.idToken) headers.set("Authorization", "Bearer " + session.idToken);
    if (session.accessToken) headers.set("X-Google-Drive-Token", session.accessToken);
    if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
    const response = await fetch(API + path, { ...options, headers, cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Запрос к Google Drive завершился ошибкой (" + response.status + ").");
    return data;
  };
  const waitForGoogle = () => new Promise((resolve, reject) => {
    const started = Date.now();
    const check = () => {
      if (window.google && google.accounts && google.accounts.id && google.accounts.oauth2) return resolve();
      if (Date.now() - started > 12000) return reject(new Error("Не загрузился официальный модуль входа Google. Проверьте соединение и обновите страницу."));
      window.setTimeout(check, 120);
    };
    check();
  });
  const renderFiles = (items) => {
    ui.list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "media-list-empty";
      empty.textContent = "Папка подключена. Пока в ней нет файлов.";
      ui.list.append(empty);
      return;
    }
    items.forEach((item) => {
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
      row.append(info, link);
      ui.list.append(row);
    });
  };
  const refreshFiles = async () => {
    if (!session.folderId) return;
    ui.refresh.disabled = true;
    try {
      const data = await request("/api/drive/files?parentId=" + encodeURIComponent(session.folderId));
      renderFiles(data.files || []);
      setStatus("Google Диск подключён. В папке KOMAROVA_CORE доступно файлов, добавленных через портал: " + (data.files || []).length + ".");
    } catch (error) {
      setStatus(error.message, true);
    } finally {
      ui.refresh.disabled = false;
    }
  };
  const connectFolder = async () => {
    ui.folder.disabled = true;
    try {
      const data = await request("/api/drive/folders", {
        method: "POST",
        body: JSON.stringify({ name: "KOMAROVA_CORE", parentId: "root" })
      });
      const flight = await request("/api/drive/folders", {
        method: "POST",
        body: JSON.stringify({ name: "Полет в Китай", parentId: data.folder.id })
      });
      session.folderId = flight.folder.id;
      ui.folder.dataset.folderId = session.folderId;
      ui.upload.hidden = false;
      ui.refresh.disabled = false;
      ui.uploadButton.disabled = !session.pendingFiles.length;
      setConnected("Google Drive подключён");
      setStatus("Папка KOMAROVA_CORE/Полет в Китай готова" + (flight.existing ? " (найдена существующая)." : " (создана).") + " Исходные файлы не затронуты.");
      await refreshFiles();
    } catch (error) {
      setStatus(error.message, true);
      ui.folder.disabled = false;
    }
  };
  const authorizeDrive = () => {
    if (!session.idToken || !session.tokenClient) return;
    session.tokenClient.requestAccessToken({ prompt: "" });
  };
  const initialize = async () => {
    try {
      const config = await request("/api/drive/config");
      if (!config.configured || !config.clientId) {
        setConnected("Настройка не завершена");
        setStatus("В Cloudflare Worker ещё не задан Google Client ID. Подключение Google включится после настройки входа.", true);
        return;
      }
      await waitForGoogle();
      google.accounts.id.initialize({
        client_id: config.clientId,
        callback: (response) => {
          if (!response.credential) return setStatus("Google не вернул подтверждение входа.", true);
          session.idToken = response.credential;
          ui.authorize.disabled = false;
          setConnected("Аккаунт подтверждён");
          setStatus("Аккаунт Google подтверждён. Следующий шаг: разрешить доступ к Google Диску.");
        }
      });
      google.accounts.id.renderButton(ui.signIn, { theme: "outline", size: "large", text: "signin_with", shape: "pill", locale: "ru" });
      session.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: config.clientId,
        scope: "openid email profile https://www.googleapis.com/auth/drive.file",
        callback: (response) => {
          if (response.error || !response.access_token) {
            setStatus("Google не выдал разрешение на Google Диск: " + (response.error_description || response.error || "нет токена"), true);
            return;
          }
          session.accessToken = response.access_token;
          ui.folder.disabled = false;
          setConnected("Разрешение Google Drive получено");
          setStatus("Доступ к Google Диску разрешён. Нажмите «Создать папку „Полет в Китай“».");
        }
      });
      ui.authorize.addEventListener("click", authorizeDrive);
      ui.folder.addEventListener("click", connectFolder);
      ui.refresh.addEventListener("click", refreshFiles);
      ui.uploadButton.addEventListener("click", async () => {
        const files = session.pendingFiles.slice();
        if (!files.length || !session.folderId) return;
        ui.uploadButton.disabled = true;
        let uploaded = 0;
        let skipped = 0;
        let failure = "";
        for (const file of files) {
          if (file.size > 10 * 1024 * 1024) {
            skipped += 1;
            setStatus("Файл «" + file.name + "» больше лимита 10 МБ. Остальные файлы продолжают загружаться.", true);
            continue;
          }
          try {
            const form = new FormData();
            form.append("file", file, file.name);
            form.append("parentId", session.folderId);
            const result = await request("/api/drive/upload", { method: "POST", body: form });
            uploaded += 1;
            setStatus("Загружено в Google Drive: " + uploaded + " из " + files.length + ". Последний файл: " + result.file.name);
          } catch (error) {
            failure = "Не удалось загрузить «" + file.name + "»: " + error.message + ". Добавлено до ошибки: " + uploaded + ".";
            break;
          }
        }
        session.pendingFiles = [];
        ui.uploadButton.disabled = true;
        await refreshFiles();
        if (failure) setStatus(failure, true);
        else if (uploaded || skipped) setStatus("Загрузка завершена. Добавлено копий: " + uploaded + "; пропущено из-за лимита 10 МБ: " + skipped + ". Исходники на устройстве не изменены.");
      });
      setConnected("Ожидает входа");
      setStatus("Настройки OAuth найдены. Нажмите кнопку Google для входа, затем отдельно разрешите доступ к Google Диску. Для сохранения используется папка портала KOMAROVA_CORE; весь личный Диск не сканируется.");
    } catch (error) {
      setConnected("Не настроен");
      setStatus(error.message, true);
    }
  };
  initialize();
})();
