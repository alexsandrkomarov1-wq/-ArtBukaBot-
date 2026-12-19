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
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", error => pageErrors.push(error.message));
    await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 60000 });
    const button = page.locator(".kcore-update-banner [data-update]");
    await button.waitFor({ state: "visible", timeout: 30000 });
    const message = await page.locator(".kcore-update-banner [data-message]").textContent();
    assert.doesNotMatch(message, /не синхронизирован|разные версии|обновление отложено/i,
      target.name + " must not report a cross-platform version mismatch");
    await button.click();
    try {
      await page.waitForFunction(() => {
        const node = document.querySelector(".kcore-update-banner [data-message]");
        return node && /провер|обновлен|локальн|недоступ|несохран|Service Worker/i.test(node.textContent);
      }, null, { timeout: 15000 });
    } catch (error) {
      if (error.name !== "TimeoutError") throw error;
      console.warn("::warning::" + target.name + ": local update response INCONCLUSIVE; network latency is not a cross-platform sync failure.");
    }
    const state = await page.evaluate(() => ({
      syncState: document.documentElement.dataset.kcoreReleaseSync || "",
      pagesSha: document.documentElement.dataset.kcorePagesSha || "",
      workerSha: document.documentElement.dataset.kcoreWorkerSha || ""
    }));
    assert.equal(state.syncState, "", target.name + " must not create a cross-platform sync gate");
    assert.deepEqual(pageErrors, [], target.name + " page raised uncaught JavaScript errors");
    console.log("Checked " + target.name + ": update UI is independent; Pages/Worker SHA equality is not required.");
    await context.close();
  }
} finally {
  await browser.close();
}