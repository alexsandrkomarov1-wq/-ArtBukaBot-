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
["Мир","завершение, целостность, интеграция опыта","незакрытый цикл, недостающий шаг"]
];
const suits=[["Жезлы","инициатива, энергия и творчество"],["Кубки","чувства, отношения и восприятие"],["Мечи","мысли, решения и коммуникация"],["Пентакли","практические дела, ресурсы и устойчивость"]];
const ranks=[["Туз","начало и возможность"],["Двойка","выбор и взаимодействие"],["Тройка","рост и совместная работа"],["Четвёрка","устойчивость и структура"],["Пятёрка","напряжение и изменение"],["Шестёрка","движение и поддержка"],["Семёрка","проверка и стратегия"],["Восьмёрка","практика и развитие"],["Девятка","зрелость и личный результат"],["Десятка","итог и переход"],["Паж","обучение и любопытство"],["Рыцарь","действие и импульс"],["Королева","внутреннее мастерство и забота"],["Король","ответственность и управление"]];
const deck=major.map((m,i)=>({id:"M"+i,name:m[0],upright:m[1],reversed:m[2],group:"Старший аркан"}));
const suitGenitive=["Жезлов","Кубков","Мечей","Пентаклей"];
suits.forEach((s,si)=>ranks.forEach((r,ri)=>deck.push({id:"S"+si+"R"+ri,name:r[0]+" "+suitGenitive[si],upright:s[1]+": "+r[1],reversed:"Пересмотрите привычный способ проявлять тему («"+s[1]+"»): возможны задержка, перекос или необходимость действовать осознаннее.",group:"Младший аркан · "+s[0]})));
const positions={1:["Ключевой фокус"],3:["Что привело к ситуации","Что важно увидеть","Возможное направление"],5:["Исходная точка","Что влияет сейчас","Что остаётся незамеченным","Полезный ресурс","Возможный следующий шаг"]};
let drawn=[],revealed=new Set(),spread=3;
const deckEl=$("[data-tarot-cards]"),result=$("[data-tarot-result]"),status=$("[data-tarot-status]");
function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
const svgNS="http://www.w3.org/2000/svg";
function art(card){
 const svg=document.createElementNS(svgNS,"svg");svg.setAttribute("viewBox","0 0 220 330");svg.setAttribute("class","kc-tarot-art");svg.setAttribute("role","img");svg.setAttribute("aria-label","Иллюстрация карты "+card.name);
 const add=(tag,attrs)=>{const e=document.createElementNS(svgNS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));svg.append(e);return e;};
 add("rect",{x:4,y:4,width:212,height:322,rx:10,fill:"#f1e5cc",stroke:"#92734d","stroke-width":3});
 add("rect",{x:12,y:12,width:196,height:306,rx:7,fill:"none",stroke:"#c2a576","stroke-width":1});
 add("circle",{cx:168,cy:68,r:23,fill:"#e3c77f",opacity:".8"});
 add("path",{d:"M15 250 Q55 205 105 248 T205 240 L205 310 L15 310Z",fill:"#b7aa91"});
 const major=card.id[0]==="M",index=major?Number(card.id.slice(1)):Number(card.id.split("R")[1]);
 const colors=card.group.includes("Жезлы")?"#a75e38":card.group.includes("Кубки")?"#477b83":card.group.includes("Мечи")?"#68758b":"#b08a42";
 const color=major?"#755b88":colors;
 if(major){
  add("circle",{cx:110,cy:119,r:17,fill:"#d9b88c",stroke:"#725b4d","stroke-width":2});
  add("circle",{cx:110,cy:119,r:27,fill:"none",stroke:"#c29b59","stroke-width":2});
  add("path",{d:"M82 151 Q110 132 138 151 L153 232 Q110 258 67 232Z",fill:index%2?"#667d79":"#826b91",stroke:"#51465d","stroke-width":2});
  add("path",{d:"M83 159 L53 207 M137 159 L167 207",fill:"none",stroke:"#d9b88c","stroke-width":10,"stroke-linecap":"round"});
  add("path",{d:"M92 231 L88 263 M128 231 L132 263",fill:"none",stroke:"#51465d","stroke-width":9,"stroke-linecap":"round"});
  const motifs=[
   "M110 75 L110 38 M95 52 Q110 28 125 52","M80 70 C55 35 40 85 80 85 C120 85 120 35 145 70",
   "M48 80 Q110 15 172 80 L165 240 L55 240Z","M48 245 Q30 170 55 145 M172 245 Q190 170 165 145",
   "M72 145 L72 98 L148 98 L148 145","M83 185 Q97 168 110 185 Q123 168 137 185 L137 220 L110 210 L83 220Z",
   "M110 210 C60 170 90 140 110 165 C130 140 160 170 110 210Z","M70 220 L150 220 L150 245 L70 245Z",
   "M175 195 Q150 150 130 195 Q150 230 175 195Z","M160 150 L160 220 M145 155 L175 155",
   "M110 190 m-35 0 a35 35 0 1 0 70 0 a35 35 0 1 0 -70 0","M110 145 L110 225 M75 165 L145 165 M85 165 L75 200 L100 200Z M135 165 L120 200 L150 200Z",
   "M110 145 L110 235 M110 165 Q70 150 80 115 Q105 120 110 165 Q120 115 150 110 Q165 150 110 165",
   "M110 190 C65 150 90 130 110 155 C130 130 155 150 110 190Z","M82 175 L138 175 L130 225 Q110 245 90 225Z",
   "M110 180 a12 18 0 1 0 0 36 a12 18 0 1 0 0 -36 M110 215 a12 18 0 1 0 0 36",
   "M75 240 L75 145 L95 160 L110 130 L125 160 L145 145 L145 240Z","M110 145 L122 178 L157 178 L129 199 L140 233 L110 212 L80 233 L91 199 L63 178 L98 178Z",
   "M125 150 A40 40 0 1 0 135 220 A32 32 0 0 1 125 150Z","M110 190 m-30 0 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0",
   "M68 178 L82 145 L103 168 L117 135 L139 168 L153 145 L166 178Z","M110 195 m-38 0 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0"
  ];
  add("path",{d:motifs[index]||motifs[17],fill:"none",stroke:"#a47b43","stroke-width":4,"stroke-linecap":"round","stroke-linejoin":"round"});
 }else{
  const count=index<10?index+1:4;
  const path=card.group.includes("Кубки")?"M-12 -15 Q-12 8 0 8 Q12 8 12 -15 L7 -15 L7 -23 L-7 -23 L-7 -15Z":card.group.includes("Жезлы")?"M-4 -24 L4 -24 L7 24 L-7 24Z":card.group.includes("Мечи")?"M0 -27 L8 0 L0 22 L-8 0Z":"M0 -23 L20 0 L0 23 L-20 0Z";
  for(let i=0;i<count;i++){const angle=i/count*Math.PI*2,x=110+Math.cos(angle)*55,y=190+Math.sin(angle)*68,g=document.createElementNS(svgNS,"g");g.setAttribute("transform","translate("+x+" "+y+")");svg.append(g);const p=document.createElementNS(svgNS,"path");p.setAttribute("d",path);p.setAttribute("fill",color);p.setAttribute("stroke","#6e5948");p.setAttribute("stroke-width","2");g.append(p);}
  if(index>=10){add("circle",{cx:110,cy:120,r:16,fill:"#d9b88c",stroke:"#725b4d","stroke-width":2});add("path",{d:"M83 151 Q110 135 137 151 L150 225 Q110 244 70 225Z",fill:color,stroke:"#51465d","stroke-width":2});}
 }
 const title=add("text",{x:110,y:297,"text-anchor":"middle","font-family":"Georgia,serif","font-size":"11",fill:"#493a4e"});title.textContent=card.name.toLocaleUpperCase("ru");return svg;
}
function cardNode(card,i){
 const button=document.createElement("button");button.type="button";button.className="kc-tarot-card"+(revealed.has(i)?" is-revealed":"");button.setAttribute("aria-label",revealed.has(i)?card.name:"Перевернуть карту");
 if(!revealed.has(i)){button.innerHTML='<span class="kc-tarot-back-mark">✧</span><span class="kc-tarot-back-label">KOMAROVA · TAROT</span><span class="kc-tarot-back-mark">✧</span>';button.addEventListener("click",()=>{revealed.add(i);render();});}
 else{button.append(art(card));const caption=document.createElement("span");caption.className="kc-tarot-card-caption";caption.textContent=card.name+" · "+card.group+" · "+(card.reversedDraw?"Перевёрнутая":"Прямая");button.append(caption);button.addEventListener("click",()=>{const p=result.querySelector('[data-reading="'+i+'"]');if(p)p.hidden=!p.hidden;});}
 return button;
}
function render(){deckEl.replaceChildren();drawn.forEach((c,i)=>deckEl.append(cardNode(c,i)));result.replaceChildren();if(!drawn.length){status.textContent="Выбери расклад и нажми «Перемешать и разложить».";return;}drawn.forEach((c,i)=>{const article=document.createElement("article");article.className="kc-tarot-reading";const h=document.createElement("h3");h.textContent=positions[spread][i]+" · "+(revealed.has(i)?c.name:"карта закрыта");const p=document.createElement("p");p.dataset.reading=String(i);p.hidden=!revealed.has(i);if(revealed.has(i)){p.textContent=(c.reversedDraw?"Перевёрнутое положение: ":"Прямое положение: ")+(c.reversedDraw?c.reversed:c.upright)+". Это символическая подсказка для размышления, а не прогноз или предписание.";}article.append(h,p);result.append(article);});status.textContent="Открыто карт: "+revealed.size+" из "+drawn.length+". Можно переворачивать карты в любом порядке.";}
$("[data-tarot-spread]").addEventListener("change",e=>{spread=Number(e.target.value);drawn=[];revealed.clear();render();});
$("[data-tarot-deal]").addEventListener("click",()=>{drawn=shuffle(deck).slice(0,spread).map(c=>({...c,reversedDraw:Math.random()<.5}));revealed.clear();render();});
$("[data-tarot-reveal]").addEventListener("click",()=>{drawn.forEach((_,i)=>revealed.add(i));render();});
$("[data-tarot-clear]").addEventListener("click",()=>{drawn=[];revealed.clear();render();});
$("[data-tarot-save]").addEventListener("click",()=>{if(!drawn.length||revealed.size!==drawn.length){status.textContent="Сначала открой все карты расклада.";return;}const record={savedAt:new Date().toISOString(),spread,cards:drawn.map(c=>({id:c.id,name:c.name,reversed:c.reversedDraw}))};try{const key="kcore.tarot.readings.v1",history=JSON.parse(localStorage.getItem(key)||"[]");history.unshift(record);localStorage.setItem(key,JSON.stringify(history.slice(0,100)));status.textContent="Расклад сохранён только на этом устройстве.";}catch(e){status.textContent="Локальное сохранение недоступно в этом режиме браузера.";}}); 
render();
})();