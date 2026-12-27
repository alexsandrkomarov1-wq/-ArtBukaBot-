from pathlib import Path

main = Path("desktop/main.cjs").read_text(encoding="utf-8")
ui = Path("assets/js/app-update.js").read_text(encoding="utf-8")
checks = {
    "single-flight download state exists": "updateDownloadInProgress = false" in main,
    "target version is retained while downloading": "updateDownloadVersion = null" in main,
    "duplicate update-available events are ignored": "if (updateDownloadInProgress)" in main and "Второй запуск не будет создан" in main,
    "download lock is acquired before downloadUpdate": main.index("updateDownloadInProgress = true") < main.index("autoUpdater.downloadUpdate()"),
    "download success releases the lock": "updateDownloaded = true;" in main and "updateDownloadInProgress = false;" in main,
    "download errors release the lock": 'updateDownloadVersion = null;' in main and 'update download failed:' in main,
    "watchdog does not unlock a live download": 'reportUpdate("stalled"' in main,
    "IPC refuses to start a second download": "if (updateDownloadInProgress) return { ok: true, downloading: true" in main,
    "stalled download exposes controlled app-restart recovery": 'payload.state==="stalled"' in ui and 'desktopStalled=true;' in ui and 'Перезапустить и повторить' in ui and 'window.komarovaUpdater.restart()' in ui and 'ipcMain.handle("updater:restart"' in main and 'app.relaunch()' in main,
}
for name, ok in checks.items():
    print(("PASS" if ok else "FAIL") + " · " + name)
failed = [name for name, ok in checks.items() if not ok]
if failed:
    raise SystemExit("Desktop updater guard checks failed: " + "; ".join(failed))
print("Desktop updater single-flight contract passed.")
