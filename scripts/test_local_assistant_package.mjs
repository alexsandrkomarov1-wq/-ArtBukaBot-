import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { chromium } from "playwright";

const root = path.resolve(process.argv[2] || "_site_shared");
assert.ok(fs.existsSync(path.join(root, "index.html")), "built site root index.html must exist");
assert.ok(fs.existsSync(path.join(root, "assistant", "index.html")), "assistant route must be packaged");
assert.ok(fs.existsSync(path.join(root, "assets", "images", "ira-fullbody.webp.b64")), "full-body Ira portrait payload must be packaged");

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".b64": "text/plain; charset=utf-8",
  ".ico": "image/x-icon"
};
const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname); }
  catch { res.writeHead(400).end("Bad request"); return; }
  let target = path.resolve(root, "." + pathname);
  const relative = path.relative(root, target);
  if (relative.startsWith("..") || path.isAbsolute(relative)) { res.writeHead(403).end("Forbidden"); return; }
  try {
    if (fs.statSync(target).isDirectory()) target = path.join(target, "index.html");
    const stat = fs.statSync(target);
    if (!stat.isFile()) throw new Error("not a file");
    res.writeHead(200, {
      "Content-Type": mime[path.extname(target).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    });
    fs.createReadStream(target).pipe(res);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
  }
});

await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});
const address = server.address();
const base = "http://127.0.0.1:" + address.port;
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ serviceWorkers: "allow" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    window.__ttsTest = { spoken: 0, cancelled: 0 };
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      configurable: true,
      value: class { constructor(text) { this.text = text; this.lang = ""; this.rate = 1; this.pitch = 1; this.voice = null; } }
    });
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        cancel() { window.__ttsTest.cancelled += 1; },
        speak(utterance) { window.__ttsTest.spoken += 1; window.__ttsTest.lastText = utterance.text; },
        getVoices() { return [{ lang: "ru-RU", name: "Test Russian" }]; }
      }
    });
  });

  const home = await page.goto(base + "/", { waitUntil: "domcontentloaded", timeout: 30000 });
  assert.equal(home.status(), 200, "local home page must load from the packaged site");
  assert.doesNotMatch(await page.locator("body").innerText(), /Страница временно недоступна\. Проверьте соединение/,
    "local package must not be replaced by the PWA network-offline fallback");
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => navigator.serviceWorker?.getRegistrations().then(x => x.length) ?? 0), 0,
    "local Windows package must not register a browser Service Worker");

  const assistant = await page.goto(base + "/assistant/", { waitUntil: "domcontentloaded", timeout: 30000 });
  assert.equal(assistant.status(), 200, "assistant route must load from the packaged site");
  const portrait = page.locator(".assistant-fullbody");
  await portrait.waitFor({ state: "visible", timeout: 15000 });
  await page.waitForFunction(() => {
    const img = document.querySelector(".assistant-fullbody");
    return img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
  }, null, { timeout: 15000 });
  const image = await portrait.evaluate(img => ({
    visible: !img.hidden && getComputedStyle(img).display !== "none",
    width: img.naturalWidth,
    height: img.naturalHeight,
    source: img.currentSrc.startsWith("blob:")
  }));
  assert.equal(image.visible, true, "real full-body portrait must be visible");
  assert.ok(image.width > 0 && image.height > 0 && image.source, "portrait must decode from the local bundled payload: " + JSON.stringify(image));
  const modelViewer = page.locator("model-viewer[data-ira-model]");
  const modelToggle = page.locator("[data-ira-model-toggle]");
  assert.equal(await modelViewer.evaluate(model => model.hidden), true,
    "3D model must stay hidden until the user explicitly selects it");
  assert.equal(await portrait.evaluate(img => !img.hidden && getComputedStyle(img).display !== "none"), true,
    "portrait must remain visible after the GLB component initializes");
  if (await modelToggle.evaluate(button => button.hidden)) {
    await modelViewer.evaluate(model => model.dispatchEvent(new Event("load")));
  }
  await modelToggle.waitFor({ state: "visible", timeout: 5000 });
  assert.equal(await portrait.evaluate(img => !img.hidden && getComputedStyle(img).display !== "none"), true,
    "successful GLB load must not hide the portrait");
  await modelToggle.click();
  assert.equal(await modelViewer.evaluate(model => !model.hidden), true,
    "explicit button action must reveal the 3D model");
  assert.equal(await portrait.evaluate(img => img.hidden), true,
    "portrait may hide only after the user selects 3D");
  assert.match(await modelToggle.innerText(), /Вернуться к портрету/,
    "3D mode must offer a return-to-portrait action");
  await modelToggle.click();
  assert.equal(await modelViewer.evaluate(model => model.hidden), true,
    "return action must hide the 3D model");
  assert.equal(await portrait.evaluate(img => !img.hidden), true,
    "return action must restore the full-body portrait");
  assert.match(await modelToggle.innerText(), /Показать 3D-прототип/,
    "portrait mode must offer an explicit 3D action");
  assert.equal(await page.locator("canvas[data-ira-3d]").evaluate(canvas => canvas.hidden), true,
    "synthetic canvas must not replace the supplied portrait");
  const box = await portrait.boundingBox();
  assert.ok(box && box.width > 0 && box.height > 0, "portrait must have a real interaction surface");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 35, box.y + box.height / 2 - 12);
  await page.mouse.up();
  assert.match(await portrait.evaluate(img => img.style.transform), /rotateY\(/,
    "portrait must respond to pointer movement");
  await page.mouse.wheel(0, -120);
  assert.match(await portrait.evaluate(img => img.style.transform), /scale\(1\.08\)/,
    "portrait must respond to wheel zoom");
  await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
  assert.match(await portrait.evaluate(img => img.style.transform), /scale\(1\)/,
    "double click must reset portrait perspective and zoom");
  await page.locator("[data-assistant-prompt]").first().click();
  await page.waitForFunction(() => window.__ttsTest && window.__ttsTest.spoken > 0, null, { timeout: 5000 });
  await page.locator("#assistant-stop").click();
  const stoppedSpeech = await page.evaluate(() => ({
    spoken: window.__ttsTest.spoken,
    cancelled: window.__ttsTest.cancelled,
    note: document.querySelector("#assistant-voice-note")?.textContent || ""
  }));
  assert.ok(stoppedSpeech.spoken > 0, "Ira must be able to start speaking in the local package");
  assert.ok(stoppedSpeech.cancelled > 0, "stop button must cancel the active speech synthesis queue");
  assert.match(stoppedSpeech.note, /Рассказ остановлен/, "stop action must report that speaking has stopped");
  assert.deepEqual(errors, [], "local package must not throw uncaught JavaScript errors");
  await context.close();
  console.log("PASS: local home route, bundled Ira portrait, explicit 3D toggle, speech playback and stop button.");
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
