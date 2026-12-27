(() => {
  const root = document.querySelector("[data-public-resource-catalog]");
  if (!root) return;
  const list = root.querySelector("[data-public-catalog-list]");
  const status = root.querySelector("[data-public-catalog-status]");
  const query = root.querySelector("[data-public-catalog-search]");
  const type = root.querySelector("[data-public-catalog-type]");
  let catalog = null;
  const make = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  function render() {
    if (!catalog) return;
    const q = (query.value || "").trim().toLocaleLowerCase("ru");
    const chosen = type.value || "all";
    list.replaceChildren();
    list.append(make("h3", "", "Источники глобального поиска"));
    const sources = catalog.discovery_sources.filter(s =>
      (chosen === "all" || s.categories.includes(chosen)) &&
      [s.name, s.scope, s.verification, s.categories.join(" ")].join(" ").toLocaleLowerCase("ru").includes(q)
    );
    sources.forEach(s => {
      const card = make("article", "server-registry-node");
      card.append(make("h4", "", s.name), make("p", "", s.scope), make("p", "", s.verification));
      const a = make("a", "", "Открыть каталог ↗");
      a.href = s.url; a.target = "_blank"; a.rel = "noopener noreferrer";
      card.append(a, make("p", "server-registry-state", "Источник кандидатов, не подключённый сервер"));
      list.append(card);
    });
    list.append(make("h3", "", "Типы общественных ресурсов"));
    const classes = catalog.resource_classes.filter(c =>
      (chosen === "all" || c.id === chosen) &&
      [c.name, c.meaning, c.connection_rule].join(" ").toLocaleLowerCase("ru").includes(q)
    );
    classes.forEach(c => {
      const card = make("article", "server-registry-node");
      card.append(make("h4", "", c.name), make("p", "", c.meaning), make("p", "", c.connection_rule));
      list.append(card);
    });
    list.append(make("p", "server-catalog-empty", catalog.live_services.length
      ? "Подтверждённых предложений: " + catalog.live_services.length
      : "Подтверждённых бесплатных городских или общественных серверов пока нет. Система не будет придумывать адреса или подключаться к чужим компьютерам."));
    status.textContent = "Источников для поиска: " + catalog.discovery_sources.length +
      ". Категорий ресурсов: " + catalog.resource_classes.length +
      ". Подтверждённых подключённых городских/общественных узлов: " + catalog.live_services.length +
      ". Неизвестная стоимость означает запрет подключения.";
  }
  async function load() {
    status.textContent = "Загружаю каталог общественных ресурсов…";
    try {
      const base = document.documentElement.dataset.baseurl || "";
      const response = await fetch(base + "/assets/data/public-compute-catalog.json", {cache:"no-store"});
      if (!response.ok) throw new Error("HTTP " + response.status);
      catalog = await response.json();
      render();
    } catch (e) {
      status.textContent = "Каталог не загрузился: " + e.message;
    }
  }
  query.addEventListener("input", render);
  type.addEventListener("change", render);
  load();
})();