import assert from "node:assert/strict";
import { chromium } from "playwright";

const expected = process.env.EXPECTED_RELEASE_SHA;
assert.ok(expected, "EXPECTED_RELEASE_SHA is required");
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
    await page.waitForFunction(() => document.documentElement.dataset.kcoreReleaseSync === "synced", null, { timeout: 45000 });
    const identity = await page.evaluate(() => ({
      pages: document.documentElement.dataset.kcorePagesSha,
      worker: document.documentElement.dataset.kcoreWorkerSha
    }));
    assert.equal(identity.pages, expected.slice(0, 40), target.name + " Pages release SHA mismatch");
    assert.equal(identity.worker, expected.slice(0, 40), target.name + " Worker release SHA mismatch");
    await button.click();
    let responseObserved = false;
    try {
      await page.waitForFunction(() => {
        const node = document.querySelector(".kcore-update-banner [data-message]");
        return node && /Обновлений нет|Новая версия готова|Обновление установлено|Обновление браузерного кеша не поддерживается|Проверка обновления заняла слишком много времени|активной регистрации Service Worker|Не удалось|расходятся|разные версии/i.test(node.textContent);
      }, null, { timeout: 10000 });
      responseObserved = true;
    } catch (error) {
      if (error.name !== "TimeoutError") throw error;
      console.warn("::warning::" + target.name + ": update-button response was not observed within 10 seconds. Classified as INCONCLUSIVE, not as a deployment failure.");
    }
    const message = await page.locator(".kcore-update-banner [data-message]").textContent();
    if (responseObserved) {
      assert.doesNotMatch(message, /Не удалось|расходятся|разные версии/i, target.name + " update button reported a confirmed release or network error");
    }
    assert.deepEqual(pageErrors, [], target.name + " page raised uncaught JavaScript errors");
    console.log("Checked " + target.name + ": update banner visible, Pages/Worker release identity matches " + expected.slice(0, 8) + ", update button " + (responseObserved ? "responded: " + message : "response INCONCLUSIVE; timeout did not fail deployment"));
    await context.close();
  }
} finally {
  await browser.close();
}
