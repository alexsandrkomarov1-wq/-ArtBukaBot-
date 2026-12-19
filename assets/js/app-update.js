(() => {
"use strict";
const basePath=(document.documentElement.dataset.baseurl||"").replace(/\/$/,""),pagePath=location.pathname.replace(/\/$/,"")||"/";
const isHome=pagePath==="/"||pagePath===basePath||pagePath===basePath+"/";
let reg=null,dirty=false,banner=null;
const installPath=basePath+"/install/";
const mark=value=>{dirty=!!value;document.documentElement.dataset.kcoreUnsaved=dirty?"true":"false";};
const show=()=>{
 if(!banner){
  banner=document.createElement("section");
  banner.className="kcore-update-banner";
  banner.setAttribute("role","region");
  banner.setAttribute("aria-label","Обновление и установка KOMAROVA_CORE");
  banner.innerHTML='<div class="kcore-update-copy"><strong>Обновление и установка KOMAROVA_CORE</strong><span data-message>Проверка обновления этой установки. Pages и Worker работают независимо.</span><a data-status href="'+basePath+'/updates/">Состояние версий и платформ</a></div><div class="kcore-update-actions"><button type="button" data-update>Обновить</button><a data-install href="'+installPath+'">Установка</a><button type="button" data-later>Позже</button></div>';
  document.body.append(banner);
  banner.querySelector("[data-update]").addEventListener("click",async()=>{
   const message=banner.querySelector("[data-message]"),button=banner.querySelector("[data-update]");
   button.disabled=true;
   try{
    if(!("serviceWorker"in navigator)){message.textContent="Эта установка не использует Service Worker. Обновление APK проверяется отдельно через GitHub Releases.";return;}
    if(!reg){let readyTimer;const readyRegistration=await Promise.race([navigator.serviceWorker.ready,new Promise(resolve=>{readyTimer=setTimeout(()=>resolve(null),5000);})]);clearTimeout(readyTimer);reg=readyRegistration;}
    if(!reg){message.textContent="Не найдена регистрация локального обновления. Текущая версия продолжает работать.";return;}
    if(reg.waiting&&navigator.serviceWorker.controller){if(dirty){message.textContent="Есть несохранённая работа. Сначала сохраните её.";return;}reg.waiting.postMessage({type:"KCORE_SKIP_WAITING"});message.textContent="Локальное обновление готово. Перезапускаем приложение…";return;}
    message.textContent="Проверяем обновление этой установки…";
    let found=false;
    reg.addEventListener("updatefound",()=>{found=true;const installing=reg.installing;installing?.addEventListener("statechange",()=>{if(installing.state==="installed"&&navigator.serviceWorker.controller){message.textContent="Новая версия этой установки загружена. Нажмите «Обновить» для перезапуска.";button.textContent="Обновить";button.disabled=false;}});},{once:true});
    const result=await Promise.race([reg.update().then(()=>"completed"),new Promise(resolve=>setTimeout(()=>resolve("timeout"),12000))]);
    if(result==="timeout"){message.textContent="Проверка локального обновления заняла слишком много времени. Текущая версия остаётся доступной.";return;}
    if(reg.waiting&&navigator.serviceWorker.controller){message.textContent="Новая версия готова. Нажмите «Обновить».";button.textContent="Обновить";}
    else if(!found&&!reg.installing){message.textContent="Для этой установки новых браузерных файлов нет. Проверка APK выполняется отдельно через GitHub Releases.";}
    else if(found){message.textContent="Новая версия загружается. После завершения появится кнопка перезапуска.";}
   }catch(_){message.textContent="Не удалось проверить локальное обновление. Проверьте соединение и повторите попытку.";}
   finally{button.disabled=false;}
  });
  banner.querySelector("[data-later]").addEventListener("click",()=>{banner.hidden=true;});
 }
 banner.hidden=false;
};
document.addEventListener("pointerdown",e=>{if(e.target.closest("[data-ira-art] canvas"))mark(true);});
document.addEventListener("input",e=>{if(e.target.closest("[data-ira-art]")&&e.target.matches("[data-title],[data-description],[data-category],[data-technique]"))mark(true);});
document.addEventListener("change",e=>{if(e.target.closest("[data-ira-art]")&&e.target.matches("[data-import],[data-restore-files]"))mark(true);});
document.addEventListener("click",e=>{if(e.target.closest("[data-ira-art] [data-clear]"))mark(true);if(e.target.closest("[data-ira-art] [data-save]")){const status=document.querySelector("[data-ira-art] [data-status]");if(!status||!window.MutationObserver)return;const observer=new MutationObserver(()=>{if(/^Сохранено локально:/.test(status.textContent.trim())){mark(false);observer.disconnect();}});observer.observe(status,{childList:true,subtree:true,characterData:true});setTimeout(()=>observer.disconnect(),30000);}});
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue="";}});
if("serviceWorker"in navigator){navigator.serviceWorker.addEventListener("controllerchange",()=>{if(window.__KCORE_RELOADING)return;window.__KCORE_RELOADING=true;location.reload();});window.addEventListener("focus",()=>{if(reg)reg.update().catch(()=>{});});}
window.addEventListener("load",async()=>{if(isHome)show();if(!("serviceWorker"in navigator))return;try{reg=await navigator.serviceWorker.ready;reg.addEventListener("updatefound",()=>{const installing=reg.installing;installing?.addEventListener("statechange",()=>{if(installing.state==="installed"&&navigator.serviceWorker.controller&&banner){banner.hidden=false;banner.querySelector("[data-message]").textContent="Новая версия браузерных файлов готова. Сохраните работу и нажмите «Обновить».";banner.querySelector("[data-update]").textContent="Обновить";}});});await reg.update();}catch(_){if(isHome&&banner)banner.querySelector("[data-message]").textContent="Локальная проверка обновления недоступна. Остальные функции приложения продолжают работать."; }});
})();