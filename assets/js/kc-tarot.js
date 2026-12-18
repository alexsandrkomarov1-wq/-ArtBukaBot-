(() => {
"use strict";
const root=document.querySelector("[data-kc-tarot]");
if(!root)return;
const $=s=>root.querySelector(s);
const major=[
["Шут","начало, открытость, шаг в неизвестное","безрассудство, поспешность, отсутствие плана"],
["Маг","инициатива, мастерство, использование ресурсов","манипуляция, рассеянность, неиспользованный потенциал"],
["Верховная Жрица","интуиция, наблюдение, скрытое знание","закрытость, недоверие к себе, неясность"],
["Императрица","рост, забота, плодотворность","застой, чрезмерная опека, истощение"],
["Император","структура, ответственность, границы","жёсткость, контроль, негибкость"],
["Иерофант","традиция, обучение, общие ценности","догматизм, сомнение в правилах, самостоятельный путь"],
["Влюблённые","выбор, согласие, близость","разлад, противоречие, трудный выбор"],
["Колесница","направление, воля, движение","потеря курса, давление, спешка"],
["Сила","терпение, мужество, мягкая уверенность","сомнение, вспышки эмоций, истощение"],
["Отшельник","размышление, поиск смысла, пауза","изоляция, избегание, чрезмерное уединение"],
["Колесо Фортуны","перемены, цикл, новый поворот","сопротивление переменам, нестабильность"],
["Справедливость","честность, равновесие, последствия решений","предвзятость, уклонение от ответственности"],
["Повешенный","пауза, иной взгляд, переоценка","застревание, бесплодное ожидание"],
["Смерть","завершение этапа, освобождение места новому","цепляние за прошлое, затянувшийся переход"],
["Умеренность","мера, согласование, восстановление баланса","перекос, нетерпение, несовместимость"],
["Дьявол","привязанность, искушение, ограничивающая привычка","освобождение, осознание зависимости, возвращение выбора"],
["Башня","резкое прояснение, слом непрочной конструкции","страх перемен, отсрочка необходимого решения"],
["Звезда","надежда, вдохновение, спокойное восстановление","утрата ориентиров, разочарование"],
["Луна","неопределённость, образы, работа с сомнениями","прояснение, рассеивание иллюзий, тревога"],
["Солнце","ясность, радость, открытость","переутомление, завышенные ожидания"],
["Суд","переосмысление, пробуждение, итог опыта","самокритика, откладывание решения"],
["Мир","завершение, целостность, интеграция опыта"]
];
const suits=[["Жезлы","инициатива, энергия и творчество"],["Кубки","чувства, отношения и восприятие"],["Мечи","мысли, решения и коммуникация"],["Пентакли","практические дела, ресурсы и устойчивость"]];
const ranks=["Туз","Двойка","Тройка","Четвёрка","Пятёрка","Шестёрка","Семёрка","Восьмёрка","Девятка","Десятка","Паж","Рыцарь","Королева","Король"];
const gen=["Жезлов","Кубков","Мечей","Пентаклей"];
const deck=major.map((m,i)=>({id:"M"+i,name:m[0],upright:m[1],reversed:m[2],group:"Старший аркан"}));
suits.forEach((s,si)=>ranks.forEach((r,ri)=>deck.push({id:"S"+si+"R"+ri,name:r+" "+gen[si],upright:s[1]+": "+["начало и возможность","выбор и взаимодействие","рост и совместная работа","устойчивость и структура","напряжение и изменение","движение и поддержка","проверка и стратегия","практика и развитие","зрелость и личный результат","итог и переход","обучение и любопытство","действие и импульс","внутреннее мастерство и забота","ответственность и управление"][ri],reversed:"Пересмотрите привычный способ проявлять тему: возможны задержка, перекос или необходимость действовать осознаннее.",group:"Младший аркан · "+s[0]})));
const positions={1:["Ключевой фокус"],3:["Что привело к ситуации","Что важно увидеть","Возможное направление"],5:["Исходная точка","Что влияет сейчас","Что остаётся незамеченным","Полезный ресурс","Возможный следующий шаг"]};
let drawn=[],revealed=new Set(),spread=3,showDeck=false;
const deckEl=$("[data-tarot-cards]"),result=$("[data-tarot-result]"),status=$("[data-tarot-status]");
const KEY="kcore.tarot.readings.v2";
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
const svgNS="http://www.w3.org/2000/svg";
function art(card){
 const svg=document.createElementNS(svgNS,"svg");svg.setAttribute("viewBox","0 0 220 330");svg.setAttribute("class","kc-tarot-art");svg.setAttribute("role","img");svg.setAttribute("aria-label","Иллюстрация карты "+card.name);
 const add=(tag,attrs)=>{const e=document.createElementNS(svgNS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));svg.append(e);return e;};
 add("rect",{x:4,y:4,width:212,height:322,rx:10,fill:"#f1e5cc",stroke:"#92734d","stroke-width":3});add("rect",{x:12,y:12,width:196,height:306,rx:7,fill:"none",stroke:"#c2a576"});
 add("circle",{cx:168,cy:68,r:23,fill:"#e3c77f",opacity:".8"});add("path",{d:"M15 250 Q55 205 105 248 T205 240 L205 310 L15 310Z",fill:"#b7aa91"});
 const majorCard=card.id[0]==="M",index=majorCard?Number(card.id.slice(1)):Number(card.id.split("R")[1]);
 const color=majorCard?"#755b88":card.group.includes("Жезлы")?"#a75e38":card.group.includes("Кубки")?"#477b83":card.group.includes("Мечи")?"#68758b":"#b08a42";
 if(majorCard){
  add("circle",{cx:110,cy:119,r:17,fill:"#d9b88c",stroke:"#725b4d","stroke-width":2});add("circle",{cx:110,cy:119,r:27,fill:"none",stroke:"#c29b59","stroke-width":2});
  add("path",{d:"M82 151 Q110 132 138 151 L153 232 Q110 258 67 232Z",fill:index%2?"#667d79":"#826b91",stroke:"#51465d","stroke-width":2});
  add("path",{d:"M83 159 L53 207 M137 159 L167 207",fill:"none",stroke:"#d9b88c","stroke-width":10,"stroke-linecap":"round"});add("path",{d:"M92 231 L88 263 M128 231 L132 263",fill:"none",stroke:"#51465d","stroke-width":9});
  const motifs=["M110 75 L110 38 M95 52 Q110 28 125 52","M80 70 C55 35 40 85 80 85 C120 85 120 35 145 70","M48 80 Q110 15 172 80 L165 240 L55 240Z","M48 245 Q30 170 55 145 M172 245 Q190 170 165 145","M72 145 L72 98 L148 98 L148 145","M83 185 Q97 168 110 185 Q123 168 137 185 L137 220 L110 210 L83 220Z","M110 210 C60 170 90 140 110 165 C130 140 160 170 110 210Z","M70 220 L150 220 L150 245 L70 245Z","M175 195 Q150 150 130 195 Q150 230 175 195Z","M160 150 L160 220 M145 155 L175 155","M110 190 m-35 0 a35 35 0 1 0 70 0 a35 35 0 1 0 -70 0","M110 145 L110 225 M75 165 L145 165","M110 145 L110 235 M110 165 Q70 150 80 115 Q105 120 110 165 Q120 115 150 110 Q165 150 110 165","M110 190 C65 150 90 130 110 155 C130 130 155 150 110 190Z","M82 175 L138 175 L130 225 Q110 245 90 225Z","M110 180 a12 18 0 1 0 0 36 a12 18 0 1 0 0 -36","M75 240 L75 145 L95 160 L110 130 L125 160 L145 145 L145 240Z","M110 145 L122 178 L157 178 L129 199 L140 233 L110 212 L80 233 L91 199 L63 178 L98 178Z","M125 150 A40 40 0 1 0 135 220 A32 32 0 0 1 125 150Z","M110 190 m-30 0 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0","M68 178 L82 145 L103 168 L117 135 L139 168 L153 145 L166 178Z","M110 195 m-38 0 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0"];
  add("path",{d:motifs[index]||motifs[17],fill:"none",stroke:"#a47b43","stroke-width":4,"stroke-linecap":"round","stroke-linejoin":"round"});
 }else{
  const count=index<10?index+1:4,path=card.group.includes("Кубки")?"M-12 -15 Q-12 8 0 8 Q12 8 12 -15 L7 -15 L7 -23 L-7 -23 L-7 -15Z":card.group.includes("Жезлы")?"M-4 -24 L4 -24 L7 24 L-7 24Z":card.group.includes("Мечи")?"M0 -27 L8 0 L0 22 L-8 0Z":"M0 -23 L20 0 L0 23 L-20 0Z";
  for(let i=0;i<count;i++){const a=i/count*Math.PI*2,g=document.createElementNS(svgNS,"g");g.setAttribute("transform","translate("+(110+Math.cos(a)*55)+" "+(190+Math.sin(a)*68)+")");svg.append(g);const p=document.createElementNS(svgNS,"path");p.setAttribute("d",path);p.setAttribute("fill",color);p.setAttribute("stroke","#6e5948");p.setAttribute("stroke-width","2");g.append(p);}
  if(index>=10){add("circle",{cx:110,cy:120,r:16,fill:"#d9b88c",stroke:"#725b4d","stroke-width":2});add("path",{d:"M83 151 Q110 135 137 151 L150 225 Q110 244 70 225Z",fill:color,stroke:"#51465d","stroke-width":2});}
 }
 const t=add("text",{x:110,y:297,"text-anchor":"middle","font-family":"Georgia,serif","font-size":"11",fill:"#493a4e"});t.textContent=card.name.toLocaleUpperCase("ru");return svg;
}
function makeCard(c,i,face=true){const b=document.createElement("button");b.type="button";b.className="kc-tarot-card"+(face?" is-revealed":"");b.setAttribute("aria-label",face?c.name:"Перевернуть карту");if(face){b.append(art(c));const cap=document.createElement("span");cap.className="kc-tarot-card-caption";cap.textContent=c.name+" · "+(c.reversedDraw?"Перевёрнутая":"Прямая");b.append(cap);}else{b.innerHTML='<span class="kc-tarot-back-mark">✧</span><span class="kc-tarot-back-label">KOMAROVA · TAROT</span><span class="kc-tarot-back-mark">✧</span>';b.addEventListener("click",()=>{revealed.add(i);render();});}return b;}
function synthesis(){
 const majors=drawn.filter(c=>c.id[0]==="M").length,counts=suits.map(s=>drawn.filter(c=>c.group.endsWith(s[0])).length),dominant=Math.max(...counts),suitIndex=counts.indexOf(dominant);
 const lines=[];if(majors)lines.push("Среди карт "+majors+" старших аркан"+(majors===1?"":"а")+". В символическом чтении это подчёркивает крупную тему или важный жизненный выбор, а не гарантирует событие.");
 if(dominant>1)lines.push("Повторяется масть «"+suits[suitIndex][0]+"»: общий акцент расклада связан с темой «"+suits[suitIndex][1]+"».");
 const rev=drawn.filter(c=>c.reversedDraw).length;if(rev)lines.push(rev+" карт"+(rev===1?"а":"") +" выпало перевёрнутыми: в этой системе это читается как внутреннее напряжение, задержка или необходимость пересмотреть привычный подход.");
 if(drawn.length>=3)lines.push("Логическая связка позиций: первая карта задаёт исходный контекст, вторая показывает то, на что стоит обратить внимание, третья предлагает направление. Последующие карты уточняют слепую зону и доступный ресурс.");
 return lines.join(" ");
}
function render(){
 deckEl.replaceChildren();
 if(showDeck){deckEl.classList.add("is-full-deck");deck.forEach((c,i)=>deckEl.append(makeCard(c,i,true)));status.textContent="Полная колода: 78 карт. Нажми «Вернуться к раскладу», чтобы снова увидеть стол.";return;}
 deckEl.classList.remove("is-full-deck");
 drawn.forEach((c,i)=>deckEl.append(makeCard(c,i,revealed.has(i))));
 result.replaceChildren();
 if(!drawn.length){status.textContent="Стол очищен. Выбери схему и разложи новую колоду.";return;}
 drawn.forEach((c,i)=>{const a=document.createElement("article");a.className="kc-tarot-reading";const h=document.createElement("h3");h.textContent=positions[spread][i]+" · "+(revealed.has(i)?c.name:"карта закрыта");const p=document.createElement("p");p.hidden=!revealed.has(i);if(revealed.has(i))p.textContent=(c.reversedDraw?"Перевёрнутое положение: ":"Прямое положение: ")+(c.reversedDraw?c.reversed:c.upright)+". Это символическая подсказка для размышления, не прогноз.";a.append(h,p);result.append(a);});
 if(revealed.size===drawn.length){const a=document.createElement("article");a.className="kc-tarot-synthesis";const h=document.createElement("h3");h.textContent="Сводный логический разбор";const p=document.createElement("p");p.textContent=synthesis();a.append(h,p);result.append(a);}
 status.textContent="Открыто карт: "+revealed.size+" из "+drawn.length+".";
}
function saved(){try{const x=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(x)?x:[];}catch(e){return [];}}
function renderSaved(){const host=$("[data-tarot-history]");if(!host)return;host.replaceChildren();const records=saved();if(!records.length){host.textContent="Сохранённых раскладов пока нет.";return;}records.forEach((r,index)=>{const row=document.createElement("div");row.className="kc-tarot-saved";const label=document.createElement("span");label.textContent=new Date(r.savedAt).toLocaleString("ru")+" · "+r.cards.length+" карт";const load=document.createElement("button");load.type="button";load.textContent="Открыть";load.addEventListener("click",()=>{spread=r.spread;const sel=$("[data-tarot-spread]");if(sel)sel.value=String(spread);drawn=r.cards.map(x=>({...deck.find(c=>c.id===x.id),reversedDraw:x.reversed})).filter(Boolean);revealed=new Set(drawn.map((_,i)=>i));showDeck=false;render();status.textContent="Загружен сохранённый расклад.";});const del=document.createElement("button");del.type="button";del.textContent="Удалить";del.addEventListener("click",()=>{const list=saved();list.splice(index,1);localStorage.setItem(KEY,JSON.stringify(list));renderSaved();});row.append(label,load,del);host.append(row);});}
$("[data-tarot-spread]").addEventListener("change",e=>{spread=Number(e.target.value);drawn=[];revealed.clear();showDeck=false;render();});
$("[data-tarot-deal]").addEventListener("click",()=>{showDeck=false;drawn=shuffle(deck).slice(0,spread).map(c=>({...c,reversedDraw:Math.random()<.5}));revealed.clear();render();});
$("[data-tarot-reveal]").addEventListener("click",()=>{if(showDeck){showDeck=false;}if(!drawn.length){status.textContent="Сначала разложи карты.";return;}revealed=new Set(drawn.map((_,i)=>i));render();});
$("[data-tarot-clear]").addEventListener("click",()=>{drawn=[];revealed.clear();showDeck=false;render();});
$("[data-tarot-all]").addEventListener("click",()=>{showDeck=true;render();});
$("[data-tarot-return]").addEventListener("click",()=>{showDeck=false;render();});
$("[data-tarot-save]").addEventListener("click",()=>{if(!drawn.length||revealed.size!==drawn.length){status.textContent="Сначала разложи и открой все карты.";return;}try{const list=saved();list.unshift({savedAt:new Date().toISOString(),spread,cards:drawn.map(c=>({id:c.id,reversed:c.reversedDraw}))});localStorage.setItem(KEY,JSON.stringify(list.slice(0,100)));renderSaved();status.textContent="Расклад сохранён на этом устройстве. Он появился в истории ниже."; }catch(e){status.textContent="Браузер запретил локальное сохранение. Проверь режим приватного просмотра и разрешения сайта."; }});
render();renderSaved();
})();