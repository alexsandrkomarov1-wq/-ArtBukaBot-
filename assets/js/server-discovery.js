(() => {
  const root = document.querySelector("[data-server-registry]");
  if (!root) return;
  const list = root.querySelector("[data-server-registry-list]");
  const status = root.querySelector("[data-server-registry-status]");
  const refresh = root.querySelector("[data-server-registry-refresh]");
  const filter = root.querySelector("[data-server-registry-filter]");
  let nodes = [];
  const labels = {
    ACTIVE_FRONTEND_ONLY: "Работает только как сайт",
    CANDIDATE_LIMITED: "Кандидат с ограничениями",
    NOT_ENROLLED: "Не зарегистрирован",
    CONNECTED: "Подключён",
    UNAVAILABLE: "Недоступен"
  };
  function render() {
    const q = (filter?.value || "").trim().toLocaleLowerCase("ru");
    const shown = nodes.filter(n => [n.name, n.kind, n.region, n.status, n.allowed_roles?.join(" ")].join(" ").toLocaleLowerCase("ru").includes(q));
    list.replaceChildren();
    if (!shown.length) {
      const p = document.createElement("p"); p.textContent = "По этому запросу узлов нет."; list.append(p); return;
    }
    shown.forEach(n => {
      const card = document.createElement("article"); card.className = "server-registry-node";
      const h = document.createElement("h3"); h.textContent = n.name;
      const state = document.createElement("p"); state.className = "server-registry-state"; state.textContent = labels[n.status] || n.status;
      const role = document.createElement("p"); role.textContent = "Назначение: " + (n.allowed_roles || []).join(", ");
      const detail = document.createElement("p"); detail.textContent = "Подключение: " + (n.connection || "не проверено") + ". Постоянный процесс: " + (n.persistent_process === true ? "поддерживается при соблюдении условий" : n.persistent_process === false ? "не поддерживается" : "зависит от узла") + ".";
      card.append(h, state, role, detail);
      if (n.source) { const a = document.createElement("a"); a.href = n.source; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = "Официальная документация"; card.append(a); }
      list.append(card);
    });
    status.textContent = "Записей в реестре: " + nodes.length + ". Показано: " + shown.length + ". Проверка каталога выполнена; живое подключение к серверам ещё не настроено.";
  }
  async function load() {
    status.textContent = "Читаю реестр разрешённых узлов…";
    refresh.disabled = true;
    try {
      const response = await fetch((document.documentElement.dataset.baseurl || "") + "/assets/data/server-node-registry.json", {cache: "no-store"});
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      nodes = Array.isArray(data.nodes) ? data.nodes : [];
      render();
    } catch (error) {
      status.textContent = "Не удалось прочитать реестр: " + error.message + ". Повторите проверку после публикации сайта.";
    } finally { refresh.disabled = false; }
  }
  refresh?.addEventListener("click", load);
  filter?.addEventListener("input", render);
  load();
})();