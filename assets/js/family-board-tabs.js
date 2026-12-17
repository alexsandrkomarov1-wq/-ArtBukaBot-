(() => {
"use strict";
const root=document.querySelector(".family-board-heading")?.parentElement;
if(!root)return;
const tabs=[...root.querySelectorAll("[data-fb-tab]")];
const panels=[...root.querySelectorAll("[data-fb-panel]")];
if(!tabs.length||!panels.length)return;
const activate=(name,focus=false)=>{
const panel=panels.find(item=>item.dataset.fbPanel===name);
if(!panel)return;
tabs.forEach(tab=>{
const active=tab.dataset.fbTab===name;
tab.classList.toggle("is-active",active);
tab.setAttribute("aria-selected",String(active));
tab.tabIndex=active?0:-1;
});
panels.forEach(item=>{
const active=item===panel;
item.hidden=!active;
item.setAttribute("aria-hidden",String(!active));
});
if(name==="map"&&window.L&&window.L.DomUtil){
const mapNode=root.querySelector("#fb-map");
if(mapNode)window.dispatchEvent(new Event("resize"));
}
if(focus)panel.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
};
tabs.forEach((tab,index)=>{
tab.addEventListener("click",()=>activate(tab.dataset.fbTab));
tab.addEventListener("keydown",event=>{
if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
event.preventDefault();
const next=event.key==="Home"?0:event.key==="End"?tabs.length-1:(index+(event.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length;
tabs[next].focus();
activate(tabs[next].dataset.fbTab);
});
});
const initial=location.hash==="#fb-board-panel"?"board":location.hash==="#fb-map-panel"?"map":"album";
activate(initial);
})();