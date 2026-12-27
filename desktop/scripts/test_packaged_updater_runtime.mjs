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

  const releasesResponse = await fetch("https://api.github.com/repos/alexsandrkomarov1-wq/-ArtBukaBot-/releases?per_page=100", {
    headers: { "Accept": "application/vnd.github+json", "User-Agent": "KOMAROVA_CORE-Windows-Updater-Test" }
  });
  assert.equal(releasesResponse.ok, true, "the public GitHub Releases API must be reachable");
  const releases = await releasesResponse.json();
  const requiredAssets = new Set(["latest.yml", "Ira-Komorova-Setup.exe", "Ira-Komorova-Setup.exe.blockmap"]);
  const platformReleases = releases
    .filter(release => !release.draft && !release.prerelease && /^platform-run\d+$/.test(String(release.tag_name || "")) && Array.isArray(release.assets))
    .filter(release => [...requiredAssets].every(name => release.assets.some(asset => asset.name === name)))
    .sort((a, b) => Date.parse(b.published_at || b.created_at) - Date.parse(a.published_at || a.created_at));
  const expectedRelease = platformReleases[0];
  assert.ok(expectedRelease, "GitHub Releases must contain a published Windows platform release with latest.yml and installer assets");
  assert.match(expectedRelease.tag_name, /^platform-run\d+$/);
  const metadataAsset = expectedRelease.assets.find(asset => asset.name === "latest.yml");
  const metadataResponse = await fetch(metadataAsset.browser_download_url);
  assert.equal(metadataResponse.ok, true, "the newest Windows platform release must expose latest.yml");
  const metadataText = await metadataResponse.text();
  assert.match(metadataText, /version:\s*[0-9]+\.[0-9]+\.[0-9]+/);
  assert.match(metadataText, /sha512:/);
  assert.match(metadataText, /Ira-Komorova-Setup\.exe/);
  const expectedReleaseTag = expectedRelease.tag_name;
  console.log("PASS public Windows platform release " + expectedReleaseTag + " exposes valid latest.yml");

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
      message.includes("Более новой версии для Windows в GitHub Releases пока нет") ||
      message.includes("Не удалось проверить обновления") ||
      message.includes("Ошибка обновления");
  }, null, { timeout: 90000 });

  const result = await page.evaluate(() => ({
    button: document.querySelector(".kcore-update-banner [data-update]")?.textContent.trim() || "",
    message: document.querySelector(".kcore-update-banner [data-message]")?.textContent.trim() || ""
  }));
  assert.ok(result.message.includes("Более новой версии для Windows в GitHub Releases пока нет") || result.message.includes("Установлена последняя версия"),
    "the packaged updater must report the selected Windows platform release state; result: " + JSON.stringify(result));
  assert.ok(result.message.includes(expectedReleaseTag),
    "the updater must select the newest published Windows platform release containing latest.yml (" + expectedReleaseTag + "); result: " + JSON.stringify(result));
  assert.equal(result.button, "Проверить снова", "the button must return to an enabled retry state when no newer release exists");
  console.log("PASS packaged Windows updater button contacted the public GitHub Releases channel and read latest.yml");
  console.log("PASS packaged updater reports the selected current Windows platform release without following Android-only releases");
} finally {
  if (browser) {
    try { await browser.close(); } catch {}
  }
  if (appProcess?.pid) {
    try { execFileSync("taskkill", ["/PID", String(appProcess.pid), "/T", "/F"], { stdio: "ignore" }); } catch {}
  }
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
