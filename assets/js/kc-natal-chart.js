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
function formatDeg(v){return v.toFixed(1)+"°";}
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
 for(let h=0;h<12;h++){const ha=(data.ascendant.longitude+h*30-90)*Math.PI/180,x1=cx+Math.cos(ha)*118,y1=cy+Math.sin(ha)*118,x2=cx+Math.cos(ha)*178,y2=cy+Math.sin(ha)*178;el("line",{x1,y1,x2,y2,stroke:"#ded3e4","stroke-width":1});const hx=cx+Math.cos(ha+15*Math.PI/180)*139,hy=cy+Math.sin(ha+15*Math.PI/180)*139,ht=el("text",{x:hx,y:hy+3,"text-anchor":"middle","font-size":9,fill:"#897b91"});ht.textContent=String(h+1);}
 const ascAngle=(data.ascendant.longitude-90)*Math.PI/180;
 const ascX=cx+Math.cos(ascAngle)*178,ascY=cy+Math.sin(ascAngle)*178;
 el("line",{x1:cx,y1:cy,x2:ascX,y2:ascY,stroke:"#7b5b8e","stroke-width":2});
 const mcAngle=(data.mc.longitude-90)*Math.PI/180;
 el("line",{x1:cx,y1:cy,x2:cx+Math.cos(mcAngle)*178,y2:cy+Math.sin(mcAngle)*178,stroke:"#b18b4d","stroke-width":2});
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
 const angles=node("div","kc-natal-angles");
 angles.append(node("p","","Асцендент: "+data.ascendant.sign+" "+formatDeg(data.ascendant.degree)));
 angles.append(node("p","","MC: "+data.mc.sign+" "+formatDeg(data.mc.degree)));
 summary.append(angles);output.append(summary);
 const visual=node("div","kc-natal-wheel");visual.append(renderChart(data));output.append(visual);
 const table=node("div","kc-natal-table-wrap"),tableEl=node("table","kc-natal-table"),thead=node("thead"),tr=node("tr");
 ["Объект","Тропический знак","Долгота","Широта","Дом","Движение"].forEach(x=>tr.append(node("th","",x)));thead.append(tr);tableEl.append(thead);
 const body=node("tbody");data.planets.forEach(p=>{const row=node("tr");[p.name,p.sign,formatDeg(p.longitude),formatDeg(p.latitude),String(p.house),p.retrograde===null?"—":(p.retrograde?"Ретроградное":"Прямое")].forEach(v=>row.append(node("td","",v)));body.append(row);});tableEl.append(body);table.append(tableEl);output.append(table);
 output.append(buildInterpretation(data));
 
 const ah=node("h3","","Астрологические аспекты · символические правила");output.append(ah);
 const list=node("ul","kc-natal-aspects");if(!data.aspects.length)list.append(node("li","","В выбранном орбисе значимых основных аспектов не найдено."));
 data.aspects.forEach(a=>list.append(node("li","",a.a+" · "+a.type+" · "+a.b+" (орбис "+a.orb+"°)")));output.append(list);
 output.append(node("p","kc-natal-caveat",data.precision));
 output.append(node("p","kc-natal-caveat","Астрономическая таблица содержит расчётные координаты. Знаки, дома, аспекты и их трактовки относятся к астрологической символике, а не к научно подтверждённым свойствам личности или предсказаниям."));
 const save=node("button","kc-natal-save","Сохранить карту на этом устройстве");save.type="button";save.addEventListener("click",()=>saveProfile(data));output.append(save);
}
function saveProfile(data){
 try{const a=JSON.parse(localStorage.getItem(KEY)||"[]");a.unshift({savedAt:new Date().toISOString(),data:data});localStorage.setItem(KEY,JSON.stringify(a.slice(0,30)));status.textContent="Карта сохранена локально на этом устройстве.";}
 catch(e){status.textContent="Локальное хранилище недоступно. Расчёт при этом выполнен.";}
}
function loadHistory(){
 const box=$("[data-natal-history]");box.replaceChildren();
 try{const a=JSON.parse(localStorage.getItem(KEY)||"[]");if(!a.length){box.append(node("p","","Сохранённых карт пока нет."));return;}
 a.forEach((r,i)=>{const b=node("button","kc-natal-history-item",(r.data.place||"Место не указано")+" · "+new Date(r.savedAt).toLocaleString("ru-RU"));b.type="button";b.addEventListener("click",()=>render(r.data));box.append(b);});}
 catch(e){box.append(node("p","","История пока недоступна."));}
}
form.addEventListener("submit",e=>{
  e.preventDefault();
  const birthDate=$("[data-natal-date]").value,birthTime=$("[data-natal-time]").value,place=city.value.trim();
  if(!birthDate){status.textContent="Укажи дату рождения. Без даты расчёт невозможен.";return;}
  const parsedDate=new Date(birthDate+"T00:00:00Z");
  if(Number.isNaN(parsedDate.getTime())||parsedDate.toISOString().slice(0,10)!==birthDate){status.textContent="Дата рождения введена некорректно.";return;}
  const today=new Date(),todayIso=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
  if(birthDate>todayIso){status.textContent="Дата рождения не может быть в будущем.";return;}
  if(!birthTime){status.textContent="Укажи точное местное время рождения. Неизвестное время нельзя заменять полднем или другой догадкой.";return;}
  if(!place){status.textContent="Выбери город из справочника или введи место вручную.";return;}
  if(!lat.value||!lon.value||!zone.value.trim()){status.textContent="Для выбранного места нужны координаты и часовой пояс IANA. Автоматически угадывать их нельзя.";return;}
  status.textContent="Выполняется локальный расчёт…";
  try{
    const data=engine.calculate({date:birthDate,time:birthTime,place:place,latitude:lat.value,longitude:lon.value,timeZone:zone.value.trim()});
    render(data);status.textContent="Карта рассчитана на устройстве. Интернет не использовался.";loadHistory();
  }catch(err){status.textContent=err.message||"Не удалось выполнить расчёт.";}
});
loadHistory();
})();