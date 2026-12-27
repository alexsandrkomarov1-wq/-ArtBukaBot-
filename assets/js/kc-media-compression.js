(() => {
  "use strict";
  const MAX_BYTES=400*1024, TARGET_BYTES=380*1024;
  const extension=name=>(String(name||"").split(".").pop()||"").toLowerCase();
  const isHeic=file=>["heic","heif"].includes(extension(file.name))||/image\/(heic|heif)/i.test(file.type||"");
  let heicLoader=null;
  const loadHeic2any=()=>{
    if(typeof window.heic2any==="function")return Promise.resolve(window.heic2any);
    if(heicLoader)return heicLoader;
    heicLoader=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js";
      script.async=true;
      const fail=()=>{
        script.remove();
        heicLoader=null;
        reject(new Error("Не удалось загрузить HEIC-конвертер. Проверьте подключение и повторите только обработку HEIC."));
      };
      const timer=window.setTimeout(fail,10000);
      script.onload=()=>{
        window.clearTimeout(timer);
        if(typeof window.heic2any==="function")resolve(window.heic2any);
        else fail();
      };
      script.onerror=()=>{
        window.clearTimeout(timer);
        fail();
      };
      document.head.append(script);
    });
    return heicLoader;
  };
  const toJpeg=async file=>{
    if(!isHeic(file))return file;
    const convert=await loadHeic2any();
    const result=await convert({blob:file,toType:"image/jpeg",quality:.9});
    const blob=Array.isArray(result)?result[0]:result;
    if(!(blob instanceof Blob))throw new Error("Не удалось преобразовать HEIC в JPEG.");
    return new File([blob],String(file.name||"photo").replace(/\.(heic|heif)$/i,"")+".jpg",{type:"image/jpeg",lastModified:Date.now()});
  };
  const decode=async file=>{
    if(typeof createImageBitmap==="function")return await createImageBitmap(file);
    return await new Promise((resolve,reject)=>{
      const url=URL.createObjectURL(file),img=new Image();
      img.onload=()=>{URL.revokeObjectURL(url);resolve(img);};
      img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Браузер не смог прочитать изображение."));};
      img.src=url;
    });
  };
  const canvasBlob=(canvas,quality)=>new Promise((resolve,reject)=>{
    canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Не удалось сжать изображение.")),"image/jpeg",quality);
  });
  async function prepareImage(file,options={}){
    const maxBytes=options.maxBytes||MAX_BYTES,targetBytes=options.targetBytes||TARGET_BYTES;
    const maxDimension=options.maxDimension||2400;
    const source=await toJpeg(file);
    if(!/^image\//i.test(source.type||"")&&!["jpg","jpeg","png","webp","bmp","avif","tif","tiff"].includes(extension(source.name)))throw new Error("Выберите JPG, PNG или HEIC.");
    const bitmap=await decode(source);
    try{
      let scale=Math.min(1,maxDimension/Math.max(bitmap.width,bitmap.height));
      let width=Math.max(1,Math.round(bitmap.width*scale)),height=Math.max(1,Math.round(bitmap.height*scale));
      let blob=null;
      for(let pass=0;pass<8;pass++){
        const canvas=document.createElement("canvas");
        canvas.width=width;canvas.height=height;
        const ctx=canvas.getContext("2d",{alpha:false});
        if(!ctx)throw new Error("Не удалось создать область обработки фото.");
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
        ctx.fillStyle="#fff";ctx.fillRect(0,0,width,height);ctx.drawImage(bitmap,0,0,width,height);
        for(const quality of [.88,.82,.76,.70,.64,.58,.52]){
          blob=await canvasBlob(canvas,quality);
          if(blob.size<=targetBytes)break;
        }
        canvas.width=1;canvas.height=1;
        if(blob&&blob.size<=maxBytes)break;
        width=Math.max(1,Math.round(width*.82));height=Math.max(1,Math.round(height*.82));
      }
      if(!blob||blob.size>maxBytes)throw new Error("Фото не удалось уменьшить до 400 КБ. Попробуйте другой снимок.");
      const name=String(file.name||"photo").replace(/\.[^.]+$/,"")+".jpg";
      return new File([blob],name,{type:"image/jpeg",lastModified:file.lastModified||Date.now()});
    }finally{bitmap.close?.();}
  }
  window.KCMediaStorage=Object.freeze({prepareImage,isHeic,loadHeic2any,MAX_BYTES,TARGET_BYTES});
})();