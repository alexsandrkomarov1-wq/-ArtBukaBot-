(() => {
  const toggle=document.querySelector(".menu-toggle");
  const drawer=document.getElementById("site-drawer");
  const scrim=document.querySelector(".menu-scrim");
  const closeButton=document.querySelector(".drawer-close");
  if(!toggle||!drawer||!scrim||!closeButton)return;
  let previousFocus=null;
  function openMenu(){
    previousFocus=document.activeElement;
    drawer.inert=false;drawer.setAttribute("aria-hidden","false");
    drawer.classList.add("is-open");scrim.hidden=false;
    requestAnimationFrame(()=>scrim.classList.add("is-visible"));
    toggle.setAttribute("aria-expanded","true");toggle.setAttribute("aria-label","Закрыть меню");
    document.body.classList.add("menu-open");closeButton.focus();
  }
  function closeMenu(){
    drawer.classList.remove("is-open");scrim.classList.remove("is-visible");
    drawer.setAttribute("aria-hidden","true");drawer.inert=true;
    toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-label","Открыть меню");
    document.body.classList.remove("menu-open");
    window.setTimeout(()=>{if(!drawer.classList.contains("is-open"))scrim.hidden=true;},220);
    if(previousFocus&&typeof previousFocus.focus==="function")previousFocus.focus();
  }
  toggle.addEventListener("click",()=>toggle.getAttribute("aria-expanded")==="true"?closeMenu():openMenu());
  closeButton.addEventListener("click",closeMenu);
  scrim.addEventListener("click",closeMenu);
  drawer.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&toggle.getAttribute("aria-expanded")==="true")closeMenu();
    if(event.key==="Tab"&&toggle.getAttribute("aria-expanded")==="true"){
      const focusable=[closeButton,...drawer.querySelectorAll("a")];
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  });
})();
