(() => {
  "use strict";
  const root = document.querySelector("[data-tasks-app]");
  if (!root || !window.KCoreWritingStore) return;
  const $ = selector => root.querySelector(selector);
  const form = $("[data-task-form]");
  const fields = { id:$("[data-task-id]"), title:$("[data-task-title]"), details:$("[data-task-details]"), date:$("[data-task-date]"), time:$("[data-task-time]") };
  const list = $("[data-tasks-list]"), status = $("[data-tasks-status]"), count = $("[data-tasks-count]");
  const notificationState = $("[data-task-notification-state]");
  let entries = [], filter = "active", checking = false;
  const uid = () => (crypto && crypto.randomUUID) ? crypto.randomUUID() : "task-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  const setStatus = message => { status.textContent = message; };
  const localDate = value => {
    if (!value) return "Без срока";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Без срока" : date.toLocaleString("ru-RU", { dateStyle:"medium", timeStyle:"short" });
  };
  function reset() {
    form.reset(); fields.id.value = "";
    $("[data-task-form-title]").textContent = "Добавить задание";
    $("[data-task-save]").textContent = "Сохранить задание";
  }
  function edit(entry) {
    fields.id.value = entry.id; fields.title.value = entry.title || "";
    fields.details.value = entry.content || "";
    const due = entry.dueAt ? new Date(entry.dueAt) : null;
    fields.date.value = due && !Number.isNaN(due.getTime()) ? [due.getFullYear(),String(due.getMonth()+1).padStart(2,"0"),String(due.getDate()).padStart(2,"0")].join("-") : "";
    fields.time.value = due && !Number.isNaN(due.getTime()) ? [String(due.getHours()).padStart(2,"0"),String(due.getMinutes()).padStart(2,"0")].join(":") : "";
    $("[data-task-form-title]").textContent = "Изменить задание";
    $("[data-task-save]").textContent = "Сохранить изменения";
    fields.title.focus();
  }
  function render() {
    const query = $("[data-tasks-search]").value.trim().toLocaleLowerCase();
    const visible = entries.filter(item => !item.archived &&
      (filter === "all" || (filter === "done" ? item.done : !item.done)) &&
      (String(item.title || "") + " " + String(item.content || "")).toLocaleLowerCase().includes(query));
    count.textContent = visible.length + " заданий";
    list.replaceChildren();
    if (!visible.length) {
      const p = document.createElement("p"); p.className = "tasks-empty";
      p.textContent = query ? "Ничего не найдено." : filter === "done" ? "Выполненных заданий пока нет." : "Список свободен. Добавь первое задание.";
      list.append(p); return;
    }
    visible.sort((a,b) => {
      if (Boolean(a.done) !== Boolean(b.done)) return a.done ? 1 : -1;
      return (a.dueAt || "9999").localeCompare(b.dueAt || "9999");
    }).forEach(item => {
      const card = document.createElement("article"); card.className = "tasks-item" + (item.done ? " is-done" : "");
      const top = document.createElement("div"); top.className = "tasks-item-top";
      const check = document.createElement("input"); check.type = "checkbox"; check.checked = Boolean(item.done); check.setAttribute("aria-label","Отметить выполнение");
      check.addEventListener("change", async () => {
        await window.KCoreWritingStore.save({ ...item, done:check.checked, updatedAt:new Date().toISOString() }); await refresh();
      });
      const title = document.createElement("strong"); title.textContent = item.title;
      top.append(check,title); card.append(top);
      if (item.content) { const detail=document.createElement("p"); detail.textContent=item.content; card.append(detail); }
      const meta=document.createElement("small"); meta.className="tasks-item-meta"; meta.textContent=localDate(item.dueAt); card.append(meta);
      const actions=document.createElement("div"); actions.className="tasks-item-actions";
      const change=document.createElement("button"); change.type="button"; change.textContent="Изменить"; change.addEventListener("click",()=>edit(item));
      const remove=document.createElement("button"); remove.type="button"; remove.textContent="В архив"; remove.addEventListener("click",async()=>{await window.KCoreWritingStore.archive(item.id,"tasks");await refresh();setStatus("Задание перемещено в архив.");});
      actions.append(change,remove); card.append(actions); list.append(card);
    });
  }
  async function refresh() { entries = await window.KCoreWritingStore.list("tasks"); render(); window.dispatchEvent(new CustomEvent("kcore:tasks-updated", { detail: { count: entries.length } })); }
  function dueValue() {
    if (!fields.date.value) return "";
    const time = fields.time.value || "09:00";
    const date = new Date(fields.date.value + "T" + time);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString();
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const title = fields.title.value.trim();
    if (!title) return;
    const old = entries.find(item => item.id === fields.id.value);
    const dueAt = dueValue();
    const entry = { id:old ? old.id : uid(), area:"tasks", kind:"task", title, content:fields.details.value.trim(), dueAt, done:false, notifiedAt: old && old.dueAt === dueAt ? old.notifiedAt || "" : "", archived:false, createdAt:old ? old.createdAt : new Date().toISOString(), updatedAt:new Date().toISOString() };
    if (old) entry.done = Boolean(old.done);
    try { await window.KCoreWritingStore.save(entry); await refresh(); reset(); setStatus("Задание сохранено на этом устройстве."); }
    catch (error) { setStatus(error.message || "Не удалось сохранить задание."); }
  });
  $("[data-task-reset]").addEventListener("click",reset);
  $("[data-tasks-search]").addEventListener("input",render);
  root.querySelectorAll("[data-task-filter]").forEach(button => button.addEventListener("click",()=>{
    filter=button.dataset.taskFilter;
    root.querySelectorAll("[data-task-filter]").forEach(node=>node.setAttribute("aria-pressed",String(node===button)));
    render();
  }));
  function permissionText() {
    if (!("Notification" in window)) { notificationState.textContent="Этот браузер не поддерживает системные уведомления."; return; }
    notificationState.textContent = "Разрешение: " + (Notification.permission === "granted" ? "включено" : Notification.permission === "denied" ? "запрещено в настройках браузера" : "ещё не запрошено");
  }
  $("[data-task-notifications]").addEventListener("click",async()=>{
    if (!("Notification" in window)) { permissionText(); return; }
    try { await Notification.requestPermission(); permissionText(); if(Notification.permission==="granted") setStatus("Уведомления разрешены. Проверка сроков включена, пока блокнот открыт."); }
    catch (_) { notificationState.textContent="Не удалось запросить разрешение. Проверь настройки браузера."; }
  });
  async function checkDue() {
    if (checking || !("Notification" in window) || Notification.permission !== "granted") return;
    checking = true;
    try {
      const now = Date.now();
      for (const item of entries) {
        if (item.archived || item.done || !item.dueAt || item.notifiedAt || new Date(item.dueAt).getTime() > now) continue;
        const body = item.content || "Наступило время выполнить задание.";
        const options = { body, tag:"komarova-task-"+item.id, renotify:false };
        try {
          if ("serviceWorker" in navigator) {
            const registration = await navigator.serviceWorker.ready;
            await registration.showNotification("KOMAROVA_CORE · " + item.title, options);
          } else new Notification("KOMAROVA_CORE · " + item.title, options);
          await window.KCoreWritingStore.save({ ...item, notifiedAt:new Date().toISOString(), updatedAt:new Date().toISOString() });
        } catch (_) { /* Permission or OS policy may block display. */ }
      }
      await refresh();
    } finally { checking = false; }
  }
  permissionText();
  window.KCoreWritingStore.open().then(async()=>{await refresh();setStatus("Локальный блокнот готов. Интернет и сервер не требуются.");await checkDue();})
    .catch(error=>setStatus(error.message || "Локальная база недоступна."));
  const reminderTimer = window.setInterval(checkDue,30000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkDue();});
  window.addEventListener("beforeunload",()=>window.clearInterval(reminderTimer),{once:true});
})();