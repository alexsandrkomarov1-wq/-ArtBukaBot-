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
})();
