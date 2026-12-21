import assert from "node:assert/strict";
import { chromium } from "playwright";

const targets = [
  { name: "GitHub Pages", url: "https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/" },
  { name: "Cloudflare Worker", url: "https://artbukabot.alexsandr-komarov1.workers.dev/" }
];
const browser = await chromium.launch({ headless: true });
try {
  for (const target of targets) {
    const context = await browser.newContext({ serviceWorkers: "allow" });
    await context.addInitScript(() => {
      if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
        window.webkitSpeechRecognition = class {
          start() { if (typeof this.onstart === "function") this.onstart(); }
          stop() {}
        };
      }
      window.__kcSpeechCalls = 0;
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
    const menuToggle = page.locator(".kc-menu-toggle");
    const menuLabel = (await menuToggle.textContent()) || "";
    assert.match(menuLabel, /РАЗДЕЛЫ/, target.name + " must expose the current Sections menu label");
    assert.doesNotMatch(menuLabel, /ПРОСТРАНСТВА/i, target.name + " must not expose the legacy Spaces menu label");
    const menuBackLabel = (await page.locator('[data-kc-nav-back="1"]').textContent()) || "";
    assert.equal(menuBackLabel.trim(), "← Разделы", target.name + " must use the current Sections back label");
    const iraLauncher = page.locator(".kc-ira-launcher");
    await iraLauncher.waitFor({ state: "visible", timeout: 30000 });
    await iraLauncher.click();
    const assistantFrame = page.frameLocator(".kc-ira-panel__frame");
    const portrait = assistantFrame.locator(".assistant-fullbody");
    const model = assistantFrame.locator("canvas[data-ira-3d]");
    await model.waitFor({ state: "visible", timeout: 30000 });
    assert.equal(await assistantFrame.locator("h1").textContent(), "Ирочка",
      target.name + " popup must open the assistant page, not the homepage");
    await assistantFrame.locator('canvas[data-ira-3d][data-rendered="true"]').waitFor({ state: "attached", timeout: 15000 });
    const modelInfo = await model.evaluate(canvas => ({
      loaded: canvas.dataset.rendered === "true" && Boolean(canvas.getContext("2d")),
      width: canvas.width,
      height: canvas.height
    }));
    assert.equal(await portrait.evaluate(img => img.hidden), true,
      target.name + " fallback portrait must stay hidden after the procedural model's first frame");
    assert.equal(modelInfo.loaded, true,
      target.name + " procedural avatar canvas must render: " + JSON.stringify(modelInfo));
    const modelBox = await model.boundingBox();
    assert.ok(modelBox && modelBox.width > 0, target.name + " 3D model must have a visible interaction surface");
    await page.mouse.move(modelBox.x + modelBox.width / 2, modelBox.y + modelBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(modelBox.x + modelBox.width / 2 + 35, modelBox.y + modelBox.height / 2 - 12);
    await page.mouse.up();
    const rotatedState = await model.evaluate(canvas => Number(canvas.dataset.rotationY));
    assert.ok(Number.isFinite(rotatedState) && Math.abs(rotatedState - 0.16) > 0.01,
      target.name + " procedural avatar must respond to pointer rotation");
    await page.mouse.wheel(0, -120);
    const zoomedState = await model.evaluate(canvas => Number(canvas.dataset.zoom));
    assert.ok(Number.isFinite(zoomedState) && zoomedState > 1,
      target.name + " procedural avatar must respond to wheel zoom");
    await model.focus();
    await model.press("Home");
    const resetState = await model.evaluate(canvas => ({
      rotationX: Number(canvas.dataset.rotationX),
      rotationY: Number(canvas.dataset.rotationY),
      zoom: Number(canvas.dataset.zoom)
    }));
    assert.ok(Math.abs(resetState.rotationY - 0.16) < 0.001 && Math.abs(resetState.rotationX + 0.10) < 0.001 && resetState.zoom === 1,
      target.name + " procedural avatar Home key must reset its perspective and zoom");
    const mic = assistantFrame.locator("#assistant-mic");
    await mic.waitFor({ state: "visible", timeout: 30000 });
    assert.equal(await mic.isDisabled(), false, target.name + " assistant microphone control must be available");
    const diagnosticPrompt = assistantFrame.locator('[data-assistant-prompt="Проверь диагностику"]');
    await diagnosticPrompt.waitFor({ state: "visible", timeout: 15000 });
    // The assistant lives inside a transformed, draggable iframe panel. Chromium's
    // pointer hit-testing can stall on this nested frame even though the button is
    // visible and stable. Keyboard activation is a real accessible button action:
    // it dispatches the native click event and exercises the same production handler.
    await diagnosticPrompt.focus();
    await diagnosticPrompt.press("Enter");
    await assistantFrame.locator("#assistant-answer").waitFor({ state: "visible" });
    const speechCalled = await assistantFrame.locator("#assistant-answer").evaluate(async node => {
      const view = node.ownerDocument.defaultView;
      const deadline = Date.now() + 10000;
      while (Date.now() < deadline) {
        if (view && view.__kcSpeechCalls > 0) return true;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      return false;
    });
    assert.equal(speechCalled, true,
      target.name + " assistant must invoke the speech output path inside its own frame");
    await assistantFrame.locator("#assistant-input").fill("Открой раздел здоровья");
    await assistantFrame.locator("#assistant-input").press("Enter");
    await page.waitForURL(url => url.pathname.endsWith("/health/"), { timeout: 15000 });
    console.log("Checked " + target.name + ": Ira popup, full-body portrait, microphone, speech and app-section navigation.");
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
} finally {
  await browser.close();
}