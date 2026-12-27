(() => {
"use strict";
const root=document.querySelector("[data-kc-favorite-quotes]");
if(!root)return;
const quote=root.querySelector("[data-kc-quote]"),source=root.querySelector("[data-kc-quote-source]"),link=root.querySelector("[data-kc-quote-link]");
const fallback=[
{text:"Лучше всего мы видим сердцем. Самого главного глазами не увидишь.",author:"Антуан де Сент-Экзюпери",url:"https://ru.wikiquote.org/wiki/Антуан_де_Сент-Экзюпери"},
{text:"Человек становится человеком только среди людей.",author:"Иоганн Вольфганг фон Гёте",url:"https://ru.wikiquote.org/wiki/Иоганн_Вольфганг_фон_Гёте"},
{text:"Истинное сокровище для людей — умение трудиться.",author:"Эзоп",url:"https://ru.wikiquote.org/wiki/Эзоп"},
{text:"Ничто так не обогащает, как общение с людьми.",author:"Иоганн Вольфганг фон Гёте",url:"https://ru.wikiquote.org/wiki/Иоганн_Вольфганг_фон_Гёте"}
];
let cursor=-1,remoteItems=[],remoteTried=false;
const render=item=>{quote.replaceChildren();const p=document.createElement("p");p.textContent="«"+item.text+"»";const cite=document.createElement("cite");cite.textContent="— "+item.author;quote.append(p,cite);source.textContent=item.remote?"Викицитатник · онлайн":"Локальная подборка · доступна без интернета";link.href=item.url;link.textContent=(item.remote?"Открыть источник":"Источник и автор")+" ↗";};
const localNext=()=>{cursor=(cursor+1)%fallback.length;render(fallback[cursor]);};
async function loadRemote(){if(remoteTried||!navigator.onLine)return;remoteTried=true;try{
const endpoint="https://ru.wikiquote.org/w/api.php?action=query&format=json&origin=*&generator=random&grnnamespace=0&grnlimit=1&prop=extracts&explaintext=1&exintro=1";
const response=await fetch(endpoint,{mode:"cors",credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(7000)});
if(!response.ok)throw new Error("Wikiquote HTTP "+response.status);
const data=await response.json(),pages=Object.values(data.query?.pages||{}),page=pages[0];if(!page?.extract)throw new Error("No Wikiquote page");
const lines=page.extract.split(/\n+/).map(line=>line.replace(/\s+/g," ").trim()).filter(line=>line.length>=35&&line.length<=240&&!/^\d/.test(line));
if(!lines.length)throw new Error("No quote text");
const textValue=lines[0].replace(/^["«]|["»]$/g,"");remoteItems.push({text:textValue,author:page.title.replace(/\s*\([^)]*\)$/,""),url:"https://ru.wikiquote.org/wiki/"+encodeURIComponent(page.title.replace(/ /g,"_")),remote:true});
}catch(error){console.info("Wikiquote unavailable; using local quote collection.",error.message);}}
localNext();
loadRemote().then(()=>{if(remoteItems.length)render(remoteItems[0]);});
window.setInterval(()=>{if(remoteItems.length){const item=remoteItems.shift();remoteItems.push(item);render(item);}else localNext();},150000);
window.addEventListener("online",()=>{remoteTried=false;loadRemote().then(()=>{if(remoteItems.length)render(remoteItems[0]);});});
})();