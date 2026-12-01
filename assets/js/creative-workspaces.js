(() => {
  const safeParse = (value) => { try { const data = JSON.parse(value || "[]"); return Array.isArray(data) ? data : []; } catch { return []; } };
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const today = () => new Date().toISOString().slice(0,10);
  const init = (root, kind) => {
    const prefix = kind === "museum" ? "kc-museums-v1" : "kc-movement-v1";
    const field = name => root.querySelector("[data-" + kind + "-" + name + "]");
    const form = field("form"), list = field("list"), search = field("search");
    if (!form || !list || root.dataset.initialized) return;
    root.dataset.initialized = "true";
    let items = safeParse(localStorage.getItem(prefix));
    const status = field("status"), count = field("count");
    const fields = kind === "museum" ? ["id","name","city","date","artwork","notes"] : ["id","kind","date","minutes","feeling","notes"];
    const read = () => Object.fromEntries(fields.map(key => [key, field(key)?.value ?? ""]));
    const write = item => fields.forEach(key => { if (field(key)) field(key).value = item?.[key] ?? (key === "date" ? today() : ""); });
    const persist = () => { try { localStorage.setItem(prefix, JSON.stringify(items)); return true; } catch { if(status) status.textContent = "Не удалось сохранить: хранилище браузера заполнено или недоступно."; return false; } };
    const render = () => {
      const term = (search?.value || "").trim().toLocaleLowerCase();
      const filtered = items.filter(item => fields.some(key => String(item[key] || "").toLocaleLowerCase().includes(term))).sort((a,b) => String(b.date).localeCompare(String(a.date)));
      if(count) count.textContent = kind === "museum" ? items.length + " записей" : items.length + " занятий";
      if(kind === "movement") {
        const total = items.reduce((sum,item) => sum + (Number(item.minutes)||0),0);
        const totalNode = field("total");
        if(totalNode) totalNode.textContent = items.length ? "Всего отмечено: " + total + " мин. Это личная статистика, не норматив." : "Время активности появится после первой записи.";
      }
      list.innerHTML = filtered.length ? filtered.map(item => {
        const title = kind === "museum" ? item.name : item.kind;
        const meta = kind === "museum" ? [item.city,item.date].filter(Boolean).join(" · ") : [item.date,(Number(item.minutes)||0)+" мин",item.feeling].filter(Boolean).join(" · ");
        const detail = kind === "museum" ? item.artwork : "";
        return '<article class="creative-entry"><h3>' + escapeHtml(title) + '</h3><p class="creative-meta">' + escapeHtml(meta) + '</p>' + (detail ? '<p><strong>' + escapeHtml(detail) + '</strong></p>' : '') + (item.notes ? '<p>' + escapeHtml(item.notes) + '</p>' : '') + '<div class="creative-entry-actions"><button type="button" data-edit="' + escapeHtml(item.id) + '">Изменить</button><button type="button" data-delete="' + escapeHtml(item.id) + '">Удалить</button></div></article>';
      }).join("") : '<p class="creative-empty">' + (items.length ? "По этому запросу ничего не найдено." : "Пока нет записей. Добавь первую справа.") + '</p>';
    };
    form.addEventListener("submit", event => {
      event.preventDefault();
      const item = read();
      if(kind === "movement" && (!Number.isInteger(Number(item.minutes)) || Number(item.minutes) < 1 || Number(item.minutes) > 1440)) { if(status) status.textContent = "Укажи длительность от 1 до 1440 минут."; return; }
      item.id = item.id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
      const index = items.findIndex(entry => entry.id === item.id);
      if(index >= 0) items[index] = item; else items.push(item);
      if(persist()) { form.reset(); write(null); if(status) status.textContent = "Запись сохранена на этом устройстве."; render(); }
    });
    list.addEventListener("click", event => {
      const button = event.target.closest("button[data-edit],button[data-delete]");
      if(!button) return;
      if(button.dataset.edit) { const item = items.find(entry => entry.id === button.dataset.edit); if(item) { write(item); field(kind === "museum" ? "name" : "kind")?.focus(); } }
      if(button.dataset.delete) { items = items.filter(entry => entry.id !== button.dataset.delete); if(persist()) { if(status) status.textContent = "Запись удалена из локального дневника."; render(); } }
    });
    field("reset")?.addEventListener("click", () => { form.reset(); write(null); });
    search?.addEventListener("input", render);
    write(null); render();
  };
  document.querySelectorAll("[data-museum-app]").forEach(root => init(root,"museum"));
  document.querySelectorAll("[data-movement-app]").forEach(root => init(root,"movement"));
})();