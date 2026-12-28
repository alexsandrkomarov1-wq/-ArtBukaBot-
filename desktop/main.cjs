const { app, BrowserWindow, dialog, ipcMain, session, safeStorage } = require("electron");
const { createIraCore } = require("./ira-core.cjs");
const { autoUpdater } = require("electron-updater");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "site");
// KOMAROVA_CORE 1.2.22: desktop embeds its first-party Ira Core and owns its local UI runtime and does not rely on browser PWA workers.
const mime = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".webmanifest":"application/manifest+json; charset=utf-8", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".webp":"image/webp", ".gif":"image/gif", ".ico":"image/x-icon", ".woff":"font/woff", ".woff2":"font/woff2", ".ttf":"font/ttf", ".mp3":"audio/mpeg", ".m4a":"audio/mp4", ".ogg":"audio/ogg", ".wav":"audio/wav", ".mp4":"video/mp4", ".webm":"video/webm", ".pdf":"application/pdf" };
let server, windowRef, updateDownloaded = false, updateCheckInProgress = false, updateDownloadInProgress = false, updateDownloadVersion = null, updateDownloadWatchdog;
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
    const requested = Array.isArray(details?.mediaTypes) ? details.mediaTypes : [];
    const supportedMedia = requested.length > 0 && requested.every(type => type === "audio" || type === "video");
    callback(origin === "http://127.0.0.1:43871" && permission === "media" && supportedMedia);
  });
  session.defaultSession.setPermissionCheckHandler((_webContents, permission, origin, details) => {
    return permission === "media" && origin === "http://127.0.0.1:43871" &&
      (details?.mediaType === "audio" || details?.mediaType === "video");
  });
}

function requestLocalModel(pathname, method, payload, timeoutMs = 90000, port = 8080) {
  return new Promise((resolve, reject) => {
    const body = payload ? JSON.stringify(payload) : null;
    const request = http.request({ hostname: "127.0.0.1", port, path: pathname, method,
      headers: body ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) } : {}
    }, response => {
      const chunks = [];
      response.on("data", chunk => chunks.push(chunk));
      response.on("end", () => {
        const raw = Buffer.concat(chunks).toString("utf8");
        if (response.statusCode < 200 || response.statusCode >= 300) return reject(new Error("Локальная модель вернула HTTP " + response.statusCode + (raw ? ": " + raw.slice(0, 400) : "")));
        try { resolve(raw ? JSON.parse(raw) : {}); } catch (_) { reject(new Error("Локальная модель вернула некорректный JSON.")); }
      });
    });
    request.setTimeout(timeoutMs, () => request.destroy(new Error("Локальная модель не ответила за отведённое время.")));
    request.on("error", reject);
    if (body) request.write(body);
    request.end();
  });
}

async function discoverLocalModelServer() {
  const ports = [8080, 1234, 12345, 11434, 8000, 8081, 8082];
  for (const port of ports) {
    try {
      const response = await requestLocalModel("/v1/models", "GET", null, 1800, port);
      const entries = Array.isArray(response?.data) ? response.data : Array.isArray(response?.models) ? response.models : [];
      const models = entries.map(entry => String(entry?.id || entry?.name || "").trim()).filter(Boolean);
      if (models.length) return { port, models: [...new Set(models)], model: models[0] };
    } catch (_) {}
  }
  return null;
}

const iraCore = createIraCore({ app, safeStorage, requestLocalModel, discoverLocalModelServer });

ipcMain.handle("assistant:diagnostics", async event => {
  try {
    let senderOrigin = "";
    try { senderOrigin = new URL(event.senderFrame.url).origin; } catch (_) {}
    if (senderOrigin !== "http://127.0.0.1:43871") return { ok: false, message: "Запрос отклонён: недоверенный источник." };
    let gpu = { devices: [], features: {} };
    try {
      const info = await app.getGPUInfo("basic");
      gpu.devices = Array.isArray(info?.gpuDevice) ? info.gpuDevice.map(device => ({
        vendorId: device.vendorId ?? null,
        deviceId: device.deviceId ?? null,
        deviceString: device.deviceString || device.device || "Устройство без имени",
        driverVendor: device.driverVendor || null,
        driverVersion: device.driverVersion || null
      })) : [];
      gpu.features = app.getGPUFeatureStatus ? app.getGPUFeatureStatus() : {};
    } catch (error) {
      gpu.error = error?.message || "Сведения о GPU недоступны.";
    }
    let localModel = { available: false, model: null, endpoint: null, inferenceOffload: "not-reported" };
    try {
      const discovered = await discoverLocalModelServer();
      if (discovered) {
        const health = await requestLocalModel("/health", "GET", null, 1200, discovered.port).catch(() => null);
        localModel = { available: true, health: health?.status || "reachable", model: discovered.model, models: discovered.models, endpoint: "127.0.0.1:" + discovered.port, inferenceOffload: "not-reported" };
      } else {
        localModel.error = "На этом устройстве не найден доступный локальный сервер, совместимый с интерфейсом OpenAI.";
      }
    } catch (error) {
      localModel.error = error?.message || "Локальный сервер модели недоступен.";
    }
    const iraCoreHealth = await iraCore.health();
    return { ok: true, platform: process.platform, gpu, localModel, iraCore: iraCoreHealth,
      note: "KOMAROVA_IRA_CORE — собственный слой приложения; модель выполняется локально. Наличие GPU не доказывает, что runtime использует его для инференса." };
  } catch (error) {
    return { ok: false, message: error?.message || "Не удалось получить диагностику локального runtime." };
  }
});

ipcMain.handle("assistant:chat", async (event, input = {}) => {
  try {
    let senderOrigin = "";
    try { senderOrigin = new URL(event.senderFrame.url).origin; } catch (_) {}
    if (senderOrigin !== "http://127.0.0.1:43871") return { ok: false, message: "Запрос отклонён: недоверенный источник." };
    return await iraCore.chat(input);
  } catch (error) {
    return { ok: false, engine: "KOMAROVA_IRA_CORE", cloud: false, message: error?.message || "Не удалось выполнить локальный запрос Ирочки." };
  }
});
function reportUpdate(state, message, extra = {}) {
  if (windowRef && !windowRef.isDestroyed()) windowRef.webContents.send("updater:status", { state, message, ...extra });
}
function armUpdateDownloadWatchdog() {
  clearTimeout(updateDownloadWatchdog);
  updateDownloadWatchdog = setTimeout(() => {
    updateDownloadWatchdog = null;
    reportUpdate("stalled", "Загрузка не сообщает прогресс. Повторная загрузка заблокирована, чтобы не скачивать установщик заново. Дождитесь ответа загрузчика или перезапустите приложение после восстановления сети.", { version: updateDownloadVersion });
  }, 120000);
}
function compareVersionStrings(left, right) {
  const parse = value => {
    const match = String(value || "").trim().match(/^v?(\d+)\.(\d+)\.(\d+)(?:[-+][0-9A-Za-z.-]+)?$/);
    if (!match) throw new Error("Некорректная версия в GitHub Releases: " + value);
    return match.slice(1, 4).map(Number);
  };
  const a = parse(left), b = parse(right);
  for (let index = 0; index < 3; index += 1) {
    if (a[index] !== b[index]) return a[index] > b[index] ? 1 : -1;
  }
  return 0;
}
async function getLatestWindowsPlatformRelease() {
  const apiUrl = "https://api.github.com/repos/alexsandrkomarov1-wq/-ArtBukaBot-/releases?per_page=100";
  const headers = { "Accept": "application/vnd.github+json", "User-Agent": "KOMAROVA_CORE-Windows-Updater" };
  const releasesResponse = await fetch(apiUrl, { headers, cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!releasesResponse.ok) throw new Error("GitHub Releases API вернул HTTP " + releasesResponse.status + ".");
  const releases = await releasesResponse.json();
  const requiredAssets = new Set(["latest.yml", "Ira-Komorova-Setup.exe", "Ira-Komorova-Setup.exe.blockmap"]);
  const candidates = (Array.isArray(releases) ? releases : [])
    .filter(release => !release.draft && !release.prerelease && /^platform-run\d+$/.test(String(release.tag_name || "")) && Array.isArray(release.assets))
    .filter(release => {
      const names = new Set(release.assets.map(asset => asset.name));
      return [...requiredAssets].every(name => names.has(name));
    })
    .sort((a, b) => Date.parse(b.published_at || b.created_at) - Date.parse(a.published_at || a.created_at));
  const release = candidates[0];
  if (!release) throw new Error("Не найден опубликованный GitHub Release с установщиком для Windows, blockmap и latest.yml.");
  const metadataAsset = release.assets.find(asset => asset.name === "latest.yml" && asset.browser_download_url);
  if (!metadataAsset) throw new Error("В релизе для Windows отсутствует доступный latest.yml.");
  const metadataResponse = await fetch(metadataAsset.browser_download_url, {
    headers: { "Accept": "text/plain", "User-Agent": "KOMAROVA_CORE-Windows-Updater" },
    cache: "no-store",
    signal: AbortSignal.timeout(15000)
  });
  if (!metadataResponse.ok) throw new Error("Не удалось прочитать latest.yml из " + release.tag_name + ": HTTP " + metadataResponse.status + ".");
  const metadataText = await metadataResponse.text();
  const versionMatch = metadataText.match(/^version:\s*['"]?([0-9]+\.[0-9]+\.[0-9]+(?:[-+][0-9A-Za-z.-]+)?)/m);
  if (!versionMatch) throw new Error("В latest.yml релиза " + release.tag_name + " не найдена версия.");
  return {
    tag: release.tag_name,
    version: versionMatch[1],
    feedUrl: new URL(".", metadataAsset.browser_download_url).href
  };
}
function configureAutoUpdates() {
  if (!app.isPackaged || process.platform !== "win32") return;
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
  autoUpdater.allowPrerelease = false;
  autoUpdater.allowDowngrade = false;
  const testFeedUrl = process.env.KCORE_UPDATER_TEST_FEED_URL;
  if (testFeedUrl && /^https:\/\/github\.com\/alexsandrkomarov1-wq\/-ArtBukaBot-\/releases\/download\/platform-run\d+\/$/.test(testFeedUrl)) {
    autoUpdater.setFeedURL({ provider: "generic", url: testFeedUrl });
    console.log("KOMAROVA_CORE updater test feed:", testFeedUrl);
  }
  autoUpdater.logger = console;
  autoUpdater.on("checking-for-update", () => reportUpdate("checking", "Проверяем наличие новой версии…"));
  autoUpdater.on("update-available", info => {
    updateCheckInProgress = false;
    if (updateDownloaded) {
      reportUpdate("downloaded", "Обновление уже загружено и готово к установке.", { version: info.version });
      return;
    }
    if (updateDownloadInProgress) {
      reportUpdate("downloading", "Загрузка версии " + (updateDownloadVersion || info.version) + " уже выполняется. Второй запуск не будет создан.", { version: updateDownloadVersion || info.version });
      return;
    }
    updateDownloadInProgress = true;
    updateDownloadVersion = info.version;
    armUpdateDownloadWatchdog();
    reportUpdate("downloading", "Доступна версия " + info.version + ". Начинаем безопасную загрузку…", { version: info.version });
    autoUpdater.downloadUpdate().catch(error => {
      clearTimeout(updateDownloadWatchdog);
      updateDownloadWatchdog = null;
      updateDownloadInProgress = false;
      updateDownloadVersion = null;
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
    updateDownloadInProgress = false;
    updateDownloadVersion = null;
    updateDownloaded = true;
    reportUpdate("downloaded", "Версия " + info.version + " загружена и готова к установке.", { version: info.version });
  });
  autoUpdater.on("error", error => {
    clearTimeout(updateDownloadWatchdog);
    updateDownloadWatchdog = null;
    console.error("KOMAROVA_CORE updater error:", error);
    updateCheckInProgress = false;
    updateDownloadInProgress = false;
    updateDownloadVersion = null;
    reportUpdate("error", "Ошибка обновления: " + error.message);
  });
  ipcMain.handle("updater:check", async () => {
    if (updateDownloaded) return { ok: true, message: "Обновление уже загружено." };
    if (updateDownloadInProgress) return { ok: true, downloading: true, version: updateDownloadVersion, message: "Загрузка уже выполняется. Повторный запуск запрещён." };
    if (updateCheckInProgress) return { ok: false, message: "Проверка уже выполняется." };
    updateCheckInProgress = true;
    let timeout;
    try {
      const testFeedUrl = process.env.KCORE_UPDATER_TEST_FEED_URL;
      if (!testFeedUrl) {
        const platformRelease = await getLatestWindowsPlatformRelease();
        const currentVersion = app.getVersion();
        const comparison = compareVersionStrings(platformRelease.version, currentVersion);
        if (comparison <= 0) {
          const message = comparison < 0
            ? "Установлена версия " + currentVersion + ". Более новой версии для Windows в GitHub Releases пока нет (последний пакет для Windows: " + platformRelease.tag + ")."
            : "Установлена последняя версия (" + currentVersion + ", релиз для Windows: " + platformRelease.tag + ").";
          reportUpdate("not-available", message, { version: platformRelease.version, releaseTag: platformRelease.tag });
          return { ok: true, available: false, version: platformRelease.version, currentVersion, releaseTag: platformRelease.tag, message };
        }
        autoUpdater.setFeedURL({ provider: "generic", url: platformRelease.feedUrl });
        console.log("KOMAROVA_CORE updater selected Windows platform release:", platformRelease.tag, platformRelease.version);
      }
      const result = await Promise.race([
        autoUpdater.checkForUpdates(),
        new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error("Проверка обновлений превысила лимит времени.")), 60000); })
      ]);
      if (!result || !result.updateInfo) return { ok: false, message: "Сервер не вернул сведения о версии." };
      return { ok: true, available: Boolean(result.isUpdateAvailable), version: result.updateInfo.version, currentVersion: app.getVersion() };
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
  ipcMain.handle("updater:restart", async () => {
    if (!app.isPackaged || process.platform !== "win32") return { ok: false, message: "Перезапуск обновления доступен только в установленном приложении для Windows." };
    setTimeout(() => { app.relaunch(); app.exit(0); }, 100);
    return { ok: true, message: "приложение для Windows перезапускается." };
  });
}
  ipcMain.handle("app:close-window", async () => { if (windowRef && !windowRef.isDestroyed()) windowRef.close(); return { ok: true }; });
async function createWindow(port) {
  windowRef = new BrowserWindow({ width: 1600, height: 1000, minWidth: 1024, minHeight: 720, show: false, autoHideMenuBar: true, backgroundColor: "#faf7f2", title: "Ира Комарова · Семейный мир", webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  windowRef.once("ready-to-show", () => { windowRef.show(); windowRef.maximize(); });
  windowRef.on("closed", () => { windowRef = null; });
  await windowRef.loadURL("http://127.0.0.1:" + port + "/");
}
async function getDirectoryBytes(directory) {
  let total = 0;
  let entries = [];
  try { entries = await fs.promises.readdir(directory, { withFileTypes: true }); } catch (_) { return 0; }
  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    try {
      if (entry.isDirectory()) total += await getDirectoryBytes(target);
      else if (entry.isFile()) total += (await fs.promises.stat(target)).size;
    } catch (_) {}
  }
  return total;
}
function isTrustedStorageSender(event) {
  try { return new URL(event.senderFrame.url).origin === "http://127.0.0.1:43871"; }
  catch (_) { return false; }
}
ipcMain.handle("storage:desktop-diagnostics", async event => {
  if (!isTrustedStorageSender(event)) return { ok: false, message: "Недоверенный источник." };
  const cachePath = app.getPath("cache");
  return { ok: true, cachePath, cacheBytes: await getDirectoryBytes(cachePath), userDataUntouched: true };
});
ipcMain.handle("storage:desktop-clear-cache", async event => {
  if (!isTrustedStorageSender(event)) return { ok: false, message: "Недоверенный источник." };
  try {
    await session.defaultSession.clearCache();
    return { ok: true, message: "Очищен только сетевой кэш Chromium. Папка данных пользователя и личные файлы не затронуты.",
      cachePath: app.getPath("cache"), cacheBytes: await getDirectoryBytes(app.getPath("cache")) };
  } catch (error) { return { ok: false, message: error?.message || "Не удалось очистить кэш Chromium." }; }
});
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
