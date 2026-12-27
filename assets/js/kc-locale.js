(()=>{"use strict";
const supported=["ru","en","zh","it"],storageKey="kc-ui-locale-v1",base=(document.documentElement.dataset.baseurl||"").replace(/\/$/,"");
const detect=()=>{const l=(navigator.language||"ru").toLowerCase();return l.startsWith("zh")?"zh":l.startsWith("it")?"it":l.startsWith("en")?"en":"ru";};
let locale="ru";try{const saved=localStorage.getItem(storageKey);locale=supported.includes(saved)?saved:detect();}catch(_){locale=detect();}
let dictionary={};
const cached=code=>{try{return JSON.parse(localStorage.getItem("kc-locale-pack-"+code)||"null");}catch(_){return null;}};
async function load(code){if(code==="ru")return{};const old=cached(code);try{const response=await fetch(base+"/assets/locales/"+code+".json",{cache:"force-cache"});if(!response.ok)throw new Error("locale pack unavailable");const pack=await response.json();try{localStorage.setItem("kc-locale-pack-"+code,JSON.stringify(pack));}catch(_){}return pack;}catch(_){return old||{};}}
const t=(key,fallback)=>Object.prototype.hasOwnProperty.call(dictionary,key)?dictionary[key]:fallback;
function apply(){document.documentElement.lang=locale==="zh"?"zh-CN":locale;document.querySelectorAll("[data-i18n]").forEach(el=>{const value=t(el.dataset.i18n,null);if(value!==null)el.textContent=value;});document.querySelectorAll("[data-i18n-aria]").forEach(el=>{const value=t(el.dataset.i18nAria,null);if(value!==null)el.setAttribute("aria-label",value);});document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const value=t(el.dataset.i18nPlaceholder,null);if(value!==null)el.setAttribute("placeholder",value);});const select=document.querySelector("[data-kc-locale]");if(select)select.value=locale;}
const speechLang=()=>({ru:"ru-RU",en:"en-US",zh:"zh-CN",it:"it-IT"}[locale]||"ru-RU");
window.KC_LOCALE={get code(){return locale;},get speechLang(){return speechLang();},t};
window.KC_LOCALE_READY=load(locale).then(pack=>{dictionary=pack||{};apply();}).catch(()=>{dictionary={};apply();});
document.addEventListener("change",event=>{const select=event.target.closest("[data-kc-locale]");if(!select)return;const next=select.value;if(!supported.includes(next))return;try{localStorage.setItem(storageKey,next);}catch(_){}location.reload();});
})();