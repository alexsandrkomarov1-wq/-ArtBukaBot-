(()=>{"use strict";
const root=document.querySelector(".health-studio");if(!root)return;
const stores=[
{form:"[data-nutrition-form]",host:"[data-nutrition-history]",key:"komarova-health-nutrition-v1",fields:["date","meal","food","portion","calories","protein","fat","carbs"],title:x=>x.meal+" · "+x.food,detail:x=>[x.portion?x.portion+" г":"",x.calories?x.calories+" ккал":"",x.protein?"Б "+x.protein+" г":"",x.fat?"Ж "+x.fat+" г":"",x.carbs?"У "+x.carbs+" г":""].filter(Boolean).join(" · ")},
{form:"[data-lab-form]",host:"[data-lab-history]",key:"komarova-health-labs-v1",fields:["date","test","marker","value","unit","reference","note"],title:x=>x.test+" · "+x.marker,detail:x=>[x.value,x.unit,x.reference?"Референс: "+x.reference:"",x.note].filter(Boolean).join(" · ")},
{form:"[data-medication-form]",host:"[data-medication-history]",key:"komarova-health-medications-v1",fields:["name","dose","times","start","end","note"],title:x=>x.name,detail:x=>[x.dose,x.times?"Время: "+x.times:"",x.start?"с "+x.start:"",x.end?"до "+x.end:"",x.note].filter(Boolean).join(" · ")},
{form:"[data-sleep-form]",host:"[data-sleep-history]",key:"komarova-health-sleep-v1",fields:["date","hours","quality","note"],title:x=>"Сон · "+x.hours+" ч",detail:x=>[x.quality,x.note].filter(Boolean).join(" · ")}
];
const read=key=>{try{const x=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(x)?x:[]}catch(_){return[]}};
const write=(key,data)=>{try{localStorage.setItem(key,JSON.stringify(data));return true}catch(_){alert("Не удалось сохранить данные на этом устройстве. Проверь свободное место браузера.");return false}};
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const fmt=v=>{if(!v)return "";const d=new Date(v.length===10?v+"T12:00:00":v);return Number.isNaN(d.getTime())?v:d.toLocaleString("ru-RU",{day:"2-digit",month:"short",year:"numeric",hour:v.length===10?undefined:"2-digit",minute:v.length===10?undefined:"2-digit"});};
stores.forEach(cfg=>{
const form=root.querySelector(cfg.form),host=root.querySelector(cfg.host);if(!form||!host)return;
const render=()=>{const data=read(cfg.key).slice().reverse();host.replaceChildren();if(!data.length){host.append(el("p","","Записей пока нет."));return}
data.slice(0,100).forEach(item=>{const row=el("article","health-record"),time=el("time","",fmt(item.date||item.start)),title=el("strong","",cfg.title(item)),detail=el("span","",cfg.detail(item));row.append(time,title,detail);host.append(row);});};
form.addEventListener("submit",event=>{event.preventDefault();const fd=new FormData(form),item={createdAt:new Date().toISOString()};cfg.fields.forEach(k=>{const v=String(fd.get(k)||"").trim();if(v)item[k]=v;});
const required=cfg.form==="[data-nutrition-form]"?["date","meal","food"]:cfg.form==="[data-lab-form]"?["date","test","marker","value"]:cfg.form==="[data-medication-form]"?["name"]:["date","hours"];
if(required.some(k=>!item[k])){alert("Заполни обязательные поля.");return;}
if(cfg.form==="[data-sleep-form]"&&(!Number.isFinite(Number(item.hours))||Number(item.hours)<0||Number(item.hours)>24)){alert("Проверь продолжительность сна.");return;}
const data=read(cfg.key);data.push(item);if(!write(cfg.key,data))return;form.reset();render();});
render();
});
})();