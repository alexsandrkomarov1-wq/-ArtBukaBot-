(() => {
"use strict";
const root=document.querySelector("[data-tv-shell]");
if(!root)return;
const getItems=()=>Array.from(root.querySelectorAll("a[href],button:not(:disabled),label[for]")).filter((item)=>!item.hidden&&item.getClientRects().length);
const editable=(target)=>target&&target.matches("input,textarea,select,[contenteditable=true]");
const columns=()=>window.matchMedia("(max-width: 760px)").matches?2:3;
document.addEventListener("keydown",(event)=>{
if(editable(event.target)||event.target.closest("[data-tv-player]")&&event.target.tagName==="VIDEO")return;
const items=getItems();
let index=items.indexOf(document.activeElement);
const moves={ArrowRight:1,ArrowLeft:-1,ArrowDown:columns(),ArrowUp:-columns()};
if(Object.prototype.hasOwnProperty.call(moves,event.key)){
event.preventDefault();
index=index<0?0:Math.max(0,Math.min(items.length-1,index+moves[event.key]));
items[index]?.focus();
const help=root.querySelector("#kc-tv-help");
if(help&&items[index])help.textContent="Выбрано: "+(items[index].textContent.trim()||"раздел");
return;
}
if((event.key==="Enter"||event.key===" ")&&index>=0&&items[index].tagName==="LABEL"){
event.preventDefault();
items[index].click();
}
});
const first=getItems()[0];
if(first&&!first.hasAttribute("tabindex"))first.setAttribute("tabindex","0");
root.addEventListener("focusin",(event)=>{
if(!event.target.matches("a[href],button,label[for]"))return;
const help=root.querySelector("#kc-tv-help");
if(help)help.textContent="Выбрано: "+(event.target.textContent.trim()||"раздел");
});
})();