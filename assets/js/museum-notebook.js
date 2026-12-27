(() => {
  "use strict";
  const root=document.querySelector("[data-museum-workspace]");
  if(!root)return;
  const form=root.querySelector("[data-museum-form]");
  const search=root.querySelector("[data-museum-search]");
  const list=root.querySelector("[data-museum-list]");
  const key="komarova-museum-notebook-v1";
  let entries=[];
  try{const parsed=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(parsed))entries=parsed;}catch(_){}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(entries));}catch(_){list.textContent="Не удалось сохранить запись в локальном хранилище браузера.";}}
  function render(){
    const q=search.value.trim().toLocaleLowerCase("ru");
    const filtered=entries.filter(item=>[item.title,item.city,item.notes].join(" ").toLocaleLowerCase("ru").includes(q));
    list.replaceChildren();
    if(!filtered.length){const p=document.createElement("p");p.className="museum-empty";p.textContent=entries.length?"Ничего не найдено. Измени запрос.":"Пока нет записей. Добавь первое посещение.";list.append(p);return;}
    filtered.slice().reverse().forEach(item=>{
      const article=document.createElement("article");article.className="museum-entry";
      const title=document.createElement("h3");title.textContent=item.title;
      const meta=document.createElement("small");meta.textContent=[item.city,item.date].filter(Boolean).join(" · ")||"Дата и город не указаны";
      const notes=document.createElement("p");notes.textContent=item.notes||"Без заметок";
      const remove=document.createElement("button");remove.type="button";remove.textContent="Удалить запись";remove.addEventListener("click",()=>{entries=entries.filter(row=>row.id!==item.id);save();render();});
      article.append(title,meta,notes,remove);list.append(article);
    });
  }
  form.addEventListener("submit",event=>{
    event.preventDefault();const data=new FormData(form);
    const title=String(data.get("title")||"").trim();if(!title)return;
    entries.push({id:window.crypto&&window.crypto.randomUUID?window.crypto.randomUUID():String(Date.now())+"-"+Math.random().toString(16).slice(2),title,city:String(data.get("city")||"").trim(),date:String(data.get("date")||""),notes:String(data.get("notes")||"").trim(),createdAt:new Date().toISOString()});
    save();form.reset();render();
  });
  search.addEventListener("input",render);
  render();
})();