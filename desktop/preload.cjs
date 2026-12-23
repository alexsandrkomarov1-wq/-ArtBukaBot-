const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("komarovaDesktop", Object.freeze({
  chooseFolder: () => ipcRenderer.invoke("folder:choose"),
  chooseArchive: () => ipcRenderer.invoke("archive:choose"),
  scanFolder: p => ipcRenderer.invoke("folder:scan", p),
  importFiles: p => ipcRenderer.invoke("archive:import", p),
  openPath: p => ipcRenderer.invoke("archive:open", p),
  openMedia: p => ipcRenderer.invoke("media:open", p),
  listTelegramBots: () => ipcRenderer.invoke("telegram:list"),
  saveTelegramBot: p => ipcRenderer.invoke("telegram:save", p),
  sendTelegramTest: p => ipcRenderer.invoke("telegram:send-test", p),
  removeTelegramBot: id => ipcRenderer.invoke("telegram:remove", id),
  chat: payload => ipcRenderer.invoke("assistant:chat", payload),
  diagnostics: () => ipcRenderer.invoke("assistant:diagnostics"),\n  storageDiagnostics: () => ipcRenderer.invoke("storage:desktop-diagnostics"),\n  clearRuntimeCache: () => ipcRenderer.invoke("storage:desktop-clear-cache"), closeApp: () => ipcRenderer.invoke("app:close-window")
}));

function invokeWithTimeout(channel, timeoutMs) {
  return new Promise(resolve => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      resolve({ ok: false, message: "Операция заняла слишком много времени. Проверьте соединение и повторите попытку." });
    }, timeoutMs);
    ipcRenderer.invoke(channel).then(result => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    }).catch(error => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ ok: false, message: error?.message || "Не удалось связаться с модулем обновления." });
    });
  });
}

contextBridge.exposeInMainWorld("komarovaUpdater", Object.freeze({
  check: () => invokeWithTimeout("updater:check", 60000),
  install: () => invokeWithTimeout("updater:install", 30000),
  restart: () => invokeWithTimeout("updater:restart", 15000),
  onStatus: callback => {
    if (typeof callback !== "function") return () => {};
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("updater:status", listener);
    return () => ipcRenderer.removeListener("updater:status", listener);
  }
}));
