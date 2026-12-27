"use strict";
import assert from "node:assert/strict";
import path from "node:path";
import { _electron as electron } from "playwright";

const desktopDir = path.resolve(process.cwd(), "desktop");
const app = await electron.launch({
  args: ["."],
  cwd: desktopDir,
  timeout: 60000,
  env: { ...process.env, ELECTRON_DISABLE_SECURITY_WARNINGS: "true" }
});

try {
  const page = await app.firstWindow();
  await page.waitForLoadState("domcontentloaded", { timeout: 30000 });
  await page.waitForFunction(() => {
    const bridge = window.komarovaUpdater;
    return bridge &&
      typeof bridge.check === "function" &&
      typeof bridge.install === "function" &&
      typeof bridge.restart === "function" &&
      typeof bridge.onStatus === "function";
  }, null, { timeout: 30000 });

  const contract = await page.evaluate(() => ({
    origin: location.origin,
    check: typeof window.komarovaUpdater.check,
    install: typeof window.komarovaUpdater.install,
    restart: typeof window.komarovaUpdater.restart,
    onStatus: typeof window.komarovaUpdater.onStatus,
    frozen: Object.isFrozen(window.komarovaUpdater)
  }));

  assert.equal(contract.check, "function");
  assert.equal(contract.install, "function");
  assert.equal(contract.restart, "function");
  assert.equal(contract.onStatus, "function");
  assert.equal(contract.frozen, true);
  assert.match(contract.origin, /^http:\/\/127\.0\.0\.1:/);

  await page.waitForFunction(() => {
    const button = document.querySelector(".kcore-update-banner [data-update]");
    return button && button.textContent.trim() === "Проверить Windows";
  }, null, { timeout: 30000 });
  console.log("PASS Windows-specific update button is visible instead of the browser PWA fallback");

  const unsubscribeType = await page.evaluate(() => {
    const unsubscribe = window.komarovaUpdater.onStatus(() => {});
    if (typeof unsubscribe === "function") unsubscribe();
    return typeof unsubscribe;
  });
  assert.equal(unsubscribeType, "function");
  console.log("PASS real Windows Electron renderer exposes frozen window.komarovaUpdater bridge");
  console.log("PASS check/install/restart/onStatus are callable and onStatus returns an unsubscribe function");
} finally {
  await app.close();
}
