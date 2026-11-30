(() => {
  const input=document.getElementById("family-media-file");
  const preview=document.getElementById("studio-preview");
  const enhance=document.getElementById("enhance-photo");
  const download=document.getElementById("download-enhanced");
  const status=document.getElementById("studio-status");
  const level=document.getElementById("video-enhance-level");
  const levelValue=document.getElementById("video-enhance-value");
  if(!input||!preview||!enhance||!download||!status||!level)return;
  let sourceUrl=null,enhancedUrl=null,currentType=null,currentImage=null,videoNode=null;
  const clearUrl=url=>{if(url)URL.revokeObjectURL(url);};
  function resetResult(){
    clearUrl(enhancedUrl);enhancedUrl=null;download.hidden=true;download.removeAttribute("href");
    enhance.disabled=currentType!=="image";
  }
  input.addEventListener("change",()=>{
    const file=input.files&&input.files[0];if(!file)return;
    if(!file.type.startsWith("image/")&&!file.type.startsWith("video/")){status.textContent="Выберите изображение или видео.";return;}
    clearUrl(sourceUrl);sourceUrl=URL.createObjectURL(file);currentType=file.type.startsWith("image/")?"image":"video";currentImage=null;videoNode=null;resetResult();
    if(currentType==="image"){
      const image=new Image();
      image.onload=()=>{currentImage=image;preview.innerHTML='<div class="studio-media-card"><span>ОРИГИНАЛ</span><img class="studio-image" id="studio-original" alt="Исходная семейная фотография"></div><div class="studio-media-card studio-result-card"><span>УЛУЧШЕННАЯ КОПИЯ</span><div class="studio-placeholder" id="studio-result-placeholder">Нажмите «Улучшить фотографию»</div></div>';document.getElementById("studio-original").src=sourceUrl;};
      image.onerror=()=>{status.textContent="Не удалось открыть это изображение в браузере.";};
      image.src=sourceUrl;status.textContent="Фото готово. Оригинал сохранён без изменений.";
    }else{
      preview.innerHTML='<div class="studio-media-card studio-video-card"><span>ПРЕДВАРИТЕЛЬНЫЙ ПРОСМОТР</span><video id="studio-video" controls playsinline></video></div>';
      videoNode=document.getElementById("studio-video");videoNode.src=sourceUrl;applyVideoFilter();
      status.textContent="Видео можно просмотреть с предварительной коррекцией. Исходный файл не изменяется.";
    }
  });
  function applyVideoFilter(){
    if(!videoNode)return;
    const amount=Number(level.value)/100;
    videoNode.style.filter="contrast("+(1+amount*.18)+") saturate("+(1+amount*.16)+") brightness("+(1+amount*.035)+")";
    levelValue.textContent=level.value+"%";
  }
  level.addEventListener("input",applyVideoFilter);
  enhance.addEventListener("click",()=>{
    if(!currentImage||currentType!=="image")return;
    enhance.disabled=true;status.textContent="Готовим улучшенную копию…";
    try{
      const width=currentImage.naturalWidth,height=currentImage.naturalHeight;
      if(width*height>12000000)throw new Error("Для стабильной работы на телефонах и старых компьютерах выберите фото до 12 мегапикселей. Оригинал не изменён.");
      const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
      const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.drawImage(currentImage,0,0);
      const frame=ctx.getImageData(0,0,width,height),data=frame.data;
      let min=255,max=0;
      for(let p=0;p<data.length;p+=4){const y=.2126*data[p]+.7152*data[p+1]+.0722*data[p+2];if(y<min)min=y;if(y>max)max=y;}
      const span=Math.max(1,max-min),contrast=1.08,saturation=1.06;
      for(let p=0;p<data.length;p+=4){
        let r=((data[p]-min)*255/span-127.5)*contrast+127.5;
        let g=((data[p+1]-min)*255/span-127.5)*contrast+127.5;
        let b=((data[p+2]-min)*255/span-127.5)*contrast+127.5;
        const gray=.2126*r+.7152*g+.0722*b;
        data[p]=Math.max(0,Math.min(255,gray+(r-gray)*saturation));
        data[p+1]=Math.max(0,Math.min(255,gray+(g-gray)*saturation));
        data[p+2]=Math.max(0,Math.min(255,gray+(b-gray)*saturation));
      }
      ctx.putImageData(frame,0,0);
      canvas.toBlob(blob=>{
        if(!blob){status.textContent="Не удалось создать копию. Попробуйте другое фото.";enhance.disabled=false;return;}
        clearUrl(enhancedUrl);enhancedUrl=URL.createObjectURL(blob);
        const old=document.getElementById("studio-result-placeholder");
        if(old)old.outerHTML='<img class="studio-image" id="studio-enhanced-image" alt="Улучшенная копия фотографии">';
        const result=document.getElementById("studio-enhanced-image");if(result)result.src=enhancedUrl;
        download.href=enhancedUrl;download.download="family-photo-enhanced.webp";download.hidden=false;
        status.textContent="Готово. Это базовая автоматическая коррекция света и цвета, не ИИ-реставрация. Оригинал остался нетронутым.";
        enhance.disabled=false;
      },"image/webp",.94);
    }catch(error){status.textContent=error.message||"Не удалось обработать фото.";enhance.disabled=false;}
  });
  window.addEventListener("beforeunload",()=>{clearUrl(sourceUrl);clearUrl(enhancedUrl);});
})();