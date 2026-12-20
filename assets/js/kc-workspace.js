(() => {
"use strict";
const root=document.querySelector("[data-kc-workspace]");
if(!root)return;
const $=id=>document.getElementById(id);
const tabs=[...root.querySelectorAll("[data-kc-workspace-tab]")];
const panes=[...root.querySelectorAll("[data-kc-workspace-pane]")];
const safeRead=(key,fallback)=>{try{return localStorage.getItem(key)??fallback;}catch{return fallback;}};
const safeWrite=(key,value)=>{try{localStorage.setItem(key,value);return true;}catch{return false;}};
const setActive=id=>{panes.forEach(p=>p.classList.toggle("is-active",p.dataset.kcWorkspacePane===id));tabs.forEach(t=>t.setAttribute("aria-selected",String(t.dataset.kcWorkspaceTab===id)));safeWrite("kcore.workspace.active",id);};
tabs.forEach(t=>t.addEventListener("click",()=>setActive(t.dataset.kcWorkspaceTab)));
const savedTab=safeRead("kcore.workspace.active","");if(panes.some(p=>p.dataset.kcWorkspacePane===savedTab))setActive(savedTab);

// Desktop-only movable windows. The shared controller is opt-in and never binds to controls inside a pane.
const desktop=window.matchMedia("(min-width:1051px) and (hover:hover) and (pointer:fine)");
const restore=$("kc-workspace-reset-layout");
let layout={x:0,y:0,scale:1,positions:{}};
try{const parsed=JSON.parse(safeRead("kcore.workspace.layout","{}"));if(parsed&&typeof parsed==="object")layout={...layout,...parsed,positions:parsed.positions||{}};}catch{}
const applyLayout=next=>{layout=next;panes.forEach(p=>{const pos=layout.positions[p.dataset.kcWorkspacePane];if(pos){p.style.left=pos.x+"px";p.style.top=pos.y+"px";}});};
const saveLayout=()=>safeWrite("kcore.workspace.layout",JSON.stringify(layout));
const enableDragging=()=>{if(!desktop.matches||!window.KCWorkspaceInteraction)return;root.classList.add("is-desktop-draggable");panes.forEach(p=>{p.dataset.kcGestureId=p.dataset.kcWorkspacePane;});applyLayout(layout);window.KCWorkspaceInteraction.bindSurface({element:root,itemSelector:".kc-workspace__pane",getState:()=>layout,applyState:applyLayout,saveState:saveLayout,threshold:4});};
enableDragging();
if(restore)restore.addEventListener("click",()=>{layout={x:0,y:0,scale:1,positions:{}};panes.forEach(p=>{p.style.left="";p.style.top="";});saveLayout();});
if(desktop.addEventListener)desktop.addEventListener("change",()=>{if(desktop.matches)enableDragging();else root.classList.remove("is-desktop-draggable");});

// Library selection and quick opening. Browser file inputs do not grant permanent folder access.
let libraryFiles=[];
const renderLibrary=()=>{const query=($("kc-library-search").value||"").toLocaleLowerCase();const list=$("kc-library-list");list.replaceChildren();const visible=libraryFiles.filter(file=>file.name.toLocaleLowerCase().includes(query));if(!visible.length){const empty=document.createElement("p");empty.className="kc-workspace__empty";empty.textContent=libraryFiles.length?"Ничего не найдено.":"Здесь появятся выбранные материалы.";list.append(empty);}visible.forEach(file=>{const row=document.createElement("div");row.className="kc-workspace__file-item";const name=document.createElement("span");name.textContent=file.webkitRelativePath||file.name;const open=document.createElement("button");open.type="button";open.textContent="Открыть";open.addEventListener("click",()=>{const url=URL.createObjectURL(file);const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);});row.append(name,open);list.append(row);});$("kc-library-status").textContent="Файлов выбрано: "+libraryFiles.length+" · исходники остаются в выбранной папке устройства."};
let localDirectory=null;
const openHandleDb=()=>new Promise((resolve,reject)=>{const request=indexedDB.open("kcore-workspace-handles",1);request.onupgradeneeded=()=>request.result.createObjectStore("handles");request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
const storeDirectoryHandle=async handle=>{const db=await openHandleDb();await new Promise((resolve,reject)=>{const tx=db.transaction("handles","readwrite");tx.objectStore("handles").put(handle,"archive-directory");tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();};
const restoreDirectoryHandle=async()=>{const db=await openHandleDb();const handle=await new Promise((resolve,reject)=>{const tx=db.transaction("handles","readonly");const req=tx.objectStore("handles").get("archive-directory");req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});db.close();return handle;};
const directoryPermission=async handle=>{let permission=await handle.queryPermission({mode:"readwrite"});if(permission!=="granted")permission=await handle.requestPermission({mode:"readwrite"});return permission==="granted";};
const listDirectory=async(directory,prefix="")=>{for await(const [name,entry] of directory.entries()){if(name.startsWith("."))continue;const path=prefix?prefix+"/"+name:name;if(entry.kind==="directory")await listDirectory(entry,path);else{const file=await entry.getFile();Object.defineProperty(file,"webkitRelativePath",{value:path,configurable:true});libraryFiles.push(file);}}};
const copyWithoutOverwrite=async(file)=>{const parts=(file.webkitRelativePath||file.name).split("/").filter(Boolean);let directory=localDirectory;for(const part of parts.slice(0,-1))directory=await directory.getDirectoryHandle(part,{create:true});const original=parts[parts.length-1]||file.name;const dot=original.lastIndexOf(".");const stem=dot>0?original.slice(0,dot):original;const ext=dot>0?original.slice(dot):"";let name=original,index=1;while(true){try{await directory.getFileHandle(name);index++;name=stem+" (копия "+index+")"+ext;}catch{break;}}const target=await directory.getFileHandle(name,{create:true});const writable=await target.createWritable();await writable.write(file);await writable.close();};
const addLibraryFiles=async files=>{const incoming=Array.from(files||[]);libraryFiles=libraryFiles.concat(incoming);renderLibrary();if(!localDirectory||!incoming.length)return;try{if(!await directoryPermission(localDirectory)){ $("kc-library-status").textContent="Доступ к выбранной папке не предоставлен. Файлы остались в исходном месте.";return;}let saved=0,failed=0;for(const file of incoming){try{await copyWithoutOverwrite(file);saved++;}catch{failed++;}}$("kc-library-status").textContent="Сохранено в выбранную папку на диске: "+saved+" · ошибок: "+failed+". Исходные файлы не удалялись.";}catch(error){$("kc-library-status").textContent="Не удалось записать в папку: "+(error.message||"ошибка доступа");}};
const connectLocalDirectory=async()=>{if(!window.showDirectoryPicker){$("kc-library-status").textContent="Выбор постоянной папки поддерживается в актуальном Chrome или Edge на Windows. В Android используйте нативный локальный архив устройства.";return;}try{localDirectory=await window.showDirectoryPicker({id:"kcore-archive",mode:"readwrite"});await storeDirectoryHandle(localDirectory);libraryFiles=[];await listDirectory(localDirectory);renderLibrary();$("kc-library-status").textContent="Подключена папка: "+localDirectory.name+". Файлы можно искать, открывать и копировать сюда без облака.";}catch(error){if(error.name!=="AbortError")$("kc-library-status").textContent="Не удалось подключить папку: "+(error.message||"ошибка доступа");}};
$("kc-library-device-folder").addEventListener("click",connectLocalDirectory);
restoreDirectoryHandle().then(async handle=>{if(!handle)return;localDirectory=handle;const permission=await handle.queryPermission({mode:"readwrite"});if(permission==="granted"){libraryFiles=[];await listDirectory(handle);renderLibrary();$("kc-library-status").textContent="Восстановлен доступ к папке "+handle.name+". Для записи может потребоваться повторное разрешение.";}else{$("kc-library-status").textContent="Ранее выбранная папка "+handle.name+" сохранена. Нажмите «Подключить папку на диске», чтобы подтвердить доступ."}}).catch(()=>{});
$("kc-library-files").addEventListener("change",e=>addLibraryFiles(e.target.files));
$("kc-library-folder").addEventListener("change",e=>addLibraryFiles(e.target.files));
$("kc-library-search").addEventListener("input",renderLibrary);

// Notes autosave immediately, with explicit status and the existing Save button retained.
const note=$("kc-desk-note"),noteStatus=$("kc-desk-note-status");
note.value=safeRead("kcore.workspace.note","");
const saveNote=()=>{const ok=safeWrite("kcore.workspace.note",note.value);noteStatus.textContent=ok?"Заметка сохранена на этом устройстве.":"Ошибка сохранения: браузер запретил локальное хранилище.";return ok;};
note.addEventListener("input",saveNote);
$("kc-desk-note-save").addEventListener("click",saveNote);

// Tasks support create, complete, edit and delete. Every change is persisted before rerender.
let tasks=[];try{tasks=JSON.parse(safeRead("kcore.workspace.tasks","[]"));if(!Array.isArray(tasks))tasks=[];}catch{tasks=[];}
const saveTasks=()=>{const ok=safeWrite("kcore.workspace.tasks",JSON.stringify(tasks));$("kc-desk-task-status").textContent=ok?"Задачи сохранены на этом устройстве.":"Ошибка сохранения задач.";return ok;};
const renderTasks=()=>{const list=$("kc-desk-task-list");list.replaceChildren();tasks.forEach((task,index)=>{const li=document.createElement("li");const check=document.createElement("input");check.type="checkbox";check.checked=Boolean(task.done);check.setAttribute("aria-label","Отметить выполнение");check.addEventListener("change",()=>{tasks[index].done=check.checked;saveTasks();renderTasks();});const label=document.createElement("span");label.textContent=task.text;label.style.textDecoration=task.done?"line-through":"none";const edit=document.createElement("button");edit.type="button";edit.textContent="Изменить";edit.addEventListener("click",()=>{const value=window.prompt("Изменить задачу:",task.text);if(value===null)return;const next=value.trim();if(!next)return;tasks[index].text=next;saveTasks();renderTasks();});const remove=document.createElement("button");remove.type="button";remove.textContent="Удалить";remove.addEventListener("click",()=>{tasks.splice(index,1);saveTasks();renderTasks();});li.append(check,label,edit,remove);list.append(li);});$("kc-desk-task-status").textContent="Задач: "+tasks.length;};
$("kc-desk-task-form").addEventListener("submit",e=>{e.preventDefault();const field=$("kc-desk-task");const value=field.value.trim();if(!value)return;tasks.unshift({text:value,done:false});field.value="";saveTasks();renderTasks();});
renderTasks();

// Local media preview; object URLs are released when the page closes.
let mediaFiles=[],mediaIndex=0,mediaUrl="";
const mediaStage=$("kc-workspace-media-stage");
const releaseMedia=()=>{if(mediaUrl){URL.revokeObjectURL(mediaUrl);mediaUrl="";}};
const showMedia=index=>{if(!mediaFiles.length)return;mediaIndex=(index+mediaFiles.length)%mediaFiles.length;releaseMedia();const file=mediaFiles[mediaIndex];mediaStage.replaceChildren();const url=URL.createObjectURL(file);mediaUrl=url;let node;if(file.type.startsWith("image/")){node=document.createElement("img");node.alt=file.name;node.src=url;}else if(file.type.startsWith("video/")){node=document.createElement("video");node.controls=true;node.playsInline=true;node.preload="metadata";node.src=url;}else if(file.type.startsWith("audio/")){node=document.createElement("audio");node.controls=true;node.preload="metadata";node.src=url;}else{node=document.createElement("p");node.textContent="Формат не поддерживает встроенный просмотр: "+file.name;}mediaStage.append(node);$("kc-workspace-media-count").textContent=(mediaIndex+1)+" / "+mediaFiles.length;$("kc-workspace-media-status").textContent=file.name+" · "+Math.max(1,Math.round(file.size/1024))+" КБ";$("kc-workspace-media-prev").disabled=mediaFiles.length<2;$("kc-workspace-media-next").disabled=mediaFiles.length<2;const list=$("kc-workspace-media-list");list.replaceChildren();mediaFiles.forEach((item,i)=>{const button=document.createElement("button");button.type="button";button.className="kc-workspace__file-item";button.textContent=(i+1)+". "+item.name;button.addEventListener("click",()=>showMedia(i));list.append(button);});};
$("kc-workspace-media-files").addEventListener("change",e=>{mediaFiles=Array.from(e.target.files||[]);if(mediaFiles.length)showMedia(0);});
$("kc-workspace-media-prev").addEventListener("click",()=>showMedia(mediaIndex-1));
$("kc-workspace-media-next").addEventListener("click",()=>showMedia(mediaIndex+1));
window.addEventListener("pagehide",releaseMedia);
})();