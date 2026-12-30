(() => {
 "use strict";
 const $=id=>document.getElementById(id);
 const panel=$("irochka-travel");
 if(!panel)return;
 const open=$("travel-open"),close=$("travel-close"),preview=$("irochka-travel-preview"),status=$("irochka-travel-status");
 const camera=$("travel-camera"),switchCamera=$("travel-switch"),front=$("travel-front"),rear=$("travel-rear"),zoom=$("travel-zoom"),zoomValue=$("travel-zoom-value"),record=$("travel-record"),photo=$("travel-photo"),pause=$("travel-pause"),stop=$("travel-stop");
 const review=$("travel-review"),reviewPlayer=$("travel-review-player"),caption=$("travel-caption"),publish=$("travel-publish"),discard=$("travel-discard"),share=$("travel-share");
 const messages=$("messages");
 let stream=null,recorder=null,chunks=[],facing="environment",zoomCaps=null,blob=null,url=null,published=false;
 const retained=[];
 const say=text=>{status.textContent=text;};
 function stopTracks(){if(stream)stream.getTracks().forEach(track=>track.stop());stream=null;preview.srcObject=null;preview.hidden=true;if(photo)photo.disabled=true;if(front)front.disabled=true;if(rear)rear.disabled=true;if(zoom)zoom.disabled=true;zoomCaps=null;}
 function showPanel(){panel.hidden=false;open.setAttribute("aria-expanded","true");}
 function hidePanel(){panel.hidden=true;open.setAttribute("aria-expanded","false");if(recorder&&recorder.state!=="inactive")recorder.stop();else stopTracks();}
 function resetReview(){blob=null;url=null;if(share)share.disabled=true;reviewPlayer.removeAttribute("src");reviewPlayer.load();review.hidden=true;published=false;publish.disabled=false;pause.textContent="Пауза";}
 async function startCamera(){
  if(!navigator.mediaDevices?.getUserMedia){say("Камера недоступна. Открой приложение в защищённом контексте.");return;}
  camera.disabled=true;say("Запрашиваю доступ к камере и микрофону…");
  try{
   let selfieStopped=false;
   try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:720}},audio:false});}
   catch(cameraError){if(!["NotReadableError","AbortError"].includes(cameraError?.name)||!window.KCIraMediaShare)throw cameraError;await window.KCIraMediaShare.stopCamera();selfieStopped=true;stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:720}},audio:false});}
   preview.srcObject=stream;preview.hidden=false;await preview.play();
   const track=stream.getVideoTracks()[0];zoomCaps=track?.getCapabilities?.().zoom||null;if(zoom){zoom.disabled=!zoomCaps;if(zoomCaps){zoom.min=String(zoomCaps.min);zoom.max=String(zoomCaps.max);zoom.step=String(zoomCaps.step||.1);zoom.value=String(track.getSettings?.().zoom||zoomCaps.min);if(zoomValue)zoomValue.textContent=zoom.value+"×";}}
   camera.disabled=true;if(photo)photo.disabled=false;switchCamera.disabled=false;if(front)front.disabled=false;if(rear)rear.disabled=false;record.disabled=!window.MediaRecorder;stop.disabled=false;
   say(selfieStopped?"Телефон не поддержал одновременную работу камер. Фронтальное окно выключено, задняя камера готова к прогулке.":"Камера и микрофон включены. Можно начинать съёмку.");
  }catch(error){stopTracks();camera.disabled=false;say(error?.name==="NotAllowedError"?"Нужно разрешить камеру и микрофон в настройках приложения.":"Не удалось включить камеру: "+(error?.message||"ошибка устройства"));}
 }
 open.addEventListener("click",showPanel);
 close.addEventListener("click",hidePanel);
 panel.addEventListener("click",event=>{if(event.target===panel)hidePanel();});
 document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!panel.hidden)hidePanel();});
 camera.addEventListener("click",startCamera);
 if(photo)photo.addEventListener("click",async()=>{if(!stream||!preview.videoWidth){say("Сначала включи камеру и дождись изображения.");return;}const canvas=document.createElement("canvas");canvas.width=preview.videoWidth;canvas.height=preview.videoHeight;canvas.getContext("2d").drawImage(preview,0,0);const imageBlob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.92));if(!imageBlob){say("Не удалось создать фотографию.");return;}const file=new File([imageBlob],"irochka-walk-photo-"+Date.now()+".jpg",{type:"image/jpeg"});if(window.KCIraMediaShare?.addToChat){window.KCIraMediaShare.addToChat(file,"Фото с прогулки");say("Фото добавлено в чат. Его можно отдельно отправить через меню «Поделиться».");}else{const objectUrl=URL.createObjectURL(imageBlob);const link=document.createElement("a");link.href=objectUrl;link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);say("Фото создано и сохранено. Модуль публикации в чат недоступен.");}});
 async function chooseCamera(mode){if(!stream||recorder&&recorder.state!=="inactive")return;facing=mode;stopTracks();camera.disabled=false;await startCamera();}
 front?.addEventListener("click",()=>chooseCamera("user"));
 rear?.addEventListener("click",()=>chooseCamera("environment"));
 zoom?.addEventListener("input",async()=>{const track=stream?.getVideoTracks?.()[0];if(!track||!zoomCaps)return;try{await track.applyConstraints({advanced:[{zoom:Number(zoom.value)}]});if(zoomValue)zoomValue.textContent=Number(zoom.value).toFixed(1)+"×";}catch(error){say("Зум не поддерживается выбранной камерой.");}});
 switchCamera.addEventListener("click",async()=>{if(!stream||recorder&&recorder.state!=="inactive")return;facing=facing==="environment"?"user":"environment";stopTracks();camera.disabled=false;await startCamera();});
 record.addEventListener("click",()=>{
  if(!stream||!window.MediaRecorder)return;resetReview();
  const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(type=>MediaRecorder.isTypeSupported(type));
  try{
   recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);chunks=[];
   recorder.addEventListener("dataavailable",event=>{if(event.data?.size)chunks.push(event.data);});
   recorder.addEventListener("stop",()=>{
    blob=new Blob(chunks,{type:recorder.mimeType||"video/webm"});chunks=[];
    url=URL.createObjectURL(blob);retained.push(url);reviewPlayer.src=url;review.hidden=false;if(share)share.disabled=false;
    stopTracks();camera.disabled=false;switchCamera.disabled=true;record.disabled=true;pause.disabled=true;stop.disabled=true;
    say("Запись готова. Просмотри ролик, затем нажми «Отправить видео…» или добавь его в чат.");
   });
   recorder.start(1000);record.disabled=true;pause.disabled=false;stop.disabled=false;switchCamera.disabled=true;
   say("Идёт запись видео со звуком.");
  }catch(error){say("Не удалось начать запись: "+(error?.message||String(error)));}
 });
 pause.addEventListener("click",()=>{if(!recorder)return;if(recorder.state==="recording"){recorder.pause();pause.textContent="Продолжить";say("Запись приостановлена.");}else if(recorder.state==="paused"){recorder.resume();pause.textContent="Пауза";say("Запись продолжается.");}});
 stop.addEventListener("click",()=>{if(recorder&&recorder.state!=="inactive"){recorder.stop();say("Собираю видеоролик…");}else{stopTracks();camera.disabled=false;switchCamera.disabled=true;if(front)front.disabled=true;if(rear)rear.disabled=true;record.disabled=true;stop.disabled=true;say("Камера выключена.");}});
 publish.addEventListener("click",()=>{
  if(!blob||!url||published||!messages)return;
  const message=document.createElement("article");message.className="msg user";
  const text=document.createElement("p");text.textContent=caption.value.trim()||"Путешествие Ирочки";
  const player=document.createElement("video");player.controls=true;player.playsInline=true;player.preload="metadata";player.src=url;
  const download=document.createElement("a");download.href=url;download.download="irochka-travel-"+new Date().toISOString().replace(/[:.]/g,"-")+".webm";download.textContent="Скачать видео";download.style.display="inline-block";download.style.marginTop=".45rem";
  message.append(text,player,download);messages.appendChild(message);messages.scrollTop=messages.scrollHeight;published=true;publish.disabled=true;say("Видео опубликовано в этой переписке на устройстве.");
 });
 if(share)share.addEventListener("click",async()=>{if(!blob)return;const ext=blob.type.includes("mp4")?"mp4":"webm";const file=new File([blob],"irochka-walk-"+new Date().toISOString().replace(/[:.]/g,"-")+"."+ext,{type:blob.type||"video/webm"});if(window.KCIraMediaShare)await window.KCIraMediaShare.shareFile(file);else say("Системная отправка пока недоступна.");});
 discard.addEventListener("click",()=>{resetReview();camera.disabled=false;say("Черновик видео удалён.");});
 window.addEventListener("pagehide",()=>{if(recorder&&recorder.state!=="inactive")recorder.stop();stopTracks();retained.forEach(value=>URL.revokeObjectURL(value));});
})();
