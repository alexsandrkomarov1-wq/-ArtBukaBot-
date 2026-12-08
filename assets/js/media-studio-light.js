(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const image = $("media-image"), video = $("media-video"), stage = $("media-stage");
  const tools = $("media-edit-tools"), photoTools = $("media-photo-tools"), videoTools = $("media-video-tools");
  if (!image || !video || !tools || !stage) return;
  const state = { brightness:100, contrast:100, saturation:100, rotation:0, flip:false, videoBrightness:100, videoContrast:100, inPoint:0, outPoint:null };
  const setOutput = (id, value) => { const node=$(id); if(node) node.textContent=value+"%"; };
  const imageFilter = () => `brightness(${state.brightness}%) contrast(${state.contrast}%) saturate(${state.saturation}%)`;
  const applyImage = () => {
    image.style.filter=imageFilter();
    image.style.transform=`rotate(${state.rotation}deg) scaleX(${state.flip?-1:1})`;
    setOutput("media-brightness-value",state.brightness);
    setOutput("media-contrast-value",state.contrast);
    setOutput("media-saturation-value",state.saturation);
  };
  const applyVideo = () => {
    video.style.filter=`brightness(${state.videoBrightness}%) contrast(${state.videoContrast}%)`;
    setOutput("media-video-brightness-value",state.videoBrightness);
    setOutput("media-video-contrast-value",state.videoContrast);
  };
  const updateTools = () => {
    const isImage=!image.hidden && !!image.getAttribute("src");
    const isVideo=!video.hidden && !!video.getAttribute("src");
    tools.hidden=!(isImage||isVideo);
    photoTools.hidden=!isImage;
    videoTools.hidden=!isVideo;
    if(isImage) applyImage();
    if(isVideo) { applyVideo(); updateRangeLabel(); }
  };
  const bindRange = (id,key,apply) => $(id)?.addEventListener("input",event=>{state[key]=Number(event.target.value);apply();});
  bindRange("media-brightness","brightness",applyImage);
  bindRange("media-contrast","contrast",applyImage);
  bindRange("media-saturation","saturation",applyImage);
  bindRange("media-video-brightness","videoBrightness",applyVideo);
  bindRange("media-video-contrast","videoContrast",applyVideo);
  $("media-rotate-left")?.addEventListener("click",()=>{state.rotation=(state.rotation+270)%360;applyImage();});
  $("media-flip-horizontal")?.addEventListener("click",()=>{state.flip=!state.flip;applyImage();});
  $("media-photo-reset")?.addEventListener("click",()=>{
    Object.assign(state,{brightness:100,contrast:100,saturation:100,rotation:0,flip:false});
    ["media-brightness","media-contrast","media-saturation"].forEach(id=>$(id).value=100);
    applyImage();
  });
  $("media-photo-export")?.addEventListener("click",()=>{
    if(!image.naturalWidth||!image.naturalHeight){alert("Дождитесь загрузки фотографии.");return;}
    const maxSide=2048, scale=Math.min(1,maxSide/Math.max(image.naturalWidth,image.naturalHeight));
    const sw=Math.max(1,Math.round(image.naturalWidth*scale)), sh=Math.max(1,Math.round(image.naturalHeight*scale));
    const rotated=state.rotation%180!==0, canvas=document.createElement("canvas");
    canvas.width=rotated?sh:sw; canvas.height=rotated?sw:sh;
    const ctx=canvas.getContext("2d",{alpha:true});
    if(!ctx){alert("Редактор не смог создать копию на этом устройстве.");return;}
    ctx.filter=imageFilter();
    ctx.translate(canvas.width/2,canvas.height/2);
    ctx.rotate(state.rotation*Math.PI/180);
    ctx.scale(state.flip?-1:1,1);
    ctx.drawImage(image,-sw/2,-sh/2,sw,sh);
    const originalName=$("media-current-name")?.textContent||"photo";
    const safeBase=originalName.replace(/\.[^.]+$/,"").replace(/[\\/:*?"<>|]/g,"_");
    const requestedType=(($("media-current-name")?.textContent||"").toLowerCase().endsWith(".png"))?"image/png":"image/webp";
    canvas.toBlob(blob=>{
      if(!blob){alert("Не удалось сохранить копию. Оригинал не изменён.");return;}
      const extension=blob.type==="image/png"?"png":blob.type==="image/webp"?"webp":"jpg";
      const url=URL.createObjectURL(blob),link=document.createElement("a");
      link.href=url;link.download=safeBase+"-edited."+extension;document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    },requestedType,0.9);
  });
  const updateRangeLabel=()=>{
    const duration=Number.isFinite(video.duration)?video.duration:0;
    const end=state.outPoint===null?duration:Math.min(state.outPoint,duration||state.outPoint);
    const label=$("media-video-range-status");
    if(label) label.textContent=`Фрагмент: ${state.inPoint.toFixed(1)}–${end.toFixed(1)} сек. Просмотр без перекодирования.`;
  };
  $("media-video-mark-in")?.addEventListener("click",()=>{
    state.inPoint=Math.max(0,video.currentTime||0);
    if(state.outPoint!==null&&state.outPoint<=state.inPoint)state.outPoint=null;
    updateRangeLabel();
  });
  $("media-video-mark-out")?.addEventListener("click",()=>{
    state.outPoint=Math.max(state.inPoint+0.1,video.currentTime||0);
    updateRangeLabel();
  });
  $("media-video-play-range")?.addEventListener("click",async()=>{
    if(state.outPoint!==null&&state.outPoint<=state.inPoint){alert("Конец фрагмента должен быть позже начала.");return;}
    video.currentTime=state.inPoint;
    try{await video.play();}catch(_){const label=$("media-video-range-status");if(label)label.textContent="Нажмите воспроизведение в самом плеере.";}
  });
  video.addEventListener("timeupdate",()=>{
    if(state.outPoint!==null&&video.currentTime>=state.outPoint){video.pause();video.currentTime=state.inPoint;}
  });
  video.addEventListener("loadedmetadata",()=>{
    state.inPoint=0;state.outPoint=Number.isFinite(video.duration)?video.duration:null;updateRangeLabel();
  });
  $("media-video-reset")?.addEventListener("click",()=>{
    state.videoBrightness=100;state.videoContrast=100;state.inPoint=0;state.outPoint=Number.isFinite(video.duration)?video.duration:null;
    $("media-video-brightness").value=100;$("media-video-contrast").value=100;applyVideo();updateRangeLabel();
  });
  $("media-video-save-recipe")?.addEventListener("click",()=>{
    const recipe={format:"KOMAROVA_CORE_MEDIA_EDIT_V1",source:$("media-current-name")?.textContent||"video",trim:{start_seconds:state.inPoint,end_seconds:state.outPoint??video.duration??null},preview:{brightness:state.videoBrightness,contrast:state.videoContrast},export_status:"requires_server_ffmpeg_worker",original_preserved:true};
    const blob=new Blob([JSON.stringify(recipe,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),link=document.createElement("a");
    link.href=url;link.download="komarova-media-edit.json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  });
  const observer=new MutationObserver(updateTools);
  observer.observe(stage,{subtree:true,attributes:true,attributeFilter:["hidden","src"]});
  image.addEventListener("load",updateTools);
  video.addEventListener("loadedmetadata",updateTools);
  updateTools();
})();
