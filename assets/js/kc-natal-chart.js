(()=>{
"use strict";
const root=document.querySelector("[data-kc-natal]");
if(!root)return;
const $=s=>root.querySelector(s);
const tabs=root.querySelectorAll("[data-sky-tab]");
tabs.forEach(b=>b.addEventListener("click",()=>{
 tabs.forEach(x=>{const active=x===b;x.setAttribute("aria-selected",active?"true":"false");});
 root.querySelectorAll("[data-sky-panel]").forEach(p=>p.hidden=p.dataset.skyPanel!==b.dataset.skyTab);
}));
const pageParams=new URLSearchParams(location.search),requestedTab=pageParams.get("tab");
if(requestedTab&&Array.from(tabs).some(b=>b.dataset.skyTab===requestedTab)){const target=Array.from(tabs).find(b=>b.dataset.skyTab===requestedTab);target.click();}
if(!window.KCNatalEngine){
 const status=$("[data-natal-status]");
 if(status)status.textContent="Локальный астрономический движок не загрузился. Проверь комплектность файлов приложения; расчёт не переключается на случайные или сетевые данные."
 return;
}
const engine=window.KCNatalEngine;
const form=$("[data-natal-form]"),city=$("[data-natal-city]"),cityList=$("#kc-natal-cities"),countryChoice=$("[data-natal-country]"),cityChoice=$("[data-natal-city-choice]"),lat=$("[data-natal-lat]"),lon=$("[data-natal-lon]"),zone=$("[data-natal-zone]");
const output=$("[data-natal-output]"),status=$("[data-natal-status]");
const KEY="kcore.natal.profiles.v1";
engine.cities.forEach(c=>{const o=document.createElement("option");o.value=c.name+", "+c.country;cityList.append(o);});
const countryNames=[...new Set(engine.cities.map(c=>c.country))].sort((a,b)=>a.localeCompare(b,"ru"));
countryChoice.replaceChildren(new Option("Сначала выбери страну или территорию",""));
countryNames.forEach(name=>{const o=document.createElement("option");o.value=name;o.textContent=name;countryChoice.append(o);});
function fillCountryCities(preferred){
 const entries=engine.cities.filter(c=>c.country===countryChoice.value).sort((a,b)=>a.name.localeCompare(b.name,"ru"));
 cityChoice.replaceChildren(new Option(entries.length?"Выбери город":"В этом локальном списке нет городов для выбранной территории",""));
 entries.forEach(c=>{const o=document.createElement("option");o.value=c.name+", "+c.country;o.textContent=c.name;cityChoice.append(o);});
 if(preferred&&entries.some(c=>c.name+", "+c.country===preferred))cityChoice.value=preferred;
 else if(entries.length)cityChoice.value=entries[0].name+", "+entries[0].country;
 if(cityChoice.value){city.value=cityChoice.value;syncCity();}
}
function syncCity(){
 const v=city.value.trim().toLocaleLowerCase("ru");
 const c=engine.cities.find(x=>x.country===countryChoice.value&&((x.name+", "+x.country).toLocaleLowerCase("ru")===v||x.name.toLocaleLowerCase("ru")===v));
 if(c){lat.value=c.latitude;lon.value=c.longitude;zone.value=c.timeZone;cityChoice.value=c.name+", "+c.country;}
 else{lat.value="";lon.value="";zone.value="";cityChoice.value="";}
}
countryChoice.addEventListener("change",()=>fillCountryCities());
cityChoice.addEventListener("change",()=>{city.value=cityChoice.value;syncCity();});
city.addEventListener("change",syncCity);
countryChoice.value=countryNames.includes("Нидерланды")?"Нидерланды":"";
if(countryChoice.value)fillCountryCities(countryChoice.value==="Нидерланды"?"Амстердам, Нидерланды":undefined);
else cityChoice.replaceChildren(new Option("Сначала выбери страну",""));
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function addField(labelText,control,hint,wide){const label=node("label",wide?"wide":"",labelText);label.append(control);if(hint)label.append(node("small","",hint));form.insertBefore(label,form.querySelector("[data-natal-use-city]"));return control;}
function addSelect(label,attr,options,hint){const el=node("select");el.setAttribute(attr,"");options.forEach(([value,text])=>el.append(new Option(text,value)));addField(label,el,hint,false);return el;}
const timeMode=addSelect("Точность времени","data-natal-time-mode",[["exact","Точное время известно"],["approximate","Время приблизительное"],["unknown","Время неизвестно"]],"При неизвестном времени Асцендент, MC и дома не рассчитываются.");
const houseSystem=addSelect("Система домов","data-natal-house-system",[["equal","Равнодомная от Асцендента"],["whole-sign","Целознаковая"]],"Другие системы добавим только после реализации и проверки их алгоритмов.");
const aspectMode=addSelect("Набор аспектов","data-natal-aspect-mode",[["major","Основные аспекты"],["extended","Расширенные аспекты"]]);
const aspectOrb=node("input");aspectOrb.type="number";aspectOrb.min="0.5";aspectOrb.max="10";aspectOrb.step="0.5";aspectOrb.value="6";aspectOrb.setAttribute("data-natal-aspect-orb","");addField("Максимальный орбис, °",aspectOrb);
const profileName=node("input");profileName.type="text";profileName.maxLength=60;profileName.placeholder="Например, Артём или Ира";profileName.setAttribute("data-natal-profile-name","");addField("Имя профиля",profileName,null,true);
const timeField=$("[data-natal-time]");
function syncTimeMode(){const unknown=timeMode.value==="unknown";timeField.disabled=unknown;timeField.required=!unknown;if(unknown)timeField.value="";const help=timeField.parentElement.querySelector("small");if(help)help.textContent=unknown?"Время неизвестно. Для планет используется условный полдень местного времени; ASC, MC и дома отключены.":timeMode.value==="approximate"?"Введи оценку времени. Углы и дома будут помечены как приблизительные.":"Укажи время по местным часам места рождения.";}
timeMode.addEventListener("change",syncTimeMode);syncTimeMode();
function formatDeg(v){return v.toFixed(1)+"°";}
function calculateWithSettings(input){
 const mode=input.timeMode==="unknown"?"unknown":input.timeMode==="approximate"?"approximate":"exact";
 const base=engine.calculate({...input,time:mode==="unknown"?"12:00":input.time});
 base.timeAccuracy=mode;base.referenceTime=mode==="unknown"?"12:00":input.time;
 if(mode==="unknown"){base.ascendant=null;base.mc=null;base.houseCusps=[];base.houseSystem=null;base.planets.forEach(p=>p.house=null);base.system="Тропический зодиак · время неизвестно, дома не рассчитываются";base.precision="Время рождения неизвестно. Для планет использована условная точка отсчёта 12:00 местного времени; это не фактическое время рождения. Луна и быстрые объекты могут заметно смещаться в течение суток. Асцендент, MC и дома не рассчитываются.";}
 else{
  const hs=input.houseSystem==="whole-sign"?"whole-sign":"equal",start=hs==="whole-sign"?Math.floor(base.ascendant.longitude/30)*30:base.ascendant.longitude;
  base.houseSystem=hs;base.houseCusps=Array.from({length:12},(_,i)=>((start+i*30)%360+360)%360);
  base.planets.forEach(p=>p.house=Math.floor((((p.longitude-start)%360)+360)%360/30)+1);
  base.system="Тропический зодиак · "+(hs==="whole-sign"?"целознаковая система":"равнодомная система от Асцендента");
  if(mode==="approximate")base.precision="Время рождения указано приблизительно. Положения планет рассчитаны на введённое ориентировочное время; Асцендент, MC и дома также ориентировочны и могут существенно измениться при ошибке времени.";
 }
 const extended=input.aspectMode==="extended",maxOrb=Math.max(.5,Math.min(10,Number(input.aspectMaxOrb)||6));
 const types=[["Соединение",0,8],["Секстиль",60,5],["Квадрат",90,6],["Трин",120,6],["Оппозиция",180,8]];
 if(extended)types.push(["Полусекстиль",30,2],["Полуквадрат",45,2],["Квинконс",150,2],["Полутораквадрат",135,2]);
 base.aspects=[];
 for(let i=0;i<base.planets.length;i++)for(let j=i+1;j<base.planets.length;j++){
  const a=base.planets[i],b=base.planets[j];let delta=Math.abs((((a.longitude-b.longitude)%360)+540)%360-180);
  types.forEach(t=>{const orb=Math.abs(delta-t[1]),limit=Math.min(t[2],maxOrb);if(orb<=limit)base.aspects.push({a:a.name,b:b.name,type:t[0],angle:t[1],orb:Number(orb.toFixed(2))});});
 }
 base.aspectMode=extended?"extended":"major";base.aspectMaxOrb=maxOrb;
 if(mode==="unknown"&&(base.ascendant!==null||base.mc!==null||base.houseCusps.length||base.planets.some(p=>p.house!==null)))throw new Error("Проверка неизвестного времени не пройдена.");
 if(mode!=="unknown"&&(base.houseCusps.length!==12||base.planets.some(p=>p.house<1||p.house>12)))throw new Error("Проверка системы домов не пройдена.");
 return base;
}
function renderChart(data){
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 520 520");svg.setAttribute("role","img");svg.setAttribute("aria-label","Круг натальной карты с положениями планет");
 function el(tag,attrs){const e=document.createElementNS(ns,tag);Object.keys(attrs||{}).forEach(k=>e.setAttribute(k,attrs[k]));svg.append(e);return e;}
 const cx=260,cy=260,R=218;
 el("circle",{cx,cy,r:224,fill:"#fffdf9",stroke:"#bca8c9","stroke-width":2});
 el("circle",{cx,cy,r:178,fill:"none",stroke:"#d8cbdc","stroke-width":1});
 el("circle",{cx,cy,r:118,fill:"none",stroke:"#e7dfe9","stroke-width":1});
 for(let i=0;i<12;i++){
  const angle=(i*30-90)*Math.PI/180,x1=cx+Math.cos(angle)*178,y1=cy+Math.sin(angle)*178,x2=cx+Math.cos(angle)*224,y2=cy+Math.sin(angle)*224;
  el("line",{x1,y1,x2,y2,stroke:"#c8b8d0","stroke-width":1});
  const mid=(i*30+15-90)*Math.PI/180,tx=cx+Math.cos(mid)*198,ty=cy+Math.sin(mid)*198;
  const t=el("text",{x:tx,y:ty+5,"text-anchor":"middle","font-size":13,fill:"#594668"});t.textContent=["♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓"][i];
 }
 const legacyCusps=Array.isArray(data.houseCusps)&&data.houseCusps.length===12?data.houseCusps:(data.ascendant?Array.from({length:12},(_,i)=>(data.ascendant.longitude+i*30)%360):[]);
 if(legacyCusps.length===12){legacyCusps.forEach((cusp,h)=>{const ha=(cusp-90)*Math.PI/180,x1=cx+Math.cos(ha)*118,y1=cy+Math.sin(ha)*118,x2=cx+Math.cos(ha)*178,y2=cy+Math.sin(ha)*178;el("line",{x1,y1,x2,y2,stroke:"#ded3e4","stroke-width":1});const mid=(cusp+15-90)*Math.PI/180,hx=cx+Math.cos(mid)*139,hy=cy+Math.sin(mid)*139,ht=el("text",{x:hx,y:hy+3,"text-anchor":"middle","font-size":9,fill:"#897b91"});ht.textContent=String(h+1);});}
 if(data.ascendant){const aa=(data.ascendant.longitude-90)*Math.PI/180;el("line",{x1:cx,y1:cy,x2:cx+Math.cos(aa)*178,y2:cy+Math.sin(aa)*178,stroke:"#7b5b8e","stroke-width":2});}
 if(data.mc){const ma=(data.mc.longitude-90)*Math.PI/180;el("line",{x1:cx,y1:cy,x2:cx+Math.cos(ma)*178,y2:cy+Math.sin(ma)*178,stroke:"#b18b4d","stroke-width":2});}
 const pointByName=Object.fromEntries(data.planets.map(p=>[p.name,p]));data.aspects.forEach(aspect=>{const a=pointByName[aspect.a],b=pointByName[aspect.b];if(!a||!b)return;const aa=(a.longitude-90)*Math.PI/180,bb=(b.longitude-90)*Math.PI/180;el("line",{x1:cx+Math.cos(aa)*92,y1:cy+Math.sin(aa)*92,x2:cx+Math.cos(bb)*92,y2:cy+Math.sin(bb)*92,stroke:aspect.type==="Трин"||aspect.type==="Секстиль"?"#6f9b8a":"#bd8790","stroke-width":1,opacity:.55});});
 data.planets.forEach((p,i)=>{
  const a=(p.longitude-90)*Math.PI/180,r=145+(i%2)*18,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
  el("circle",{cx:x,cy:y,r:4,fill:"#755b88",stroke:"#fff","stroke-width":1});
  const t=el("text",{x:x+6,y:y-5,"font-size":10,fill:"#382b43"});t.textContent=p.name;
 });
 const center=el("text",{x:cx,y:cy-5,"text-anchor":"middle","font-size":14,fill:"#554365"});center.textContent="KOMAROVA";
 const sub=el("text",{x:cx,y:cy+14,"text-anchor":"middle","font-size":10,fill:"#81738b"});sub.textContent="NATAL CHART";
 return svg;
}

const SIGN_THEMES={"Овен":"инициатива, прямота и самостоятельное действие","Телец":"устойчивость, практичность и надёжность","Близнецы":"любознательность, обмен идеями и гибкость мышления","Рак":"забота, память и эмоциональная безопасность","Лев":"творческое самовыражение и щедрость","Дева":"анализ, внимание к деталям и полезность","Весы":"партнёрство, справедливость и равновесие","Скорпион":"глубина, интенсивность и преобразование","Стрелец":"свобода, обучение и расширение горизонтов","Козерог":"ответственность, выдержка и долгосрочные цели","Водолей":"независимость, оригинальность и общественные идеи","Рыбы":"воображение, сочувствие и восприимчивость"};
function buildInterpretation(data){
 const by=Object.fromEntries(data.planets.map(p=>[p.name,p])),sun=by.Солнце,moon=by.Луна,venus=by.Венера,mars=by.Марс;
 const box=node("section","kc-natal-interpretation");box.append(node("h2","","Символический вывод по натальной карте"));
 box.append(node("p","","Вывод сформирован из положений планет и аспектов этой карты. Это язык астрологической традиции для самонаблюдения, а не научный психологический портрет."));
 const add=(title,text)=>{const s=node("section","kc-natal-reading");s.append(node("h3","",title),node("p","",text));box.append(s);};
 if(sun)add("Общий жизненный стиль","Солнце в "+sun.sign+": "+(SIGN_THEMES[sun.sign]||"индивидуальный стиль самовыражения")+". В традиционной трактовке это центральная тема самоощущения и личных целей.");
 if(moon)add("Эмоциональные потребности","Луна в "+moon.sign+": "+(SIGN_THEMES[moon.sign]||"индивидуальные эмоциональные реакции")+". Это символическое описание привычного эмоционального фона, не диагноз.");
 if(data.ascendant&&data.ascendant.sign)add("Первое впечатление и способ начинать дела","Асцендент в "+data.ascendant.sign+": "+(SIGN_THEMES[data.ascendant.sign]||"свой способ входить в новые ситуации")+". Точность зависит от точности времени рождения.");
 if(venus&&mars)add("Отношения и способ действовать","Венера в "+venus.sign+" символически описывает ценности в близости ("+(SIGN_THEMES[venus.sign]||"личные ценности")+"), Марс в "+mars.sign+" — инициативу и способ отстаивать желания ("+(SIGN_THEMES[mars.sign]||"способ действовать")+"). Карта не определяет наличие брака, детей или число отношений.");
 const aspects=data.aspects.slice().sort((a,b)=>a.orb-b.orb).slice(0,3);
 if(aspects.length)add("Самые точные аспекты",aspects.map(a=>a.a+" · "+a.type+" · "+a.b+" (орбис "+a.orb+"°)").join("; ")+". Они показывают темы, которые астрологическая традиция рассматривает совместно.");
 add("Итог","Главный символический акцент: "+(sun?sun.sign:"не определён")+(moon?"; эмоциональная тема: "+moon.sign:"")+(data.ascendant?"; внешний стиль: "+data.ascendant.sign:"")+". Это не приговор и не прогноз неизбежных событий.");
 box.append(node("p","kc-natal-caveat","Математически из планет нельзя установить доброту, пол, возраст, семейное положение, количество детей или гарантированное будущее. Эти сведения нельзя выдумывать по карте."));
 return box;
}


function render(data){
 output.replaceChildren();
 const summary=node("div","kc-natal-summary");
 summary.append(node("h2","","Результат расчёта"));
 summary.append(node("p","",data.place+" · "+data.utc+" UTC"));summary.append(node("p","kc-natal-caveat","Эфемерида: "+data.ephemeris+" · Система: "+data.system+" · Координаты: "+data.coordinateFrame));
 summary.append(node("p","kc-natal-caveat",data.timeAccuracy==="unknown"?"Время неизвестно · планеты показаны для условного полудня местного времени; ASC, MC и дома отключены.":data.timeAccuracy==="approximate"?"Время приблизительное · углы и дома также приблизительны.":"Время рождения указано как точное."));
 if(data.ascendant&&data.mc){const angles=node("div","kc-natal-angles");angles.append(node("p","","Асцендент: "+data.ascendant.sign+" "+formatDeg(data.ascendant.degree)));angles.append(node("p","","MC: "+data.mc.sign+" "+formatDeg(data.mc.degree)));summary.append(angles);}output.append(summary);
 const visual=node("div","kc-natal-wheel");visual.append(renderChart(data));output.append(visual);
 const table=node("div","kc-natal-table-wrap"),tableEl=node("table","kc-natal-table"),thead=node("thead"),tr=node("tr");
 ["Объект","Тропический знак","Долгота","Широта","Дом","Движение"].forEach(x=>tr.append(node("th","",x)));thead.append(tr);tableEl.append(thead);
 const body=node("tbody");data.planets.forEach(p=>{const row=node("tr");[p.name,p.sign,formatDeg(p.longitude),formatDeg(p.latitude),p.house===null?"—":String(p.house),p.retrograde===null?"—":(p.retrograde?"Ретроградное":"Прямое")].forEach(v=>row.append(node("td","",v)));body.append(row);});tableEl.append(body);table.append(tableEl);output.append(table);
 output.append(buildInterpretation(data));
 
 const ah=node("h3","","Аспекты · "+(data.aspectMode==="extended"?"расширенный набор":"основной набор"));output.append(ah);
 const list=node("ul","kc-natal-aspects");if(!data.aspects.length)list.append(node("li","","В выбранном орбисе значимых основных аспектов не найдено."));
 data.aspects.forEach(a=>list.append(node("li","",a.a+" · "+a.type+" · "+a.b+" (орбис "+a.orb+"°)")));output.append(list);
 output.append(node("p","kc-natal-caveat",data.precision));
 output.append(node("p","kc-natal-caveat","Астрономическая таблица содержит расчётные координаты. Знаки, дома, аспекты и их трактовки относятся к астрологической символике, а не к научно подтверждённым свойствам личности или предсказаниям."));
 const save=node("button","kc-natal-save","Сохранить карту на этом устройстве");save.type="button";save.addEventListener("click",()=>saveProfile(data));output.append(save);
}
function saveProfile(data){
 try{const a=JSON.parse(localStorage.getItem(KEY)||"[]"),name=(profileName.value||"").trim()||data.place||"Натальная карта";a.unshift({id:"natal-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),name:name.slice(0,60),savedAt:new Date().toISOString(),data:data});localStorage.setItem(KEY,JSON.stringify(a.slice(0,30)));status.textContent="Профиль «"+name+"» сохранён локально на этом устройстве.";loadHistory();}
 catch(e){status.textContent="Локальное хранилище недоступно. Расчёт при этом выполнен.";}
}
function loadHistory(){
 const box=$("[data-natal-history]");box.replaceChildren();
 try{const a=JSON.parse(localStorage.getItem(KEY)||"[]");if(!a.length){box.append(node("p","","Сохранённых карт пока нет."));return;}
 a.forEach((r,i)=>{const item=node("div","kc-natal-history-entry"),name=r.name||r.data.place||"Натальная карта",b=node("button","kc-natal-history-item",name+" · "+new Date(r.savedAt).toLocaleString("ru-RU"));b.type="button";b.addEventListener("click",()=>{profileName.value=name;render(r.data);});const del=node("button","kc-natal-history-delete","Удалить");del.type="button";del.addEventListener("click",()=>{try{const current=JSON.parse(localStorage.getItem(KEY)||"[]");current.splice(i,1);localStorage.setItem(KEY,JSON.stringify(current));loadHistory();status.textContent="Профиль удалён только с этого устройства.";}catch(e){status.textContent="Не удалось обновить локальную историю.";}});item.append(b,del);box.append(item);});}
 catch(e){box.append(node("p","","История пока недоступна."));}
}
form.addEventListener("submit",e=>{
  e.preventDefault();
  const birthDate=$("[data-natal-date]").value,birthTime=timeField.value,place=city.value.trim(),mode=timeMode.value;
  if(!birthDate){status.textContent="Укажи дату рождения. Без даты расчёт невозможен.";return;}
  const parsedDate=new Date(birthDate+"T00:00:00Z");
  if(Number.isNaN(parsedDate.getTime())||parsedDate.toISOString().slice(0,10)!==birthDate){status.textContent="Дата рождения введена некорректно.";return;}
  const today=new Date(),todayIso=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
  if(birthDate>todayIso){status.textContent="Дата рождения не может быть в будущем.";return;}
  if(mode!=="unknown"&&!birthTime){status.textContent="Укажи время рождения или выбери режим «Время неизвестно».";return;}
  if(!place){status.textContent="Выбери город из справочника или введи место вручную.";return;}
  if(!lat.value||!lon.value||!zone.value.trim()){status.textContent="Для выбранного места нужны координаты и часовой пояс IANA. Автоматически угадывать их нельзя.";return;}
  status.textContent="Выполняется локальный расчёт…";
  try{
    const data=calculateWithSettings({date:birthDate,time:birthTime,timeMode:mode,houseSystem:houseSystem.value,aspectMode:aspectMode.value,aspectMaxOrb:aspectOrb.value,place:place,latitude:lat.value,longitude:lon.value,timeZone:zone.value.trim()});
    render(data);status.textContent="Карта рассчитана на устройстве. Интернет не использовался.";loadHistory();
  }catch(err){status.textContent=err.message||"Не удалось выполнить расчёт.";}
});
loadHistory();
})();