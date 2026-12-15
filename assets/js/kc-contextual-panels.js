(() => {
  "use strict";
  const selector = "details[data-kc-contextual]";
  const bind = panel => {
    if (panel.dataset.kcContextualReady === "1") return;
    panel.dataset.kcContextualReady = "1";
    panel.addEventListener("focusin", () => { panel.open = true; });
    panel.addEventListener("change", () => {
      if (panel.hasAttribute("data-kc-close-on-change")) panel.open = false;
    });
  };
  document.querySelectorAll(selector).forEach(bind);
  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(selector).forEach(bind), { once: true });

  const pages = {
    "/": {
      title: "Мой мир",
      purpose: "Главное пространство объединяет переходы к семейным материалам, путешествиям и творческим разделам.",
      actions: ["Выбрать нужный раздел", "Вернуться к текущей работе", "Открыть справку конкретной страницы"],
      limits: "Содержимое отдельных разделов и их доступность определяются самими модулями."
    },
    "/music/": {
      title: "Музыкальная комната",
      purpose: "Добавляйте аудиофайлы с устройства, собирайте подборки и слушайте их в локальной библиотеке браузера.",
      actions: ["Добавить аудиофайлы", "Сохранить их в библиотеку", "Искать и фильтровать композиции", "Выбрать композицию и управлять воспроизведением"],
      limits: "Музыка хранится в IndexedDB этого браузера на этом устройстве. Облачная синхронизация и перенос библиотеки на другие устройства пока не подключены. Доступность кодеков зависит от браузера."
    },
    "/media/": {
      title: "Медиатека",
      purpose: "Рабочее пространство для просмотра и организации фотографий, видео и семейных материалов.",
      actions: ["Выбрать материалы на устройстве", "Просмотреть доступные файлы", "Проверить место и состояние локального хранилища", "Использовать подключённые источники хранения"],
      limits: "Локальная копия, передача в облако и подтверждённое чтение обратно являются разными операциями. Статус каждого источника определяется результатом проверки."
    },
    "/travel/": {
      title: "Путешествия",
      purpose: "Выбирайте направления и города, собирайте идеи и планируйте поездки.",
      actions: ["Выбрать город или направление", "Изучить доступные места", "Сформировать черновик маршрута", "Проверить сведения и источники"],
      limits: "Предложения не равны подтверждённому бронированию. Актуальность расписаний, цен и доступности требует проверки источника."
    },
    "/walk/": {
      title: "Городские прогулки",
      purpose: "Изучайте город, места и пешеходные маршруты.",
      actions: ["Выбрать город", "Открыть карту", "Изучить точки маршрута", "Запросить геолокацию только при необходимости"],
      limits: "Геолокация требует отдельного разрешения. Маршрут и время в пути должны опираться на фактические данные."
    },
    "/walks-module/": {
      title: "Городской гид",
      purpose: "Карта, городские места и прогулочные сценарии в одном отдельном модуле.",
      actions: ["Выбрать город", "Изучить точки и истории", "Открыть маршрут", "Включить дополнительные визуальные режимы по запросу"],
      limits: "Базовый режим должен оставаться лёгким. 3D и панорамы не должны запускаться без явного действия."
    },
    "/world-3d/": {
      title: "Город и архитектура",
      purpose: "Изучайте архитектуру и городские пространства с дополнительными визуальными режимами.",
      actions: ["Выбрать город или объект", "Изучить доступные материалы", "Открыть дополнительный режим по запросу"],
      limits: "Наличие 3D, панорамы или спутникового слоя зависит от фактической поддержки конкретного объекта и устройства."
    },
    "/books/": {
      title: "Книги и истории",
      purpose: "Пространство для чтения, личных текстов, заметок и книжных подборок.",
      actions: ["Найти материал", "Открыть доступный текст", "Сохранить заметку, если функция доступна"],
      limits: "Доступность чтения, загрузки и сохранения определяется конкретным книжным модулем."
    },
    "/museums/": {
      title: "Музеи и искусство",
      purpose: "Изучайте музеи, экспозиции, произведения и культурные маршруты.",
      actions: ["Выбрать объект", "Изучить описание и источники", "Открыть доступные аудио- и визуальные материалы"],
      limits: "Расписание, билеты и доступность экспозиций требуют актуального подтверждения."
    },
    "/art-gallery/": {
      title: "ART SPACE Gallery",
      purpose: "Пространство художественных работ, авторских коллекций и выставочного просмотра.",
      actions: ["Изучить галерею", "Открыть работу", "Проверить сведения об авторстве и публикации"],
      limits: "Публикация и использование произведений должны учитывать авторство и разрешения."
    },
    "/ira-art/": {
      title: "IRA ART SPACE",
      purpose: "Творческая мастерская для художественных работ и экспериментов.",
      actions: ["Открыть мастерскую", "Выбрать доступный инструмент", "Сохранить результат предусмотренным способом"],
      limits: "Сохранение результата не следует путать с публикацией или облачной синхронизацией."
    },
    "/family-board/": {
      title: "Семейное пространство",
      purpose: "Семейные истории, предложения и совместные материалы.",
      actions: ["Просмотреть доступные записи", "Изучить связи с местами и событиями", "Проверить видимость перед публикацией"],
      limits: "Демонстрационные записи не являются реальными семейными данными. Приватные материалы требуют подтверждённой авторизации."
    },
    "/generations/": {
      title: "Поколения",
      purpose: "Семейная история, родственные связи и память поколений.",
      actions: ["Изучить записи", "Проверить источники и даты", "Различать подтверждённые сведения и семейные версии"],
      limits: "Неизвестные даты и родственные связи нельзя заполнять догадками."
    },
    "/events/": {
      title: "События",
      purpose: "Пространство для планирования и просмотра событий.",
      actions: ["Изучить доступные события", "Проверить дату и место", "Сверить источник и актуальность"],
      limits: "Событие считается подтверждённым только при наличии проверенных данных."
    },
    "/health/": {
      title: "Здоровье",
      purpose: "Личное пространство для записей о самочувствии и показателях.",
      actions: ["Просмотреть доступные записи", "Проверить единицы и дату измерения", "Сохранить источник данных"],
      limits: "Записи не являются медицинским диагнозом. Не вводите сведения, которые не хотите хранить в этом приложении."
    },
    "/movement/": {
      title: "Движение и практики",
      purpose: "Доступные двигательные и оздоровительные практики.",
      actions: ["Выбрать подходящую практику", "Изучить инструкции и ограничения", "Остановиться при боли или плохом самочувствии"],
      limits: "Предложения не заменяют индивидуальные медицинские рекомендации."
    },
    "/journalism/": {
      title: "Истории и журналистика",
      purpose: "Работа с текстами, интервью, материалами и источниками.",
      actions: ["Создать или открыть материал", "Отделить факты от комментариев", "Проверить ссылки и дату публикации"],
      limits: "Черновик, проверенный материал и опубликованный текст имеют разные статусы."
    }
  };

  const steps = [
    ["Понимание задачи", "Что действительно требуется получить?"],
    ["Проверка исходного состояния", "Что уже существует и что подтверждено?"],
    ["Планирование", "Какие действия и ограничения необходимо учесть?"],
    ["Исполнение", "Выполняются только предусмотренные действия."],
    ["Контроль", "Проверяется фактический результат."],
    ["Фиксация", "Записываются изменения, ошибки и подтверждённое состояние."]
  ];

  function currentPath() {
    let path = window.location.pathname;
    const base = document.documentElement.dataset.baseurl || "";
    if (base && path.startsWith(base)) path = path.slice(base.length) || "/";
    if (!path.startsWith("/")) path = "/" + path;
    return path.endsWith("/") ? path : path + "/";
  }

  function addText(parent, tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = value;
    parent.append(node);
    return node;
  }

  function mountGuidance() {
    if (document.querySelector("[data-kc-guidance-root]")) return;
    const path = currentPath();
    const page = pages[path] || {
      title: document.querySelector("main h1")?.textContent.trim() || document.title || "Эта страница",
      purpose: "Здесь собраны функции и материалы текущего раздела. Ориентируйтесь на реальные элементы страницы.",
      actions: ["Осмотреть доступные разделы", "Перед действием проверить описание и состояние функции", "Сверить результат после выполнения"],
      limits: "Подсказка не подтверждает наличие функции, подключение сервиса или сохранение данных. Проверяйте фактический статус на странице."
    };

    const root = document.createElement("section");
    root.className = "kc-guidance";
    root.dataset.kcGuidanceRoot = "";
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "kc-guidance__trigger";
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", "kc-guidance-panel");
    trigger.textContent = "ⓘ Помощь";
    const panel = document.createElement("aside");
    panel.className = "kc-guidance__panel";
    panel.id = "kc-guidance-panel";
    panel.hidden = true;
    panel.setAttribute("aria-labelledby", "kc-guidance-title");
    const header = document.createElement("div");
    header.className = "kc-guidance__header";
    const heading = addText(header, "h2", "", "Как устроена эта страница");
    heading.id = "kc-guidance-title";
    const close = document.createElement("button");
    close.type = "button";
    close.className = "kc-guidance__close";
    close.setAttribute("aria-label", "Закрыть подсказку");
    close.textContent = "×";
    header.append(close);
    panel.append(header);
    addText(panel, "p", "kc-guidance__page-title", page.title);
    addText(panel, "p", "kc-guidance__purpose", page.purpose);
    addText(panel, "h3", "kc-guidance__section-title", "Что здесь можно сделать");
    const actions = document.createElement("ul");
    actions.className = "kc-guidance__actions";
    page.actions.forEach(item => addText(actions, "li", "", item));
    panel.append(actions);
    addText(panel, "h3", "kc-guidance__section-title", "Шесть шагов работы");
    const list = document.createElement("ol");
    list.className = "kc-guidance__steps";
    steps.forEach(([title, description]) => {
      const item = document.createElement("li");
      addText(item, "strong", "", title);
      addText(item, "span", "", description);
      list.append(item);
    });
    panel.append(list);
    addText(panel, "h3", "kc-guidance__section-title", "Границы и ограничения");
    addText(panel, "p", "kc-guidance__limits", page.limits);
    addText(panel, "p", "kc-guidance__note", "Подсказка объясняет назначение раздела. Она не запускает действия и не заменяет проверку результата.");
    root.append(trigger, panel);
    document.body.append(root);

    const setOpen = open => {
      panel.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      if (open) close.focus();
      else trigger.focus();
    };
    trigger.addEventListener("click", () => setOpen(panel.hidden));
    close.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !panel.hidden) setOpen(false);
    });
    document.addEventListener("pointerdown", event => {
      if (!panel.hidden && !root.contains(event.target)) {
        panel.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountGuidance, { once: true });
  else mountGuidance();
})();