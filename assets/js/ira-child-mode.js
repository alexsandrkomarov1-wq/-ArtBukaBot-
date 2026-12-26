(() => {
 "use strict";
 const STORE="kc-ira-child-mode-v1";
 const root=document.querySelector(".assistant");
 if(!root)return;
 const panel=document.getElementById("ira-settings-panel");
 const grid=panel?.querySelector(".ira-settings-panel__grid");
 if(grid&&!document.getElementById("ira-child-mode")){
  const card=document.createElement("section");card.className="ira-settings-card";
  card.innerHTML='<h3>Безопасность ребёнка</h3><label class="ira-settings-option"><input id="ira-child-mode" type="checkbox"><span><strong>Детский режим</strong><small>Отдельная история ребёнка, безопасные ответы и без доступа к взрослой переписке на этом профиле. Не определяет возраст по голосу.</small></span></label><p class="ira-settings-muted">Включайте режим до передачи устройства ребёнку. Для надёжного разделения профилей используйте отдельную учётную запись устройства.</p>';
  grid.appendChild(card);
  const control=card.querySelector("#ira-child-mode");
  try{control.checked=localStorage.getItem(STORE)==="true";}catch(_){}
  control.addEventListener("change",()=>{
   try{localStorage.setItem(STORE,control.checked?"true":"false");}catch(_){}
   const note=document.createElement("p");note.className="ira-settings-muted";note.textContent="Режим изменён. Перезагружаю помощника, чтобы открыть отдельную историю.";card.appendChild(note);
   setTimeout(()=>location.reload(),250);
  });
 }
 if(!document.getElementById("ira-skills-catalog")){
  const catalog=document.createElement("details");catalog.id="ira-skills-catalog";catalog.className="assistant-sections";
  catalog.innerHTML='<summary>Что умеет Ирочка · каталог навыков</summary><div class="ira-skills-grid"></div><p class="assistant-note">Каталог показывает команды и доступные разделы. Воспроизведение музыки, интернет-радио, видео и колонка требуют отдельных подключений и не считаются активными только по названию команды.</p>';
  const gridNode=root.querySelector(".assistant-grid");
  (gridNode||root).insertAdjacentElement("afterend",catalog);
  const groups=[
   ["Музыка и звуки",["Включи песню «Пикачу»","Поставь радио","Шум вентиляции"]],
   ["Поиск и ответы",["Найди прогулки по Китаю","Кто такой Komarova_caro?","Открой Википедию","Открой сайт"]],
   ["Утро и прогнозы",["Начни мой день","Утренний эфир и новости РБК","Гороскоп для Водолеев на завтра"]],
   ["Видео и сказки",["Найди мультфильм «Маша и Медведь»","Включи сказку «Теремок»"]],
   ["Игры и путешествия",["Угадай страны мира: флаги, города и карта","Поиграем в угадай государство и город","Путешествие во времени","Квест «Телепорт»"]],
   ["Общение и помощь",["Давай поговорим","Техподдержка"]]
  ];
  const list=catalog.querySelector(".ira-skills-grid");
  groups.forEach(([name,items])=>{
   const section=document.createElement("section");section.className="ira-settings-card";
   const heading=document.createElement("h3");heading.textContent=name;section.appendChild(heading);
   items.forEach(label=>{
    const button=document.createElement("button");button.type="button";button.className="assistant-chip";button.textContent=label;
    button.addEventListener("click",()=>{
     const input=document.getElementById("assistant-input"),send=document.getElementById("assistant-send");
     if(!input||!send)return;
     input.value=label;input.dispatchEvent(new Event("input",{bubbles:true}));send.click();
    });
    section.appendChild(button);
   });
   list.appendChild(section);
  });
 }
 const style=document.createElement("style");style.textContent="#ira-skills-catalog .ira-skills-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem;padding:.7rem}#ira-skills-catalog .ira-settings-card{display:flex;flex-wrap:wrap;gap:.4rem}#ira-skills-catalog .ira-settings-card h3{flex-basis:100%}@media(max-width:520px){#ira-skills-catalog .ira-skills-grid{grid-template-columns:1fr}}";
 document.head.appendChild(style);
})();
