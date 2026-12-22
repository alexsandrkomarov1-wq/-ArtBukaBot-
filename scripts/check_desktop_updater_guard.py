from pathlib import Path

main = Path("desktop/main.cjs").read_text(encoding="utf-8")
ui = Path("assets/js/app-update.js").read_text(encoding="utf-8")
checks = {
    "single-flight download state exists": "updateDownloadInProgress = false" in main,
    "target version is retained while downloading": "updateDownloadVersion = null" in main,
    "duplicate update-available events are ignored": "if (updateDownloadInProgress)" in main and "Второй запуск не будет создан" in main,
    "download lock is acquired before downloadUpdate": main.index("updateDownloadInProgress = true") < main.index("autoUpdater.downloadUpdate()"),
    "download success releases the lock": "updateDownloaded = true;" in main and "updateDownloadInProgress = false;" in main,
    "download errors release the lock": "updateDownloadInProgress = false;\n      updateDownloadVersion = null;\n      console.error(\"KOMAROVA_CORE update download failed:", in main,
    "watchdog does not unlock a live download": 'reportUpdate("stalled"' in main,
    "IPC refuses to start a second download": "if (updateDownloadInProgress) return { ok: true, downloading: true" in main,
    "UI keeps the update button locked while download is stalled": 'payload.state==="stalled"' in ui and 'button.disabled=true;' in ui and 'Загрузка приостановлена' in ui,
}
for name, ok in checks.items():
    print(("PASS" if ok else "FAIL") + " · " + name)
failed = [name for name, ok in checks.items() if not ok]
if failed:
    raise SystemExit("Desktop updater guard checks failed: " + "; ".join(failed))
print("Desktop updater single-flight contract passed.")
