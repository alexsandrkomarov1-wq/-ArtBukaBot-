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
    if (!localStorage.getItem("kc-ui-locale-v1")) localStorage.setItem("kc-ui-locale-v1", "ru");
    window.__ttsTest = { spoken: 0, cancelled: 0, lastText: "" };
    window.__chatTest = { calls: [] };
    window.__wikiRequests = 0;
    window.__speechTest = { starts: 0, stops: 0 };
    class TestSpeechRecognition {
      start() {
        window.__speechTest.starts += 1;
        this.onstart?.();
        const transcript = window.__speechTest.nextTranscript;
        if (transcript) {
          window.__speechTest.nextTranscript = "";
          this.onresult?.({ results: [[{ transcript }]] });
          this.onend?.();
        }
      }
      stop() { window.__speechTest.stops += 1; this.onend?.(); }
      abort() { this.stop(); }
    }
    Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: TestSpeechRecognition });
    const originalFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = typeof input === "string" ? input : String(input?.url || "");
      if (url.includes("wikipedia.org/w/api.php")) {
        window.__wikiRequests += 1;
        return Promise.resolve(new Response(JSON.stringify({ query: { search: [] } }), {
          status: 200, headers: { "Content-Type": "application/json" }
        }));
      }
      return originalFetch(input, init);
    };
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      configurable: true,
      value: class { constructor(text) { this.text = text; this.lang = ""; this.rate = 1; this.pitch = 1; this.voice = null; } }
    });
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        cancel() { window.__ttsTest.cancelled += 1; },
        speak(utterance) { window.__ttsTest.spoken += 1; window.__ttsTest.lastText = utterance.text; utterance.onstart?.(); utterance.onend?.(); },
        getVoices() { return [{ lang: "ru-RU", name: "Test Russian" }]; }
      }
    });
    Object.defineProperty(window, "komarovaDesktop", {
      configurable: true,
      value: {
        chat: async payload => {
          window.__chatTest.calls.push(payload);
          return { ok: true, text: "Здравствуйте! Я Ирочка. Рада вас слышать.", model: "test-local-qwen" };
        }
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

    const menuToggle = page.locator("[data-kc-menu-toggle]");
    await menuToggle.click();
    const navScreen = step => page.locator('[data-kc-nav-screen="' + step + '"]');
    await navScreen(1).locator(".kc-nav-card").filter({ hasText: "Творчество" }).click();
    assert.equal(await navScreen(3).isVisible(), true, "single-section category must skip the empty intermediate screen");
    assert.equal(await navScreen(2).isVisible(), false, "single-section category must not show a redundant subsection screen");
    await navScreen(3).locator("[data-kc-nav-back]").click();
    assert.equal(await navScreen(1).isVisible(), true, "single-section category back button must return to category list");
    await navScreen(1).locator(".kc-nav-card").filter({ hasText: "Прогулки с Ирой" }).click();
    assert.equal(await navScreen(2).isVisible(), true, "multi-section category must retain its subsection screen");
    await navScreen(2).locator(".kc-nav-card").filter({ hasText: "Городские прогулки" }).click();
    assert.equal(await navScreen(3).isVisible(), true, "multi-section category must open its selected tool list");
    await navScreen(3).locator("[data-kc-nav-back]").click();
    assert.equal(await navScreen(2).isVisible(), true, "multi-section back button must return to its subsection screen");
    await navScreen(2).locator("[data-kc-nav-back]").click();
    assert.equal(await navScreen(1).isVisible(), true, "subsection back button must return to category list");
    await page.locator("[data-kc-menu-close]").click();

  // Verify the floating Ira shortcut opens the chat without silently requesting microphone access.
  const iraLauncher = page.locator(".kc-ira-launcher");
  await iraLauncher.waitFor({ state: "visible", timeout: 10000 });
  await iraLauncher.click();
  await page.waitForFunction(() => {
    const panel = document.querySelector(".kc-ira-panel");
    return panel && !panel.hidden;
  }, null, { timeout: 10000 });
  const iraFrame = page.frameLocator(".kc-ira-panel__frame");
  await iraFrame.locator("#ira-settings-toggle").waitFor({ state: "visible", timeout: 15000 });
  assert.equal(await iraFrame.locator("body").evaluate(() => window.__speechTest.starts), 0,
    "a normal launcher click must not start microphone recognition");
  await iraFrame.locator("#ira-settings-toggle").click();
  assert.equal(await iraFrame.locator("#ira-settings-panel").isVisible(), true,
    "top-right Ira settings button must open its settings panel");
  const iraSettingsText = await iraFrame.locator("#ira-settings-panel").innerText();
  await iraFrame.locator("#ira-child-mode").waitFor({ state: "visible", timeout: 10000 });
  assert.equal(await iraFrame.locator("#ira-child-mode").isChecked(), false,
    "child mode must require explicit adult opt-in");
  await iraFrame.locator("#ira-skills-catalog").waitFor({ state: "attached", timeout: 10000 });
  if (!(await iraFrame.locator("#ira-skills-catalog").evaluate(element => element.open))) {
    await iraFrame.locator("#ira-skills-catalog summary").click();
  }
  assert.match(await iraFrame.locator("#ira-skills-catalog").innerText(), /Музыка и звуки/);
  assert.match(await iraFrame.locator("#ira-skills-catalog").innerText(), /Видео и сказки/);
  assert.match(await iraFrame.locator("#ira-skills-catalog").innerText(), /Игры и путешествия/);
  assert.equal(await iraFrame.locator("#ira-child-mode").getAttribute("type"), "checkbox");
  await iraFrame.locator("body").evaluate(() => localStorage.setItem("kc-ira-dialogue-v1-adult",
    JSON.stringify([{ role: "assistant", content: "ADULT_HISTORY_SENTINEL" }])));
  const assistantFrameElement = await page.locator(".kc-ira-panel__frame").elementHandle();
  const assistantFrame = await assistantFrameElement?.contentFrame();
  assert.ok(assistantFrame, "Ira assistant iframe must be available for profile reload checks");
  const adultDocumentTime = await assistantFrame.evaluate(() => performance.timeOrigin);
  await iraFrame.locator("#ira-child-mode").check();
  await assistantFrame.waitForFunction(previousTime => performance.timeOrigin !== previousTime &&
    window.__IRA_DIALOGUE_RESTORED__ === true, adultDocumentTime, { timeout: 15000 });
  assert.equal(await iraFrame.locator("#ira-child-mode").isChecked(), true,
    "child mode preference must persist after assistant reload");
  assert.doesNotMatch(await iraFrame.locator("#assistant-answer").innerText(), /ADULT_HISTORY_SENTINEL/,
    "child mode must not render the adult-profile dialogue history");
  await iraFrame.locator("#ira-settings-toggle").click();
  await iraFrame.locator("#ira-settings-panel").waitFor({ state: "visible", timeout: 10000 });
  await iraFrame.locator("#ira-child-mode").waitFor({ state: "visible", timeout: 10000 });
  const childDocumentTime = await assistantFrame.evaluate(() => performance.timeOrigin);
  await iraFrame.locator("#ira-child-mode").uncheck();
  await assistantFrame.waitForFunction(previousTime => performance.timeOrigin !== previousTime &&
    window.__IRA_DIALOGUE_RESTORED__ === true, childDocumentTime, { timeout: 15000 });
  assert.match(await iraFrame.locator("#assistant-answer").innerText(), /ADULT_HISTORY_SENTINEL/,
    "adult dialogue history must remain available only after leaving child mode");
  assert.match(iraSettingsText, /Мои устройства/);
  assert.match(iraSettingsText, /РБК Новости/);
  assert.equal(await iraFrame.locator("#ira-theme").inputValue(), "auto",
    "Ira theme must default to automatic mode");
  assert.equal(await iraFrame.locator("#ira-news-source").inputValue(), "rbc",
    "Ira morning news source must default to RBC");
  // Profile switching reloads the assistant iframe and closes its settings drawer.
  // Reopen the drawer before interacting with the wake-phrase checkbox.
  await iraFrame.locator("#ira-settings-toggle").click();
  await iraFrame.locator("#ira-settings-panel").waitFor({ state: "visible", timeout: 10000 });
  assert.equal(await iraFrame.locator("#ira-wake-word").isChecked(), false,
    "wake phrase must remain opt-in by default");
  await iraFrame.locator("#ira-wake-word").check();
  await page.waitForFunction(() => {
    const frame = document.querySelector(".kc-ira-panel__frame");
    return frame?.contentWindow?.__speechTest?.starts === 1;
  }, null, { timeout: 5000 });
  await iraFrame.locator("#ira-wake-word").uncheck();
  await iraFrame.locator("#ira-theme").selectOption("dark");
  assert.equal(await iraFrame.locator("section.assistant").evaluate(el => el.classList.contains("ira-assistant-dark")), true,
    "dark theme selection must update the assistant appearance");
  await iraFrame.locator("#ira-theme").selectOption("auto");
  await iraFrame.locator("#ira-settings-close").click();
  await page.locator(".kc-ira-panel__close").click();

  // A deliberate long press remains the separate shortcut for starting voice input.
  const launcherBox = await iraLauncher.boundingBox();
  assert.ok(launcherBox, "Ira launcher must have a clickable surface");
  await page.mouse.move(launcherBox.x + launcherBox.width / 2, launcherBox.y + launcherBox.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(500);
  await page.mouse.up();
  await page.waitForFunction(() => {
    const panel = document.querySelector(".kc-ira-panel");
    const frame = panel?.querySelector("iframe");
    return panel && !panel.hidden && frame?.contentWindow?.__speechTest?.starts >= 2;
  }, null, { timeout: 10000 });
  await page.locator(".kc-ira-panel__close").click();

  await Promise.all([
    page.waitForNavigation({ waitUntil: "domcontentloaded" }),
    page.locator("[data-kc-locale]").selectOption("en")
  ]);
  await page.waitForFunction(() => document.documentElement.lang === "en" &&
    document.querySelector(".kc-memory-hero__cta")?.textContent.trim() === "Open album");
  assert.equal(await page.evaluate(() => window.KC_LOCALE.speechLang), "en-US",
    "selected English locale must configure the browser speech language");
  await page.locator("[data-kc-menu-toggle]").click();
  await page.locator('[data-kc-nav-screen="1"] .kc-nav-card').filter({ hasText: "Walks with Ira" }).waitFor();
  await page.locator("[data-kc-menu-close]").click();
  await page.evaluate(() => localStorage.setItem("kc-ui-locale-v1", "ru"));

  const assistant = await page.goto(base + "/assistant/", { waitUntil: "domcontentloaded", timeout: 30000 });
  assert.equal(assistant.status(), 200, "assistant route must load from the packaged site");
  const portrait = page.locator(".assistant-fullbody");
  const canvas = page.locator("canvas[data-ira-3d]");
  await canvas.waitFor({ state: "visible", timeout: 15000 });
  await page.waitForFunction(() => {
    const img = document.querySelector(".assistant-fullbody");
    const stage = document.querySelector("canvas[data-ira-3d]");
    return img && img.complete && img.naturalWidth > 0 && stage?.dataset.rendered === "true";
  }, null, { timeout: 15000 });
  const image = await portrait.evaluate(img => ({
    loaded: img.complete && img.naturalWidth > 0,
    hiddenAsCanvasTexture: img.hidden,
    width: img.naturalWidth,
    height: img.naturalHeight,
    source: img.currentSrc.startsWith("blob:")
  }));
  assert.equal(image.loaded, true, "full-body source portrait must decode from the local bundled payload");
  assert.equal(image.hiddenAsCanvasTexture, true, "source portrait must be used as the canvas texture rather than displayed as a separate flat image");
  assert.ok(image.width > 0 && image.height > 0 && image.source, "portrait must decode from the local bundled payload: " + JSON.stringify(image));
  const avatar = await canvas.evaluate(node => ({
    visible: !node.hidden && getComputedStyle(node).display !== "none",
    rendered: node.dataset.rendered === "true",
    source: node.dataset.source,
    width: node.width,
    height: node.height,
    appearance: node.dataset.appearance
  }));
  assert.equal(avatar.visible, true, "full-height photo canvas must be visible");
  assert.equal(avatar.rendered, true, "canvas must draw the real full-body portrait");
  assert.equal(avatar.source, "bundled-fullbody-photo", "canvas must not generate a doll from procedural geometry");
  assert.ok(avatar.height >= 300 && avatar.width > 0, "canvas must render a full-height character");
  assert.equal(await page.locator("model-viewer[data-ira-model]").count(), 0,
    "unfinished GLB viewer must not be part of the voice companion");
  assert.equal(await canvas.count(), 1, "the visible photo avatar canvas must be present exactly once");
  assert.equal(await page.locator("[data-ira-model-toggle]").count(), 0,
    "there must be no control for the unfinished walking model");
  assert.equal(await page.locator(".assistant-grid > .assistant-chat-card").isVisible(), true,
    "the second column must contain the visible Ira conversation panel beside the avatar");
  const assistantMessages = (await page.locator(".assistant-message.assistant").allInnerTexts()).join("\n");
  assert.doesNotMatch(assistantMessages, /Cloudflare Worker|GitHub Actions|Проверка платформ/,
    "technical report text must stay out of Ira's conversation window");

  const appearance = page.locator("#ira-appearance");
  const initialAppearance = await canvas.getAttribute("data-appearance");
  await appearance.click();
  assert.notEqual(await canvas.getAttribute("data-appearance"), initialAppearance,
    "appearance button must switch the photo stage look");
  const rotationBefore = await canvas.getAttribute("data-rotation-y");
  const canvasBox = await canvas.boundingBox();
  assert.ok(canvasBox && canvasBox.height >= 300, "canvas must have a visible full-body interaction surface");
  await page.mouse.move(canvasBox.x + canvasBox.width / 2, canvasBox.y + canvasBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(canvasBox.x + canvasBox.width / 2 + 35, canvasBox.y + canvasBox.height / 2 - 12);
  await page.mouse.up();
  assert.notEqual(await canvas.getAttribute("data-rotation-y"), rotationBefore,
    "photo canvas must respond to bounded pointer perspective adjustment");
  const zoomBefore = await canvas.getAttribute("data-zoom");
  await page.mouse.wheel(0, -120);
  assert.notEqual(await canvas.getAttribute("data-zoom"), zoomBefore,
    "photo canvas must respond to wheel zoom");
  await page.locator("#assistant-input").fill("Привет, Ирочка");
  await page.locator("#assistant-send").click();
  await page.waitForFunction(() => window.__chatTest.calls.length === 1 && window.__ttsTest.spoken > 0, null, { timeout: 10000 });
  const conversation = await page.evaluate(() => ({
    prompt: window.__chatTest.calls[0]?.prompt,
    answer: document.querySelector("#assistant-answer")?.textContent || "",
    spoken: window.__ttsTest.lastText
  }));
  assert.ok(conversation.prompt.includes("Привет, Ирочка"), "voice companion must include the user's text in the local model request alongside its system guidance");
  assert.equal(await page.evaluate(() => window.__wikiRequests), 0, "casual greetings must not trigger an irrelevant Wikipedia lookup");
  assert.match(conversation.answer, /Я Ирочка/, "local model answer must appear in the conversation");
  assert.match(conversation.spoken, /Я Ирочка/, "local model answer must be passed to speech synthesis");

  await page.locator("#assistant-stop").click();
  const stoppedSpeech = await page.evaluate(() => ({
    spoken: window.__ttsTest.spoken,
    cancelled: window.__ttsTest.cancelled,
    note: document.querySelector("#assistant-voice-note")?.textContent || ""
  }));
  assert.ok(stoppedSpeech.spoken > 0, "Ira must be able to start speaking in the local package");
  assert.ok(stoppedSpeech.cancelled > 0, "stop button must cancel the active speech synthesis queue");
  assert.match(stoppedSpeech.note, /Рассказ остановлен/, "stop action must report that speaking has stopped");

  // One microphone tap starts a hands-free exchange; TTS completion must restart recognition until Stop.
  await page.evaluate(() => { window.__speechTest.nextTranscript = "Привет голосом"; });
  await page.locator("#assistant-mic").click();
  await page.waitForFunction(() => window.__chatTest.calls.length === 2 && window.__ttsTest.spoken >= 2, null, { timeout: 10000 });
  await page.waitForFunction(() => window.__speechTest.starts >= 2, null, { timeout: 5000 });
  await page.locator("#assistant-stop").click();
  const handsFree = await page.evaluate(() => ({ starts: window.__speechTest.starts, stops: window.__speechTest.stops }));
  assert.ok(handsFree.starts >= 2, "voice conversation must automatically restart recognition after a spoken reply");
  assert.ok(handsFree.stops > 0, "Stop must terminate the hands-free recognition loop");
  assert.deepEqual(errors, [], "local package must not throw uncaught JavaScript errors");


  const categoryDisclosure = page.locator("details.assistant-sections").filter({ hasText: "Быстрые занятия" });
  if (!(await categoryDisclosure.evaluate(element => element.open))) await categoryDisclosure.locator("summary").click();
  await page.locator('[data-assistant-prompt="Открой категорию Прогулки с Ирой"]').click();
  await page.waitForURL(url => url.pathname.endsWith("/travel/"), { timeout: 15000 });
  const standalonePage = await context.newPage();
  const standaloneErrors = [];
  standalonePage.on("pageerror", error => standaloneErrors.push(error.message));
  standalonePage.on("console", message => { if (message.type() === "error") standaloneErrors.push(message.text()); });
  const standaloneResponse = await standalonePage.goto(base + "/irochka/", { waitUntil: "domcontentloaded", timeout: 30000 });
  assert.equal(standaloneResponse.status(), 200, "standalone Irochka page must load from the local package");
  try {
    await standalonePage.waitForFunction(() => {
      const image = document.querySelector("#portrait");
      return image && !image.hidden && image.complete && image.naturalWidth > 0;
    }, null, { timeout: 15000 });
  } catch (error) {
    const diagnostic = await standalonePage.evaluate(() => ({
      readyState: document.readyState,
      status: document.querySelector("#status")?.textContent || "",
      portraitHidden: document.querySelector("#portrait")?.hidden,
      portraitSource: document.querySelector("#portrait")?.dataset?.source || "",
      portraitComplete: document.querySelector("#portrait")?.complete,
      portraitWidth: document.querySelector("#portrait")?.naturalWidth,
      webButton: Boolean(document.querySelector("#webmode"))
    }));
    throw new Error("Standalone Irochka portrait did not load: " + JSON.stringify({ diagnostic, standaloneErrors, cause: error.message }));
  }
  const portraitInfo = await standalonePage.locator("#portrait").evaluate(image => ({ width: image.naturalWidth, height: image.naturalHeight, source: image.currentSrc.slice(0, 32) }));
  assert.ok(portraitInfo.width > 0 && portraitInfo.height > 0, "standalone Irochka must render the actual full-body portrait, not its alt-text placeholder");
  await standalonePage.close();

  await context.close();
  console.log("PASS: local home route, persistent photo canvas avatar, standalone Irochka full-body portrait, site navigation, local model bridge, speech playback and stop button.");
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
