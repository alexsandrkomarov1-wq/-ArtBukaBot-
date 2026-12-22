(() => {
"use strict";
const basePath=(document.documentElement.dataset.baseurl||"").replace(/\/$/,"");
const pagePath=location.pathname.replace(/\/$/,"")||"/";
const isHome=pagePath==="/"||pagePath===basePath||pagePath===basePath+"/";
const installPath=basePath+"/downloads/";
const desktopUpdater=window.komarovaUpdater&&typeof window.komarovaUpdater.check==="function";
let reg=null,dirty=false,banner=null,desktopDownloaded=false,removeDesktopListener=null;
const mark=value=>{dirty=!!value;document.documentElement.dataset.kcoreUnsaved=dirty?"true":"false";};
function desktopStatus(payload){
 if(!payload||typeof payload.message!=="string"||!banner)return;
 const message=banner.querySelector("[data-message]");
 const button=banner.querySelector("[data-update]");
 message.textContent=payload.message;
 if(payload.state==="downloaded"){
  desktopDownloaded=true;
  button.disabled=false;
  button.textContent="Перезапустить и обновить";
 }else if(payload.state==="stalled"){
  desktopDownloaded=false;
  button.disabled=true;
  button.textContent="Загрузка приостановлена";
 }else if(payload.state==="not-available"){
  desktopDownloaded=false;
  button.disabled=false;
  button.textContent="Проверить снова";
 }else if(payload.state==="error"||payload.state==="idle"){
  desktopDownloaded=false;
  button.disabled=false;
  button.textContent="Повторить проверку";
 }else{
  button.disabled=true;
  button.textContent=payload.state==="downloading"?"Загрузка обновления…":"Проверяем…";
 }
}
async function checkDesktopUpdate(button,message){
 if(desktopDownloaded){
  button.disabled=true;
  button.textContent="Запускаем установку…";
  message.textContent="Обновление уже загружено. Перезапускаем приложение; локальные пользовательские данные не удаляются.";
  const result=await window.komarovaUpdater.install();
  if(!result?.ok){
   button.disabled=false;
   button.textContent="Повторить установку";
   message.textContent=result?.message||"Не удалось запустить установку. Текущая версия остаётся доступной.";
  }
  return;
 }
 button.disabled=true;
 button.textContent="Проверяем…";
 message.textContent="Windows: проверяем desktop-выпуск в GitHub Releases. Браузерный Service Worker и APK здесь не используются.";
 const result=await window.komarovaUpdater.check();
 if(!result?.ok){
  button.disabled=false;
  button.textContent="Повторить проверку";
  message.textContent=result?.message||"Не удалось проверить Windows-выпуск. Текущая версия продолжает работать.";
 }else if(result.version){
  message.textContent="Получен ответ канала Windows. Проверяем доступность установщика версии "+result.version+"…";
 }
}
async function waitForWorkerInstall(registration, timeoutMs = 20000) {
 const existing=registration.installing;
 if(!existing)return registration.waiting||null;
 return new Promise(resolve=>{
  let settled=false;
  const finish=value=>{if(settled)return;settled=true;clearTimeout(timer);existing.removeEventListener("statechange",onChange);resolve(value);};
  const onChange=()=>{if(existing.state==="installed")finish(registration.waiting||existing);else if(existing.state==="redundant")finish(null);};
  const timer=setTimeout(()=>finish(null),timeoutMs);
  existing.addEventListener("statechange",onChange);
  onChange();
 });
}
async function activateBrowserUpdate(registration,button,message){
 if(dirty){message.textContent="Есть несохранённая работа. Сохраните её перед перезапуском.";return false;}
 if(!registration.waiting)return false;
 message.textContent="Новая версия PWA установлена. Активируем её и перезапустим только браузерное приложение…";
 const changed=new Promise(resolve=>{
  const timer=setTimeout(()=>resolve(false),15000);
  navigator.serviceWorker.addEventListener("controllerchange",()=>{clearTimeout(timer);resolve(true);},{once:true});
 });
 registration.waiting.postMessage({type:"KCORE_SKIP_WAITING"});
 const activated=await changed;
 if(activated){window.__KCORE_RELOADING=true;location.reload();return true;}
 message.textContent="Новая версия подготовлена, но браузер не подтвердил переключение. Закройте и снова откройте PWA; данные приложения не очищаются.";
 button.disabled=false;
 return true;
}
async function checkBrowserUpdate(button,message){
 button.disabled=true;
 try{
  if(!("serviceWorker"in navigator)){
   message.textContent="Service Worker недоступен. Это окружение не поддерживает обновление PWA; Windows и Android обновляются отдельно.";
   return;
  }
  if(!reg){
   reg=await navigator.serviceWorker.getRegistration(basePath+"/")||await Promise.race([
    navigator.serviceWorker.ready,
    new Promise(resolve=>setTimeout(()=>resolve(null),8000))
   ]);
  }
  if(!reg){
   message.textContent="Регистрация PWA не найдена. Откройте сайт через HTTPS и повторите проверку.";
   return;
  }
  if(reg.waiting&&navigator.serviceWorker.controller){
   await activateBrowserUpdate(reg,button,message);
   return;
  }
  message.textContent="Проверяем новые файлы PWA на сервере. Windows-установщик и Android APK не затрагиваются.";
  await reg.update();
  let waiting=reg.waiting;
  if(!waiting&&reg.installing)waiting=await waitForWorkerInstall(reg,20000);
  if(!waiting&&reg.waiting)waiting=reg.waiting;
  if(waiting&&navigator.serviceWorker.controller){
   await activateBrowserUpdate(reg,button,message);
  }else if(waiting){
   message.textContent="Новая версия загружена. Перезагрузите страницу для первого запуска обновлённой PWA.";
  }else if(reg.installing){
   message.textContent="Загрузка файлов новой версии ещё выполняется. Повторите проверку через несколько секунд.";
  }else{
   message.textContent="Браузерные файлы PWA актуальны. Windows и Android проверяются отдельно.";
  }
 }catch(error){
  message.textContent="Не удалось проверить PWA: "+(error?.message||"ошибка сети")+". Текущая версия и локальные данные сохранены.";
 }finally{
  button.disabled=false;
 }
}
function show(){
 if(!banner){
  banner=document.createElement("section");
  banner.className="kcore-update-banner";
  banner.setAttribute("role","region");
  banner.setAttribute("aria-label","Обновление и установка KOMAROVA_CORE");
  banner.innerHTML='<div class="kcore-update-copy"><strong>Обновление и установка KOMAROVA_CORE</strong><span data-message></span><p class="kcore-update-rules" data-rules>Windows: отдельный desktop-релиз GitHub, установка поверх текущей программы без удаления пользовательских данных. Android: только подписанный APK из GitHub Releases, поверх прежней версии с тем же сертификатом; установку подтверждаете вы. Браузер: обновляются только файлы PWA, не Windows и не APK.</p><a data-status href="'+basePath+'/updates/">Состояние версий и платформ</a></div><div class="kcore-update-actions"><button type="button" data-update>Обновить</button><a data-install href="'+installPath+'">Загрузки Windows / APK</a><button type="button" data-later>Позже</button></div>';
  document.body.append(banner);
  const message=banner.querySelector("[data-message]");
  const button=banner.querySelector("[data-update]");
  if(desktopUpdater){
   message.textContent="Windows: отдельная проверка desktop-версии через GitHub Releases. Установка выполняется поверх текущей программы; пользовательские данные не удаляются.";
   button.textContent="Проверить Windows";
   removeDesktopListener=window.komarovaUpdater.onStatus(desktopStatus);
   button.addEventListener("click",()=>checkDesktopUpdate(button,message).catch(error=>{
    button.disabled=false;button.textContent="Повторить проверку";message.textContent=error?.message||"Ошибка проверки Windows-обновления.";
   }));
  }else{
   message.textContent="Браузер/PWA: проверка файлов сайта. Windows-установщик и Android APK проверяются и устанавливаются отдельно из GitHub Releases.";
   button.addEventListener("click",()=>checkBrowserUpdate(button,message));
  }
  banner.querySelector("[data-later]").addEventListener("click",()=>{banner.hidden=true;});
 }
 banner.hidden=false;
}
document.addEventListener("pointerdown",e=>{if(e.target.closest("[data-ira-art] canvas"))mark(true);});
document.addEventListener("input",e=>{if(e.target.closest("[data-ira-art]")&&e.target.matches("[data-title],[data-description],[data-category],[data-technique]"))mark(true);});
document.addEventListener("change",e=>{if(e.target.closest("[data-ira-art]")&&e.target.matches("[data-import],[data-restore-files]"))mark(true);});
document.addEventListener("click",e=>{if(e.target.closest("[data-ira-art] [data-clear]"))mark(true);if(e.target.closest("[data-ira-art] [data-save]")){const status=document.querySelector("[data-ira-art] [data-status]");if(!status||!window.MutationObserver)return;const observer=new MutationObserver(()=>{if(/^Сохранено локально:/.test(status.textContent.trim())){mark(false);observer.disconnect();}});observer.observe(status,{childList:true,subtree:true,characterData:true});setTimeout(()=>observer.disconnect(),30000);}});
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue="";}});
if(!desktopUpdater&&"serviceWorker"in navigator){
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(window.__KCORE_RELOADING)return;window.__KCORE_RELOADING=true;location.reload();});
 window.addEventListener("focus",()=>{if(reg)reg.update().catch(()=>{});});
}
window.addEventListener("load",async()=>{
 if(isHome)show();
 if(desktopUpdater||!("serviceWorker"in navigator))return;
 try{
  reg=await navigator.serviceWorker.ready;
  reg.addEventListener("updatefound",()=>{const installing=reg.installing;installing?.addEventListener("statechange",()=>{if(installing.state==="installed"&&navigator.serviceWorker.controller&&banner){banner.hidden=false;banner.querySelector("[data-message]").textContent="Новая версия браузерных файлов готова. Сохраните работу и нажмите «Обновить».";banner.querySelector("[data-update]").textContent="Обновить";}});});
  await reg.update();
 }catch(_){
  if(isHome&&banner)banner.querySelector("[data-message]").textContent="Локальная проверка браузерного обновления недоступна. Остальные функции приложения продолжают работать.";
 }
});
})();