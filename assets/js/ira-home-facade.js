(() => {
  "use strict";
  const root=document.querySelector(".ira-home");
  if(!root)return;

  /* Lightweight 2.5D movement. */
  const motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer=window.matchMedia("(pointer: fine)");
  let depthFrame=0,lastDepth={x:0,y:0};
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

  /* Persistent photo slots: IndexedDB survives browser and device restarts. */
  const DB_NAME="komarova-core-home-photos",DB_VERSION=1,STORE="hero-photos";
  const openDatabase=()=>new Promise((resolve,reject)=>{
    if(!("indexedDB" in window)){reject(new Error("IndexedDB недоступна"));return;}
    const request=indexedDB.open(DB_NAME,DB_VERSION);
    request.onupgradeneeded=()=>{
      const db=request.result;
      if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:"slot"});
    };
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error||new Error("Не удалось открыть хранилище"));
  });
  const getPhoto=async(slot)=>{
    const db=await openDatabase();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,"readonly");
      const request=tx.objectStore(STORE).get(String(slot));
      request.onsuccess=()=>{const value=request.result||null;db.close();resolve(value);};
      request.onerror=()=>{db.close();reject(request.error);};
    });
  };
  const putPhoto=async(record)=>{
    const db=await openDatabase();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,"readwrite");
      tx.objectStore(STORE).put(record);
      tx.oncomplete=()=>{db.close();resolve();};
      tx.onerror=()=>{db.close();reject(tx.error||new Error("Не удалось сохранить фотографию"));};
      tx.onabort=()=>{db.close();reject(tx.error||new Error("Сохранение отменено"));};
    });
  };
  const setPreview=(slot,blob,kind)=>{
    const image=root.querySelector('[data-ira-photo-preview="'+slot+'"]');
    const video=root.querySelector('[data-ira-video-preview="'+slot+'"]');
    const controls=root.querySelector('[data-ira-media-controls="'+slot+'"]');
    const frame=root.querySelector('[data-ira-photo="'+slot+'"]')?.closest(".ira-photo-frame");
    const prompt=frame&&frame.querySelector(".ira-photo-prompt");
    const plus=frame&&frame.querySelector(".ira-photo-plus");
    if(kind==="video"){
      if(image){if(image.dataset.objectUrl)URL.revokeObjectURL(image.dataset.objectUrl);image.hidden=true;image.removeAttribute("src");}
      if(video){
        if(video.dataset.objectUrl)URL.revokeObjectURL(video.dataset.objectUrl);
        const url=URL.createObjectURL(blob);video.dataset.objectUrl=url;video.src=url;
        video.muted=true;video.loop=true;video.autoplay=true;video.playsInline=true;
        video.hidden=false;video.load();
        const play=video.play();if(play&&play.catch)play.catch(()=>{});
      }
      if(controls)controls.hidden=false;
    }else{
      if(video){video.pause();video.hidden=true;video.removeAttribute("src");video.load();if(video.dataset.objectUrl){URL.revokeObjectURL(video.dataset.objectUrl);delete video.dataset.objectUrl;}}
      if(controls)controls.hidden=true;
      if(image){
        if(image.dataset.objectUrl)URL.revokeObjectURL(image.dataset.objectUrl);
        const url=URL.createObjectURL(blob);image.dataset.objectUrl=url;image.src=url;image.hidden=false;
      }
    }
    if(prompt)prompt.hidden=true;if(plus)plus.hidden=true;
  };

  const isHeicFile=file=>{
    const name=(file.name||"").toLowerCase();
    return /\\.heic$|\\.heif$/.test(name)||/image\\/(heic|heif)/i.test(file.type);
  };
  const isVideoFile=file=>{
    const name=(file.name||"").toLowerCase();
    return file.type.startsWith("video/")||/\\.(mov|mp4|m4v|webm|quicktime)$/.test(name);
  };
  const convertHeic=async(file)=>{
    if(!isHeicFile(file))return file;
    if(typeof window.heic2any!=="function")throw new Error("Конвертер HEIC не загрузился. Проверьте подключение к интернету и повторите выбор.");
    const converted=await window.heic2any({blob:file,toType:"image/jpeg",quality:.94});
    const jpeg=Array.isArray(converted)?converted[0]:converted;
    if(!(jpeg instanceof Blob))throw new Error("Не удалось преобразовать снимок iPhone в JPEG.");
    return new File([jpeg],(file.name||"iphone-photo").replace(/\\.(heic|heif)$/i,"")+".jpg",{type:"image/jpeg",lastModified:Date.now()});
  };

  /* HEIC is converted first; only raster photos enter the image enhancer.
     Video is stored byte-for-byte and never sent through photo processing. */
  const preparePhoto=async(file)=>{
    const converted=await convertHeic(file);
    if(window.KCImageEnhancer&&typeof window.KCImageEnhancer.enhance==="function"){
      try{
        const result=await window.KCImageEnhancer.enhance(converted,{
          tone:"soft-lavender-watercolor",autoLight:true,sharpness:true,colorBalance:true
        });
        if(result instanceof Blob)return {blob:result,enhanced:true,originalBlob:file};
      }catch(error){console.warn("ИИ-улучшение недоступно, сохраняю подготовленный снимок",error);}
    }
    try{
      const bitmap=await createImageBitmap(converted);
      // 2x browser-side resampling. This improves display density and edge
      // smoothness; it cannot recreate detail absent from the original photo.
      const sourcePixels=bitmap.width*bitmap.height;
      const scale=Math.min(2,4800/Math.max(bitmap.width,bitmap.height),Math.sqrt(24000000/Math.max(1,sourcePixels)));
      const canvas=document.createElement("canvas");
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      const context=canvas.getContext("2d",{alpha:false});
      context.imageSmoothingEnabled=true;
      context.imageSmoothingQuality="high";
      context.filter="brightness(1.035) contrast(1.055) saturate(1.035)";
      context.drawImage(bitmap,0,0,canvas.width,canvas.height);
      // Gentle unsharp mask using a lightly blurred underlay, avoiding a costly
      // full-frame convolution on phones.
      context.globalCompositeOperation="soft-light";
      context.globalAlpha=.10;
      context.drawImage(canvas,0,0,canvas.width,canvas.height);
      context.globalAlpha=1;
      context.globalCompositeOperation="source-over";
      bitmap.close?.();
      const blob=await new Promise((resolve,reject)=>{
        canvas.toBlob(value=>value?resolve(value):reject(new Error("Не удалось подготовить снимок")),"image/jpeg",.94);
      });
      return {blob,enhanced:false,originalBlob:file};
    }catch(error){
      console.warn("Подготовка копии не удалась; сохраняю исходное фото",error);
      return {blob:converted,enhanced:false,originalBlob:file};
    }
  };

  const note=root.querySelector(".ira-home-photo-note");
  const requestPersistentStorage=async()=>{
    try {
      if(navigator.storage&&navigator.storage.persist) {
        const persisted=await navigator.storage.persist();
        if(note&&!persisted) note.textContent="Фотографии сохраняются в памяти браузера. Браузер может очистить их при нехватке места; не очищайте данные сайта для сохранения кадров.";
      }
    } catch(error) { console.warn("Не удалось запросить постоянное хранение",error); }
  };
  requestPersistentStorage();
  const loadPhotos=async()=>{
    for(let slot=1;slot<=4;slot++){
      const image=root.querySelector('[data-ira-photo-preview="'+slot+'"]');
      try{
        const saved=await getPhoto(slot);
        if(saved&&saved.blob){setPreview(slot,saved.blob,saved.kind||"image");continue;}
      }catch(error){console.warn("IndexedDB недоступна для кадра "+slot,error);}
      if(image&&image.dataset.fallback){
        image.src=image.dataset.fallback;
        image.onload=()=>{
          image.hidden=false;
          const frame=image.closest(".ira-photo-frame");
          frame?.querySelector(".ira-photo-prompt")?.setAttribute("hidden","");
          frame?.querySelector(".ira-photo-plus")?.setAttribute("hidden","");
        };
        image.onerror=()=>{image.removeAttribute("src");};
      }
    }
  };
  loadPhotos();

  root.querySelectorAll("[data-ira-photo]").forEach(input=>input.addEventListener("change",async()=>{
    const file=input.files&&input.files[0],slot=String(input.dataset.iraPhoto);
    if(!file)return;
    const frame=input.closest(".ira-photo-frame");
    frame?.classList.add("is-saving");
    try{
      if(isVideoFile(file)){
        await putPhoto({
          slot,blob:file,originalBlob:file,mimeType:file.type||"video/quicktime",
          kind:"video",fileName:file.name||"video",enhancement:"not-applicable",updatedAt:Date.now()
        });
        setPreview(slot,file,"video");
        if(note)note.textContent="Видео сохранено в памяти этого браузера на устройстве. Для роликов iPhone может понадобиться поддержка кодека браузером.";
      }else if(file.type.startsWith("image/")||isHeicFile(file)){
        const prepared=await preparePhoto(file);
        await putPhoto({
          slot,blob:prepared.blob,originalBlob:prepared.originalBlob,
          mimeType:prepared.blob.type||"image/jpeg",kind:"image",
          enhancement:prepared.enhanced?"ai":"browser-2x-upscale",upscaleFactor:2,updatedAt:Date.now()
        });
        setPreview(slot,prepared.blob,"image");
        if(note)note.textContent=prepared.enhanced
          ?"Фотография преобразована и улучшена подключённым ИИ, затем сохранена на этом устройстве."
          :"Фотография подготовлена в браузере с увеличением до 2× и сохранена. Это улучшение отображения, а не генеративное восстановление деталей ИИ.";
      }else{
        throw new Error("Этот формат файла не поддерживается. Выберите фото HEIC/HEIF/JPEG/PNG или видео MOV/MP4.");
      }
    }catch(error){
      console.error("Ошибка сохранения главного кадра",error);
      if(note)note.textContent=error.message||"Не удалось сохранить файл. Проверьте свободное место и разрешения браузера.";
    }finally{
      frame?.classList.remove("is-saving");
      input.value="";
    }
  }));

  root.querySelectorAll("[data-ira-video-mute]").forEach(button=>button.addEventListener("click",event=>{
    event.preventDefault();event.stopPropagation();
    const slot=button.dataset.iraVideoMute;
    const video=root.querySelector('[data-ira-video-preview="'+slot+'"]');
    if(!video)return;
    video.muted=!video.muted;
    button.textContent=video.muted?"🔇":"🔊";
    button.setAttribute("aria-label",video.muted?"Включить звук":"Выключить звук");
    button.setAttribute("aria-pressed",String(!video.muted));
    if(!video.muted){const play=video.play();if(play&&play.catch)play.catch(()=>{});}
  }));
  root.querySelectorAll("[data-ira-video-fullscreen]").forEach(button=>button.addEventListener("click",async event=>{
    event.preventDefault();event.stopPropagation();
    const slot=button.dataset.iraVideoFullscreen;
    const video=root.querySelector('[data-ira-video-preview="'+slot+'"]');
    if(!video)return;
    try{
      if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
      else if(video.requestFullscreen)await video.requestFullscreen();
      else if(video.webkitRequestFullscreen)video.webkitRequestFullscreen();
    }catch(error){console.warn("Полноэкранный режим видео недоступен",error);}
  }));
  root.querySelectorAll("[data-ira-video-preview]").forEach(video=>{
    video.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();});
    video.addEventListener("error",()=>{
      if(note)note.textContent="Файл сохранён, но браузер не поддерживает кодек этого видео. Попробуйте MP4 с кодеком H.264.";
    });
  });

  /* Preload both supplied artworks before revealing the animated background. */
  const wash=root.querySelector(".ira-home-wash");
  const dayUrl=wash&&wash.dataset.iraArtwork;
  const sunsetUrl=wash&&wash.dataset.iraArtworkEvening;
  if(wash&&dayUrl&&sunsetUrl){
    Promise.all([dayUrl,sunsetUrl].map(url=>new Promise(resolve=>{
      const image=new Image();
      image.onload=()=>resolve(url);
      image.onerror=()=>resolve(null);
      image.src=url;
    }))).then(urls=>{
      if(!urls[0]||!urls[1])return;
      wash.style.setProperty("--ira-artwork-day",'url("'+urls[0]+'")');
      wash.style.setProperty("--ira-artwork-sunset",'url("'+urls[1]+'")');
      wash.classList.add("has-ira-artwork");
    });
  }

  /* World directory modal. */
  const modal=root.querySelector("[data-ira-world-modal]");
  const backdrop=root.querySelector("[data-ira-world-backdrop]");
  const openers=document.querySelectorAll("[data-ira-world-open]");
  const closers=root.querySelectorAll("[data-ira-world-close]");
  let previousFocus=null;
  const open=()=>{
    previousFocus=document.activeElement;modal.hidden=false;backdrop.hidden=false;
    document.body.style.overflow="hidden";
    modal.querySelector("[data-ira-world-close]")?.focus();
  };
  const close=()=>{
    modal.hidden=true;backdrop.hidden=true;document.body.style.overflow="";
    previousFocus?.focus?.();
  };
  openers.forEach(button=>button.addEventListener("click",open));
  closers.forEach(button=>button.addEventListener("click",close));
  backdrop?.addEventListener("click",close);
  document.addEventListener("keydown",event=>{
    if(modal.hidden)return;
    if(event.key==="Escape"){close();return;}
    if(event.key==="Tab"){
      const items=[...modal.querySelectorAll('button:not([disabled]),a[href]')];
      if(!items.length)return;
      const first=items[0],last=items[items.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  });
  window.addEventListener("pagehide",()=>{
    resetDepth();
    root.querySelectorAll("[data-ira-photo-preview],[data-ira-video-preview]").forEach(media=>{
      if(media.dataset.objectUrl){URL.revokeObjectURL(media.dataset.objectUrl);delete media.dataset.objectUrl;}
    });
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden)resetDepth();});
})();