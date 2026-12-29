(()=>{"use strict";
const root=document.querySelector("[data-horoscope-tool]");if(!root)return;
const date=root.querySelector("[data-horoscope-date]"),sign=root.querySelector("[data-horoscope-sign]"),profileSelect=root.querySelector("[data-horoscope-profile]"),out=root.querySelector("[data-horoscope-result]"),button=root.querySelector("[data-horoscope-show]");
if(!date||!out||!button)return;
const signs=["Овен","Телец","Близнецы","Рак","Лев","Дева","Весы","Скорпион","Стрелец","Козерог","Водолей","Рыбы"];
const KEY="kcore.natal.profiles.v1",HISTORY="kcore.horoscope.daily.v1";
const params=new URLSearchParams(location.search);
const localDate=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=localDate(new Date()),requestedDate=params.get("date");
date.value=requestedDate&&/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)?requestedDate:today;
const requestedSign=params.get("sign");if(requestedSign&&sign){const i=signs.findIndex(s=>s.toLocaleLowerCase("ru-RU")===requestedSign.toLocaleLowerCase("ru-RU"));if(i>=0)sign.value=String(i);}
function readProfiles(){try{const rows=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(rows)?rows:[]}catch(_){return[]}}
function refreshProfiles(){
 if(!profileSelect)return [];
 const rows=readProfiles();profileSelect.replaceChildren();
 const empty=document.createElement("option");empty.value="";empty.textContent=rows.length?"Выбери сохранённую натальную карту":"Сохранённых карт пока нет";profileSelect.append(empty);
 rows.forEach((row,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=(row.data?.place||"Место не указано")+" · "+String(row.data?.utc||"").slice(0,10);profileSelect.append(o)});
 return rows;
}
function node(tag,text){const e=document.createElement(tag);e.textContent=text;return e;}
function difference(a,b){let d=Math.abs(((a-b)%360+360)%360);return d>180?360-d:d;}
const aspects=[["Соединение",0,3],["Секстиль",60,2],["Квадрат",90,3],["Трин",120,3],["Оппозиция",180,3]];
function getAspects(transit,natal){
 const found=[];
 for(const t of transit||[])for(const n of natal||[]){if(t.name===n.name)continue;const angle=difference(t.longitude,n.longitude);
  for(const a of aspects){const orb=Math.abs(angle-a[1]);if(orb<=a[2])found.push({transit:t.name,natal:n.name,aspect:a[0],orb:Number(orb.toFixed(2))});}
 }
 return found.sort((a,b)=>a.orb-b.orb);
}
function explain(x){
 const dict=window.KCAstrologyDictionary;
 if(!dict||dict.schemaVersion!=="1.0.0")return "Словарь символических трактовок недоступен.";
 const t=dict.planets?.[x.transit],n=dict.planets?.[x.natal],a=dict.aspects?.find(v=>v.name===x.aspect);
 if(!t||!n||!a)return "Для этого сочетания нет полной записи в проверенной локальной базе трактовок.";
 const source=dict.sources?.[a.source];
 return a.meaning+" Темы "+x.transit+" ("+(t.themes||[]).join(", ")+") сопоставляются с темами "+x.natal+" ("+(n.themes||[]).join(", ")+"). Это язык символической традиции, не статистический прогноз события."+(source?" Источник традиции: "+source.title+".":"");
}
function saveDaily(dateValue,profile,events){
 try{
  const history=JSON.parse(localStorage.getItem(HISTORY)||"[]"),entry={date:dateValue,profile:profile.data.place||"Натальная карта",createdAt:new Date().toISOString(),aspects:events.slice(0,12)};
  const next=[entry,...history.filter(x=>x.date!==dateValue||x.profile!==entry.profile)].slice(0,90);
  localStorage.setItem(HISTORY,JSON.stringify(next));
 }catch(_){}
}
function show(){
 const chosen=date.value||localDate(new Date()),rows=refreshProfiles(),index=profileSelect?Number(profileSelect.value):NaN,profile=Number.isInteger(index)?rows[index]:null;
 out.replaceChildren();
 out.append(node("h3","Ежедневный персональный гороскоп · "+new Date(chosen+"T12:00:00").toLocaleDateString("ru-RU")));
 if(!profile){
  out.append(node("p","Для персонального гороскопа выбери сохранённую натальную карту. Сначала рассчитай и сохрани её на вкладке «Натальная карта». Данные рождения не отправляются в интернет."));
  out.append(node("p","Общий прогноз по знаку здесь намеренно не генерируется случайным текстом: без расчёта транзитов это было бы выдумкой."));
  return;
 }
 if(!window.KCNatalEngine||!window.KCAstrologyDictionary){
  out.append(node("p","Локальный астрономический движок или словарь трактовок не загружен. Прогноз не сформирован."));
  return;
 }
 const natal=profile.data||{};
 if(!Array.isArray(natal.planets)||!natal.timeZone||!Number.isFinite(Number(natal.latitude))||!Number.isFinite(Number(natal.longitude))){
  out.append(node("p","Сохранённая карта не содержит достаточных данных для расчёта транзитов. Проверь профиль рождения."));
  return;
 }
 let chart;
 try{chart=window.KCNatalEngine.calculate({date:chosen,time:"12:00",place:natal.place,latitude:natal.latitude,longitude:natal.longitude,timeZone:natal.timeZone});}
 catch(error){out.append(node("p","Не удалось рассчитать транзиты: "+(error.message||String(error))));return;}
 const natalPlanets=natal.timeAccuracy==="unknown"?natal.planets.filter(p=>p.name!=="Луна"):natal.planets;\n const events=getAspects(chart.planets,natalPlanets);
 const intro=events.length?"На выбранную дату найдены следующие тесные основные транзитные аспекты. Сначала показаны аспекты с наименьшим орбисом.":"В выбранных орбисах основные тесные транзитные аспекты не найдены. Это не означает, что день будет пустым или благоприятным/неблагоприятным.";
 out.append(node("p",intro));
 const list=document.createElement("ol");
 events.slice(0,10).forEach(x=>{const li=document.createElement("li");li.append(node("strong",x.transit+" · "+x.aspect.toLowerCase()+" к "+x.natal+" · орбис "+x.orb+"°"),node("p",explain(x)));list.append(li);});
 if(events.length)out.append(list);
 const summary=events.length?events.slice(0,3).map(x=>x.transit+" "+x.aspect.toLowerCase()+" к "+x.natal).join("; "):"Нет аспектов в заданных орбисах";
 out.append(node("p","Фокус для размышления: "+summary+". Используй трактовки как повод оценить планы, настроение и приоритеты, а не как обещание конкретного события."));
 out.append(node("p","Расчёт выполнен локально для выбранной даты по сохранённой карте. Движок: "+(window.KCNatalEngine.version||"версия не указана")+"."));
 out.append(node("p",(natal.timeAccuracy==="unknown"?"Время рождения в профиле неизвестно: Луна исключена из сравнения, а дома и Асцендент не используются. ":"")+(natal.timeAccuracy==="approximate"?"Время рождения указано приблизительно, поэтому быстрые объекты и связанные с ними выводы имеют повышенную неопределённость. ":"")+"Ограничение: астрология не имеет подтверждённой научной способности предсказывать личные события. Этот текст является символической интерпретацией расчётных положений, а не статистически доказанным прогнозом."));
 saveDaily(chosen,profile,events);
}
button.addEventListener("click",show);
if(profileSelect)profileSelect.addEventListener("change",()=>out.replaceChildren());
if(sign)sign.addEventListener("change",()=>{out.replaceChildren();});
const rows=refreshProfiles();if(rows.length&&profileSelect){profileSelect.value="0";show();}
})();