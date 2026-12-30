(() => {
 "use strict";
 const roots=[...document.querySelectorAll("[data-chat-media]")];
 if(!roots.length)return;
 const active=new Set(), cameraPermissionRequests=new Map();
 let cameraPermissionSequence=0;
 const messageRoot=document.querySelector("#assistant-answer")||document.querySelector("#messages");
 const addMessage=(file,caption)=>{
  if(!messageRoot)return;
  if(file?.type?.startsWith("image/")&&window.KCIraVision)window.KCIraVision.attach(file);
  const item=document.createElement("article");
  item.className=document.querySelector("#assistant-answer")?"assistant-message user":"msg user";
  const label=document.createElement("p");label.textContent=caption||file.name||"Медиафайл";
  const url=URL.createObjectURL(file);
  const media=file.type.startsWith("video/")?document.createElement("video"):document.createElement("img");
  media.src=url;
  if(media.tagName==="VIDEO"){media.controls=true;media.playsInline=true;media.preload="metadata";}
  else{media.alt=label.textContent;media.loading="lazy";}
  media.style.cssText="display:block;max-width:min(100%,560px);max-height:55vh;border-radius:12px;object-fit:contain";
  const share=document.createElement("button");share.type="button";share.className="assistant-chip";share.textContent="Поделиться…";
  share.addEventListener("click",()=>shareFile(file));
  item.append(label,media,share);messageRoot.append(item);messageRoot.scrollTop=messageRoot.scrollHeight;
 };
 async function shareFile(file){
  try{
   if(window.IraAppBridge?.shareMedia&&file.size>26_000_000){alert("Файл больше 26 МБ. Сократи видео или выбери файл меньшего размера.");return;}
   if(window.IraAppBridge?.shareMedia&&file.size<=26_000_000){
    const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||""));reader.onerror=()=>reject(reader.error||new Error("Не удалось прочитать файл"));reader.readAsDataURL(file);});
    const base64=dataUrl.slice(dataUrl.indexOf(",")+1);
    if(window.IraAppBridge.shareMedia(base64,file.type||"application/octet-stream",file.name||"irochka-media"))return;
   }
   if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){await navigator.share({files:[file],title:"Фото и видео",text:"Медиа из KOMAROVA_CORE"});}
   else{const url=URL.createObjectURL(file),a=document.createElement("a");a.href=url;a.download=file.name||"komarova-media";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);alert("Системная отправка недоступна. Файл сохранён.");}
  }catch(error){if(error?.name!=="AbortError")alert("Не удалось открыть меню отправки: "+(error?.message||String(error)));}
 }
 function addToChat(file,caption){ addMessage(file,caption); }
 function requestCameraPermission(){
  if(!window.IraAppBridge?.requestCameraPermission)return Promise.resolve(true);
  return new Promise((resolve,reject)=>{
   const id="ira-camera-"+Date.now()+"-"+(++cameraPermissionSequence);
   const timer=setTimeout(()=>{cameraPermissionRequests.delete(id);reject(new Error("Android не ответил на запрос разрешения камеры."));},45000);
   cameraPermissionRequests.set(id,{resolve:value=>{clearTimeout(timer);resolve(value);},reject});
   try{window.IraAppBridge.requestCameraPermission(id);}catch(error){clearTimeout(timer);cameraPermissionRequests.delete(id);reject(error);}
  });
 }
 roots.forEach(root=>{
  const video=root.querySelector("[data-chat-selfie-preview]");
  const toggle=root.querySelector("[data-chat-selfie-toggle]");
  const snap=root.querySelector("[data-chat-selfie-snap]");
  const picker=root.querySelector("[data-chat-media-picker]");
  const upload=root.querySelector("[data-chat-media-upload]");
  const switchCamera=root.querySelector("[data-chat-camera-switch]");
  const zoom=root.querySelector("[data-chat-camera-zoom]");
  const zoomLabel=root.querySelector("[data-chat-camera-zoom-value]");
  const status=root.querySelector("[data-chat-camera-status]");
  let stream=null,facing="user",zoomCapability=null;
  const setStatus=(message)=>{if(status)status.textContent=message;};
  async function stop(){
   if(stream)stream.getTracks().forEach(track=>track.stop());
   stream=null;video.srcObject=null;video.hidden=true;toggle.textContent="Включить камеру";
   snap.disabled=true;if(switchCamera)switchCamera.disabled=true;if(zoom)zoom.disabled=true;
   active.delete(root);setStatus("Камера выключена.");
  }
  async function start(){
   if(!navigator.mediaDevices?.getUserMedia)throw new Error("WebView не предоставляет getUserMedia. Проверь обновление Android System WebView.");
   const granted=await requestCameraPermission();
   if(!granted)throw new Error("Android не разрешил доступ к камере. Открой настройки Ирочки → Разрешения → Камера и разреши доступ.");
   stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing==="user"?"user":"environment"},width:{ideal:1280},height:{ideal:720}}});
   const track=stream.getVideoTracks()[0],caps=track?.getCapabilities?.()||{};
   zoomCapability=caps.zoom?{min:caps.zoom.min??1,max:caps.zoom.max??1,step:caps.zoom.step??0.1}:null;
   video.srcObject=stream;video.hidden=false;await video.play();
   toggle.textContent="Выключить камеру";snap.disabled=false;
   if(switchCamera)switchCamera.disabled=false;
   if(zoom){zoom.disabled=!zoomCapability;zoom.min=String(zoomCapability?.min??1);zoom.max=String(zoomCapability?.max??1);zoom.step=String(zoomCapability?.step??0.1);zoom.value=String(zoomCapability?.min??1);}
   if(zoomLabel)zoomLabel.textContent=zoomCapability?"1×":"Зум недоступен для этой камеры";
   active.add(root);setStatus(facing==="user"?"Фронтальная камера подключена.":"Основная камера подключена.");
  }
  toggle.addEventListener("click",async()=>{
   if(stream){await stop();return;}
   toggle.disabled=true;setStatus("Запрашиваю разрешение Android и подключаю камеру…");
   try{await start();}catch(error){await stop();setStatus(error?.message||String(error));alert("Камера Ирочки: "+(error?.message||String(error)));}
   finally{toggle.disabled=false;}
  });
  switchCamera?.addEventListener("click",async()=>{
   if(!stream)return;
   const next=facing==="user"?"environment":"user";
   await stop();facing=next;toggle.disabled=true;
   try{await start();}catch(error){facing=next==="user"?"environment":"user";setStatus("Не удалось переключить камеру: "+(error?.message||String(error)));alert("Не удалось переключить камеру: "+(error?.message||String(error)));}
   finally{toggle.disabled=false;}
  });
  zoom?.addEventListener("input",async()=>{
   const track=stream?.getVideoTracks?.()[0];if(!track||!zoomCapability)return;
   const value=Number(zoom.value);
   try{await track.applyConstraints({advanced:[{zoom:value}]});if(zoomLabel)zoomLabel.textContent=value.toFixed(1)+"×";}
   catch(error){setStatus("Зум не поддерживается текущим модулем камеры: "+(error?.message||String(error)));}
  });
  snap.addEventListener("click",async()=>{
   if(!stream||!video.videoWidth)return;
   const canvas=document.createElement("canvas");canvas.width=video.videoWidth;canvas.height=video.videoHeight;
   const ctx=canvas.getContext("2d");if(facing==="user"){ctx.translate(canvas.width,0);ctx.scale(-1,1);}ctx.drawImage(video,0,0);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.9));if(!blob)return;
   const file=new File([blob],"irochka-photo-"+Date.now()+".jpg",{type:"image/jpeg"});
   addMessage(file,facing==="user"?"Фото с фронтальной камеры":"Фото с основной камеры");
   setStatus("Фото добавлено в диалог. Для отправки нажми «Поделиться…».");
  });
  picker.addEventListener("click",()=>upload.click());
  upload.addEventListener("change",()=>{[...(upload.files||[])].forEach(file=>addMessage(file,file.name));upload.value="";});
  root.querySelector("[data-chat-media-close]")?.addEventListener("click",stop);
  window.addEventListener("pagehide",stop);
 });
 async function stopCamera(){for(const root of [...active]){const video=root.querySelector("[data-chat-selfie-preview]");if(video){video.srcObject?.getTracks?.().forEach(track=>track.stop());video.srcObject=null;video.hidden=true;root.querySelector("[data-chat-selfie-toggle]").textContent="Включить камеру";root.querySelector("[data-chat-selfie-snap]").disabled=true;}active.delete(root);}}
 document.getElementById("ira-travel-close")?.addEventListener("click",stopCamera);
 document.getElementById("travel-close")?.addEventListener("click",stopCamera);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stopCamera();});
 window.KCIraMediaShare={
  resolveCameraPermission(id,granted){const pending=cameraPermissionRequests.get(String(id));if(!pending)return;cameraPermissionRequests.delete(String(id));pending.resolve(Boolean(granted));},
  shareFile,stopCamera,addToChat
 };
})();