(() => {
  "use strict";
  const root=document.querySelector(".ira-home");
  if(!root)return;
  const modal=root.querySelector("[data-ira-world-modal]");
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
})();
