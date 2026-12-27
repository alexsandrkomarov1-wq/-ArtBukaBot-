(()=>{"use strict";
const root=document.querySelector("[data-transit-calendar]");
if(!root)return;
const $=s=>root.querySelector(s);
if(!window.KCNatalEngine){const status=$("[data-transit-status]");if(status)status.textContent="Движок натальной карты не загружен. Сначала восстанови локальный модуль, затем повтори расчёт транзитов.";return;}
const profiles=$("[data-transit-profile]"),date=$("[data-transit-date]"),mode=$("[data-transit-mode]"),out=$("[data-transit-result]"),status=$("[data-transit-status]");
const KEY="kcore.natal.profiles.v1";
const ASPECTS=[["Соединение",0,3],["Секстиль",60,2],["Квадрат",90,3],["Трин",120,3],["Оппозиция",180,3]];
const DICTIONARY=window.KCAstrologyDictionary||null; 
function read(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}}
function refresh(){const rows=read();profiles.replaceChildren();rows.forEach((r,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=(r.data.place||"Место не указано")+" · "+r.data.utc.slice(0,10)+" · "+new Date(r.savedAt).toLocaleDateString("ru-RU");profiles.append(o)});if(!rows.length){const o=document.createElement("option");o.value="";o.textContent="Сначала рассчитай и сохрани натальную карту";profiles.append(o)}}
function localDate(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function plusDay(iso,n){const d=new Date(iso+"T12:00:00");d.setDate(d.getDate()+n);return localDate(d)}
function difference(a,b){let d=Math.abs(((a-b)%360+360)%360);return d>180?360-d:d}
function findAspects(transit,natal){const found=[];for(const t of transit){for(const n of natal){if(t.name===n.name)continue;const d=difference(t.longitude,n.longitude);for(const a of ASPECTS){const orb=Math.abs(d-a[1]);if(orb<=a[2])found.push({transit:t.name,natal:n.name,aspect:a[0],orb:Number(orb.toFixed(2)),angle:a[1]})}}}return found.sort((a,b)=>a.orb-b.orb)}
function explain(x){if(!DICTIONARY||DICTIONARY.schemaVersion!=="1.0.0")return "Словарь астрологических трактовок не загружен; значение не генерируется.";const t=DICTIONARY.planets[x.transit],n=DICTIONARY.planets[x.natal],a=DICTIONARY.aspects.find(v=>v.name===x.aspect);if(!t||!n||!a)return "В выбранной исторической базе нет полного набора трактовок для этого сочетания; значение не генерируется.";return a.meaning+": темы "+x.transit+" ("+t.themes.join(", ")+") сопоставляются с темами "+x.natal+" ("+n.themes.join(", ")+"). Это символическая традиция, а не обещание события. Источник: "+DICTIONARY.sources[a.source].title+"."}
function render(events,title,empty){out.replaceChildren();const h=document.createElement("h3");h.textContent=title;out.append(h);if(!events.length){const p=document.createElement("p");p.textContent=empty;out.append(p);return}const list=document.createElement("ol");events.forEach(e=>{const li=document.createElement("li"),strong=document.createElement("strong"),p=document.createElement("p"),small=document.createElement("small");strong.textContent=new Date(e.date+"T12:00:00").toLocaleDateString("ru-RU")+" · "+e.transit+" "+e.aspect.toLowerCase()+" к "+e.natal+" · орбис "+e.orb+"°";p.textContent=explain(e);small.textContent="Транзитная долгота сравнивается с сохранённой натальной картой.";li.append(strong,p,small);list.append(li)});out.append(list)}
function calculate(){if(!DICTIONARY||DICTIONARY.schemaVersion!=="1.0.0"){status.textContent="Словарь трактовок не загружен. Толкование транзитов отключено.";out.replaceChildren();return;}const rows=read(),profile=rows[Number(profiles.value)];if(!profile){status.textContent="Нет сохранённой натальной карты. Рассчитай её и нажми «Сохранить карту на этом устройстве».";return}
const natal=profile.data;if(!natal.planets||!natal.timeZone){status.textContent="Сохранённая карта не содержит обязательных данных для транзитов.";return}
const chosen=date.value||localDate(new Date()),kind=mode.value;let start=chosen,end=chosen;
if(kind==="month"){start=chosen.slice(0,7)+"-01";const d=new Date(start+"T12:00:00");d.setMonth(d.getMonth()+1);end=plusDay(localDate(d),-1)}
if(kind==="year"){start=chosen.slice(0,4)+"-01-01";end=chosen.slice(0,4)+"-12-31"}
const total=Math.round((new Date(end+"T12:00:00")-new Date(start+"T12:00:00"))/86400000)+1,events=[];
status.textContent="Расчёт транзитов локально: "+total+" дней…";
for(let i=0;i<total;i++){const day=plusDay(start,i);try{const chart=window.KCNatalEngine.calculate({date:day,time:"12:00",place:natal.place,latitude:natal.latitude,longitude:natal.longitude,timeZone:natal.timeZone});findAspects(chart.planets,natal.planets).forEach(x=>events.push({...x,date:day}))}catch(e){status.textContent="Не удалось рассчитать дату "+day+": "+e.message;return}}
if(kind==="day"){render(events.slice(0,16), "Транзиты на "+new Date(chosen+"T12:00:00").toLocaleDateString("ru-RU"),"На эту дату тесных основных аспектов в выбранных орбисах не найдено.")}
else{const best=new Map();events.forEach(e=>{const k=[e.transit,e.aspect,e.natal].join("|"),old=best.get(k);if(!old||e.orb<old.orb)best.set(k,e)});const result=[...best.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.orb-b.orb);render(result.slice(0,kind==="month"?24:60),kind==="month"?"Главные транзитные аспекты за месяц":"Главные транзитные аспекты за год","За выбранный период тесных основных аспектов не найдено.")}
status.textContent="Готово. Использована сохранённая карта и локальный приближённый движок "+window.KCNatalEngine.version+". Для точных дат и быстрых планет требуется независимая проверка эфемеридой."}
date.value=localDate(new Date());refresh();root.querySelector("[data-transit-refresh]").addEventListener("click",refresh);root.querySelector("[data-transit-calculate]").addEventListener("click",calculate);
})();
