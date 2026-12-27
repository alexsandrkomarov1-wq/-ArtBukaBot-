(() => {
"use strict";
const root=document.querySelector("[data-kc-desktop-wallpaper]");
if(!root)return;
const image=root.querySelector("[data-kc-wallpaper-image]");
const controls=document.querySelector("[data-kc-wallpaper-controls]");
if(!image||!controls)return;
const prev=controls.querySelector("[data-kc-wallpaper-prev]");
const next=controls.querySelector("[data-kc-wallpaper-next]");
const autoButton=controls.querySelector("[data-kc-wallpaper-auto]");
const credit=controls.querySelector("[data-kc-wallpaper-credit]");
const photos=[
{title:"Запретный город, Пекин",url:"https://commons.wikimedia.org/wiki/Special:FilePath/Forbidden_City_Beijing_China.jpg",author:"Philip Nalangan",license:"CC BY 4.0",source:"https://commons.wikimedia.org/wiki/File:Forbidden_City_Beijing_China.jpg"},
{title:"Городской горизонт Чунцина",url:"https://commons.wikimedia.org/wiki/Special:FilePath/Chongqing_center.jpg",author:"Oliver Ren",license:"CC BY-SA 3.0",source:"https://commons.wikimedia.org/wiki/File:Chongqing_center.jpg"},
{title:"Шанхай, панорама",url:"https://commons.wikimedia.org/wiki/Special:FilePath/Shanghai_skyline.jpg",author:"Rose Abrams",license:"CC BY 4.0",source:"https://commons.wikimedia.org/wiki/File:Shanghai_skyline.jpg"},
{title:"Шанхай, район Лудзяцзуй",url:"https://commons.wikimedia.org/wiki/Special:FilePath/Shanghai,_China_skyline.jpg",author:"Quintin Soloviev",license:"CC BY 4.0",source:"https://commons.wikimedia.org/wiki/File:Shanghai,_China_skyline.jpg"}
];
const key="kc.desktop.wallpaper.v1";
let saved={};
try{saved=JSON.parse(localStorage.getItem(key)||"{}")||{};}catch(_){}
let index=Number.isInteger(saved.index)&&saved.index>=0&&saved.index<photos.length?saved.index:0;
let automatic=saved.automatic!==false;
let timer=0,request=0;
const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduce&&saved.automatic===undefined)automatic=false;
function persist(){try{localStorage.setItem(key,JSON.stringify({index,automatic}));}catch(_){}}
function update(){
const item=photos[index];
autoButton.setAttribute("aria-pressed",String(automatic));
autoButton.textContent=automatic?"Автосмена включена":"Автосмена выключена";
credit.replaceChildren(document.createTextNode(item.title+" · "+item.author+" · "+item.license+" · "));
const a=document.createElement("a");a.href=item.source;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Первоисточник ↗";credit.append(a);
}
function show(){
const item=photos[index],token=++request;
image.style.opacity="0";
const probe=new Image();
probe.onload=()=>{
if(token!==request)return;
image.src=item.url;
image.alt="";
image.style.opacity="";
update();persist();
};
probe.onerror=()=>{
if(token!==request)return;
credit.textContent=item.title+" · фотография временно недоступна; выберите следующую.";
image.style.opacity="";
};
probe.src=item.url;
update();
}
function move(step){index=(index+step+photos.length)%photos.length;show();}
function start(){clearInterval(timer);if(automatic)timer=setInterval(()=>{if(!document.hidden)move(1);},45000);}
prev.addEventListener("click",()=>move(-1));
next.addEventListener("click",()=>move(1));
autoButton.addEventListener("click",()=>{automatic=!automatic;persist();update();start();});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&automatic)start();});
window.addEventListener("pagehide",()=>clearInterval(timer),{once:true});
show();start();
})();
