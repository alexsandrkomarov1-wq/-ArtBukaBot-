const {contextBridge,ipcRenderer}=require("electron");
contextBridge.exposeInMainWorld("komarovaDesktop",Object.freeze({chooseFolder:()=>ipcRenderer.invoke("folder:choose"),chooseArchive:()=>ipcRenderer.invoke("archive:choose"),scanFolder:p=>ipcRenderer.invoke("folder:scan",p),importFiles:p=>ipcRenderer.invoke("archive:import",p),openPath:p=>ipcRenderer.invoke("archive:open",p),openMedia:p=>ipcRenderer.invoke("media:open",p),listTelegramBots:()=>ipcRenderer.invoke("telegram:list"),saveTelegramBot:p=>ipcRenderer.invoke("telegram:save",p),sendTelegramTest:p=>ipcRenderer.invoke("telegram:send-test",p),removeTelegramBot:id=>ipcRenderer.invoke("telegram:remove",id)}));
contextBridge.exposeInMainWorld("komarovaUpdater", Object.freeze({
  check: () => ipcRenderer.invoke("updater:check"),
  install: () => ipcRenderer.invoke("updater:install"),
  onStatus: callback => {
    if (typeof callback !== "function") return () => {};
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("updater:status", listener);
    return () => ipcRenderer.removeListener("updater:status", listener);
  }
}));
window.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("kc-desktop-updater")) return;
  const panel = document.createElement("section");
  panel.id = "kc-desktop-updater";
  panel.setAttribute("aria-label", "Обновление приложения");
  const button = document.createElement("button");
  button.type = "button";
  button.id = "kc-updater-action";
  button.textContent = "Обновить приложение";
  const status = document.createElement("span");
  status.id = "kc-updater-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.textContent = "Проверить наличие новой версии";
  panel.append(button, status);
  const style = document.createElement("style");
  style.textContent = "#kc-desktop-updater{position:fixed;z-index:2147483000;right:14px;bottom:14px;display:flex;align-items:center;gap:10px;max-width:min(520px,calc(100vw - 28px));padding:10px 12px;border:1px solid rgba(115,91,145,.28);border-radius:14px;background:rgba(250,247,242,.97);box-shadow:0 5px 24px rgba(40,30,50,.16);color:#30283a;font:13px/1.35 system-ui,sans-serif}#kc-desktop-updater button{border:0;border-radius:9px;padding:9px 13px;background:#72558e;color:white;font:600 13px system-ui,sans-serif;cursor:pointer;white-space:nowrap}#kc-desktop-updater button:disabled{opacity:.55;cursor:wait}#kc-updater-status{min-width:120px}@media(max-width:520px){#kc-desktop-updater{left:10px;right:10px;bottom:10px;flex-wrap:wrap}#kc-updater-status{flex-basis:100%}}";
  document.head.appendChild(style);
  document.body.appendChild(panel);
  let downloaded = false;
  button.addEventListener("click", async () => {
    if (downloaded) {
      button.disabled = true;
      status.textContent = "Установка обновления…";
      const result = await window.komarovaUpdater.install();
      if (!result?.ok) { button.disabled = false; status.textContent = result?.message || "Не удалось запустить установку."; }
      return;
    }
    button.disabled = true;
    button.textContent = "Проверяем…";
    status.textContent = "Связываемся с сервером выпусков";
    const result = await window.komarovaUpdater.check();
    if (!result?.ok) { button.disabled = false; button.textContent = "Повторить проверку"; status.textContent = result?.message || "Проверка обновлений не удалась."; }
  });
  window.komarovaUpdater.onStatus(payload => {
    if (!payload || typeof payload.message !== "string") return;
    status.textContent = payload.message;
    if (payload.state === "downloaded") { downloaded = true; button.disabled = false; button.textContent = "Перезапустить и обновить"; }
    else if (["idle","error","not-available"].includes(payload.state)) { downloaded = false; button.disabled = false; button.textContent = payload.state === "error" ? "Повторить проверку" : "Обновить приложение"; }
    else { button.disabled = true; button.textContent = payload.state === "downloading" ? "Загрузка…" : "Проверяем…"; }
  });
});
