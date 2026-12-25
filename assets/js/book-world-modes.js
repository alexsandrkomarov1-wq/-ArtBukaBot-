(()=>{"use strict";
const root=document.querySelector("[data-book-world]");if(!root)return;
const buttons=[...root.querySelectorAll("[data-book-mode-button]")],panels=[...root.querySelectorAll("[data-book-mode-panel]")];
function selectMode(mode){buttons.forEach(button=>{const active=button.dataset.bookModeButton===mode;button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active));});panels.forEach(panel=>{const active=panel.dataset.bookModePanel===mode;panel.hidden=!active;panel.classList.toggle("is-active",active);});}
buttons.forEach(button=>button.addEventListener("click",()=>selectMode(button.dataset.bookModeButton)));
const input=root.querySelector("#book-audio-import"),audio=root.querySelector("#book-audio-player"),status=root.querySelector("#book-audio-status");let objectUrl=null;
input?.addEventListener("change",()=>{const file=input.files?.[0];if(!file)return;if(!file.type.startsWith("audio/")){status.textContent="Выберите аудиофайл.";return;}if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(file);audio.src=objectUrl;audio.hidden=false;audio.load();status.textContent=file.name+" · "+(file.size/1024/1024).toFixed(1)+" МБ. Нажмите ▶ для прослушивания.";selectMode("listen");});
window.addEventListener("pagehide",()=>{if(objectUrl)URL.revokeObjectURL(objectUrl);},{once:true});
selectMode("read");
})();