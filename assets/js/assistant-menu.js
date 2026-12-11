(function(){
  "use strict";
  function init(){
    const drawer=document.querySelector("[data-kc-menu-drawer]");
    const toggle=document.querySelector("[data-kc-menu-toggle]");
    const backdrop=document.querySelector("[data-kc-menu-backdrop]");
    const close=document.querySelector("[data-kc-menu-close]");
    const search=document.querySelector("[data-kc-menu-search]");
    const items=[...document.querySelectorAll(".kc-menu-item")];
    const empty=document.querySelector("[data-kc-menu-empty]");
    if(!drawer||!toggle||!backdrop||!close||!search)return;
    let previousFocus=null;
    const isPush=()=>window.matchMedia("(min-width: 1000px)").matches;
    function open(event){
      previousFocus=document.activeElement;
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden","false");
      backdrop.hidden=true;
      toggle.setAttribute("aria-expanded","true");
      document.body.classList.remove("kc-menu-lock");
      document.body.classList.add("kc-menu-push");
      if(!event||event.type!=="pointerenter")close.focus();
    }
    function shut(){
      if(typeof closeClock==="function")closeClock();
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden","true");
      backdrop.hidden=true;
      toggle.setAttribute("aria-expanded","false");
      document.body.classList.remove("kc-menu-lock","kc-menu-push");
      if(previousFocus&&previousFocus.focus)previousFocus.focus();
    }
    const webSearch=document.querySelector("[data-kc-menu-web-search]");
    const webSearchInput=document.querySelector("[data-kc-web-search-input]");
    const clockOpen=document.querySelector("[data-kc-clock-open]");
    const clockPanel=document.querySelector("[data-kc-clock-panel]");
    const clockClose=document.querySelector("[data-kc-clock-close]");
    const clockTime=document.querySelector("[data-kc-clock-time]");
    const clockDate=document.querySelector("[data-kc-clock-date]");
    let clockTimer=null;
    const updateClock=()=>{
      const now=new Date();
      if(clockTime)clockTime.textContent=now.toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
      if(clockDate)clockDate.textContent=now.toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
    };
    const closeClock=()=>{
      if(clockPanel)clockPanel.hidden=true;
      clockOpen?.setAttribute("aria-expanded","false");
      if(clockTimer!==null){window.clearInterval(clockTimer);clockTimer=null;}
    };
    clockOpen?.addEventListener("click",()=>{
      if(!clockPanel)return;
      const willOpen=clockPanel.hidden;
      clockPanel.hidden=!willOpen;
      clockOpen.setAttribute("aria-expanded",String(willOpen));
      if(willOpen){updateClock();if(clockTimer===null)clockTimer=window.setInterval(updateClock,1000);}
      else closeClock();
    });
    clockClose?.addEventListener("click",closeClock);
    webSearch?.addEventListener("submit",event=>{
      event.preventDefault();
      const query=webSearchInput?.value.trim();
      if(!query){webSearchInput?.focus();return;}
      window.open("https://www.google.com/search?q="+encodeURIComponent(query),"_blank","noopener,noreferrer");
    });
    document.querySelectorAll("[data-kc-history-back]").forEach(button=>button.addEventListener("click",()=>{
      const referrer=document.referrer;
      if(referrer&&new URL(referrer,location.href).origin===location.origin)history.back();
      else location.href=(document.documentElement.dataset.baseurl||"")+"/";
    }));
    toggle.addEventListener("click",open);
    toggle.addEventListener("pointerenter",event=>{if(event.pointerType==="mouse")open(event);});
    drawer.addEventListener("pointerleave",event=>{if(event.pointerType==="mouse"&&!drawer.contains(document.activeElement))shut();});
    close.addEventListener("click",shut);
    backdrop.addEventListener("click",shut);
    let swipeStart=null;
    drawer.addEventListener("touchstart",event=>{
      if(!window.matchMedia("(max-width:760px)").matches||event.touches.length!==1)return;
      const touch=event.touches[0];
      swipeStart={x:touch.clientX,y:touch.clientY};
    },{passive:true});
    drawer.addEventListener("touchend",event=>{
      if(!swipeStart||!event.changedTouches.length)return;
      const touch=event.changedTouches[0];
      const dx=touch.clientX-swipeStart.x;
      const dy=touch.clientY-swipeStart.y;
      swipeStart=null;
      if(dx>65&&Math.abs(dx)>Math.abs(dy)*1.25)shut();
    },{passive:true});
    drawer.addEventListener("touchcancel",()=>{swipeStart=null;},{passive:true});
    window.addEventListener("resize",()=>{
      if(!drawer.classList.contains("is-open"))return;
      document.body.classList.toggle("kc-menu-push",isPush());
      backdrop.hidden=true;
      document.body.classList.add("kc-menu-push");
    },{passive:true});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&drawer.classList.contains("is-open"))shut();});
    search.addEventListener("input",()=>{
      const q=search.value.trim().toLocaleLowerCase("ru");
      let visible=0;
      items.forEach(item=>{const match=(item.dataset.search||item.textContent).toLocaleLowerCase("ru").includes(q);item.hidden=!match;if(match)visible++;});
      empty.hidden=visible!==0;
    });
    drawer.addEventListener("keydown",e=>{
      if(e.key!=="Tab")return;
      const focusables=[...drawer.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]:not([aria-disabled="true"])')].filter(el=>!el.hidden);
      if(!focusables.length)return;
      const first=focusables[0],last=focusables[focusables.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    });
    drawer.querySelectorAll("a[href]").forEach(a=>a.addEventListener("click",()=>{if(a.getAttribute("aria-disabled")!=="true")shut();}));
    drawer.querySelector("[data-family-helper-open]")?.addEventListener("click",shut);
drawer.querySelector("[data-kc-books-open]")?.addEventListener("click",()=>{shut();document.dispatchEvent(new CustomEvent("kc:open-books"));});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
