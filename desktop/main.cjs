const { app, BrowserWindow } = require("electron");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "site");
const mime = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".webmanifest":"application/manifest+json; charset=utf-8", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".webp":"image/webp", ".gif":"image/gif", ".ico":"image/x-icon", ".woff":"font/woff", ".woff2":"font/woff2", ".ttf":"font/ttf", ".mp3":"audio/mpeg", ".m4a":"audio/mp4", ".ogg":"audio/ogg", ".wav":"audio/wav", ".mp4":"video/mp4", ".webm":"video/webm", ".pdf":"application/pdf" };
let server, windowRef;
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
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}
async function createWindow(port) {
  windowRef = new BrowserWindow({ width: 1280, height: 860, minWidth: 360, minHeight: 560, show: false, autoHideMenuBar: true, backgroundColor: "#faf7f2", title: "Ира Комарова · Семейный мир", webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
  windowRef.once("ready-to-show", () => windowRef.show());
  windowRef.on("closed", () => { windowRef = null; });
  await windowRef.loadURL("http://127.0.0.1:" + port + "/");
}
app.whenReady().then(async () => { app.setName("Ира Комарова"); const port = await startServer(); await createWindow(port); app.on("activate", () => { if (!windowRef) createWindow(port); }); }).catch(error => { console.error(error); app.quit(); });
app.on("window-all-closed", () => { if (server) server.close(); if (process.platform !== "darwin") app.quit(); });
app.on("before-quit", () => { if (server) server.close(); });
