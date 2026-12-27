(() => {
"use strict";
const root=document.getElementById("kc-travel");
if(!root||root.dataset.travelAtlasReady==="1")return;
root.dataset.travelAtlasReady="1";
const cities=[
{label:"Пекин",country:"Китай",tag:"Императорские маршруты",symbol:"🏯"},
{label:"Венеция",country:"Италия",tag:"Каналы и дворцы",symbol:"🚤"},
{label:"Москва",country:"Россия",tag:"История и искусство",symbol:"🏛"},
{label:"Санкт-Петербург",country:"Россия",tag:"Город на Неве",symbol:"🌉"},
{label:"Владивосток",country:"Россия",tag:"Море и мосты",symbol:"🌊"},
{label:"Тбилиси",country:"Грузия",tag:"Старый город и горы",symbol:"⛰"}
];
const select=root.querySelector("#kc-travel-city-select");
const rail=root.querySelector("[data-ta-city-rail]");
const status=root.querySelector("#kc-travel-status");
if(!select||!rail)return;
const selected=()=>Number(select.value);
const cards=cities.map((city,index)=>{
const button=document.createElement("button");button.type="button";button.className="ta-city-card";button.dataset.city=String(index);button.setAttribute("aria-pressed",String(index===selected()));
const symbol=document.createElement("span");symbol.className="ta-city-symbol";symbol.textContent=city.symbol;
const name=document.createElement("strong");name.textContent=city.label;
const meta=document.createElement("small");meta.textContent=city.country+" · "+city.tag;
button.append(symbol,name,meta);
button.addEventListener("click",()=>{
select.value=String(index);select.dispatchEvent(new Event("change",{bubbles:true}));
root.querySelector("#kc-travel-filter-current").textContent=city.label;
cards.forEach((card,i)=>card.setAttribute("aria-pressed",String(i===index)));
if(status)status.textContent="Выбран город: "+city.label+". Открываем маршрут и места для знакомства.";
root.querySelector(".travel-places")?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
});
rail.append(button);return button;
});
select.addEventListener("change",()=>{
const i=selected();cards.forEach((card,n)=>card.setAttribute("aria-pressed",String(n===i)));
const city=cities[i];if(city)root.querySelector("#kc-travel-filter-current").textContent=city.label;
});
const filter=root.querySelector(".travel-filter");
if(filter){const summary=filter.querySelector("summary");summary.setAttribute("aria-label","Открыть расширенный выбор страны и города");}

const planner=document.createElement("section");planner.className="ta-planner";planner.innerHTML='<div><p class="ta-kicker">СЕМЕЙНЫЙ МАРШРУТ · ЛОКАЛЬНЫЙ КОНСТРУКТОР</p><h3>Собрать план знакомства с городом</h3><p>Выбери число остановок. План составляется из каталога KOMAROVA_CORE прямо в браузере, без платного API и передачи семейных данных.</p></div><div class="ta-planner-controls"><select aria-label="Количество мест в маршруте"><option value="2">2 остановки</option><option value="3" selected>3 остановки</option><option value="4">4 остановки</option><option value="5">5 остановок</option></select><button type="button">Собрать маршрут</button></div>';
const placesSection=root.querySelector("#kc-travel-places-grid")?.closest(".travel-places");
if(placesSection)placesSection.parentNode.insertBefore(planner,placesSection);
const itinerary=document.createElement("div");itinerary.className="ta-itinerary";itinerary.setAttribute("aria-live","polite");itinerary.hidden=true;
if(planner.parentNode)planner.insertAdjacentElement("afterend",itinerary);
planner.querySelector("button").addEventListener("click",()=>{
const cards=Array.from(root.querySelectorAll("#kc-travel-places-grid article.travel-place"));
if(!cards.length){itinerary.hidden=false;itinerary.textContent="Сначала выбери город, чтобы загрузить его места.";return;}
const count=Number(planner.querySelector("select").value);
itinerary.replaceChildren();itinerary.hidden=false;
cards.slice(0,count).forEach((card,index)=>{
const item=document.createElement("article");item.className="ta-stop";
const step=document.createElement("small");step.textContent="ОСТАНОВКА "+String(index+1).padStart(2,"0");
const title=document.createElement("strong");title.textContent=card.querySelector("h3")?.textContent||"Место";
const note=document.createElement("p");note.textContent=card.querySelector("p")?.textContent||"";
const mapLink=card.querySelector(".travel-map-links a[href*='google.com/maps']")||card.querySelector(".travel-map-links a");
if(mapLink){const link=document.createElement("a");link.href=mapLink.href;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Открыть точку на карте ↗";item.append(step,title,note,link);}else item.append(step,title,note);
itinerary.append(item);
});
const disclaimer=document.createElement("p");disclaimer.className="travel-note";disclaimer.textContent="Это предварительный порядок знакомства с местами, а не навигация с расчётом времени и расстояний. Перед поездкой проверь часы работы и транспорт.";itinerary.append(disclaimer);
});
})();
