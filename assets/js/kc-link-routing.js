(() => {
"use strict";
if(window.self!==window.top)document.documentElement.classList.add("kc-embedded-view");
const modified=event=>event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0;
document.addEventListener("click",event=>{const anchor=event.target.closest&&event.target.closest("a[href]");if(!anchor||modified(event)||anchor.hasAttribute("download"))return;let url;try{url=new URL(anchor.href,location.href);}catch{return;}if(!["http:","https:"].includes(url.protocol))return;const targetBlank=anchor.getAttribute("target")?.toLowerCase()==="_blank";if(targetBlank)return;const embeddedExternal=window.parent!==window&&url.origin!==location.origin;if(!embeddedExternal)return;event.preventDefault();event.stopPropagation();window.parent.postMessage({type:"kc:external-navigation",url:url.href},location.origin);},true);
window.KCOpenExternal=value=>{let url;try{url=new URL(value,location.href);}catch{return false;}if(!["http:","https:"].includes(url.protocol))return false;if(window.parent!==window){window.parent.postMessage({type:"kc:external-navigation",url:url.href},location.origin);}else{const anchor=document.createElement("a");anchor.href=url.href;anchor.target="_blank";anchor.rel="noopener noreferrer";document.body.append(anchor);anchor.click();anchor.remove();}return true;};

const legalLinks=()=>[...document.querySelectorAll('a[href]')].filter(anchor=>{try{const u=new URL(anchor.href,location.href);return u.origin===location.origin&&u.pathname===location.pathname&&/^#(privacy|terms)$/.test(u.hash);}catch{return false;}});
const syncLegalLinks=()=>{const hash=location.hash;legalLinks().forEach(anchor=>{const u=new URL(anchor.href,location.href);if(u.hash===hash)anchor.setAttribute("aria-current","location");else anchor.removeAttribute("aria-current");});};
document.addEventListener("click",event=>{
 const anchor=event.target.closest&&event.target.closest('a[href]');
 if(!anchor||modified(event)||anchor.hasAttribute("download"))return;
 let url;try{url=new URL(anchor.href,location.href);}catch{return;}
 if(url.origin!==location.origin||url.pathname!==location.pathname||!/^#(privacy|terms)$/.test(url.hash))return;
 const target=document.getElementById(url.hash.slice(1));
 if(!target)return;
 event.preventDefault();
 history.pushState(null,"",url.hash);
 syncLegalLinks();
 target.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
 target.setAttribute("tabindex","-1");
 target.focus({preventScroll:true});
});
window.addEventListener("hashchange",syncLegalLinks);
window.addEventListener("popstate",syncLegalLinks);
syncLegalLinks();

})();