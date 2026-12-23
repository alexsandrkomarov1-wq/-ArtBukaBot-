(() => {
"use strict";
const root=document.querySelector("[data-tv-player]");
if(!root)return;
const applyDeviceMediaProfile=()=>{const preference=window.KomCoreDeviceProfile?.getVideoPreference?.();if(video&&preference)video.preload=preference.preload;};
applyDeviceMediaProfile();window.addEventListener("kcore:device-profile-change",applyDeviceMediaProfile);
const $=(id)=>document.getElementById(id);
const video=$("kc-tv-video"),empty=$("kc-tv-empty"),status=$("kc-tv-status"),list=$("kc-tv-playlist"),count=$("kc-tv-count");
const controls={previous:$("kc-tv-previous"),play:$("kc-tv-play"),stop:$("kc-tv-stop"),back:$("kc-tv-back-10"),forward:$("kc-tv-forward-10"),volumeDown:$("kc-tv-volume-down"),volumeUp:$("kc-tv-volume-up"),fullscreen:$("kc-tv-fullscreen"),next:$("kc-tv-next")};
let queue=[],current=-1,currentUrl=null;
const isVideo=(file)=>file&&((file.type||"").startsWith("video/")||/\.(mp4|m4v|webm|mov|ogv|3gp|mpeg|mpg)$/i.test(file.name||""));
const formatSize=(bytes)=>bytes<1048576?Math.round(bytes/1024)+" КБ":(bytes/1048576).toFixed(1)+" МБ";
const say=(message)=>{status.textContent=message;};
const release=()=>{if(currentUrl){URL.revokeObjectURL(currentUrl);currentUrl=null;}};
const enable=(value)=>Object.values(controls).forEach((button)=>{button.disabled=!value;});
const render=()=>{
list.replaceChildren();
count.textContent=queue.length+" "+(queue.length===1?"ролик":queue.length<5?"ролика":"роликов");
if(!queue.length){const item=document.createElement("li");item.className="kc-tv-playlist-empty";item.textContent="Список пока пуст. Откройте видео с устройства.";list.append(item);return;}
queue.forEach((item,index)=>{const row=document.createElement("li"),button=document.createElement("button"),name=document.createElement("strong"),meta=document.createElement("small");button.type="button";button.setAttribute("aria-current",String(index===current));name.textContent=item.name;meta.textContent=" · "+formatSize(item.size||0)+(item.album?" · "+item.album:"");button.append(name,meta);button.addEventListener("click",()=>select(index));row.append(button);list.append(row);});
};
const select=(index)=>{
if(!queue.length)return;
current=(index+queue.length)%queue.length;
const item=queue[current];
video.pause();release();currentUrl=URL.createObjectURL(item.blob);video.src=currentUrl;video.load();empty.hidden=true;enable(true);controls.play.textContent="▶ Смотреть";say("Выбрано: "+item.name+". Нажмите «Смотреть», чтобы начать воспроизведение.");render();
};
const play=()=>{if(current<0){say("Сначала выберите видео из списка.");return;}video.play().then(()=>{controls.play.textContent="Ⅱ Пауза";say("Воспроизводится: "+queue[current].name);}).catch(()=>say("Браузер не смог начать воспроизведение. Нажмите ▶ на самом видео или проверьте формат файла."));};
const addFiles=(files)=>{
const incoming=Array.from(files||[]).filter(isVideo);
if(!incoming.length){say("В выбранном месте не найдено поддерживаемых видеофайлов.");return;}
incoming.forEach((file)=>{const duplicate=queue.some((item)=>item.blob===file||item.name===file.name&&item.size===file.size&&item.lastModified===file.lastModified);if(!duplicate)queue.push({name:file.name,size:file.size,blob:file,album:"С устройства"});});
render();if(current<0&&queue.length)select(0);say("Добавлено видео: "+incoming.length+". Всего в очереди: "+queue.length+". Файлы не загружались в интернет.");
};
const loadSaved=()=>{
if(!("indexedDB" in window)){say("Это устройство не поддерживает локальную библиотеку браузера.");return;}
const request=indexedDB.open("komarova-core-photo-vault",1);
request.onerror=()=>say("Не удалось открыть локальные подборки на этом устройстве.");
request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("items"))request.result.createObjectStore("items",{keyPath:"id"});};
request.onsuccess=()=>{
const db=request.result;
if(!db.objectStoreNames.contains("items")){db.close();say("Сохранённых видео пока нет в локальной библиотеке этого браузера.");return;}
const tx=db.transaction("items","readonly"),get=tx.objectStore("items").getAll();
get.onsuccess=()=>{
const saved=(get.result||[]).filter((item)=>isVideo({name:item.fileName,type:item.mimeType})).map((item)=>({name:item.fileName,size:item.size||item.blob.size,blob:item.blob,album:item.album||"Сохранённая подборка"}));
db.close();
if(!saved.length){say("В локальных подборках этого браузера пока нет видео. Откройте файлы с устройства.");return;}
saved.forEach((item)=>{if(!queue.some((entry)=>entry.name===item.name&&entry.size===item.size))queue.push(item);});
render();if(current<0)select(0);say("Загружено сохранённых видео: "+saved.length+". Они остаются в локальной библиотеке этого устройства.");
};
get.onerror=()=>{db.close();say("Не удалось прочитать сохранённые видео.");};
};
};
$("kc-tv-files").addEventListener("change",(event)=>{addFiles(event.target.files);event.target.value="";});
$("kc-tv-folder").addEventListener("change",(event)=>{addFiles(event.target.files);event.target.value="";});
$("kc-tv-load-saved").addEventListener("click",loadSaved);
controls.play.addEventListener("click",()=>video.paused?play():(video.pause(),controls.play.textContent="▶ Смотреть",say("Пауза.")));
controls.stop.addEventListener("click",()=>{video.pause();try{video.currentTime=0;}catch(error){}controls.play.textContent="▶ Смотреть";say("Видео остановлено и возвращено к началу.");});
controls.previous.addEventListener("click",()=>select(current-1));
controls.next.addEventListener("click",()=>select(current+1));
controls.back.addEventListener("click",()=>{video.currentTime=Math.max(0,video.currentTime-10);});
controls.forward.addEventListener("click",()=>{if(Number.isFinite(video.duration))video.currentTime=Math.min(video.duration,video.currentTime+10);});
controls.volumeDown.addEventListener("click",()=>{video.muted=false;video.volume=Math.max(0,video.volume-.1);say("Громкость: "+Math.round(video.volume*100)+"%.");});
controls.volumeUp.addEventListener("click",()=>{video.muted=false;video.volume=Math.min(1,video.volume+.1);say("Громкость: "+Math.round(video.volume*100)+"%.");});
controls.fullscreen.addEventListener("click",()=>{const target=$(".kc-tv-screen");if(document.fullscreenElement)document.exitFullscreen?.();else if(target.requestFullscreen)target.requestFullscreen().catch(()=>say("Полноэкранный режим не поддерживается этим браузером."));else say("Полноэкранный режим не поддерживается этим браузером.");});
video.addEventListener("play",()=>{controls.play.textContent="Ⅱ Пауза";});
video.addEventListener("pause",()=>{controls.play.textContent="▶ Смотреть";});
video.addEventListener("ended",()=>{if(current<queue.length-1)select(current+1);else say("Видео завершено. Это последний ролик в очереди.");});
video.addEventListener("error",()=>{if(current>=0)say("Не удалось воспроизвести этот файл. Возможно, телевизор не поддерживает его видеокодек. Попробуйте MP4 с H.264/AAC.");});
video.addEventListener("loadedmetadata",()=>{if(current>=0)say("Готово к просмотру: "+queue[current].name+". Длительность: "+(Number.isFinite(video.duration)?Math.floor(video.duration/60)+" мин. "+Math.floor(video.duration%60)+" сек.":"не определена")+".");});
document.addEventListener("keydown",(event)=>{
if(document.activeElement!==video)return;
if(event.key==="ArrowLeft"||event.keyCode===37){event.preventDefault();event.stopImmediatePropagation();video.currentTime=Math.max(0,video.currentTime-10);}
else if(event.key==="ArrowRight"||event.keyCode===39){event.preventDefault();event.stopImmediatePropagation();if(Number.isFinite(video.duration))video.currentTime=Math.min(video.duration,video.currentTime+10);}
else if(event.key==="ArrowUp"||event.keyCode===38){event.preventDefault();event.stopImmediatePropagation();video.muted=false;video.volume=Math.min(1,video.volume+.05);}
else if(event.key==="ArrowDown"||event.keyCode===40){event.preventDefault();event.stopImmediatePropagation();video.volume=Math.max(0,video.volume-.05);}
else if(event.key===" "||event.key==="Enter"){event.preventDefault();event.stopImmediatePropagation();video.paused?play():video.pause();}
},{capture:true});
window.addEventListener("pagehide",()=>{video.pause();release();});
render();enable(false);
})();
