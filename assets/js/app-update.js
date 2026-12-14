(() => {
"use strict";
if (!("serviceWorker" in navigator)) return;
let reg = null, dirty = false, banner = null;
const mark = value => { dirty = !!value; document.documentElement.dataset.kcoreUnsaved = dirty ? "true" : "false"; };
const show = () => {
 if (!banner) {
  banner = document.createElement("section");
  banner.className = "kcore-update-banner";
  banner.setAttribute("role","status");
  banner.setAttribute("aria-live","polite");
  banner.innerHTML = '<div class="kcore-update-copy"><strong>Доступно обновление KOMAROVA_CORE</strong><span data-message>Новая версия готова. Сохраните работу перед обновлением.</span></div><div class="kcore-update-actions"><button type="button" data-update>Обновить</button><button type="button" data-later>Позже</button></div>';
  document.body.append(banner);
  banner.querySelector("[data-update]").addEventListener("click", () => {
   if (dirty) { banner.querySelector("[data-message]").textContent = "Сначала сохраните рисунок. Обновление отложено, текущая работа не будет прервана."; document.querySelector("[data-ira-art]")?.scrollIntoView({behavior:"smooth",block:"center"}); return; }
   reg?.waiting?.postMessage({type:"KCORE_SKIP_WAITING"});
  });
  banner.querySelector("[data-later]").addEventListener("click", () => { banner.hidden = true; });
 }
 banner.hidden = false;
 banner.querySelector("[data-message]").textContent = dirty ? "Есть несохранённая работа. Сначала сохраните её." : "Новая версия готова. Обновите приложение после завершения работы.";
};
const check = () => { if (reg?.waiting && navigator.serviceWorker.controller) show(); };
document.addEventListener("pointerdown", e => { if (e.target.closest("[data-ira-art] canvas")) mark(true); });
document.addEventListener("input", e => { if (e.target.closest("[data-ira-art]") && e.target.matches("[data-title],[data-description],[data-category],[data-technique]")) mark(true); });
document.addEventListener("change", e => { if (e.target.closest("[data-ira-art]") && e.target.matches("[data-import],[data-restore-files]")) mark(true); });
document.addEventListener("click", e => {
 if (e.target.closest("[data-ira-art] [data-clear]")) mark(true);
 if (e.target.closest("[data-ira-art] [data-save]")) {
  const status = document.querySelector("[data-ira-art] [data-status]");
  if (!status || !window.MutationObserver) return;
  const observer = new MutationObserver(() => {
   if (/^Сохранено локально:/.test(status.textContent.trim())) { mark(false); observer.disconnect(); check(); }
  });
  observer.observe(status,{childList:true,subtree:true,characterData:true});
  setTimeout(()=>observer.disconnect(),30000);
 }
});
window.addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
navigator.serviceWorker.addEventListener("controllerchange", () => { if (window.__KCORE_RELOADING) return; window.__KCORE_RELOADING = true; location.reload(); });
window.addEventListener("focus", () => reg?.update().catch(()=>{}));
window.addEventListener("load", async () => {
 try {
  reg = await navigator.serviceWorker.ready;
  check();
  reg.addEventListener("updatefound", () => {
   const installing = reg.installing;
   installing?.addEventListener("statechange", () => { if (installing.state === "installed" && navigator.serviceWorker.controller) check(); });
  });
  await reg.update();
  check();
 } catch (_) {}
});
})();