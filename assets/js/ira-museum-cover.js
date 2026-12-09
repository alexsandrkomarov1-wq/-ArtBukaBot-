(() => {
  "use strict";
  const root=document.querySelector(".ira-museum-cover");
  if(!root)return;
  const base=(document.documentElement.dataset.baseurl||"").replace(/\/$/,"");
  const layers=[...root.querySelectorAll("[data-panorama-layer]")];
  const counter=root.querySelector("[data-panorama-counter]");
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const local=[
    base+"/assets/hero/ira-florence-day.webp",
    base+"/assets/hero/ira-florence-sunset.webp"
  ];
  const museum=Array.from({length:7},(_,i)=>"https://virtual.rusmuseumvrm.ru/images/sh/"+String(i+1).padStart(3,"0")+".jpg");
  let images=[],index=0,front=0,timer=null;
  const probe=url=>new Promise(resolve=>{const image=new Image();image.onload=()=>resolve(url);image.onerror=()=>resolve(null);image.src=url;});
  const paint=(next,direction=1)=>{
    if(!images.length)return;
    index=(next+images.length)%images.length;
    const back=1-front;
    layers[back].style.backgroundImage='url("'+images[index]+'")';
    layers[back].style.transform=reduce?"none":(direction>0?"scale(1.04) translateX(1%)":"scale(1.04) translateX(-1%)");
    layers[back].classList.add("is-active");
    layers[front].classList.remove("is-active");
    front=back;
    if(counter)counter.textContent=String(index+1).padStart(2,"0")+" / "+String(images.length).padStart(2,"0");
  };
  const start=async()=>{
    const localFound=(await Promise.all(local.map(probe))).filter(Boolean);
    images=localFound.length?localFound:(await Promise.all(museum.map(probe))).filter(Boolean);
    if(!images.length)return;
    paint(0);
    if(!reduce&&images.length>1)timer=window.setInterval(()=>paint(index+1,1),18000);
  };
  root.querySelector("[data-panorama-prev]")?.addEventListener("click",()=>{if(timer)clearInterval(timer);paint(index-1,-1);});
  root.querySelector("[data-panorama-next]")?.addEventListener("click",()=>{if(timer)clearInterval(timer);paint(index+1,1);});
  start();

  const modal=root.querySelector("[data-album-modal]");
  const backdrop=root.querySelector("[data-album-backdrop]");
  const openButtons=root.querySelectorAll("[data-album-open]");
  const closeButton=root.querySelector("[data-album-close]");
  let focusReturn=null;
  const open=()=>{focusReturn=document.activeElement;modal.hidden=false;backdrop.hidden=false;document.body.style.overflow="hidden";closeButton?.focus();};
  const close=()=>{modal.hidden=true;backdrop.hidden=true;document.body.style.overflow="";focusReturn?.focus?.();};
  openButtons.forEach(button=>button.addEventListener("click",open));
  closeButton?.addEventListener("click",close);
  backdrop?.addEventListener("click",close);
  document.addEventListener("keydown",event=>{if(!modal||modal.hidden)return;if(event.key==="Escape")close();});
})();