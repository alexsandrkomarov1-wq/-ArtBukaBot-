(() => {
"use strict";
const root=document.querySelector("[data-kc-workspace]");
if(!root)return;
const $=id=>document.getElementById(id);
const tabs=[...root.querySelectorAll("[data-kc-workspace-tab]")];
const panes=[...root.querySelectorAll("[data-kc-workspace-pane]")];
const setActive=id=>{panes.forEach(p=>p.classList.toggle("is-active",p.dataset.kcWorkspacePane===id));tabs.forEach(t=>t.setAttribute("aria-selected",String(t.dataset.kcWorkspaceTab===id)));try{localStorage.setItem("kcore.workspace.active",id);}catch{}};
tabs.forEach(t=>t.addEventListener("click",()=>setActive(t.dataset.kcWorkspaceTab)));
try{const saved=localStorage.getItem("kcore.workspace.active");if(panes.some(p=>p.dataset.kcWorkspacePane===saved))setActive(saved);}catch{}
const safeRead=(key,fallback)=>{try{return localStorage.getItem(key)??fallback;}catch{return fallback;}};
const safeWrite=(key,value)=>{try{localStorage.setItem(key,value);return true;}catch{return false;}};
let libraryFiles=[];
const renderLibrary=()=>{const query=($("kc-library-search").value||"").toLocaleLowerCase();const list=$("kc-library-list");list.replaceChildren();const visible=libraryFiles.filter(file=>file.name.toLocaleLowerCase().includes(query));if(!visible.length){const empty=document.createElement("p");empty.className="kc-workspace__empty";empty.textContent=libraryFiles.length?"Ничего не найдено.":"Здесь появятся выбранные материалы.";list.append(empty);}visible.forEach(file=>{const row=document.createElement("div");row.className="kc-workspace__file-item";const name=document.createElement("span");name.textContent=file.name;const open=document.createElement("button");open.type="button";open.textContent="Открыть";open.addEventListener("click",()=>{const url=URL.createObjectURL(file);const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);});row.append(name,open);list.append(row);});$("kc-library-status").textContent="Файлов выбрано: "+libraryFiles.length+" · только на этом устройстве.";};
const addLibraryFiles=files=>{libraryFiles=libraryFiles.concat(Array.from(files||[]));renderLibrary();};
$("kc-library-files").addEventListener("change",e=>addLibraryFiles(e.target.files));
$("kc-library-folder").addEventListener("change",e=>addLibraryFiles(e.target.files));
$("kc-library-search").addEventListener("input",renderLibrary);
const note=$("kc-desk-note"),noteStatus=$("kc-desk-note-status");
note.value=safeRead("kcore.workspace.note","");
$("kc-desk-note-save").addEventListener("click",()=>{noteStatus.textContent=safeWrite("kcore.workspace.note",note.value)?"Заметка сохранена локально.":"Не удалось сохранить: хранилище браузера недоступно.";});
let tasks=[];try{tasks=JSON.parse(safeRead("kcore.workspace.tasks","[]"));if(!Array.isArray(tasks))tasks=[];}catch{tasks=[];}
const saveTasks=()=>safeWrite("kcore.workspace.tasks",JSON.stringify(tasks));
const renderTasks=()=>{const list=$("kc-desk-task-list");list.replaceChildren();tasks.forEach((task,index)=>{const li=document.createElement("li");const check=document.createElement("input");check.type="checkbox";check.checked=Boolean(task.done);check.addEventListener("change",()=>{tasks[index].done=check.checked;saveTasks();renderTasks();});const label=document.createElement("span");label.textContent=task.text;label.style.textDecoration=task.done?"line-through":"none";const remove=document.createElement("button");remove.type="button";remove.textContent="Удалить";remove.addEventListener("click",()=>{tasks.splice(index,1);saveTasks();renderTasks();});li.append(check,label,remove);list.append(li);});};
$("kc-desk-task-form").addEventListener("submit",e=>{e.preventDefault();const field=$("kc-desk-task");const value=field.value.trim();if(!value)return;tasks.unshift({text:value,done:false});field.value="";saveTasks();renderTasks();});
renderTasks();
let mediaFiles=[],mediaIndex=0,mediaUrl="";
const mediaStage=$("kc-workspace-media-stage");
const releaseMedia=()=>{if(mediaUrl){URL.revokeObjectURL(mediaUrl);mediaUrl="";}};
const showMedia=index=>{if(!mediaFiles.length)return;mediaIndex=(index+mediaFiles.length)%mediaFiles.length;releaseMedia();const file=mediaFiles[mediaIndex];mediaStage.replaceChildren();const url=URL.createObjectURL(file);mediaUrl=url;let node;if(file.type.startsWith("image/")){node=document.createElement("img");node.alt=file.name;node.src=url;}else if(file.type.startsWith("video/")){node=document.createElement("video");node.controls=true;node.playsInline=true;node.preload="metadata";node.src=url;}else if(file.type.startsWith("audio/")){node=document.createElement("audio");node.controls=true;node.preload="metadata";node.src=url;}else{node=document.createElement("p");node.textContent="Формат не поддерживает встроенный просмотр: "+file.name;}mediaStage.append(node);$("kc-workspace-media-count").textContent=(mediaIndex+1)+" / "+mediaFiles.length;$("kc-workspace-media-status").textContent=file.name+" · "+Math.max(1,Math.round(file.size/1024))+" КБ";$("kc-workspace-media-prev").disabled=mediaFiles.length<2;$("kc-workspace-media-next").disabled=mediaFiles.length<2;const list=$("kc-workspace-media-list");list.replaceChildren();mediaFiles.forEach((item,i)=>{const button=document.createElement("button");button.type="button";button.className="kc-workspace__file-item";button.textContent=(i+1)+". "+item.name;button.addEventListener("click",()=>showMedia(i));list.append(button);});};
$("kc-workspace-media-files").addEventListener("change",e=>{mediaFiles=Array.from(e.target.files||[]);if(mediaFiles.length)showMedia(0);});
$("kc-workspace-media-prev").addEventListener("click",()=>showMedia(mediaIndex-1));
$("kc-workspace-media-next").addEventListener("click",()=>showMedia(mediaIndex+1));
window.addEventListener("pagehide",releaseMedia);
})();