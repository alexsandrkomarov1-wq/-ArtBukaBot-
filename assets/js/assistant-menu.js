(function(){
"use strict";
function init(){
const drawer=document.querySelector("[data-kc-menu-drawer]");
const toggle=document.querySelector("[data-kc-menu-toggle]");
const backdrop=document.querySelector("[data-kc-menu-backdrop]");
const close=drawer?.querySelector("[data-kc-menu-close]");
const search=drawer?.querySelector("[data-kc-menu-search]");
const empty=drawer?.querySelector("[data-kc-menu-empty]");
if(!drawer||!toggle||!backdrop||!close||!search||drawer.dataset.controllerReady==="true")return;
drawer.dataset.controllerReady="true";
let previousFocus=null;
const groups=[...drawer.querySelectorAll(".kc-menu-group")];
groups.forEach((group,index)=>{
const links=group.querySelector(".kc-menu-group-links");
if(!links||!links.querySelector("a"))return;
const button=document.createElement("button");
button.type="button";
button.className="kc-menu-group-toggle";
button.setAttribute("aria-expanded","false");
button.setAttribute("aria-label","Показать подразделы");
button.setAttribute("aria-controls","kc-menu-submenu-"+(index+1));
links.id="kc-menu-submenu-"+(index+1);
button.innerHTML='<span aria-hidden="true">›</span>';
button.addEventListener("click",event=>{
event.preventDefault();
event.stopPropagation();
const expand=!group.classList.contains("is-expanded");
groups.forEach(other=>{
other.classList.remove("is-expanded");
const control=other.querySelector(".kc-menu-group-toggle");
if(control){control.setAttribute("aria-expanded","false");control.setAttribute("aria-label","Показать подразделы");}
});
if(expand){
group.classList.add("is-expanded");
button.setAttribute("aria-expanded","true");
button.setAttribute("aria-label","Скрыть подразделы");
}
});
group.appendChild(button);
});
function setOpen(value){
drawer.classList.toggle("is-open",value);
drawer.setAttribute("aria-hidden",String(!value));
toggle.setAttribute("aria-expanded",String(value));
backdrop.hidden=true;
document.body.classList.toggle("kc-menu-open",value);
document.body.classList.remove("kc-menu-lock");
if(value){previousFocus=document.activeElement;close.focus();}
else{
groups.forEach(group=>{
group.classList.remove("is-expanded");
const control=group.querySelector(".kc-menu-group-toggle");
if(control){control.setAttribute("aria-expanded","false");control.setAttribute("aria-label","Показать подразделы");}
});
if(previousFocus?.focus)previousFocus.focus();
}
}
toggle.addEventListener("click",()=>setOpen(!drawer.classList.contains("is-open")));
close.addEventListener("click",()=>setOpen(false));
backdrop.addEventListener("click",()=>setOpen(false));
document.addEventListener("pointerdown",event=>{
if(!drawer.classList.contains("is-open"))return;
if(drawer.contains(event.target)||toggle.contains(event.target))return;
setOpen(false);
});
document.addEventListener("keydown",event=>{
if(event.key!=="Escape"||!drawer.classList.contains("is-open"))return;
const expanded=groups.find(group=>group.classList.contains("is-expanded"));
if(expanded){
expanded.classList.remove("is-expanded");
const control=expanded.querySelector(".kc-menu-group-toggle");
control?.setAttribute("aria-expanded","false");
control?.setAttribute("aria-label","Показать подразделы");
}else setOpen(false);
});
search.addEventListener("input",()=>{
const query=search.value.trim().toLocaleLowerCase("ru");
let count=0;
groups.forEach(group=>{
const entries=[...group.querySelectorAll(".kc-menu-item")];
entries.forEach(item=>{item.hidden=!((item.dataset.search||item.textContent).toLocaleLowerCase("ru").includes(query));});
const visible=entries.some(item=>!item.hidden);
group.hidden=!visible;
if(visible)count++;
});
const helper=drawer.querySelector("[data-family-helper-open]");
if(helper){helper.hidden=!!query&&!((helper.dataset.search||helper.textContent).toLocaleLowerCase("ru").includes(query));if(!helper.hidden)count++;}
if(empty)empty.hidden=count!==0;
});
drawer.querySelectorAll("a[href]").forEach(link=>link.addEventListener("click",()=>setOpen(false)));
drawer.querySelector("[data-family-helper-open]")?.addEventListener("click",()=>setOpen(false));
drawer.querySelector("[data-kc-books-open]")?.addEventListener("click",()=>{setOpen(false);document.dispatchEvent(new CustomEvent("kc:open-books"));});
drawer.addEventListener("keydown",event=>{
if(event.key!=="Tab")return;
const focusable=[...drawer.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]:not([aria-disabled="true"])')].filter(item=>!item.hidden&&item.offsetParent!==null);
if(!focusable.length)return;
const first=focusable[0],last=focusable[focusable.length-1];
if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
});
document.querySelectorAll("[data-kc-history-back]").forEach(button=>button.addEventListener("click",()=>{
const referrer=document.referrer;
if(referrer&&new URL(referrer,location.href).origin===location.origin)history.back();
else location.href=(document.documentElement.dataset.baseurl||"")+"/";
}));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();