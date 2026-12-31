(() => {
"use strict";
const API="https://artbukabot.alexsandr-komarov1.workers.dev";
const $=id=>document.getElementById(id);
let config=null,idToken="",gisLoading=null;
function status(message,state="info"){const node=$("ira-ai-mode-status");if(node){node.textContent=message;node.dataset.state=state;}}
async function loadConfig(){
 try{
  const response=await fetch(API+"/api/ai/config",{cache:"no-store"});
  config=await response.json();if(!response.ok)throw new Error(config.error||"Worker AI config unavailable");
  const button=$("ira-ai-google-signin");if(button)button.hidden=!config.googleSignInAvailable;
  const diagnosticsKnown=typeof config.workersAiBindingAvailable==="boolean"&&typeof config.ownerAllowlistConfigured==="boolean"&&typeof config.googleOAuthConfigured==="boolean";const missing=[];if(diagnosticsKnown&&config.provider==="cloudflare-workers-ai"&&!config.workersAiBindingAvailable)missing.push("Workers AI binding");if(diagnosticsKnown&&!config.ownerAllowlistConfigured)missing.push("список разрешённых Google email");if(diagnosticsKnown&&!config.googleOAuthConfigured)missing.push("Google OAuth client");const billingNote=config.mayIncurCharges?" В цепочке есть платные API-провайдеры: запросы могут списывать средства.":" Платные API-провайдеры не настроены.";status(config.configured?"Интернет-режим: "+config.provider+" / "+config.model+". Нужны Google-вход и отдельное согласие для каждого сообщения."+billingNote:diagnosticsKnown?"Интернет-режим не включён: "+(missing.join(", ")||"серверная конфигурация провайдера")+".":"Интернет-режим не включён: сервер не передал диагностические признаки конфигурации.",config.configured?"info":"warning");
 }catch(error){config={configured:false,googleSignInAvailable:false};const selectedMode=$("ira-ai-mode")?.value||"auto";const message="Интернет-режим недоступен: Worker не ответил ("+error.message+"). Локальная модель на этом компьютере проверяется отдельно.";status(selectedMode==="local"||selectedMode==="pocketpal"?"Облачный резерв недоступен. "+message:"Облачный резерв недоступен. Для работы без интернета выберите «Локально · этот компьютер». "+message,selectedMode==="local"||selectedMode==="pocketpal"?"info":"warning");}
}
function loadGIS(){
 if(window.google?.accounts?.id)return Promise.resolve();
 if(gisLoading)return gisLoading;
 gisLoading=new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.async=true;s.defer=true;s.onload=resolve;s.onerror=()=>reject(new Error("Не удалось загрузить Google Sign-In."));document.head.appendChild(s);});
 return gisLoading;
}
async function startSignIn(){
 if(!config?.googleSignInAvailable||!config.clientId){status("Google-вход для интернет-режима не настроен.","warning");return;}
 try{
  await loadGIS();const host=$("ira-ai-google-button");if(!host)return;host.replaceChildren();
  google.accounts.id.initialize({client_id:config.clientId,callback:r=>{idToken=r?.credential||"";status(idToken?"Google-вход выполнен. Токен хранится только в памяти этой вкладки.":"Не удалось получить Google-токен.",idToken?"success":"warning");},auto_select:false,cancel_on_tap_outside:true});
  google.accounts.id.renderButton(host,{theme:"outline",size:"large",text:"signin_with",shape:"pill",locale:window.KC_LOCALE?.code||"ru"});
  status("Нажмите кнопку Google для входа в разрешённую учётную запись.");
 }catch(e){status(e.message,"warning");}
}
async function cloud(prompt){
 if(!config?.configured)throw new Error("Интернет-режим не настроен на Worker: нужны параметры провайдера и разрешённая учётная запись.");
 const consent=$("ira-ai-cloud-consent");
 if(!consent?.checked)throw new Error("Облачная отправка запрещена без явного согласия для этого сообщения.");
 consent.checked=false;
 if(!idToken)throw new Error("Сначала выполните вход через Google.");
 const response=await fetch(API+"/api/ai/chat",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+idToken},body:JSON.stringify({prompt}),cache:"no-store"});
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.ok)throw new Error(result.error||"AI Worker вернул HTTP "+response.status);
 return result;
}
async function ask(prompt,localRequest,pocketpalRequest,terminalRequest,localCoreRequest){
 const mode=$("ira-ai-mode")?.value||"auto";
 if(mode==="terminal"){if(typeof terminalRequest!=="function")throw new Error("Терминальный движок доступен только в основном помощнике.");status("Терминальный движок: проверяю 127.0.0.1:8766…");return terminalRequest();}
 if(mode==="local"&&typeof localCoreRequest==="function"){status("Встроенный локальный ИИ: проверяю движок…");return localCoreRequest();}
 if(mode==="pocketpal"){
  if(typeof pocketpalRequest!=="function")throw new Error("Подключение PocketPal доступно только на странице Ирочки.");
  status("PocketPal: проверяю локальный API на этом устройстве…");
  const result=await pocketpalRequest();
  status("PocketPal подключён · "+(result.model||"локальная модель")+" · запрос обработан на устройстве.","success");
  return result;
 }
 if(mode==="local"){status("Локальный режим. Облачная отправка отключена.","success");return localRequest();}
 if(mode==="browser"||mode==="internet"){status("Облачный ИИ: "+(config?.provider||"серверный провайдер")+" · отправляется только текущее сообщение. "+(config?.mayIncurCharges?"Возможна платная тарификация.":"Платные API-провайдеры не настроены."),"warning");return cloud(prompt).then(result=>{status("Интернет: "+result.provider+" / "+result.model+" · ответ получен.","success");return result;});}
 try{status("Авто: проверяю локальную модель…");const result=await localRequest();status("Ответ получен локально. Ничего не отправлялось в интернет.","success");return result;}
 catch(localError){
  if(!$("ira-ai-cloud-consent")?.checked){status("Локальная модель недоступна. Автопереход запрещён без согласия.","warning");throw new Error((localError?.message||"Локальная модель недоступна.")+" Облачный резерв не использован: согласие не дано.");}
  status("Локальная модель недоступна. Проверяю интернет-резерв…","warning");
  try{const result=await cloud(prompt);status("Интернет-резерв: "+result.provider+" / "+result.model+" · отправлено только текущее сообщение.","success");return result;}
  catch(e){throw new Error((localError?.message||"Локальная модель недоступна.")+" Интернет-режим: "+e.message);}
 }
}
function init(){
 const select=$("ira-ai-mode");if(!select||select.dataset.ready)return;select.dataset.ready="1";
 const pocketpalSettings=$("ira-pocketpal-settings");
 const firnSettings=$("ira-firn-settings");
 const syncProviderUi=()=>{if(pocketpalSettings)pocketpalSettings.hidden=select.value!=="pocketpal";if(firnSettings)firnSettings.hidden=select.value!=="firn";};
 syncProviderUi();
 select.addEventListener("change",()=>{const v=select.value;syncProviderUi();status(v==="local"?"Локальный режим: облако выключено.":v==="pocketpal"?"PocketPal: только локальный API на этом устройстве; интернет-резерв не используется.":v==="firn"?"Firn: локальная модель и HTTPS-сервер на телефоне; интернет-резерв отключён.":v==="internet"?"Интернет-режим: нужен Google-вход и согласие на каждое сообщение.":"Авто: на Android сначала сохранённое сопряжение Firn, затем локальный API PocketPal; на ПК локальный runtime. Облако только с согласием.");});
 $("ira-ai-google-signin")?.addEventListener("click",startSignIn);
 $("ira-ai-cloud-consent")?.addEventListener("change",e=>{if(e.target.checked)status("Согласие относится к облачной отправке текущего сообщения. История не отправляется.","warning");});
 loadConfig();
}
async function browserChat(prompt){
 if(!config?.configured)await loadConfig();
 const freeOnly=Array.isArray(config?.providers)&&config.providers.length===1&&config.providers[0]?.provider==="cloudflare-workers-ai"&&!config.mayIncurCharges;
 if(!config?.configured||!freeOnly)throw new Error("Бесплатный браузерный ИИ не настроен: требуется только Cloudflare Workers AI на бесплатной квоте. Платные провайдеры заблокированы.");
 return cloud(String(prompt||"").trim());
}
window.KCIraAI={ask,browserChat,refreshConfig:loadConfig,signIn:startSignIn};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();