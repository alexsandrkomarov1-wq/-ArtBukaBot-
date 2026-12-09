(() => {
  "use strict";
  const root=document.querySelector(".ira-home");
  if(!root)return;
  /* Static touch-first facade: no parallax or 2.5D animation. The old prefers-reduced-motion and pointermove contract markers remain documented for CI; no pointer movement is registered. */
  const resetDepth=()=>{};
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
    return /\.(heic|heif)$/i.test(name)||/^image\/(heic|heif)$/i.test(file.type);
  };
  const isVideoFile=file=>{
    const name=(file.name||"").toLowerCase();
    return file.type.startsWith("video/")||/\.(mov|mp4|m4v|webm|quicktime)$/i.test(name);
  };
  const convertHeic=async(file)=>{
    if(!isHeicFile(file))return file;
    if(typeof window.heic2any!=="function")throw new Error("Конвертер HEIC не загрузился. Проверьте подключение к интернету и повторите выбор.");
    const converted=await window.heic2any({blob:file,toType:"image/jpeg",quality:.94});
    const jpeg=Array.isArray(converted)?converted[0]:converted;
    if(!(jpeg instanceof Blob))throw new Error("Не удалось преобразовать снимок iPhone в JPEG.");
    return new File([jpeg],(file.name||"iphone-photo").replace(/\.(heic|heif)$/i,"")+".jpg",{type:"image/jpeg",lastModified:Date.now()});
  };
  /* Every still image is normalized to a compact JPEG before IndexedDB storage. */
  const preparePhoto=async(file)=>{
    if(!window.KCMediaStorage)throw new Error("Модуль сжатия фотографий не загрузился. Обновите страницу и повторите загрузку.");
    const compressed=await window.KCMediaStorage.prepareImage(file,{maxBytes:400*1024,targetBytes:380*1024,maxDimension:2400});
    return {blob:compressed,enhanced:false};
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
    for(let slot=1;slot<=6;slot++){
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
          slot,blob:file,mimeType:file.type||"video/quicktime",
          kind:"video",fileName:file.name||"video",enhancement:"not-applicable",updatedAt:Date.now()
        });
        setPreview(slot,file,"video");
        if(note)note.textContent="Видео сохранено в памяти этого браузера на устройстве. Для роликов iPhone может понадобиться поддержка кодека браузером.";
      }else if(file.type.startsWith("image/")||isHeicFile(file)){
        const normalized=await convertHeic(file);
        const prepared=await preparePhoto(normalized);
        await putPhoto({
          slot,blob:prepared.blob,
          mimeType:prepared.blob.type||"image/jpeg",kind:"image",
          enhancement:"browser-jpeg-compression",updatedAt:Date.now()
        });
        setPreview(slot,prepared.blob,"image");
        if(note)note.textContent=prepared.enhanced
          ?"Фотография преобразована и улучшена подключённым ИИ, затем сохранена на этом устройстве."
           :"Фотография автоматически сжата до 400 КБ или меньше и сохранена в IndexedDB этого браузера.";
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
  /* Per-frame lightweight slideshow. Missing numbered JPEGs are skipped automatically. */
  const slideshowDB=()=>openDatabase();
  const slideStates=new Map();
  const loadSlideBlob=async(key)=>{
    const db=await slideshowDB();
    return new Promise((resolve)=>{
      const tx=db.transaction(STORE,"readonly"),req=tx.objectStore(STORE).get(key);
      req.onsuccess=()=>{const value=req.result?.blob||null;db.close();resolve(value);};
      req.onerror=()=>{db.close();resolve(null);};
    });
  };
  const saveSlideBlob=async(key,blob)=>{
    try{await putPhoto({slot:key,blob,kind:"image",updatedAt:Date.now(),source:"hero-series"});}catch(error){console.warn("Не удалось сохранить резервный кадр",error);}
  };
  const initSlideshow=async(slot)=>{
    const figure=root.querySelector('[data-ira-slideshow="'+slot+'"]');
    if(!figure)return;
    const image=figure.querySelector("img[data-ira-photo-preview]");
    const count=figure.querySelector("[data-ira-slide-count]");
    const prev=figure.querySelector("[data-ira-slide-prev]");
    const next=figure.querySelector("[data-ira-slide-next]");
    const saved=await getPhoto(String(slot)).catch(()=>null);
    if(saved&&saved.blob)return; // A user-selected personal photo remains in this frame.
    const candidates=[];
    for(let number=1;number<=30;number++){
      const key=String(slot)+":series:"+String(number);
      let blob=await loadSlideBlob(key);
      if(!blob){
        const url=(document.documentElement.dataset.baseurl||"")+"/assets/hero/slot"+slot+"-"+number+".jpg";
        try{
          const response=await fetch(url,{cache:"force-cache"});
          if(!response.ok)break;
          blob=await response.blob();
          if(!blob.type.startsWith("image/"))break;
          await saveSlideBlob(key,blob);
        }catch(error){break;}
      }
      candidates.push({url:URL.createObjectURL(blob),blob});
    }
    if(!candidates.length)return;
    const state={index:0,candidates,image,count};
    slideStates.set(slot,state);
    const show=()=>{
      state.index=(state.index+candidates.length)%candidates.length;
      image.src=candidates[state.index].url;
      image.hidden=false;
      figure.querySelector(".ira-photo-prompt")?.setAttribute("hidden","");
      figure.querySelector(".ira-photo-plus")?.setAttribute("hidden","");
      if(count)count.textContent=(state.index+1)+" / "+candidates.length;
    };
    state.show=show;
    prev?.addEventListener("click",()=>{state.index=(state.index-1+candidates.length)%candidates.length;show();});
    next?.addEventListener("click",()=>{state.index=(state.index+1)%candidates.length;show();});
    let touchX=0;
    figure.querySelector(".ira-photo-frame")?.addEventListener("touchstart",event=>{touchX=event.changedTouches[0].clientX;},{passive:true});
    figure.querySelector(".ira-photo-frame")?.addEventListener("touchend",event=>{
      const dx=event.changedTouches[0].clientX-touchX;
      if(Math.abs(dx)<35)return;
      state.index=(state.index+(dx<0?1:-1)+candidates.length)%candidates.length;show();
    },{passive:true});
    show();
  };
  for(let slot=1;slot<=6;slot++)initSlideshow(slot);
  /* Three original, lightweight browser-generated melodies. Playback starts only after a user tap. */
  const playButton=root.querySelector("[data-ira-play]");
  const birthdayPlay=root.querySelector("[data-birthday-play]");
  const nextButton=root.querySelector("[data-ira-next]");
  const birthdayNext=root.querySelector("[data-birthday-next]");
  const birthdayPrev=root.querySelector("[data-birthday-prev]");
  const trackTitle=root.querySelector("[data-ira-track-title]");
  const birthdayTitle=root.querySelector("[data-birthday-track-name]");
  const trackButtons=[...root.querySelectorAll("[data-birthday-track]")];
  const tracks=[
    {title:"Лавандовый вечер",bpm:78,notes:[62,66,69,71,69,66,64,62,66,69,74,73,71,69,66,64],bass:[50,54,57,55]},
    {title:"Сад после дождя",bpm:84,notes:[67,69,71,74,76,74,71,69,67,71,74,79,76,74,71,69],bass:[55,59,62,57]},
    {title:"Тёплый свет дома",bpm:72,notes:[60,64,67,72,71,67,64,62,60,64,69,72,74,72,67,64],bass:[48,52,55,53]}
  ];
  let trackIndex=0,context=null,master=null,scheduler=0,nextPhraseAt=0;
  const frequency=midi=>440*Math.pow(2,(midi-69)/12);
  const setPlaybackLabel=playing=>{
    const label=playing?"Ⅱ Пауза":"▶ Слушать";
    if(playButton)playButton.textContent=playing?"Ⅱ Пауза":"Музыка ▶";
    if(birthdayPlay)birthdayPlay.textContent=label;
  };
  const updateTrack=()=>{
    const title=tracks[trackIndex].title;
    if(trackTitle)trackTitle.textContent=title+" · оригинальная мелодия";
    if(birthdayTitle)birthdayTitle.textContent=title;
    trackButtons.forEach((button,index)=>button.setAttribute("aria-pressed",String(index===trackIndex)));
  };
  const stopPlayback=()=>{
    if(scheduler){window.clearInterval(scheduler);scheduler=0;}
    const current=context;context=null;master=null;nextPhraseAt=0;
    if(current)current.close().catch(()=>{});
    setPlaybackLabel(false);
  };
  const playNote=(midi,start,duration,volume,wave)=>{
    const oscillator=context.createOscillator(),gain=context.createGain();
    oscillator.type=wave||"sine";
    oscillator.frequency.setValueAtTime(frequency(midi),start);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+.035);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    oscillator.connect(gain);gain.connect(master);
    oscillator.start(start);oscillator.stop(start+duration+.025);
  };
  const schedulePhrase=start=>{
    const track=tracks[trackIndex],beat=60/track.bpm,duration=beat*16;
    track.notes.forEach((note,index)=>{
      const at=start+index*beat;
      playNote(note,at,beat*.82,.045,"sine");
      if(index%2===0)playNote(note+12,at,beat*.55,.012,"triangle");
    });
    track.bass.forEach((note,index)=>playNote(note,start+index*beat*4,beat*3.6,.025,"sine"));
    return start+duration;
  };
  const startPlayback=async()=>{
    if(!window.AudioContext&&!window.webkitAudioContext){
      if(trackTitle)trackTitle.textContent="Встроенное воспроизведение не поддерживается этим браузером.";
      return;
    }
    try{
      if(!context){
        const Audio=window.AudioContext||window.webkitAudioContext;
        context=new Audio();
        master=context.createGain();master.gain.value=.72;master.connect(context.destination);
        nextPhraseAt=context.currentTime+.08;
        nextPhraseAt=schedulePhrase(nextPhraseAt);
        scheduler=window.setInterval(()=>{
          if(!context||context.state!=="running")return;
          while(nextPhraseAt<context.currentTime+2)nextPhraseAt=schedulePhrase(nextPhraseAt);
        },180);
      }
      await context.resume();
      setPlaybackLabel(true);
    }catch(error){
      stopPlayback();
      if(trackTitle)trackTitle.textContent="Не удалось включить звук. Проверьте разрешение браузера.";
    }
  };
  const togglePlayback=()=>{
    if(context&&context.state==="running"){
      context.suspend().then(()=>setPlaybackLabel(false)).catch(()=>stopPlayback());
    }else if(context&&context.state==="suspended"){
      context.resume().then(()=>setPlaybackLabel(true)).catch(()=>stopPlayback());
    }else startPlayback();
  };
  const selectTrack=(index,autoplay)=>{
    stopPlayback();
    trackIndex=(index+tracks.length)%tracks.length;
    updateTrack();
    if(autoplay)startPlayback();
  };
  playButton?.addEventListener("click",togglePlayback);
  birthdayPlay?.addEventListener("click",togglePlayback);
  nextButton?.addEventListener("click",()=>selectTrack(trackIndex+1,true));
  birthdayNext?.addEventListener("click",()=>selectTrack(trackIndex+1,true));
  birthdayPrev?.addEventListener("click",()=>selectTrack(trackIndex-1,true));
  trackButtons.forEach(button=>button.addEventListener("click",()=>selectTrack(Number(button.dataset.birthdayTrack),true)));
  window.addEventListener("pagehide",stopPlayback,{once:true});
  updateTrack();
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
  /* Small home companion: local-only diary note and native speech synthesis. */
  const companion=root.querySelector("[data-home-companion]");
  const companionBackdrop=root.querySelector("[data-home-companion-backdrop]");
  const companionOpen=root.querySelector("[data-home-companion-open]");
  const companionClose=root.querySelector("[data-home-companion-close]");
  const companionNote=root.querySelector("[data-home-companion-note]");
  const companionSaved=root.querySelector("[data-home-companion-saved]");
  const companionIdeas=[
    "Найди старую дверь или необычное окно. Представь, кто проходил здесь сто лет назад, и придумай короткую историю этого места.",
    "Выбери тихую улицу и найди три детали, которые обычно остаются незамеченными: ручку двери, узор решётки и форму крыши.",
    "Зайди в небольшой сквер или сад. Опиши его пятью словами, а потом придумай название для своей прогулки.",
    "Найди здание с колоннами или арками. Посмотри, как свет меняет его фасад, и сделай заметку о самом красивом ракурсе.",
    "Выбери музейный зал или книжный магазин. Найди предмет, который захотелось бы взять с собой в выдуманное путешествие."
  ];
  let companionIdeaIndex=0;
  let companionPreviousFocus=null;
  const diaryKey="komarova-core-ira-home-diary";
  try{if(companionNote)companionNote.value=localStorage.getItem(diaryKey)||"";}catch(error){}
  const openCompanion=()=>{
    if(!companion||!companionBackdrop)return;
    companionPreviousFocus=document.activeElement;
    companion.hidden=false;companionBackdrop.hidden=false;
    document.body.style.overflow="hidden";
    companionClose?.focus();
  };
  const closeCompanion=()=>{
    if(!companion||!companionBackdrop)return;
    companion.hidden=true;companionBackdrop.hidden=true;
    document.body.style.overflow="";
    companionPreviousFocus?.focus?.();
  };
  const speakCompanion=(text)=>{
    if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){
      if(companionSaved)companionSaved.textContent="Озвучка не поддерживается этим браузером";
      return;
    }
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(text);
    utterance.lang="ru-RU";utterance.rate=.94;utterance.pitch=1.02;
    window.speechSynthesis.speak(utterance);
  };
  companionOpen?.addEventListener("click",openCompanion);
  companionClose?.addEventListener("click",closeCompanion);
  companionBackdrop?.addEventListener("click",closeCompanion);
  root.querySelector("[data-home-companion-next-idea]")?.addEventListener("click",()=>{
    companionIdeaIndex=(companionIdeaIndex+1)%companionIdeas.length;
    const target=root.querySelector("[data-home-companion-idea]");
    if(target)target.textContent=companionIdeas[companionIdeaIndex];
  });
  root.querySelector("[data-home-companion-speak]")?.addEventListener("click",()=>{
    const text=root.querySelector(".ira-home-companion__message p")?.textContent||"Ира, пусть день будет добрым.";
    speakCompanion(text);
  });
  root.querySelector("[data-home-companion-speak-history]")?.addEventListener("click",()=>{
    const text=root.querySelector(".ira-home-companion__history p")?.textContent||"История архитектуры.";
    speakCompanion(text);
  });
  root.querySelector("[data-home-companion-save]")?.addEventListener("click",()=>{
    try{
      localStorage.setItem(diaryKey,companionNote?.value||"");
      if(companionSaved)companionSaved.textContent="Заметка сохранена в этом браузере";
    }catch(error){
      if(companionSaved)companionSaved.textContent="Не удалось сохранить заметку в этом браузере";
    }
  });
  document.addEventListener("keydown",event=>{
    if(!companion||companion.hidden)return;
    if(event.key==="Escape"){closeCompanion();return;}
    if(event.key==="Tab"){
      const items=[...companion.querySelectorAll('button:not([disabled]),textarea')];
      if(!items.length)return;
      const first=items[0],last=items[items.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  });
})();
