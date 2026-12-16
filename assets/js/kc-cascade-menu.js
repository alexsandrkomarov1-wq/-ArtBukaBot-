/* Compact corner navigation with cascading category flyouts. */
(function(){
"use strict";
function init(){
const drawer=document.querySelector("[data-kc-menu-drawer]");
const toggle=document.querySelector("[data-kc-menu-toggle]");
if(!drawer||!toggle||drawer.dataset.cascadeReady==="true")return;
drawer.dataset.cascadeReady="true";
drawer.querySelectorAll(".kc-menu-group").forEach(group=>{
const links=group.querySelector(".kc-menu-group-links");
if(!links||!links.querySelector("a"))return;
const button=document.createElement("button");
button.type="button";
button.className="kc-menu-group-toggle";
button.setAttribute("aria-label","Показать подразделы");
button.setAttribute("aria-expanded","false");
button.textContent="›";
button.addEventListener("click",event=>{
event.preventDefault();
event.stopPropagation();
const expanded=group.classList.toggle("is-expanded");
button.setAttribute("aria-expanded",String(expanded));
button.setAttribute("aria-label",expanded?"Скрыть подразделы":"Показать подразделы");
drawer.querySelectorAll(".kc-menu-group.is-expanded").forEach(other=>{
if(other===group)return;
other.classList.remove("is-expanded");
other.querySelector(".kc-menu-group-toggle")?.setAttribute("aria-expanded","false");
});
});
group.appendChild(button);
});
const close=drawer.querySelector("[data-kc-menu-close]");
toggle.addEventListener("click",event=>{
if(!drawer.classList.contains("is-open"))return;
event.stopImmediatePropagation();
close?.click();
},true);
document.addEventListener("keydown",event=>{
if(event.key==="Escape")drawer.querySelectorAll(".kc-menu-group.is-expanded").forEach(group=>{
group.classList.remove("is-expanded");
group.querySelector(".kc-menu-group-toggle")?.setAttribute("aria-expanded","false");
});
});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
