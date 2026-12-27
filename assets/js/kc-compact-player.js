(() => {
"use strict";
if(window.__KCCompactPlayerReady)return;
window.__KCCompactPlayerReady=true;
const base=(document.documentElement.dataset.baseurl||"").replace(/\/$/,"");
const root=document.createElement("div");
root.className="kc-compact-player";
root.innerHTML=`
<button type="button" class="kc-compact-player__toggle" aria-label="Открыть музыкальный плеер" aria-expanded="false">♫</button>
<section class="kc-compact-player__panel" role="dialog" aria-label="Музыкальный плеер" hidden>
<header class="kc-compact-player__head"><div><strong>Музыка рядом</strong><small>Локальная библиотека · без платного сервера</small></div><button type="button" class="kc-compact-player__close" aria-label="Закрыть плеер">×</button></header>
<div class="kc-compact-player__body">
<div class="kc-compact-player__now"><span aria-hidden="true">♫</span><div><strong data-kcp-title>Ничего не выбрано</strong><small data-kcp-meta>Выбери композицию или добавь файлы.</small></div></div>
<audio data-kcp-audio preload="metadata"></audio>
<div class="kc-compact-player__controls"><button type="button" data-kcp-prev disabled aria-label="Предыдущая">Ⅱ◀</button><button type="button" data-kcp-play disabled>▶ Слушать</button><button type="button" data-kcp-next disabled aria-label="Следующая">▶Ⅱ</button></div>
<label class="kc-compact-player__volume">Громкость <input data-kcp-volume type="range" min="0" max="100" value="70"></label>
<div class="kc-compact-player__library"><div class="kc-compact-player__section-title">Моя библиотека</div><div data-kcp-list class="kc-compact-player__list"><p>Загружаю локальные композиции…</p></div></div>
<label class="kc-compact-player__add">＋ Добавить аудиофайлы с устройства<input data-kcp-files type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.flac" multiple></label>
<div class="kc-compact-player__online"><div class="kc-compact-player__section-title">Бесплатный онлайн-источник</div><p>Можно вставить ссылку на YouTube-видео или прямой HTTPS-аудиопоток. Встраивание зависит от разрешений автора и самого сервиса.</p><input data-kcp-url type="url" inputmode="url" placeholder="Ссылка на YouTube или аудиопоток"><div class="kc-compact-player__online-actions"><button type="button" data-kcp-embed>Открыть внутри плеера</button><button type="button" data-kcp-external hidden>Открыть источник отдельно</button></div><iframe data-kcp-frame title="Встроенное видео" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen hidden></iframe></div>
<p class="kc-compact-player__status" data-kcp-status role="status" aria-live="polite">Файлы остаются на устройстве. Ничего не отправляется на музыкальный сервер.</p>
</div></section>`;
const style=document.createElement("style");
style.textContent=`
.kc-compact-player{position:fixed;left:max(18px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));z-index:10030;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#443653}
.kc-compact-player__toggle{width:58px;height:58px;border:1px solid #d6c3e3;border-radius:50%;background:linear-gradient(145deg,#fff,#eee5f6);color:#654b7b;font-size:28px;box-shadow:0 6px 24px #30233f35;cursor:pointer}
.kc-compact-player__panel{position:fixed;left:max(16px,env(safe-area-inset-left));bottom:88px;width:min(390px,calc(100vw - 32px));max-height:min(78dvh,720px);overflow:hidden;border:1px solid #d9c9e5;border-radius:20px;background:#fffdfb;box-shadow:0 18px 55px #251b3040}
.kc-compact-player__panel[hidden]{display:none}
.kc-compact-player__head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 15px;background:#f3edf8;border-bottom:1px solid #e6dcec}
.kc-compact-player__head strong,.kc-compact-player__head small{display:block}.kc-compact-player__head strong{font:600 17px Georgia,serif}.kc-compact-player__head small{margin-top:3px;color:#81738a;font-size:11px}
.kc-compact-player__close{width:34px;height:34px;border:0;border-radius:50%;background:#fff;color:#554461;font-size:24px;cursor:pointer}
.kc-compact-player__body{padding:14px;overflow:auto;max-height:calc(min(78dvh,720px) - 62px)}
.kc-compact-player__now{display:flex;align-items:center;gap:12px;padding:10px;border-radius:14px;background:#f8f4fa}.kc-compact-player__now>span{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:#e8dcef;color:#694d7d;font-size:24px}.kc-compact-player__now strong,.kc-compact-player__now small{display:block}.kc-compact-player__now strong{font-size:13px}.kc-compact-player__now small{margin-top:3px;color:#81778a;font-size:11px}
.kc-compact-player__controls{display:flex;justify-content:center;gap:9px;margin:12px 0}.kc-compact-player button:not(.kc-compact-player__toggle):not(.kc-compact-player__close){border:1px solid #d9cce4;border-radius:999px;background:#f6f0fa;color:#4f3d60;padding:8px 12px;font:600 12px system-ui;cursor:pointer}.kc-compact-player button:disabled{opacity:.45;cursor:not-allowed}
.kc-compact-player__volume{display:flex;align-items:center;gap:12px;font-size:12px;color:#65586e}.kc-compact-player__volume input{flex:1}
.kc-compact-player__section-title{font:600 13px Georgia,serif;margin:13px 0 7px}.kc-compact-player__list{display:grid;gap:5px;max-height:150px;overflow:auto}.kc-compact-player__track{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border-radius:10px!important}.kc-compact-player__track span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
.kc-compact-player__add{display:block;margin-top:12px;padding:10px;border:1px dashed #cdb9dc;border-radius:12px;text-align:center;color:#614a73;font-size:12px;cursor:pointer}.kc-compact-player__add input{display:block;width:100%;margin-top:7px;font-size:11px}
.kc-compact-player__online{margin-top:12px;padding-top:8px;border-top:1px solid #eee6f1}.kc-compact-player__online p,.kc-compact-player__status{font-size:11px;line-height:1.45;color:#81778a}.kc-compact-player__online input{box-sizing:border-box;width:100%;padding:10px;border:1px solid #d9cce4;border-radius:10px;font:12px system-ui}.kc-compact-player__online-actions{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0}.kc-compact-player__online iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#171421}.kc-compact-player__status{margin:10px 0 0;padding-top:8px;border-top:1px solid #eee6f1}
@media(max-width:600px){.kc-compact-player{left:auto;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom))}.kc-compact-player__panel{left:auto;right:8px;bottom:80px;width:calc(100vw - 16px);max-height:76dvh}.kc-compact-player__body{max-height:calc(76dvh - 62px)}}
`;
document.head.append(style);document.body.append(root);
const $=s=>root.querySelector(s),toggle=$(".kc-compact-player__toggle"),panel=$(".kc-compact-player__panel"),audio=$("[data-kcp-audio]");
const title=$("[data-kcp-title]"),meta=$("[data-kcp-meta]"),status=$("[data-kcp-status]"),list=$("[data-kcp-list]"),frame=$("[data-kcp-frame]");
const DB="komarova-core-music-library",STORE="tracks";let db=null,tracks=[],current=-1,currentUrl=null,pending=[];
const say=t=>status.textContent=t;
const open=()=>{panel.hidden=false;toggle.setAttribute("aria-expanded","true");};
const close=()=>{panel.hidden=true;toggle.setAttribute("aria-expanded","false");};
toggle.addEventListener("click",()=>panel.hidden?open():close());
$(".kc-compact-player__close").addEventListener("click",close);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)close();});
document.addEventListener("pointerdown",e=>{if(!panel.hidden&&!root.contains(e.target))close();});
const fmt=s=>Number.isFinite(s)&&s>=0?Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"):"0:00";
function openDb(){return new Promise((resolve,reject)=>{if(!("indexedDB" in window))return reject(new Error("IndexedDB недоступна."));const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:"id"});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function tx(mode,fn){return new Promise((resolve,reject)=>{const t=db.transaction(STORE,mode),s=t.objectStore(STORE);let req;try{req=fn(s);}catch(e){reject(e);return;}t.oncomplete=()=>resolve(req&&"result"in req?req.result:undefined);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||new Error("Операция отменена."));});}
function render(){list.replaceChildren();if(!tracks.length){const p=document.createElement("p");p.textContent="Библиотека пока пуста. Добавь файлы выше или на странице «Музыка».";list.append(p);return;}tracks.forEach((track,index)=>{const b=document.createElement("button");b.type="button";b.className="kc-compact-player__track";b.innerHTML="<span></span><small></small>";b.querySelector("span").textContent=track.title||track.fileName;b.querySelector("small").textContent=index===current?"▶":"Слушать";b.addEventListener("click",()=>playTrack(index,true));list.append(b);});}
async function refresh(){tracks=(await tx("readonly",s=>s.getAll()))||[];tracks.sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));render();}
async function playTrack(index,autoplay){if(!tracks[index])return;const track=tracks[index];if(currentUrl)URL.revokeObjectURL(currentUrl);currentUrl=URL.createObjectURL(track.blob);current=index;frame.hidden=true;frame.src="";audio.src=currentUrl;audio.load();title.textContent=track.title||track.fileName;meta.textContent=(track.playlist||"Локальный файл")+" · "+track.fileName;render();$("[data-kcp-play]").disabled=false;$("[data-kcp-prev]").disabled=tracks.length<2;$("[data-kcp-next]").disabled=tracks.length<2;say("Воспроизведение идёт локально. Файл не загружался в облако.");if(autoplay){try{await audio.play();}catch{say("Нажми «Слушать»: браузер не разрешил автоматический запуск.");}}}
function move(step){if(!tracks.length)return;playTrack((current<0?0:(current+step+tracks.length)%tracks.length),true);}
$("[data-kcp-play]").addEventListener("click",async()=>{if(!audio.src)return;if(audio.paused){try{await audio.play();}catch{say("Не удалось запустить этот файл.");}}else audio.pause();});
audio.addEventListener("play",()=>{$("[data-kcp-play]").textContent="Ⅱ Пауза";});
audio.addEventListener("pause",()=>{$("[data-kcp-play]").textContent="▶ Слушать";});
audio.addEventListener("ended",()=>move(1));
$("[data-kcp-prev]").addEventListener("click",()=>move(-1));$("[data-kcp-next]").addEventListener("click",()=>move(1));
$("[data-kcp-volume]").addEventListener("input",e=>audio.volume=Number(e.target.value)/100);audio.volume=.7;
$("[data-kcp-files]").addEventListener("change",e=>{pending=Array.from(e.target.files||[]).filter(f=>f.type.startsWith("audio/")||/\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i.test(f.name));say("Выбрано аудиофайлов: "+pending.length+". Они сохраняются только в локальную библиотеку.");});
$("[data-kcp-files]").addEventListener("change",async()=>{if(!pending.length)return;try{const records=pending.map(file=>({id:crypto.randomUUID(),title:file.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," "),fileName:file.name,type:file.type||"application/octet-stream",size:file.size,playlist:"",addedAt:Date.now(),blob:file}));await tx("readwrite",s=>records.forEach(record=>s.add(record)));pending=[];await refresh();say("Сохранено в локальную библиотеку: "+records.length+" файлов. Никакого сервера.");}catch(error){say("Не удалось сохранить: "+error.message);}});
function youtubeId(value){try{const u=new URL(value);if(!["youtube.com","www.youtube.com","m.youtube.com","music.youtube.com","youtu.be","www.youtube-nocookie.com"].includes(u.hostname))return null;if(u.hostname==="youtu.be")return u.pathname.split("/").filter(Boolean)[0]||null;if(u.pathname==="/watch")return u.searchParams.get("v");const m=u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/);return m?m[1]:null;}catch{return null;}}
$("[data-kcp-embed]").addEventListener("click",()=>{const value=$("[data-kcp-url]").value.trim();if(!value){say("Сначала вставь ссылку.");return;}const id=youtubeId(value);if(id){audio.pause();frame.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(id)+"?autoplay=1&rel=0";frame.hidden=false;$("[data-kcp-external]").hidden=false;$("[data-kcp-external]").dataset.url=value;title.textContent="Онлайн-видео";meta.textContent="YouTube · встроенное воспроизведение, если автор разрешил";say("Если видео запрещает встраивание, страница останется на месте. Открой источник отдельно кнопкой ниже.");return;}try{const u=new URL(value);if(u.protocol!=="https:")throw new Error("Разрешены только HTTPS-ссылки.");frame.hidden=true;frame.src="";audio.src=u.href;audio.load();title.textContent="Онлайн-аудиопоток";meta.textContent=u.hostname;say("Пробую воспроизвести прямой HTTPS-аудиопоток. Доступность зависит от источника.");audio.play().catch(()=>say("Источник не отдаёт аудио напрямую или требует авторизации. Страница приложения не закрыта."));}catch(error){say(error.message||"Ссылка не распознана.");}});
$("[data-kcp-external]").addEventListener("click",()=>{const value=$("[data-kcp-external]").dataset.url;if(value){if(typeof window.KCOpenExternal==="function")window.KCOpenExternal(value);else{const a=document.createElement("a");a.href=value;a.target="_blank";a.rel="noopener noreferrer";document.body.append(a);a.click();a.remove();}}});
openDb().then(async value=>{db=value;await refresh();say("Локальная библиотека готова. Музыка остаётся на устройстве.");}).catch(error=>say("Локальная библиотека пока недоступна: "+error.message));
window.addEventListener("pagehide",()=>{if(currentUrl)URL.revokeObjectURL(currentUrl);});
})();