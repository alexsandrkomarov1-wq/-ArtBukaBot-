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
suits.forEach((s,si)=>ranks.forEach((r,ri)=>deck.push({id:"S"+si+"R"+ri,name:r[0]+" "+s[0],upright:s[1]+": "+r[1],reversed:"Пересмотрите привычный способ проявлять тему («"+s[1]+"»): возможны задержка, перекос или необходимость действовать осознаннее.",group:"Младший аркан · "+s[0]})));
const positions={1:["Ключевой фокус"],3:["Что привело к ситуации","Что важно увидеть","Возможное направление"],5:["Исходная точка","Что влияет сейчас","Что остаётся незамеченным","Полезный ресурс","Возможный следующий шаг"]};
let drawn=[],revealed=new Set(),spread=3;
const deckEl=$("[data-tarot-cards]"),result=$("[data-tarot-result]"),status=$("[data-tarot-status]");
function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function cardNode(card,i){const button=document.createElement("button");button.type="button";button.className="kc-tarot-card"+(revealed.has(i)?" is-revealed":"");button.setAttribute("aria-label",revealed.has(i)?card.name:"Перевернуть карту");if(!revealed.has(i)){button.innerHTML='<span class="kc-tarot-back-mark">✧</span><span class="kc-tarot-back-label">KOMAROVA · TAROT</span><span class="kc-tarot-back-mark">✧</span>';button.addEventListener("click",()=>{revealed.add(i);render();});}else{const reversed=card.reversedDraw;button.innerHTML='<span class="kc-tarot-number">'+String(i+1).padStart(2,"0")+'</span><span class="kc-tarot-symbol">'+(card.group.includes("Старший")?"✧":card.group.includes("Жезлы")?"♨":card.group.includes("Кубки")?"◒":card.group.includes("Мечи")?"⚔":"◇")+'</span><strong>'+card.name+'</strong><small>'+card.group+'</small><span class="kc-tarot-orientation">'+(reversed?"Перевёрнутая":"Прямая")+'</span>';button.addEventListener("click",()=>{const p=result.querySelector('[data-reading="'+i+'"]');if(p)p.hidden=!p.hidden;});}return button;}
function render(){deckEl.replaceChildren();drawn.forEach((c,i)=>deckEl.append(cardNode(c,i)));result.replaceChildren();if(!drawn.length){status.textContent="Выбери расклад и нажми «Перемешать и разложить».";return;}drawn.forEach((c,i)=>{const article=document.createElement("article");article.className="kc-tarot-reading";const h=document.createElement("h3");h.textContent=positions[spread][i]+" · "+(revealed.has(i)?c.name:"карта закрыта");const p=document.createElement("p");p.dataset.reading=String(i);p.hidden=!revealed.has(i);if(revealed.has(i)){p.textContent=(c.reversedDraw?"Перевёрнутое положение: ":"Прямое положение: ")+(c.reversedDraw?c.reversed:c.upright)+". Это символическая подсказка для размышления, а не прогноз или предписание.";}article.append(h,p);result.append(article);});status.textContent="Открыто карт: "+revealed.size+" из "+drawn.length+". Можно переворачивать карты в любом порядке.";}
$("[data-tarot-spread]").addEventListener("change",e=>{spread=Number(e.target.value);drawn=[];revealed.clear();render();});
$("[data-tarot-deal]").addEventListener("click",()=>{drawn=shuffle(deck).slice(0,spread).map(c=>({...c,reversedDraw:Math.random()<.5}));revealed.clear();render();});
$("[data-tarot-reveal]").addEventListener("click",()=>{drawn.forEach((_,i)=>revealed.add(i));render();});
$("[data-tarot-clear]").addEventListener("click",()=>{drawn=[];revealed.clear();render();});
$("[data-tarot-save]").addEventListener("click",()=>{if(!drawn.length||revealed.size!==drawn.length){status.textContent="Сначала открой все карты расклада.";return;}const record={savedAt:new Date().toISOString(),spread,cards:drawn.map(c=>({id:c.id,name:c.name,reversed:c.reversedDraw}))};try{const key="kcore.tarot.readings.v1",history=JSON.parse(localStorage.getItem(key)||"[]");history.unshift(record);localStorage.setItem(key,JSON.stringify(history.slice(0,100)));status.textContent="Расклад сохранён только на этом устройстве.";}catch(e){status.textContent="Локальное сохранение недоступно в этом режиме браузера.";}}); 
render();
})();