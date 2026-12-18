(()=>{
"use strict";
const root=document.querySelector("[data-kc-natal]");if(!root||!window.KCNatalEngine)return;
const $=s=>root.querySelector(s),engine=window.KCNatalEngine;
const glossary=[
["солнце","В астрономии Солнце — звезда в центре Солнечной системы. В астрологии его положение используют как один из символических элементов карты."],
["луна","Луна — естественный спутник Земли. Её фазы и положение рассчитываются астрономически; астрологические трактовки относятся к символической традиции."],
["асцендент","Асцендент — точка эклиптики, восходившая над восточным горизонтом в заданные дату, время и месте. Для расчёта важно точное местное время и часовой пояс."],
["меркурий","Меркурий — ближайшая к Солнцу планета. В астрологической традиции его символически связывают с мышлением, обучением и общением."],
["венера","Венера — вторая планета от Солнца. В астрологической традиции её символически связывают с отношениями, вкусом и ценностями."],
["марс","Марс — четвёртая планета от Солнца. В астрологической традиции его символически связывают с действием, энергией и инициативой."],
["юпитер","Юпитер — крупнейшая планета Солнечной системы. В астрологической традиции его символически связывают с расширением кругозора и обучением."],
["сатурн","Сатурн — газовый гигант с заметной системой колец. В астрологической традиции его символически связывают со структурой, временем и ответственностью."],
["зодиак","Зодиак — пояс небесной сферы вдоль эклиптики. Тропические знаки зодиака являются равными 30-градусными секторами и не тождественны реальным созвездиям."],
["созвездие","Созвездие — официально определённая область небесной сферы. Созвездия реального неба имеют разные размеры и не совпадают с равными секторами тропического зодиака."],
["аспект","В астрологии аспектом называют угловое расстояние между символическими положениями планет. Аспекты и их трактовки являются частью астрологической системы."],
["эфемериды","Эфемериды — таблицы или вычисляемые данные о координатах небесных тел на заданные моменты времени."],
["таро","Таро — карточная система, используемая в исторических, художественных и эзотерических практиках. Расклады не являются проверенным способом предсказания событий."],
["погода","Погода описывает текущее состояние атмосферы и прогнозируемые изменения. Для неё используются метеорологические наблюдения и модели, а не астрологические трактовки."]
];
const localOut=$("[data-knowledge-result]"),localStatus=$("[data-knowledge-status]");
function showLocal(){
 const q=$("[data-knowledge-query]").value.trim().toLocaleLowerCase("ru");localOut.replaceChildren();
 if(!q){localStatus.textContent="Введи слово или тему.";return;}
 const hits=glossary.filter(x=>x[0].includes(q)||q.includes(x[0]));
 if(!hits.length){localStatus.textContent="В локальном словаре совпадений нет. При подключении можно выполнить поиск в Википедии.";return;}
 hits.forEach(x=>{const a=document.createElement("article"),h=document.createElement("h3"),p=document.createElement("p");h.textContent=x[0].charAt(0).toLocaleUpperCase("ru")+x[0].slice(1);p.textContent=x[1];a.append(h,p);localOut.append(a);});
 localStatus.textContent="Найдено в локальном словаре KOMAROVA_CORE. Интернет не использовался.";
}
$("[data-knowledge-local]").addEventListener("click",showLocal);
async function wiki(){
 const q=$("[data-knowledge-query]").value.trim();localOut.replaceChildren();
 if(!q){localStatus.textContent="Введи тему для поиска.";return;}
 localStatus.textContent="Запрашиваю справку Википедии внутри приложения…";
 try{
  const url="https://ru.wikipedia.org/w/api.php?action=query&list=search&srsearch="+encodeURIComponent(q)+"&format=json&utf8=1&origin=*";
  const res=await fetch(url,{headers:{Accept:"application/json"}});
  if(!res.ok)throw new Error("HTTP "+res.status);
  const data=await res.json(),item=data.query&&data.query.search&&data.query.search[0];
  if(!item)throw new Error("Ничего не найдено.");
  const summary=await fetch("https://ru.wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(item.title),{headers:{Accept:"application/json"}});
  if(!summary.ok)throw new Error("Не удалось получить текст статьи.");
  const article=await summary.json(),card=document.createElement("article"),h=document.createElement("h3"),p=document.createElement("p"),small=document.createElement("p");
  h.textContent=article.title||item.title;p.textContent=article.extract||"Краткое описание отсутствует.";small.className="kc-sky-note";small.textContent="Источник: русская Википедия. Справочный материал; трактовки астрологии остаются символическими.";
  card.append(h,p,small);localOut.append(card);localStatus.textContent="Справка загружена и показана внутри приложения.";
 }catch(e){localStatus.textContent="Интернет-справка недоступна. Показываю локальные материалы, если они есть.";showLocal();}
}
$("[data-knowledge-wiki]").addEventListener("click",wiki);
const weatherOut=$("[data-weather-result]"),weatherStatus=$("[data-weather-status]"),weatherCity=$("[data-weather-city]"),weatherCountry=$("[data-weather-country]"),weatherCityChoice=$("[data-weather-city-choice]"),weatherLat=$("[data-weather-lat]"),weatherLon=$("[data-weather-lon]");
const cacheKey="kcore.weather.last.v1";
engine.cities.forEach(c=>{const o=document.createElement("option");o.value=c.name+", "+c.country;$("#kc-weather-cities").append(o);});
const weatherCountries=[...new Set(engine.cities.map(c=>c.country))].sort((a,b)=>a.localeCompare(b,"ru"));
weatherCountries.forEach(name=>{const o=document.createElement("option");o.value=name;o.textContent=name;weatherCountry.append(o);});
function fillWeatherCities(preferred){
 const entries=engine.cities.filter(c=>c.country===weatherCountry.value).sort((a,b)=>a.name.localeCompare(b.name,"ru"));
 weatherCityChoice.replaceChildren();
 entries.forEach(c=>{const o=document.createElement("option");o.value=c.name+", "+c.country;o.textContent=c.name;weatherCityChoice.append(o);});
 if(preferred&&entries.some(c=>c.name+", "+c.country===preferred))weatherCityChoice.value=preferred;
 else if(entries.length)weatherCityChoice.value=entries[0].name+", "+entries[0].country;
 if(weatherCityChoice.value)applyWeatherCity(weatherCityChoice.value);
}
function applyWeatherCity(value){
 const v=value.trim().toLocaleLowerCase("ru"),c=engine.cities.find(x=>(x.name+", "+x.country).toLocaleLowerCase("ru")===v||x.name.toLocaleLowerCase("ru")===v);
 if(c){weatherCity.value=c.name+", "+c.country;weatherLat.value=c.latitude;weatherLon.value=c.longitude;}
}
weatherCountry.addEventListener("change",()=>fillWeatherCities());
weatherCityChoice.addEventListener("change",()=>applyWeatherCity(weatherCityChoice.value));
weatherCity.addEventListener("change",()=>applyWeatherCity(weatherCity.value));
weatherCountry.value=weatherCountries.includes("Нидерланды")?"Нидерланды":weatherCountries[0];
fillWeatherCities("Амстердам, Нидерланды");
function renderWeather(data,label,isCached){
 weatherOut.replaceChildren();const h=document.createElement("h3"),p=document.createElement("p"),small=document.createElement("p"),warning=document.createElement("p");
 h.textContent="Погода · "+label;
 const c=data.current||data.current_weather||{},temperature=c.temperature_2m??c.temperature,wind=c.wind_speed_10m??c.windspeed;
 p.textContent="Температура: "+(Number.isFinite(Number(temperature))?Number(temperature).toFixed(1):"нет данных")+" °C · Ветер: "+(Number.isFinite(Number(wind))?Number(wind).toFixed(1):"нет данных")+" км/ч";
 small.className="kc-sky-note";
 const observed=data.observedAt?data.observedAt+" · "+(data.timezone||"местное время"):"время наблюдения не передано";
 small.textContent="Измерение: "+observed+" · Получено: "+new Date(data.savedAt||Date.now()).toLocaleString("ru-RU")+(isCached?" · сохранённая копия":" · ответ сервиса");
 weatherOut.append(h,p,small);
 const month=data.observedAt?Number(data.observedAt.slice(5,7)):null,place=(label+" "+(data.timezone||"")).toLocaleLowerCase("ru");
 if(month===12&&/(амстердам|europe\/amsterdam)/i.test(place)&&Number(temperature)>20){
  warning.className="kc-sky-note";warning.setAttribute("role","alert");
  warning.textContent="Аномально высокая для Амстердама в декабре температура. Не считай это подтверждённым наблюдением: проверь время, координаты и данные KNMI. Показано значение модели Open-Meteo.";
  weatherOut.append(warning);
 }
}
async function loadWeather(){
 const latitude=Number(weatherLat.value),longitude=Number(weatherLon.value),label=weatherCity.value.trim()||"выбранное место";
 if(!Number.isFinite(latitude)||latitude < -90||latitude>90||!Number.isFinite(longitude)||longitude < -180||longitude>180){weatherStatus.textContent="Сначала выбери город из локального списка или введи координаты.";return;}
 weatherStatus.textContent="Получаю текущие метеоданные…";
 try{
  const url="https://api.open-meteo.com/v1/forecast?latitude="+latitude+"&longitude="+longitude+"&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&wind_speed_unit=kmh&timezone=auto";
  const res=await fetch(url);if(!res.ok)throw new Error("HTTP "+res.status);
  const raw=await res.json(),current=raw.current||{};
  if(!Number.isFinite(Number(raw.latitude))||!Number.isFinite(Number(raw.longitude))||Math.abs(raw.latitude-latitude)>0.1||Math.abs(raw.longitude-longitude)>0.1)throw new Error("Returned coordinates do not match selected city");
  if(!current.time||!Number.isFinite(Number(current.temperature_2m))||!Number.isFinite(Number(current.wind_speed_10m)))throw new Error("Weather response is missing observation time or values");
  const data={current:current,observedAt:current.time,timezone:raw.timezone||"timezone not supplied",units:raw.current_units||{},savedAt:new Date().toISOString(),latitude:raw.latitude,longitude:raw.longitude,label:label};
  localStorage.setItem(cacheKey,JSON.stringify(data));renderWeather(data,label,false);weatherStatus.textContent="Данные Open-Meteo получены. Время измерения и время ответа показаны отдельно. Погода не используется для астрологических выводов.";
 }catch(e){
  try{const saved=JSON.parse(localStorage.getItem(cacheKey)||"null");if(saved){renderWeather(saved,saved.label||label,true);weatherStatus.textContent="Сеть недоступна. Показана последняя сохранённая погода; время получения указано в карточке.";}else weatherStatus.textContent="Нет подключения и сохранённых метеоданных. Остальные разделы продолжают работать.";}
  catch(err){weatherStatus.textContent="Не удалось загрузить погоду или прочитать локальный кэш.";}
 }
}
$("[data-weather-show]").addEventListener("click",loadWeather);
try{const saved=JSON.parse(localStorage.getItem(cacheKey)||"null");if(saved){weatherCity.value=saved.label||"";weatherLat.value=saved.latitude;weatherLon.value=saved.longitude;renderWeather(saved,saved.label||"последнее место",true);weatherStatus.textContent="Показана последняя сохранённая погода."}}catch(e){}
})();