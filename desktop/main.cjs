const { app, BrowserWindow, dialog, ipcMain, session } = require("electron");
const { autoUpdater } = require("electron-updater");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "site");
// KOMAROVA_CORE 1.2.12: desktop owns its local runtime and does not rely on browser PWA workers.
const mime = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".webmanifest":"application/manifest+json; charset=utf-8", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".webp":"image/webp", ".gif":"image/gif", ".ico":"image/x-icon", ".woff":"font/woff", ".woff2":"font/woff2", ".ttf":"font/ttf", ".mp3":"audio/mpeg", ".m4a":"audio/mp4", ".ogg":"audio/ogg", ".wav":"audio/wav", ".mp4":"video/mp4", ".webm":"video/webm", ".pdf":"application/pdf" };
let server, windowRef, updateDownloaded = false, updateCheckInProgress = false, updateDownloadWatchdog;
function send(res, status, message) { res.writeHead(status, { "Content-Type":"text/plain; charset=utf-8", "X-Content-Type-Options":"nosniff" }); res.end(message); }
function serve(req, res) {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); } catch (_) { return send(res, 400, "Bad request"); }
  let target = path.resolve(root, "." + pathname);
  const relative = path.relative(root, target);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return send(res, 403, "Forbidden");
  fs.stat(target, (error, stat) => {
    if (error) return send(res, 404, "Not found");
    if (stat.isDirectory()) target = path.join(target, "index.html");
    fs.stat(target, (fileError, fileStat) => {
      if (fileError || !fileStat.isFile()) return send(res, 404, "Not found");
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { "Content-Type": mime[ext] || "application/octet-stream", "X-Content-Type-Options":"nosniff", "Cross-Origin-Opener-Policy":"same-origin-allow-popups", "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=3600" });
      fs.createReadStream(target).pipe(res);
    });
  });
}
function startServer() {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(path.join(root, "index.html"))) return reject(new Error("Сборка сайта не найдена. Повторите установку приложения."));
    server = http.createServer(serve);
    server.once("error", reject);
    server.listen(43871, "127.0.0.1", () => resolve(43871));
  });
}
function configureVoicePermissions() {
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    let origin = "";
    try { origin = new URL(webContents.getURL()).origin; } catch (_) {}
    const audioOnly = permission === "media" && Array.isArray(details?.mediaTypes) && details.mediaTypes.includes("audio") && !details.mediaTypes.includes("video");
    callback(origin === "http://127.0.0.1:43871" && audioOnly);
  });
  session.defaultSession.setPermissionCheckHandler((_webContents, permission, origin, details) => {
    return permission === "media" && origin === "http://127.0.0.1:43871" && details?.mediaType === "audio";
  });
}
function reportUpdate(state, message, extra = {}) {
  if (windowRef && !windowRef.isDestroyed()) windowRef.webContents.send("updater:status", { state, message, ...extra });
}
function armUpdateDownloadWatchdog() {
  clearTimeout(updateDownloadWatchdog);
  updateDownloadWatchdog = setTimeout(() => {
    updateDownloadWatchdog = null;
    reportUpdate("error", "Загрузка обновления не отвечает. Кнопка разблокирована, проверку можно повторить.");
  }, 120000);
}
function configureAutoUpdates() {
  if (!app.isPackaged || process.platform !== "win32") return;
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
  autoUpdater.allowPrerelease = false;
  autoUpdater.allowDowngrade = false;
  autoUpdater.logger = console;
  autoUpdater.on("checking-for-update", () => reportUpdate("checking", "Проверяем наличие новой версии…"));
  autoUpdater.on("update-available", info => {
    updateCheckInProgress = false;
    armUpdateDownloadWatchdog();
    reportUpdate("downloading", "Доступна версия " + info.version + ". Начинаем безопасную загрузку…", { version: info.version });
    autoUpdater.downloadUpdate().catch(error => {
      clearTimeout(updateDownloadWatchdog);
      updateDownloadWatchdog = null;
      console.error("KOMAROVA_CORE update download failed:", error);
      reportUpdate("error", "Не удалось загрузить обновление: " + error.message);
    });
  });
  autoUpdater.on("update-not-available", info => { updateCheckInProgress = false; reportUpdate("not-available", "Установлена последняя версия (" + app.getVersion() + ").", { version: info.version }); });
  autoUpdater.on("download-progress", progress => { armUpdateDownloadWatchdog(); reportUpdate("downloading", "Загрузка обновления: " + Math.round(progress.percent) + "%", { percent: progress.percent }); });
  autoUpdater.on("update-downloaded", info => {
    clearTimeout(updateDownloadWatchdog);
    updateDownloadWatchdog = null;
    updateCheckInProgress = false;
    updateDownloaded = true;
    reportUpdate("downloaded", "Версия " + info.version + " загружена и готова к установке.", { version: info.version });
  });
  autoUpdater.on("error", error => {
    clearTimeout(updateDownloadWatchdog);
    updateDownloadWatchdog = null;
    console.error("KOMAROVA_CORE updater error:", error);
    updateCheckInProgress = false;
    reportUpdate("error", "Ошибка обновления: " + error.message);
  });
  ipcMain.handle("updater:check", async () => {
    if (updateCheckInProgress) return { ok: false, message: "Проверка уже выполняется." };
    if (updateDownloaded) return { ok: true, message: "Обновление уже загружено." };
    updateCheckInProgress = true;
    let timeout;
    try {
      const result = await Promise.race([
        autoUpdater.checkForUpdates(),
        new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error("Проверка обновлений превысила лимит времени.")), 60000); })
      ]);
      if (!result || !result.updateInfo) return { ok: false, message: "Сервер не вернул сведения о версии." };
      return { ok: true, version: result.updateInfo.version };
    } catch (error) {
      reportUpdate("error", "Не удалось проверить обновления: " + error.message);
      return { ok: false, message: error.message };
    } finally {
      clearTimeout(timeout);
      updateCheckInProgress = false;
    }
  });
  ipcMain.handle("updater:install", async () => {
    if (!updateDownloaded) return { ok: false, message: "Обновление ещё не загружено." };
    reportUpdate("installing", "Приложение перезапускается для установки обновления…");
    setImmediate(() => autoUpdater.quitAndInstall(false, true));
    return { ok: true };
  });
}
async function createWindow(port) {
  windowRef = new BrowserWindow({ width: 1280, height: 860, minWidth: 360, minHeight: 560, show: false, autoHideMenuBar: true, backgroundColor: "#faf7f2", title: "Ира Комарова · Семейный мир", webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  windowRef.once("ready-to-show", () => windowRef.show());
  windowRef.on("closed", () => { windowRef = null; });
  await windowRef.loadURL("http://127.0.0.1:" + port + "/");
}
app.whenReady().then(async () => {
  app.setName("Ира Комарова");
  configureVoicePermissions();
  const port = await startServer();
  // The packaged desktop site is served from a private loopback origin. Remove only
  // stale PWA worker/cache entries for this exact origin before Electron loads it;
  // the desktop package has its own files and must never show the browser offline fallback.
  await session.defaultSession.clearStorageData({
    origin: "http://127.0.0.1:" + port,
    storages: ["serviceworkers", "cachestorage"]
  });
  configureAutoUpdates();
  await createWindow(port);
  app.on("activate", () => { if (!windowRef) createWindow(port); });
}).catch(error => { console.error(error); app.quit(); });
app.on("window-all-closed", () => { if (server) server.close(); if (process.platform !== "darwin") app.quit(); });
app.on("before-quit", () => { if (server) server.close(); });
