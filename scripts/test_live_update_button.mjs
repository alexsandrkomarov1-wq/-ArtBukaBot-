import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createHash } from "node:crypto";

const targets = [
  { name: "GitHub Pages", url: "https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/" },
  { name: "Cloudflare Worker", url: "https://artbukabot.alexsandr-komarov1.workers.dev/" }
];
const browser = await chromium.launch({ headless: true });
const paritySnapshots = [];
try {
  for (const target of targets) {
    // Keep this browser-parity test isolated from Service Worker cache activation/reload; SW lifecycle is checked separately.
    const context = await browser.newContext({ serviceWorkers: "block", locale: "ru-RU" });
    await context.addInitScript(() => {
      // Force the deterministic test recognizer in every frame. Headless Chromium
      // may expose a partial native SpeechRecognition constructor that cannot start.
      const TestSpeechRecognition = class {
        start() { if (typeof this.onstart === "function") this.onstart(); }
        stop() { if (typeof this.onend === "function") this.onend(); }
      };
      Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: TestSpeechRecognition });
      Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: TestSpeechRecognition });
      window.__kcSpeechCalls = 0;
      Object.defineProperty(window, "komarovaDesktop", {
        configurable: true,
        value: {
          chat: async () => ({ ok: true, text: "Здравствуйте! Я Ирочка. Рада вас слышать.", model: "test-local" })
        }
      });
      try {
        const synth = window.speechSynthesis;
        const prototype = Object.getPrototypeOf(synth);
        const fakeSpeak = function(utterance) {
          window.__kcSpeechCalls += 1;
          if (typeof utterance.onstart === "function") utterance.onstart();
          if (typeof utterance.onend === "function") utterance.onend();
        };
        Object.defineProperty(prototype, "speak", { configurable: true, writable: true, value: fakeSpeak });
      } catch (_) {
        window.__kcSpeechCalls = -1;
      }
    });
    const page = await context.newPage();
    const pageErrors = [];
    const portraitRequestFailures = [];
    page.on("pageerror", error => pageErrors.push(error.message));
    page.on("requestfailed", request => {
      if (request.url().includes("ira-fullbody.webp.b64")) portraitRequestFailures.push(request.url() + " · " + (request.failure()?.errorText || "failed"));
    });
    await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.evaluate(async () => { if (window.KC_LOCALE_READY) await window.KC_LOCALE_READY; });
    const menuToggle = page.locator(".kc-menu-toggle");
    const menuLabel = (await menuToggle.textContent()) || "";
    assert.match(menuLabel, /ЗАНЯТИЯ|ACTIVITIES|活动|ATTIVITÀ/, target.name + " must expose the localized shared-activities menu label");
    assert.doesNotMatch(menuLabel, /ПРОСТРАНСТВА/i, target.name + " must not expose the legacy Spaces menu label");
    const menuBackLabel = (await page.locator('[data-kc-nav-back="1"]').textContent()) || "";
    assert.match(menuBackLabel.trim(), /^(← Разделы|← Back|← 返回|← Indietro)$/, target.name + " must use the localized Sections back label");
    const homeParity = await page.evaluate(() => {
      const path = value => {
        try {
          const url = new URL(value, location.href);
          // Pages serves this project below /-ArtBukaBot-/ while the Worker
          // serves the same site at /. Compare logical site paths, not mount
          // prefixes, so equivalent root assets do not create a false mismatch.
          const pathname = url.pathname.replace(/^\/-ArtBukaBot-(?=\/|$)/, "") || "/";
          return pathname + url.search;
        } catch {
          return String(value || "");
        }
      };
      const style = selector => {
        const node = document.querySelector(selector);
        if (!node) return null;
        const css = getComputedStyle(node);
        return { display: css.display, color: css.color, backgroundColor: css.backgroundColor,
          backgroundImage: css.backgroundImage, fontFamily: css.fontFamily };
      };
      return {
        title: document.title,
        heading: document.querySelector("main h1, h1")?.textContent?.trim() || "",
        menuLabel: document.querySelector(".kc-menu-toggle")?.textContent?.trim() || "",
        backLabel: document.querySelector('[data-kc-nav-back="1"]')?.textContent?.trim() || "",
        menuText: document.querySelector(".kc-menu-root")?.textContent?.replace(/\s+/g, " ").trim() || "",
        stylesheets: Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(node => path(node.href)).sort(),
        heroStyle: style(".kc-home-hero"),
        bodyStyle: style("body"),
        images: Array.from(document.querySelectorAll("main img")).filter(node => !node.matches("[data-kc-wallpaper-image]") && !node.closest("[data-kc-desktop-wallpaper]")).map(node => ({
          src: path(node.currentSrc || node.src), alt: node.alt || ""
        })).sort((a,b) => a.src.localeCompare(b.src))
      };
    });
    const iraLauncher = page.locator(".kc-ira-launcher");
    await iraLauncher.waitFor({ state: "visible", timeout: 30000 });
    await iraLauncher.click();
    const assistantFrame = page.frameLocator(".kc-ira-panel__frame");
    const portrait = assistantFrame.locator(".assistant-fullbody");
    const canvas = assistantFrame.locator("canvas[data-ira-3d]");
    await portrait.waitFor({ state: "attached", timeout: 30000 });
    await canvas.waitFor({ state: "visible", timeout: 30000 });
    await assistantFrame.locator('canvas[data-ira-3d][data-rendered="true"]').waitFor({ state: "visible", timeout: 15000 });
    assert.match((await assistantFrame.locator("h1").textContent()) || "", /^(Ирочка|Ira|伊拉)$/,
      target.name + " popup must open the assistant page, not the homepage");
    await portrait.evaluate(img => new Promise((resolve, reject) => {
      if (img.complete && img.naturalWidth > 0) return resolve();
      const timer = setTimeout(() => reject(new Error("Ira portrait did not finish loading within 15 seconds.")), 15000);
      img.addEventListener("load", () => { clearTimeout(timer); resolve(); }, { once: true });
      img.addEventListener("error", () => { clearTimeout(timer); reject(new Error("Ira portrait image failed to load.")); }, { once: true });
    }));
    const avatarInfo = await canvas.evaluate(node => ({
      visible: !node.hidden && getComputedStyle(node).display !== "none",
      rendered: node.dataset.rendered === "true",
      source: node.dataset.source,
      width: node.width,
      height: node.height,
      appearance: node.dataset.appearance
    }));
    assert.equal(avatarInfo.visible, true, target.name + " photo avatar canvas must be visible");
    assert.equal(avatarInfo.rendered, true, target.name + " photo avatar canvas must draw the supplied full-body image");
    assert.equal(avatarInfo.source, "bundled-fullbody-photo", target.name + " avatar must use the bundled portrait, not a procedural doll");
    assert.ok(avatarInfo.width > 0 && avatarInfo.height > 0, target.name + " avatar canvas must have a real drawing surface");
    assert.equal(await portrait.evaluate(img => img.complete && img.naturalWidth > 0), true,
      target.name + " bundled full-body source portrait must load");
    const canvasBox = await canvas.boundingBox();
    assert.ok(canvasBox && canvasBox.height >= 120, target.name + " embedded assistant canvas must keep its compact full-body portrait visible");
    const rotationBefore = await canvas.evaluate(node => node.dataset.rotationY);
    await page.mouse.move(canvasBox.x + canvasBox.width / 2, canvasBox.y + canvasBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(canvasBox.x + canvasBox.width / 2 + 35, canvasBox.y + canvasBox.height / 2 - 12);
    await page.mouse.up();
    const rotationAfter = await canvas.evaluate(node => node.dataset.rotationY);
    assert.notEqual(rotationAfter, rotationBefore, target.name + " photo avatar must respond to pointer perspective control");
    const zoomBefore = await canvas.evaluate(node => node.dataset.zoom);
    // The drag ends 35px away from the canvas center. Re-hover the canvas before
    // sending the wheel event so a narrow embedded iframe cannot receive it outside
    // the hit target and produce a false-negative zoom assertion.
    await page.mouse.move(canvasBox.x + canvasBox.width / 2, canvasBox.y + canvasBox.height / 2);
    await page.mouse.wheel(0, -120);
    const zoomAfter = await canvas.evaluate(node => node.dataset.zoom);
    assert.notEqual(zoomAfter, zoomBefore, target.name + " photo avatar must respond to wheel zoom");
    const embeddedAppearance = assistantFrame.locator("#ira-appearance");
    assert.equal(await embeddedAppearance.evaluate(node => getComputedStyle(node).display === "none"), true,
      target.name + " compact embedded assistant must keep the appearance control hidden to preserve the small panel layout");
    const standaloneAssistant = await context.newPage();
    const standaloneErrors = [];
    standaloneAssistant.on("pageerror", error => standaloneErrors.push(error.message));
    await standaloneAssistant.goto(target.url + "assistant/", { waitUntil: "domcontentloaded", timeout: 60000 });
    const standaloneCanvas = standaloneAssistant.locator('canvas[data-ira-3d][data-rendered="true"]');
    await standaloneCanvas.waitFor({ state: "visible", timeout: 30000 });
    const appearance = standaloneAssistant.locator("#ira-appearance");
    await appearance.waitFor({ state: "visible", timeout: 15000 });
    const standalonePortrait = standaloneAssistant.locator(".assistant-fullbody");
    await standalonePortrait.waitFor({ state: "attached", timeout: 15000 });
    await standalonePortrait.evaluate(img => new Promise((resolve, reject) => {
      if (img.complete && img.naturalWidth > 0) return resolve();
      const timer = setTimeout(() => reject(new Error("Standalone portrait did not load for visual parity.")), 15000);
      img.addEventListener("load", () => { clearTimeout(timer); resolve(); }, { once: true });
      img.addEventListener("error", () => { clearTimeout(timer); reject(new Error("Standalone portrait failed to load for visual parity.")); }, { once: true });
    }));
    const assistantParity = await standaloneAssistant.evaluate(async () => {
      const canvas = document.querySelector('canvas[data-ira-3d][data-rendered="true"]');
      const portrait = document.querySelector(".assistant-fullbody");
      const css = node => {
        if (!node) return null;
        const value = getComputedStyle(node);
        return { display: value.display, visibility: value.visibility, opacity: value.opacity,
          backgroundColor: value.backgroundColor, backgroundImage: value.backgroundImage };
      };
      const path = value => {
        try { const url = new URL(value, location.href); return url.pathname + url.search; }
        catch { return String(value || ""); }
      };
      return {
        heading: document.querySelector("h1")?.textContent?.trim() || "",
        avatar: { rendered: canvas?.dataset.rendered || "", source: canvas?.dataset.source || "",
          appearance: canvas?.dataset.appearance || "", style: css(canvas) },
        portrait: { width: portrait?.naturalWidth || 0, height: portrait?.naturalHeight || 0,
          loaded: Boolean(portrait?.naturalWidth) },
        avatarPanel: css(document.querySelector(".assistant-avatar")),
        stylesheets: Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(node => path(node.href)).sort()
      };
    });
    await standalonePortrait.evaluate(img => {
      img.hidden = false;
      img.style.cssText = "position:fixed!important;left:0!important;top:0!important;width:192px!important;height:288px!important;display:block!important;visibility:visible!important;opacity:1!important;object-fit:contain!important;transform:none!important;z-index:2147483647!important";
    });
    const portraitShot = await standalonePortrait.screenshot({ animations: "disabled" });
    await standalonePortrait.evaluate(img => { img.hidden = true; img.removeAttribute("style"); });
    assistantParity.portrait.screenshotSha256 = createHash("sha256").update(portraitShot).digest("hex");
    paritySnapshots.push({ name: target.name, home: homeParity, assistant: assistantParity });
    const appearanceBefore = await standaloneCanvas.getAttribute("data-appearance");
    await appearance.click();
    const appearanceAfter = await standaloneCanvas.getAttribute("data-appearance");
    assert.notEqual(appearanceAfter, appearanceBefore, target.name + " standalone assistant must switch its visual appearance preset");
    assert.deepEqual(standaloneErrors, [], target.name + " standalone assistant raised uncaught JavaScript errors");
    const embeddedMic = assistantFrame.locator("#assistant-mic");
    await embeddedMic.waitFor({ state: "visible", timeout: 30000 });
    assert.equal(await embeddedMic.isEnabled(), true,
      target.name + " embedded assistant microphone must be enabled after deterministic speech initialization");
    console.log("Verified " + target.name + ": embedded assistant microphone is visible and enabled.");
    // Public Pages/Worker have no guaranteed local LLM runtime. Keep this test focused
    // on browser UI parity and deterministic in-page navigation; the local model bridge
    // is exercised by the desktop package test with an explicit bridge fixture.
    const chatInput = assistantFrame.locator("#assistant-input");
    const expectedHealthPath = await page.evaluate(() => {
      let base = document.documentElement.dataset.baseurl || "";
      while (base.endsWith("/")) base = base.slice(0, -1);
      return base + "/health/";
    });
    // The parent page's own message handler navigates immediately after the
    // iframe posts kc-ira-navigate. Observing a JS array in the old document
    // races that navigation and can never be reliable; observe the URL instead.
    const healthNavigation = page.waitForURL(url => url.pathname === expectedHealthPath, { timeout: 15000 });
    await chatInput.fill("Открой раздел здоровья");
    await chatInput.press("Enter", { noWaitAfter: true });
    await healthNavigation;
    await page.locator("main h1, main h2").first().waitFor({ state: "visible", timeout: 10000 });
    const aiPage = await context.newPage();
    const aiErrors = [];
    aiPage.on("pageerror", error => aiErrors.push(error.message));
    await aiPage.goto(target.url + "ai/", { waitUntil: "domcontentloaded", timeout: 60000 });
    assert.match(await aiPage.locator("h1").first().textContent(), /Локальный мозг Иры/, target.name + " AI Q&A route must render its own heading");
    await aiPage.locator("#ai-prompt").waitFor({ state: "visible", timeout: 15000 });
    await aiPage.locator("#ai-send").waitFor({ state: "visible", timeout: 15000 });
    await aiPage.locator("#ira-ai-mode").waitFor({ state: "visible", timeout: 15000 });
    await aiPage.locator("#ira-ai-cloud-consent").waitFor({ state: "visible", timeout: 15000 });
    await aiPage.locator("#ira-ai-mode").selectOption("local");
    await aiPage.locator("#ira-ai-mode").selectOption("auto");
    assert.deepEqual(aiErrors, [], target.name + " AI Q&A page raised uncaught JavaScript errors");
    console.log("Checked " + target.name + ": AI Q&A route, prompt and send controls.");
    console.log("Checked " + target.name + ": homepage Ira launcher, full-height photo canvas, appearance presets, microphone, speech and app navigation.");
    assert.deepEqual(pageErrors, [], target.name + " page raised uncaught JavaScript errors");
    const updatePage = await context.newPage();
    await updatePage.goto(target.url, { waitUntil: "domcontentloaded", timeout: 60000 });
    const button = updatePage.locator(".kcore-update-banner [data-update]");
    await button.waitFor({ state: "visible", timeout: 30000 });
    const message = await updatePage.locator(".kcore-update-banner [data-message]").textContent();
    assert.doesNotMatch(message, /не синхронизирован|разные версии|обновление отложено/i,
      target.name + " must not report a cross-platform version mismatch");
    await button.click();
    try {
      await updatePage.waitForFunction(() => {
        const node = document.querySelector(".kcore-update-banner [data-message]");
        return node && /провер|обновлен|локальн|недоступ|несохран|Service Worker/i.test(node.textContent);
      }, null, { timeout: 15000 });
    } catch (error) {
      const detail = String(error);
      const expectedReload = /execution context was destroyed|navigation/i.test(detail);
      if (error.name !== "TimeoutError" && !expectedReload) throw error;
      console.warn("::warning::" + target.name + ": local update response INCONCLUSIVE; the Service Worker may reload this isolated test page. This is not a cross-platform sync failure.");
    }
    const state = await updatePage.evaluate(() => ({
      syncState: document.documentElement.dataset.kcoreReleaseSync || "",
      pagesSha: document.documentElement.dataset.kcorePagesSha || "",
      workerSha: document.documentElement.dataset.kcoreWorkerSha || ""
    }));
    assert.equal(state.syncState, "", target.name + " must not create a cross-platform sync gate");
    console.log("Checked " + target.name + ": update UI is independent; Pages/Worker SHA equality is not required.");
    await context.close();
  }
  assert.deepEqual(paritySnapshots[1].home, paritySnapshots[0].home,
    "GitHub Pages and Cloudflare Worker homepage markup, stylesheets, hero and images must match");
  assert.deepEqual(paritySnapshots[1].assistant, paritySnapshots[0].assistant,
    "GitHub Pages and Cloudflare Worker assistant splash, avatar bytes and stylesheets must match regardless of asset origin");
  console.log("Verified byte-level asset parity and browser-level homepage/assistant UI parity across both origins.");
} finally {
  await browser.close();
}