(() => {
  "use strict";
  const root=document.querySelector(".ira-home");
  if(!root)return;
  const modal=root.querySelector("[data-ira-world-modal]");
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
  root.querySelectorAll("[data-ira-photo]").forEach(input=>input.addEventListener("change",()=>{const file=input.files&&input.files[0];if(!file||!file.type.startsWith("image/"))return;const preview=root.querySelector('[data-ira-photo-preview="'+input.dataset.iraPhoto+'"]');if(!preview)return;const frame=input.closest(".ira-photo-frame");const prompt=frame&&frame.querySelector(".ira-photo-prompt");const plus=frame&&frame.querySelector(".ira-photo-plus");if(preview.dataset.objectUrl)URL.revokeObjectURL(preview.dataset.objectUrl);const url=URL.createObjectURL(file);preview.dataset.objectUrl=url;preview.src=url;preview.hidden=false;if(prompt)prompt.hidden=true;if(plus)plus.hidden=true;}));
  window.addEventListener("pagehide",()=>root.querySelectorAll("[data-ira-photo-preview]").forEach(img=>{if(img.dataset.objectUrl)URL.revokeObjectURL(img.dataset.objectUrl);}));
  document.addEventListener("visibilitychange",()=>{if(document.hidden)resetDepth();});
})();
