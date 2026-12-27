"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const main = read("desktop/main.cjs");
const preload = read("desktop/preload.cjs");
const pkg = JSON.parse(read("desktop/package.json"));
const renderer = read("assets/js/app-update.js");
const android = read("mobile/native-android/app/src/main/java/org/komarova/core/MainActivity.java");
const runtimeTest = read("desktop/scripts/test_updater_runtime.mjs");
const checks = [
  ["Electron preload is packaged", pkg.main === "main.cjs" && pkg.build?.files?.includes("preload.cjs")],
  ["electron-updater dependency exists", Boolean(pkg.dependencies?.["electron-updater"])],
  ["Windows updater signature verification remains disabled by owner policy", pkg.build?.win?.verifyUpdateCodeSignature === false],
  ["preload exposes the updater bridge", /exposeInMainWorld\(["']komarovaUpdater["']/.test(preload)],
  ["bridge exposes check/install/status", /check:\s*\(\)\s*=>\s*invokeWithTimeout\(["']updater:check["']/.test(preload) && /install:\s*\(\)\s*=>\s*invokeWithTimeout\(["']updater:install["']/.test(preload) && /onStatus:\s*callback/.test(preload)],
  ["bridge exposes stalled-update restart recovery", /restart:\s*\(\)\s*=>\s*invokeWithTimeout\(["']updater:restart["']/.test(preload) && /ipcMain\.handle\(["']updater:restart["']/.test(main) && /app\.relaunch\(\)/.test(main) && /window\.komarovaUpdater\.restart\(\)/.test(renderer)],
  ["main process handles updater IPC", /ipcMain\.handle\(["']updater:check["']/.test(main) && /ipcMain\.handle\(["']updater:install["']/.test(main)],
  ["main returns explicit update availability and renderer distinguishes available from current", /available:\s*Boolean\(result\.isUpdateAvailable\)/.test(main) && /if\(result\.available\)/.test(renderer) && /Установлена последняя версия/.test(renderer)],
  ["main process configures electron-updater", /function configureAutoUpdates\s*\(/.test(main) && /configureAutoUpdates\(\);/.test(main) && /autoUpdater\.checkForUpdates\(\)/.test(main) && /autoUpdater\.downloadUpdate\(\)/.test(main) && /autoUpdater\.quitAndInstall\(/.test(main)],
  ["BrowserWindow loads the declared preload", /preload:\s*path\.join\(__dirname,\s*["']preload\.cjs["']\)/.test(main)],
  ["renderer detects and uses the updater bridge", /window\.komarovaUpdater&&typeof window\.komarovaUpdater\.check/.test(renderer) && /window\.komarovaUpdater\.install\(\)/.test(renderer) && /window\.komarovaUpdater\.onStatus\(desktopStatus\)/.test(renderer)],
  ["Android updater checks permanent GitHub Releases", /checkForAndroidRelease\(null\)/.test(android) && /api\.github\.com\/repos\/alexsandrkomarov1-wq\/-ArtBukaBot-\/releases/.test(android) && /Ira-Komarova-Android-Release\.apk/.test(android) && /downloadAndroidRelease\(releaseUrl, releaseTag\)/.test(android) && /releaseCode <= installedCode/.test(android)],
  ["real Electron runtime test checks the exposed bridge", /window\.komarovaUpdater/.test(runtimeTest) && /electron\.launch/.test(runtimeTest) && /Object\.isFrozen\(window\.komarovaUpdater\)/.test(runtimeTest)]
];
let failed = false;
for (const [label, ok] of checks) {
  console.log((ok ? "PASS " : "FAIL ") + label);
  if (!ok) failed = true;
}
if (failed) process.exit(1);
console.log("Windows Desktop bridge and Android GitHub Releases updater source contracts verified.");
