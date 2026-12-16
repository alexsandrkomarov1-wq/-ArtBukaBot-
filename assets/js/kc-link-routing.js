(() => {
"use strict";
if(window.self!==window.top)document.documentElement.classList.add("kc-embedded-view");
const modified=event=>event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0;
document.addEventListener("click",event=>{const anchor=event.target.closest&&event.target.closest("a[href]");if(!anchor||modified(event)||anchor.hasAttribute("download")||anchor.getAttribute("target")?.toLowerCase()!=="_blank")return;let url;try{url=new URL(anchor.href,location.href);}catch{return;}if(!["http:","https:"].includes(url.protocol))return;event.preventDefault();event.stopPropagation();if(url.origin===location.origin){location.assign(url.href);return;}if(window.parent!==window)window.parent.postMessage({type:"kc:external-navigation",url:url.href},location.origin);else location.assign(url.href);},true);
window.KCOpenExternal=value=>{let url;try{url=new URL(value,location.href);}catch{return false;}if(!["http:","https:"].includes(url.protocol))return false;if(window.parent!==window)window.parent.postMessage({type:"kc:external-navigation",url:url.href},location.origin);else location.assign(url.href);return true;};
})();