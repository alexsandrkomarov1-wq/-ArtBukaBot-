(() => {
"use strict";
if (!("serviceWorker" in navigator)) return;
let reg = null, dirty = false, banner = null, updateFound = false;
const basePath = (document.documentElement.dataset.baseurl || "").replace(/\/$/, "");
const pagePath = location.pathname.replace(/\/$/, "") || "/";
const isHome = pagePath === "/" || pagePath === basePath || pagePath === basePath + "/";
const mark = value => { dirty = !!value; document.documentElement.dataset.kcoreUnsaved = dirty ? "true" : "false"; };
const installPath = basePath + "/install/";
const show = () => {
 if (!banner) {
  banner = document.createElement("section");
  banner.className = "kcore-update-banner";
  banner.setAttribute("role","region");
  banner.setAttribute("aria-label","Обновление и установка KOMAROVA_CORE");
  banner.innerHTML = '<div class="kcore-update-copy"><strong>Обновление и установка KOMAROVA_CORE</strong><span data-message>Проверьте обновления или установите приложение на устройство.</span></div><div class="kcore-update-actions"><button type="button" data-update>Проверить обновления</button><a data-install href="' + installPath + '">Установка</a><button type="button" data-later>Позже</button></div>';
  document.body.append(banner);
  banner.querySelector("[data-update]").addEventListener("click", async () => {
   const message = banner.querySelector("[data-message]");
   const button = banner.querySelector("[data-update]");
   if (reg?.waiting && navigator.serviceWorker.controller) {
    if (dirty) { message.textContent = "Есть несохранённая работа. Сначала сохраните её, обновление не будет прерывать работу."; return; }
    reg.waiting.postMessage({type:"KCORE_SKIP_WAITING"});
    button.disabled = true;
    message.textContent = "Устанавливаем обновление…";
    return;
   }
   button.disabled = true;
   message.textContent = "Проверяем наличие новой версии…";
   try {
    if (!reg) reg = await navigator.serviceWorker.ready;
    updateFound = false;
    const onFound = () => {
     updateFound = true;
     const installing = reg.installing;
     installing?.addEventListener("statechange", () => {
      if (installing.state === "installed" && navigator.serviceWorker.controller) {
       message.textContent = "Новая версия готова. Нажмите «Обновить» для безопасного перезапуска.";
       button.textContent = "Обновить";
       button.disabled = false;
      }
     });
    };
    reg.addEventListener("updatefound", onFound, {once:true});
    await reg.update();
    if (reg.waiting && navigator.serviceWorker.controller) {
     message.textContent = "Новая версия готова. Нажмите «Обновить» для безопасного перезапуска.";
     button.textContent = "Обновить";
    } else if (!updateFound && !reg.installing) {
     message.textContent = "Обновлений нет. Сейчас используется последняя доступная версия.";
    } else if (updateFound) {
     message.textContent = "Новая версия загружается. Меню сообщит, когда обновление будет готово.";
    }
   } catch (_) {
    message.textContent = "Не удалось проверить обновления. Проверьте подключение и повторите попытку.";
   } finally {
    button.disabled = false;
   }
  });
  banner.querySelector("[data-later]").addEventListener("click", () => { banner.hidden = true; });
 }
 banner.hidden = false;
 if (reg?.waiting && navigator.serviceWorker.controller) {
  banner.querySelector("[data-message]").textContent = "Доступна новая версия. Сохраните работу и обновите приложение.";
  banner.querySelector("[data-update]").textContent = "Обновить";
 }
};
const check = () => {
 if (reg?.waiting && navigator.serviceWorker.controller) {
  if (banner) {
   banner.hidden = false;
   banner.querySelector("[data-message]").textContent = "Доступна новая версия. Сохраните работу и обновите приложение.";
   banner.querySelector("[data-update]").textContent = "Обновить";
  } else show();
 }
};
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
  if (isHome) show();
  check();
  reg.addEventListener("updatefound", () => {
   const installing = reg.installing;
   installing?.addEventListener("statechange", () => { if (installing.state === "installed" && navigator.serviceWorker.controller) check(); });
  });
  await reg.update();
  check();
 } catch (_) {
  if (isHome) show();
 }
});
})();
