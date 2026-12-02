(() => {
  "use strict";
  const root=document.querySelector(".ira-home");
  if(!root)return;
  const DB_NAME="komarova-core-home-photos";
  const DB_VERSION=1;
  const STORE="hero-frames";
  const base=(document.documentElement.dataset.baseurl||"").replace(/\/$/,"");
  const FALLBACKS=[1,2,3,4].map(n=>base+"/assets/hero/photo"+n+".jpg");
  const status=root.querySelector("[data-ira-photo-status]");
  // The original drawing is optional: keep the soft lavender fallback until it exists.
  const artworkProbe=new Image();
  artworkProbe.onload=()=>root.style.setProperty("--ira-home-artwork",'url("'+ARTWORK+'")');
  artworkProbe.onerror=()=>root.style.removeProperty("--ira-home-artwork");
  artworkProbe.src=ARTWORK;
  const modal=root.querySelector("[data-ira-world-modal]");
  const motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer=window.matchMedia("(pointer: fine)");
  let depthFrame=0,lastDepth={x:0,y:0};
  const setStatus=(message)=>{if(status)status.textContent=message;};
  const setDepth=(x,y)=>{
    if(motionQuery.matches)return;
    lastDepth={x,y};
    if(depthFrame)return;
    depthFrame=requestAnimationFrame(()=>{
      depthFrame=0;
      const nx=Math.max(-1,Math.min(1,lastDepth.x)),ny=Math.max(-1,Math.min(1,lastDepth.y));
      root.style.setProperty("--ira-wash-x",(-nx*7).toFixed(2)+"px");
      root.style.setProperty("--ira-wash-y",(-ny*7).toFixed(2)+"px");
      root.style.setProperty("--ira-message-x",(-nx*2).toFixed(2)+"px");
      root.style.setProperty("--ira-message-y",(-ny*2).toFixed(2)+"px");
      root.querySelectorAll(".ira-photo-slot").forEach((slot,index)=>{
        const shift=[5,3,6,4][index]||3;
        slot.style.setProperty("--ira-photo-x",(nx*shift).toFixed(2)+"px");
        slot.style.setProperty("--ira-photo-y",(ny*shift).toFixed(2)+"px");
      });
    });
  };
  const resetDepth=()=>setDepth(0,0);
  if(!motionQuery.matches){
    root.addEventListener("pointermove",event=>{
      if(event.pointerType==="touch"||!finePointer.matches)return;
      const rect=root.getBoundingClientRect();
      setDepth(((event.clientX-rect.left)/rect.width-.5)*2,((event.clientY-rect.top)/rect.height-.5)*2);
    },{passive:true});
    root.addEventListener("pointerleave",resetDepth,{passive:true});
    root.addEventListener("pointerdown",event=>{
      if(event.pointerType!=="touch")return;
      const rect=root.getBoundingClientRect();
      setDepth(((event.clientX-rect.left)/rect.width-.5)*1.15,((event.clientY-rect.top)/rect.height-.5)*1.15);
    },{passive:true});
    root.addEventListener("pointerup",resetDepth,{passive:true});
    root.addEventListener("pointercancel",resetDepth,{passive:true});
  }
  motionQuery.addEventListener?.("change",event=>{if(event.matches)resetDepth();});

  const backdrop=root.querySelector("[data-ira-world-backdrop]");
  const openers=document.querySelectorAll("[data-ira-world-open]");
  const closers=root.querySelectorAll("[data-ira-world-close]");
  let previousFocus=null;
  const open=()=>{previousFocus=document.activeElement;modal.hidden=false;backdrop.hidden=false;document.body.style.overflow="hidden";const close=modal.querySelector("[data-ira-world-close]");if(close)close.focus();};
  const close=()=>{modal.hidden=true;backdrop.hidden=true;document.body.style.overflow="";if(previousFocus&&previousFocus.focus)previousFocus.focus();};
  openers.forEach(button=>button.addEventListener("click",open));
  closers.forEach(button=>button.addEventListener("click",close));
  backdrop.addEventListener("click",close);
  document.addEventListener("keydown",event=>{if(modal.hidden)return;if(event.key==="Escape"){close();return;}if(event.key==="Tab"){const items=[...modal.querySelectorAll('button:not([disabled]),a[href]')];if(!items.length)return;const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}});

  const openDb=()=>new Promise((resolve,reject)=>{
    if(!("indexedDB" in window)){reject(new Error("IndexedDB недоступна"));return;}
    const request=indexedDB.open(DB_NAME,DB_VERSION);
    request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:"slot"});};
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error||new Error("Не удалось открыть локальное хранилище"));
  });
  const dbPromise=openDb();
  const storePhoto=async(slot,blob)=>{
    const db=await dbPromise;
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,"readwrite");
      tx.objectStore(STORE).put({slot,blob,updatedAt:Date.now(),type:blob.type||"image/jpeg"});
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error||new Error("Не удалось сохранить фотографию"));
      tx.onabort=()=>reject(tx.error||new Error("Сохранение отменено"));
    });
  };
  const getPhoto=async(slot)=>{
    const db=await dbPromise;
    return new Promise((resolve,reject)=>{
      const request=db.transaction(STORE,"readonly").objectStore(STORE).get(slot);
      request.onsuccess=()=>resolve(request.result||null);
      request.onerror=()=>reject(request.error||new Error("Не удалось прочитать фотографию"));
    });
  };
  const displayPhoto=(slot,blob)=>{
    const preview=root.querySelector('[data-ira-photo-preview="'+slot+'"]');
    if(!preview)return;
    if(preview.dataset.objectUrl)URL.revokeObjectURL(preview.dataset.objectUrl);
    const url=URL.createObjectURL(blob);
    preview.dataset.objectUrl=url;
    preview.src=url;
    preview.hidden=false;
    const frame=preview.closest(".ira-photo-frame");
    const prompt=frame&&frame.querySelector(".ira-photo-prompt");
    const plus=frame&&frame.querySelector(".ira-photo-plus");
    if(prompt)prompt.hidden=true;
    if(plus)plus.hidden=true;
  };
  const loadFallback=async(slot)=>{
    try{
      const response=await fetch(FALLBACKS[slot-1],{cache:"no-store"});
      if(!response.ok) return;
      const blob=await response.blob();
      if(blob.type.startsWith("image/"))displayPhoto(slot,blob);
    }catch(_error){/* Отсутствующий резервный кадр не мешает работе страницы. */}
  };
  const restorePhotos=async()=>{
    try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();}catch(_error){}
    for(let slot=1;slot<=4;slot++){
      try{
        const saved=await getPhoto(slot);
        if(saved&&saved.blob){displayPhoto(slot,saved.blob);continue;}
      }catch(error){setStatus("Локальное хранилище недоступно: "+error.message);return;}
      await loadFallback(slot);
    }
  };
  // AI-улучшение включается только при наличии подключённого и настроенного обработчика.
  // Пока такого обработчика в опубликованной системе нет, оригинал сохраняется без ложной отметки об ИИ.
  const enhanceImage=async(file)=>{
    if(typeof window.KC_IMAGE_ENHANCER==="function"){
      const result=await window.KC_IMAGE_ENHANCER(file);
      if(result instanceof Blob&&result.type.startsWith("image/"))return {blob:result,enhanced:true};
    }
    return {blob:file,enhanced:false};
  };
  root.querySelectorAll("[data-ira-photo]").forEach(input=>input.addEventListener("change",async()=>{
    const file=input.files&&input.files[0];
    if(!file||!file.type.startsWith("image/"))return;
    const slot=Number(input.dataset.iraPhoto);
    if(!Number.isInteger(slot)||slot<1||slot>4)return;
    input.disabled=true;
    setStatus("Подготавливаю и сохраняю фотографию…");
    try{
      const result=await enhanceImage(file);
      await storePhoto(slot,result.blob);
      displayPhoto(slot,result.blob);
      setStatus(result.enhanced?"Фотография улучшена и сохранена на этом устройстве.":"Фотография сохранена на этом устройстве. ИИ-улучшение пока не подключено.");
    }catch(error){
      setStatus("Не удалось сохранить фотографию: "+error.message);
    }finally{input.disabled=false;input.value="";}
  }));
  restorePhotos();
  document.addEventListener("visibilitychange",()=>{if(document.hidden)resetDepth();});
})();