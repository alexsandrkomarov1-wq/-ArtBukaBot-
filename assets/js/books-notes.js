(() => {
  "use strict";
  const root = document.querySelector("[data-books-app]");
  if (!root || !window.KCoreWritingStore) return;
  const $ = (selector) => root.querySelector(selector);
  const fields = { id:$("[data-books-id]"), kind:$("[data-books-kind]"), title:$("[data-books-title]"), author:$("[data-books-author]"), content:$("[data-books-content]") };
  const status = $("[data-books-status]"), list = $("[data-books-list]"), count = $("[data-books-count]");
  let entries = [], currentAudioUrl = null;
  const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "entry-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  const setStatus = (message) => { status.textContent = message; };
  const typeName = (type) => ({book:"Книга / текст",note:"Заметка",quote:"Цитата",reading:"Прочитанное"})[type] || "Запись";
  function reset() { Object.values(fields).forEach(field => { if (field.tagName === "SELECT") field.selectedIndex = 0; else field.value = ""; }); }
  function loadEntry(entry) { fields.id.value=entry.id; fields.kind.value=entry.kind; fields.title.value=entry.title||""; fields.author.value=entry.author||""; fields.content.value=entry.content||""; setStatus("Открыта локальная запись: " + entry.title); }
  function render() {
    const query = $("[id=books-search]").value.trim().toLocaleLowerCase();
    const visible = entries.filter(entry => !entry.archived && (entry.title+" "+entry.author+" "+entry.content).toLocaleLowerCase().includes(query));
    count.textContent = visible.length + " записей";
    list.replaceChildren();
    if (!visible.length) { const p=document.createElement("p"); p.className="writing-empty"; p.textContent="Записей пока нет. Создай книгу или заметку."; list.append(p); return; }
    visible.forEach(entry => {
      const item=document.createElement("article"); item.className="writing-list-item";
      const open=document.createElement("button"); open.type="button"; open.className="writing-list-open";
      const title=document.createElement("strong"); title.textContent=entry.title;
      const meta=document.createElement("small"); meta.textContent=typeName(entry.kind)+" · "+(entry.author||"Без автора")+" · "+new Date(entry.updatedAt).toLocaleDateString();
      open.append(title,meta); open.addEventListener("click",()=>loadEntry(entry));
      const archive=document.createElement("button"); archive.type="button"; archive.className="writing-mini-button"; archive.textContent="В архив";
      archive.addEventListener("click",async()=>{try{await window.KCoreWritingStore.archive(entry.id,"books");await refresh();setStatus("Запись перемещена в архив.");}catch(e){setStatus(e.message);}});
      item.append(open,archive); list.append(item);
    });
  }
  async function refresh(){entries=await window.KCoreWritingStore.list("books");render();}
  $("[data-books-form]").addEventListener("submit",async event=>{
    event.preventDefault();
    const entry={id:fields.id.value||uid(),area:"books",kind:fields.kind.value,title:fields.title.value.trim(),author:fields.author.value.trim(),content:fields.content.value,archived:false,updatedAt:new Date().toISOString()};
    if(!entry.title){setStatus("Добавь название записи.");return;}
    try{await window.KCoreWritingStore.save(entry);await refresh();fields.id.value=entry.id;setStatus("Сохранено локально на этом устройстве.");}catch(e){setStatus(e.message);}
  });
  $("[data-books-new]").addEventListener("click",()=>{reset();setStatus("Новая запись.");});
  $("#books-search").addEventListener("input",render);
  $("#books-import").addEventListener("change",async event=>{
    const file=event.target.files&&event.target.files[0];if(!file)return;
    if(file.type==="application/pdf"||file.name.toLowerCase().endsWith(".pdf")){
      const url=URL.createObjectURL(file);const frame=$("[data-books-pdf]");if(frame.dataset.url)URL.revokeObjectURL(frame.dataset.url);frame.dataset.url=url;frame.src=url;frame.hidden=false;setStatus("PDF открыт в просмотрщике браузера. Для сохранения в библиотеку добавь карточку и укажи название.");fields.title.value=file.name.replace(/\.pdf$/i,"");fields.kind.value="book";return;
    }
    if(!/\.(txt|md)$/i.test(file.name)&&!file.type.startsWith("text/")){setStatus("Поддерживаются TXT, Markdown и PDF. EPUB пока не читается встроенным просмотрщиком.");return;}
    try{fields.content.value=await file.text();fields.title.value=file.name.replace(/\.(txt|md)$/i,"");fields.kind.value="book";setStatus("Текст загружен в редактор. Сохрани запись, чтобы добавить её в локальную библиотеку.");}catch(_){setStatus("Не удалось прочитать файл.");}
    event.target.value="";
  });
  const readerState=$("[data-reader-state]");
  let utterance=null;
  function stopSpeech(){if("speechSynthesis" in window)speechSynthesis.cancel();utterance=null;readerState.textContent="Остановлено";}
  $("[data-reader-play]").addEventListener("click",()=>{
    if(!("speechSynthesis" in window)){readerState.textContent="Чтение вслух не поддерживается браузером.";return;}
    const text=fields.content.value.trim();if(!text){readerState.textContent="Сначала открой или напиши текст.";return;}
    stopSpeech();utterance=new SpeechSynthesisUtterance(text);utterance.lang="ru-RU";utterance.rate=Number($("[data-reader-rate]").value);utterance.volume=Number($("[data-reader-volume]").value);
    utterance.onstart=()=>readerState.textContent="Читаю";utterance.onend=()=>readerState.textContent="Завершено";utterance.onerror=()=>readerState.textContent="Не удалось озвучить текст";speechSynthesis.speak(utterance);
  });
  $("[data-reader-pause]").addEventListener("click",()=>{if("speechSynthesis" in window&&speechSynthesis.speaking){speechSynthesis.pause();readerState.textContent="Пауза";}});
  $("[data-reader-stop]").addEventListener("click",stopSpeech);
  $("[data-reader-rate]").addEventListener("input",e=>$("[data-reader-rate-value]").textContent=Number(e.target.value).toFixed(1)+"×");
  $("[data-books-audio-volume]").addEventListener("input",e=>{$("[data-books-audio]").volume=Number(e.target.value);});
  $("#books-audio-file").addEventListener("change",event=>{const file=event.target.files&&event.target.files[0];if(!file)return;if(currentAudioUrl)URL.revokeObjectURL(currentAudioUrl);currentAudioUrl=URL.createObjectURL(file);const audio=$("[data-books-audio]");audio.src=currentAudioUrl;audio.volume=Number($("[data-books-audio-volume]").value);audio.load();setStatus("Аудиофайл открыт локально. Он не загружается в архив.");});
  $("[data-audio-output]").addEventListener("click",async()=>{
    const audio=$("[data-books-audio]"), info=$("[data-audio-output-status]");
    try{if(!navigator.mediaDevices||!navigator.mediaDevices.selectAudioOutput||!audio.setSinkId){info.textContent="Браузер не поддерживает выбор аудиовыхода. Подключи гарнитуру через настройки Bluetooth устройства.";return;}
      const device=await navigator.mediaDevices.selectAudioOutput();await audio.setSinkId(device.deviceId);info.textContent="Аудиовыход выбран: "+(device.label||"системное устройство")+".";
    }catch(error){info.textContent=error.name==="NotAllowedError"?"Выбор аудиовыхода отменён или запрещён.":"Не удалось выбрать аудиовыход. Проверь системные настройки звука.";}
  });
  window.addEventListener("beforeunload",()=>{stopSpeech();if(currentAudioUrl)URL.revokeObjectURL(currentAudioUrl);const frame=$("[data-books-pdf]");if(frame.dataset.url)URL.revokeObjectURL(frame.dataset.url);});
  window.KCoreWritingStore.open().then(refresh).catch(e=>setStatus(e.message));
})();
