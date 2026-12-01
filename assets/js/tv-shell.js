(() => {
"use strict";
const root=document.querySelector("[data-tv-shell]");
if(!root)return;
const items=Array.from(root.querySelectorAll("[data-tv-focus]"));
const help=root.querySelector("#kc-tv-help");
if(!items.length)return;
const editable=(target)=>target&&(target.matches("input,textarea,select,[contenteditable=true]"));
const columns=()=>window.matchMedia("(max-width: 760px)").matches?2:3;
const indexOf=(el)=>items.indexOf(el);
document.addEventListener("keydown",(event)=>{
 if(editable(event.target))return;
 let index=indexOf(document.activeElement);
 if(event.key==="Escape"||event.key==="Backspace"||event.key==="BrowserBack"){
  if(history.length>1){event.preventDefault();history.back();}
  return;
 }
 const moves={ArrowRight:1,ArrowLeft:-1,ArrowDown:columns(),ArrowUp:-columns()};
 if(Object.prototype.hasOwnProperty.call(moves,event.key)){
  event.preventDefault();
  index=index<0?0:Math.max(0,Math.min(items.length-1,index+moves[event.key]));
  items[index].focus();
  if(help)help.textContent="Выбрано: "+(items[index].querySelector("strong")?.textContent||"раздел");
  return;
 }
 if((event.key==="Enter"||event.key===" ")&&index>=0){event.preventDefault();items[index].click();}
});
items[0].setAttribute("tabindex","0");
items.forEach((item)=>item.addEventListener("focus",()=>{
 items.forEach((other)=>other.removeAttribute("aria-current"));
 item.setAttribute("aria-current","true");
}));
})();