(() => {
 "use strict";
 const roots=[...document.querySelectorAll("[data-chat-media]")];
 if(!roots.length)return;
 const active=new Set();
 const messageRoot=document.querySelector("#assistant-answer")||document.querySelector("#messages");
 const addMessage=(file,caption)=>{
  if(!messageRoot)return;
  if(file?.type?.startsWith("image/")&&window.KCIraVision){window.KCIraVision.attach(file);}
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
   if(window.IraAppBridge&&typeof window.IraAppBridge.shareMedia==="function"&&file.size>26_000_000){alert("Файл больше 26 МБ. Для отправки через приложение сократи видео или выбери файл меньшего размера.");return;}
   if(window.IraAppBridge&&typeof window.IraAppBridge.shareMedia==="function"&&file.size<=26_000_000){
    const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||""));reader.onerror=()=>reject(reader.error||new Error("Не удалось прочитать файл"));reader.readAsDataURL(file);});
    const base64=dataUrl.slice(dataUrl.indexOf(",")+1);
    if(window.IraAppBridge.shareMedia(base64,file.type||"application/octet-stream",file.name||"irochka-media"))return;
   }
   if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){
    await navigator.share({files:[file],title:"Фото и видео",text:"Медиа из KOMAROVA_CORE"});
   }else{
    const url=URL.createObjectURL(file),a=document.createElement("a");a.href=url;a.download=file.name||"komarova-media";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
    alert("Системная отправка файлов недоступна в этом браузере. Файл сохранён. Его можно прикрепить в нужной соцсети.");
   }
  }catch(error){if(error?.name!=="AbortError")alert("Не удалось открыть меню отправки: "+(error?.message||String(error)));}
 }
 roots.forEach(root=>{
  const video=root.querySelector("[data-chat-selfie-preview]");
  const toggle=root.querySelector("[data-chat-selfie-toggle]");
  const snap=root.querySelector("[data-chat-selfie-snap]");
  const picker=root.querySelector("[data-chat-media-picker]");
  const upload=root.querySelector("[data-chat-media-upload]");
  let stream=null;
  async function stop(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;video.hidden=true;toggle.textContent="Включить камеру";snap.disabled=true;active.delete(root);}
  toggle.addEventListener("click",async()=>{
   if(stream){await stop();return;}
   if(!navigator.mediaDevices?.getUserMedia){alert("Камера доступна только в защищённом контексте HTTPS и при поддержке браузера.");return;}
   try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"user"},width:{ideal:640},height:{ideal:640}},audio:false});
    video.srcObject=stream;video.hidden=false;await video.play();toggle.textContent="Выключить камеру";snap.disabled=false;active.add(root);
   }catch(error){alert("Не удалось включить фронтальную камеру: "+(error?.message||String(error)));}
  });
  snap.addEventListener("click",async()=>{
   if(!stream||!video.videoWidth)return;
   const canvas=document.createElement("canvas");canvas.width=video.videoWidth;canvas.height=video.videoHeight;
   const ctx=canvas.getContext("2d");ctx.translate(canvas.width,0);ctx.scale(-1,1);ctx.drawImage(video,0,0);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.9));if(!blob)return;
   const file=new File([blob],"irochka-selfie-"+Date.now()+".jpg",{type:"image/jpeg"});
   addMessage(file,"Фото с фронтальной камеры");await shareFile(file);
  });
  picker.addEventListener("click",()=>upload.click());
  upload.addEventListener("change",()=>{
   const files=[...(upload.files||[])];files.forEach(file=>addMessage(file,file.name));upload.value="";
  });
  root.querySelector("[data-chat-media-close]")?.addEventListener("click",stop);
  window.addEventListener("pagehide",stop);
 });
 function shareFromTravel(button,blob,type){
  if(!blob)return;
  const ext=type==="video"?(blob.type.includes("mp4")?"mp4":"webm"):"jpg";
  const file=new File([blob],"irochka-walk-"+new Date().toISOString().replace(/[:.]/g,"-")+"."+ext,{type:blob.type||"application/octet-stream"});
  shareFile(file);
 }
 function addToChat(file,caption){addMessage(file,caption);}
 async function stopCamera(){for(const root of [...active]){const video=root.querySelector("[data-chat-selfie-preview]");if(video){video.srcObject?.getTracks?.().forEach(track=>track.stop());video.srcObject=null;video.hidden=true;root.querySelector("[data-chat-selfie-toggle]").textContent="Включить камеру";root.querySelector("[data-chat-selfie-snap]").disabled=true;}active.delete(root);}}
 document.getElementById("ira-travel-close")?.addEventListener("click",stopCamera);
 document.getElementById("travel-close")?.addEventListener("click",stopCamera);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stopCamera();});
 window.KCIraMediaShare={shareFile,stopCamera,addToChat};
})();