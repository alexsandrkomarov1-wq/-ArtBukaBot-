(() => {
  "use strict";
  const roots=Array.from(document.querySelectorAll("[data-family-cloud]"));
  if(!roots.length)return;
  const SESSION_KEY="kc-family-cloud-id-token";
  const state={token:sessionStorage.getItem(SESSION_KEY)||"",apiUrl:"",clientId:"",googleReady:false};
  const text=(node,value)=>{if(node)node.textContent=value;};
  const setStatus=(root,value,error=false)=>{const node=root.querySelector("[data-fc-status]");text(node,value);if(node)node.dataset.state=error?"error":"ok";};
  const headers=(extra={})=>({...extra,...(state.token?{Authorization:"Bearer "+state.token}:{})});
  async function api(path,options={}) {
    if(!state.token)throw new Error("Сначала войдите в семейный аккаунт.");
    const response=await fetch(state.apiUrl+path,{...options,headers:headers(options.headers||{}),cache:"no-store"});
    const payload=(response.headers.get("content-type")||"").includes("application/json")?await response.json():null;
    if(response.status===401){state.token="";sessionStorage.removeItem(SESSION_KEY);throw new Error("Сеанс завершился или аккаунт не включён в семейный список. Войдите снова.");}
    if(!response.ok)throw new Error(payload?.error||("Ошибка сервера: HTTP "+response.status));
    return payload;
  }
  function updateAuth(root) {
    const signed=Boolean(state.token);
    const signIn=root.querySelector("[data-fc-signin]");
    const signOut=root.querySelector("[data-fc-signout]");
    if(signIn)signIn.hidden=signed;
    if(signOut)signOut.hidden=!signed;
    root.querySelectorAll("[data-fc-private]").forEach(node=>node.hidden=!signed);
    if(!signed)setStatus(root,"Войдите в семейный аккаунт, чтобы открыть приватное облако.");
  }
  async function loadGoogle() {
    if(state.googleReady)return;
    if(!state.clientId)throw new Error("Не задан Google OAuth Client ID для семейного входа.");
    if(!window.google?.accounts?.id)await new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="https://accounts.google.com/gsi/client";script.async=true;script.defer=true;script.onload=resolve;script.onerror=()=>reject(new Error("Не удалось загрузить форму Google-входа."));document.head.append(script);});
    if(!window.google?.accounts?.id)throw new Error("Сервис Google-входа недоступен.");
    window.google.accounts.id.initialize({client_id:state.clientId,callback:async response=>{if(!response?.credential)return;state.token=response.credential;sessionStorage.setItem(SESSION_KEY,state.token);roots.forEach(updateAuth);roots.forEach(root=>{if(root.querySelector("[data-fc-items]"))void refreshMedia(root);if(root.querySelector("[data-wc-list]"))void refreshWalks(root);});}});
    state.googleReady=true;
    roots.forEach(root=>{const target=root.querySelector("[data-fc-signin]");if(target)window.google.accounts.id.renderButton(target,{type:"standard",theme:"outline",size:"large",text:"signin_with",shape:"pill",locale:"ru"});});
  }
  async function signIn(root) {try{await loadGoogle();setStatus(root,"Откройте кнопку Google и выберите семейный аккаунт.");}catch(error){setStatus(root,error.message,true);}}
  function signOut(root){state.token="";sessionStorage.removeItem(SESSION_KEY);roots.forEach(updateAuth);setStatus(root,"Вы вышли из семейного облака.");}
  async function upload(file,meta={}) {
    const query=new URLSearchParams({filename:file.name,title:meta.title||file.name,category:meta.category||"family",capturedAt:meta.capturedAt||"",walkId:meta.walkId||""});
    return api("/api/archive/upload?"+query.toString(),{method:"POST",headers:{"Content-Type":file.type||"application/octet-stream"},body:file});
  }
  async function mediaBlob(id){const response=await fetch(state.apiUrl+"/api/archive/content/"+encodeURIComponent(id),{headers:headers(),cache:"no-store"});if(response.status===401){state.token="";sessionStorage.removeItem(SESSION_KEY);roots.forEach(updateAuth);throw new Error("Сеанс завершился. Войдите снова.");}if(!response.ok)throw new Error("Не удалось открыть файл: HTTP "+response.status);return response.blob();}
  async function refreshMedia(root) {
    try{const result=await api("/api/archive/items");const list=root.querySelector("[data-fc-items]");if(!list)return;list.replaceChildren();if(!result.items.length){const empty=document.createElement("p");empty.textContent="В облаке пока нет материалов. Добавьте первые фотографии или видео.";list.append(empty);}result.items.forEach(item=>{const row=document.createElement("article");row.className="fc-item";const info=document.createElement("div");const title=document.createElement("strong");title.textContent=item.title||item.name;const meta=document.createElement("small");meta.textContent=[item.category,item.contentType,Math.ceil(item.size/1048576)+" МБ",item.capturedAt||""].filter(Boolean).join(" · ");info.append(title,meta);const actions=document.createElement("div");actions.className="fc-actions";const open=document.createElement("button");open.type="button";open.textContent="Открыть";open.addEventListener("click",()=>void previewMedia(root,item));const download=document.createElement("button");download.type="button";download.textContent="Скачать";download.addEventListener("click",async()=>{try{const blob=await mediaBlob(item.id);const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=item.name||"family-file";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}catch(error){setStatus(root,error.message,true);}});actions.append(open,download);row.append(info,actions);list.append(row);});setStatus(root,"Семейное облако доступно · материалов: "+result.items.length+".");}catch(error){setStatus(root,error.message,true);}
  }
  async function previewMedia(root,item) {
    try{const blob=await mediaBlob(item.id);const url=URL.createObjectURL(blob);const preview=root.querySelector("[data-fc-preview]");if(!preview){URL.revokeObjectURL(url);return;}if(preview.dataset.objectUrl)URL.revokeObjectURL(preview.dataset.objectUrl);preview.dataset.objectUrl=url;preview.replaceChildren();let node;if(item.contentType.startsWith("video/")){node=document.createElement("video");node.controls=true;node.playsInline=true;node.preload="metadata";}else if(item.contentType.startsWith("audio/")){node=document.createElement("audio");node.controls=true;}else{node=document.createElement("img");node.alt=item.title||item.name;}node.src=url;preview.append(node);const caption=document.createElement("p");caption.textContent=item.title||item.name;preview.append(caption);preview.hidden=false;setStatus(root,"Файл загружен из приватного облака для просмотра.");}catch(error){setStatus(root,error.message,true);}
  }
  async function refreshWalks(root) {
    try{const result=await api("/api/walks");const list=root.querySelector("[data-wc-list]");if(!list)return;list.replaceChildren();if(!result.walks.length){const empty=document.createElement("p");empty.textContent="Сохранённых прогулок пока нет.";list.append(empty);}result.walks.forEach(walk=>{const card=document.createElement("article");card.className="fc-item";const info=document.createElement("div");const title=document.createElement("strong");title.textContent=walk.title;const meta=document.createElement("small");meta.textContent=[walk.city,walk.date,walk.stops?.length?walk.stops.length+" остановок":"",walk.mediaIds?.length?walk.mediaIds.length+" файлов":""].filter(Boolean).join(" · ");const desc=document.createElement("p");desc.textContent=walk.description||"";info.append(title,meta,desc);card.append(info);list.append(card);});const status=root.querySelector("[data-wc-status]");text(status,"Прогулок в семейном облаке: "+result.walks.length+".");}catch(error){text(root.querySelector("[data-wc-status]"),error.message);}
  }
  roots.forEach(root=>{
    if(!state.apiUrl)state.apiUrl=(root.dataset.apiUrl||"").replace(/\/$/,"");
    if(!state.clientId)state.clientId=root.dataset.googleClientId||"";
    root.querySelector("[data-fc-signout]")?.addEventListener("click",()=>signOut(root));
    root.querySelector("[data-fc-refresh]")?.addEventListener("click",()=>void refreshMedia(root));
    root.querySelector("[data-fc-upload]")?.addEventListener("click",async()=>{const input=root.querySelector("[data-fc-file]");const files=Array.from(input?.files||[]);if(!files.length)return setStatus(root,"Сначала выберите фото или видео.",true);const button=root.querySelector("[data-fc-upload]");button.disabled=true;let done=0;setStatus(root,"Передаём оригиналы в семейное облако: 0 из "+files.length+"…");try{for(const file of files){await upload(file,{title:root.querySelector("[data-fc-title]")?.value.trim()||file.name,category:root.querySelector("[data-fc-category]")?.value,capturedAt:root.querySelector("[data-fc-date]")?.value});done++;setStatus(root,"Загружено: "+done+" из "+files.length+".");}input.value="";if(root.querySelector("[data-fc-title]"))root.querySelector("[data-fc-title]").value="";await refreshMedia(root);setStatus(root,"В облако сохранено файлов: "+done+".");}catch(error){setStatus(root,"Загружено "+done+" из "+files.length+". "+error.message,true);await refreshMedia(root);}finally{button.disabled=false;}});
    root.querySelector("[data-wc-refresh]")?.addEventListener("click",()=>void refreshWalks(root));
    root.querySelector("[data-wc-save]")?.addEventListener("click",async()=>{const title=root.querySelector("[data-wc-title]")?.value.trim();const city=root.querySelector("[data-wc-city]")?.value.trim();const description=root.querySelector("[data-wc-description]")?.value.trim();const date=root.querySelector("[data-wc-date]")?.value;const stopsText=root.querySelector("[data-wc-stops]")?.value||"";const files=Array.from(root.querySelector("[data-wc-files]")?.files||[]);const stops=stopsText.split("\n").map(line=>line.trim()).filter(Boolean).slice(0,40).map((line,index)=>({id:String(index+1),title:line,description:""}));const button=root.querySelector("[data-wc-save]");button.disabled=true;try{const result=await api("/api/walks",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title,city,description,date,stops,mediaIds:[]})});const mediaIds=[];for(let i=0;i<files.length;i++){text(root.querySelector("[data-wc-status]"),"Сохраняем прогулку и материалы: "+(i+1)+" из "+files.length+".");const saved=await upload(files[i],{title:files[i].name,category:"travel",capturedAt:date,walkId:result.walk.id});mediaIds.push(saved.item.id);}if(mediaIds.length)await api("/api/walks/"+result.walk.id,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({...result.walk,mediaIds})});if(root.querySelector("[data-wc-files]"))root.querySelector("[data-wc-files]").value="";text(root.querySelector("[data-wc-status]"),"Прогулка и материалов в облаке: "+result.walk.title+" · "+mediaIds.length+".");await refreshWalks(root);}catch(error){text(root.querySelector("[data-wc-status]"),error.message);await refreshWalks(root);}finally{button.disabled=false;}});
    updateAuth(root);
  });
  void (async()=>{const response=await fetch(state.apiUrl+"/health",{cache:"no-store"});if(!response.ok)throw new Error("Семейный сервер пока не отвечает.");const health=await response.json();if(!state.clientId)state.clientId=health.googleClientId||"";if(!health.archiveConfigured)throw new Error("Приватное облачное хранилище ещё не подключено на сервере.");if(!health.googleConfigured||!state.clientId)throw new Error("Семейный вход ещё не настроен на сервере.");await loadGoogle();})().catch(error=>roots.forEach(root=>setStatus(root,error.message,true)));
  window.FamilyCloud={api,upload,mediaBlob,refreshMedia,refreshWalks,get token(){return state.token;},get configured(){return Boolean(state.apiUrl&&state.clientId);}};
  if(state.token)roots.forEach(root=>{if(root.querySelector("[data-fc-items]"))void refreshMedia(root);if(root.querySelector("[data-wc-list]"))void refreshWalks(root);});
})();