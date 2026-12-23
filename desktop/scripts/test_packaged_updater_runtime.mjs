"use strict";
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const executable = path.resolve("desktop/dist/win-unpacked/Ира Комарова.exe");
assert.ok(fs.existsSync(executable), "packaged Windows executable must exist before updater runtime test");
const port = 9222;
const profile = path.join(os.tmpdir(), "kcore-updater-smoke-" + process.pid);
const debugUrl = "http://127.0.0.1:" + port;
let appProcess = null;
let browser = null;

try {
  appProcess = spawn(executable, [
    "--remote-debugging-port=" + port,
    "--user-data-dir=" + profile
  ], { stdio: "ignore", windowsHide: true });

  let debugReady = false;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (appProcess.exitCode !== null) throw new Error("Packaged Windows application exited before DevTools became available.");
    try {
      const response = await fetch(debugUrl + "/json/version");
      if (response.ok) { debugReady = true; break; }
    } catch {}
    await delay(1000);
  }
  assert.equal(debugReady, true, "packaged Windows app must expose its temporary local DevTools endpoint");

  browser = await chromium.connectOverCDP(debugUrl);
  let page = null;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const pages = browser.contexts().flatMap(context => context.pages());
    page = pages.find(candidate => candidate.url().startsWith("http://127.0.0.1:43871/")) || null;
    if (page) break;
    await delay(500);
  }
  assert.ok(page, "packaged Windows app must open its local site window");
  await page.waitForLoadState("domcontentloaded", { timeout: 30000 });
  await page.waitForFunction(() => {
    const bridge = window.komarovaUpdater;
    const button = document.querySelector(".kcore-update-banner [data-update]");
    return bridge && typeof bridge.check === "function" &&
      typeof bridge.install === "function" && typeof bridge.restart === "function" &&
      typeof bridge.onStatus === "function" && button;
  }, null, { timeout: 30000 });

  const metadataResponse = await fetch("https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run1810/latest.yml");
  assert.equal(metadataResponse.ok, true, "the known unified Windows release must expose latest.yml");
  const metadataText = await metadataResponse.text();
  assert.match(metadataText, /version:\s*1\.2\.16/);
  assert.match(metadataText, /sha512:/);
  assert.match(metadataText, /Ira-Komorova-Setup\.exe/);
  console.log("PASS public unified platform-run1810 latest.yml is available and valid");

  const initial = await page.evaluate(() => ({
    origin: location.origin,
    button: document.querySelector(".kcore-update-banner [data-update]")?.textContent.trim() || "",
    version: document.querySelector(".kcore-update-banner [data-message]")?.textContent.trim() || ""
  }));
  assert.match(initial.origin, /^http:\/\/127\.0\.0\.1:43871$/);
  assert.equal(initial.button, "Проверить Windows",
    "packaged Windows app must display the native updater button");

  await page.locator(".kcore-update-banner [data-update]").click();
  await page.waitForFunction(() => {
    const message = document.querySelector(".kcore-update-banner [data-message]")?.textContent || "";
    return message.includes("Установлена последняя версия") ||
      message.includes("Более новой Windows-версии в GitHub Releases пока нет") ||
      message.includes("Не удалось проверить обновления") ||
      message.includes("Ошибка обновления");
  }, null, { timeout: 90000 });

  const result = await page.evaluate(() => ({
    button: document.querySelector(".kcore-update-banner [data-update]")?.textContent.trim() || "",
    message: document.querySelector(".kcore-update-banner [data-message]")?.textContent.trim() || ""
  }));
  assert.match(result.message, /Более новой Windows-версии в GitHub Releases пока нет/,
    "the packaged updater must select the newest platform release rather than the newest arbitrary GitHub release; result: " + JSON.stringify(result));
  assert.match(result.message, /platform-run1810/,
    "the updater must select the latest published Windows platform release containing latest.yml");
  assert.equal(result.button, "Проверить снова", "the button must return to an enabled retry state when no newer release exists");
  console.log("PASS packaged Windows updater button contacted the public GitHub Releases channel and read latest.yml");
  console.log("PASS current 1.2.17 candidate correctly reports no newer release from the prior unified platform release");
} finally {
  if (browser) {
    try { await browser.close(); } catch {}
  }
  if (appProcess?.pid) {
    try { execFileSync("taskkill", ["/PID", String(appProcess.pid), "/T", "/F"], { stdio: "ignore" }); } catch {}
  }
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
