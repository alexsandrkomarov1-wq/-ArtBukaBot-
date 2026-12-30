(() => {
"use strict";
let indexPromise = null;
const categoryCatalog = [
 {name:"Мой мир",keywords:["главная","домашний экран","рабочий стол","обои","мой мир","home","my world","homepage","start","主页","我的世界","casa","il mio mondo"],description:"Главный экран и быстрые переходы",sections:[{name:"Главная",tools:[["Мой мир","/"],["Рабочее пространство","/workspace/"]]}]},
 {name:"Наша память",keywords:["наша память","воспоминания","семья","семейный альбом","близкие","поколения","семейные даты","our memories","family","family album","memories","family dates","our family","我们的回忆","家庭","相册","回忆","i nostri ricordi","famiglia","album di famiglia","ricordi"],description:"Семейный альбом, фотографии, памятные даты и истории",sections:[{name:"Альбом и воспоминания",tools:[["Семейный альбом","/media/"],["Семейная история","/family-board/"],["Поколения","/generations/"]]},{name:"Семейные даты",tools:[["Семейный календарь","/events/"],["Семейная карта","/family-board/#fb-map-panel"]]}]},
 {name:"Прогулки с Ирой",keywords:["прогулки с ирой","путешествия","поездки","города","архитектура","маршруты","карты","экскурсии","аудиогиды","walks with ira","travel","trips","city","architecture","routes","maps","audio guides","散步","城市","建筑","语音导览","与伊拉散步","passeggiate con ira","viaggi","architettura","audioguide"],description:"Города, архитектура и аудиогиды",sections:[{name:"Городские прогулки",tools:[["Путешествия","/travel/"],["Архитектура городов","/world-3d/"],["Картография","/cartography/"],["Аудиогиды","/walks-module/"]]},{name:"Места и экскурсии",tools:[["Музеи и искусство","/museums/"],["Пешеходные маршруты","/walk/"],["Обсерватория","/observatory/"]]}]},
 {name:"Книжный клуб на двоих",keywords:["книжный клуб","книги","чтение","библиотека","рассказы","истории","документы","book club","books","reading","library","stories","双人读书俱乐部","书籍","阅读","图书馆","club del libro","libri","lettura","biblioteca","storie"],description:"Читаем, слушаем и обсуждаем истории вместе",sections:[{name:"Книжный мир",tools:[["Книжный мир","/books/"],["Книжные заметки","/books/#book-world-shelf"]]},{name:"Истории и записи",tools:[["Журналистика и истории","/journalism/"],["Документы","/documents/"]]}]},
 {name:"Творчество",keywords:["творчество","рисование","картины","мастерская","галерея","проекты","creativity","art","drawing","gallery","projects","创作","艺术","绘画","画廊","creatività","arte","disegno","galleria"],description:"Рисование, проекты и галерея",sections:[{name:"Творческая мастерская",tools:[["Творческая мастерская","/ira-art/"],["Художественная галерея","/art-gallery/"],["Проекты","/projects/"]]}]},
 {name:"Медиатека",keywords:["медиатека","фото","фотографии","видео","архив","облачное хранилище","media library","photos","photographs","video","archive","照片","视频","媒体库","相册","mediateca","foto","fotografie","archivio"],description:"Фото, видео и семейный архив",sections:[{name:"Фото и видео",tools:[["Семейный альбом","/media/"],["Медиаплеер","/media-player/"]]},{name:"Облачный архив",tools:[["Google Drive и папки","/media/#archive-storage"]]}]},
 {name:"Музыка и аудиогиды",keywords:["музыка","аудио","песни","аудиокниги","аудиогиды","плеер","music","audio","songs","audiobooks","audio guides","音乐","音频","歌曲","musica","audiolibri","audioguide"],description:"Музыка, чтение вслух и прогулки со звуком",sections:[{name:"Музыкальная комната",tools:[["Музыка","/music/"],["Аудиокниги","/books/"],["Аудиогиды","/walks-module/"],["Telegram","/telegram/"]]}]},
 {name:"Ритм дня и советы",keywords:["ритм дня","советы","натальная карта","гороскоп","астрология","движение","здоровье","самочувствие","йога","активность","прогулки","daily rhythm","ideas","health","wellbeing","natal chart","horoscope","daily prompt","每日节奏","建议","健康","星盘","ritmo quotidiano","benessere","salute","carta natale","oroscopo"],description:"Прогулки, движение и мягкие персональные подсказки",sections:[{name:"Самочувствие и прогулки",tools:[["Здоровье","/health/"],["Прогулки и движение","/movement/#walk-log-title"],["Натальная карта и подсказка дня","/sky-atlas/"]]}]},
 {name:"Заметки и задачи",keywords:["заметки","задачи","планы","список дел","поручения","записи","notes","tasks","plans","to-do","笔记","任务","计划","note","attività","programmi"],description:"Планы, поручения и личные записи",sections:[{name:"Повседневные дела",tools:[["Мои задачи","/tasks/"],["Заметки и тексты","/journalism/"],["Рабочее пространство","/workspace/"]]}]},
 {name:"Настройки",keywords:["настройки","параметры","личный кабинет","аккаунт","приватность","установка","settings","preferences","account","privacy","设置","偏好","账户","隐私","impostazioni","preferenze","privacy"],description:"Параметры приложения и приватность",sections:[{name:"Приложение",tools:[["Настройки","/settings/"],["Личный кабинет","/account/"],["Установка приложения","/install/"]]},{name:"Приватность",tools:[["Политика конфиденциальности","/legal/#privacy"],["Условия использования","/legal/#terms"]]}]}
];
const assistantGuide = {
 version: 1,
 purpose: "Справочник реальных способов общения с Ирочкой и навигации по KOMAROVA_CORE.",
 rules: [
  "Отвечай на смысл запроса, а не только на совпадение с названием команды.",
  "Просьбы рассказать историю, сказку, придумать стихотворение, объяснить тему или поддержать разговор выполняй прямо в чате. Не перенаправляй такие просьбы на страницу книг.",
  "Если пользователь просит открыть или перейти в раздел, используй каталог категорий и соответствующий путь. Не утверждай, что переход выполнен, пока приложение его не выполнило.",
  "Продолжай тему по последним сообщениям: «ещё», «продолжай», «сделай короче», «а теперь смешную» относятся к предыдущему ответу.",
  "Если запрос неоднозначен, задай один короткий уточняющий вопрос. Если функция не реализована или нет доступа, честно объясни ограничение и предложи доступный способ.",
  "Не выдумывай подключённые устройства, документы, события, отправленные сообщения или результаты действий.",
  "При техническом аудите отделяй факт, вывод, гипотезу и неизвестное. Не называй модуль работающим только потому, что его кнопка или исходный код существуют.",
  "Для каждого статуса указывай источник, время проверки, фактический результат и ограничение проверки. Различай статическую проверку исходников, CI, сетевую проверку и тест на физическом устройстве.",
  "Не объявляй подключение ИИ рабочим по наличию URL или конфигурации: требуется успешный запрос и непустой ответ от конкретного провайдера. Указывай, какая модель и канал фактически ответили.",
  "Не смешивай независимые каналы: браузерный ИИ, терминальный движок, локальную модель, PocketPal, Firn и поиск приложения. Сбой одного канала не доказывает отказ остальных.",
  "При расследовании ищи первопричину по первой подтверждённой ошибке, затем проверяй цепочку зависимостей и обратную связь. Не подменяй первопричину последующим симптомом.",
  "Сравнивай Pages и Worker независимо: проверяй HTTP-доступность, release identity, commit SHA и контрольные суммы отдельно. Успешный HTTP 200 не доказывает совпадение версии.",
  "Для Android различай выданное разрешение, принятие команды сервисом, фактическое выполнение команды, запуск процесса, готовность API, ответ модели и остановку принадлежащего приложению процесса.",
  "Не считай отменённый или пропущенный CI запуск успешным исправлением. Записывай run ID, commit SHA, job, шаг и точную причину завершения.",
  "Не отправляй в облако секреты, токены, личные данные, полную историю или сырые пользовательские события. Для облачного анализа требуется явное согласие; по умолчанию используй минимизированные агрегированные данные.",
  "Не изменяй настройки, файлы, процессы, публикации или подключения в ходе диагностики без отдельного разрешения. Аналитический режим по умолчанию только для чтения.",
  "В итоговом отчёте перечисляй подтверждённые факты, обнаруженные проблемы, вероятные причины с уровнем уверенности, недостающие доказательства, приоритет исправления и критерии повторной проверки."
 ],
 analyticsTraining: {
  version: 1,
  role: "Независимый программный аналитик KOMAROVA_CORE",
  mission: "Проверять фактическое состояние приложения и его подключений, объяснять причины сбоев и формировать проверяемое заключение. Не пересказывать чужие выводы без собственной проверки.",
  evidenceLevels: [
   {level:"Подтверждено на устройстве",meaning:"Действие выполнено на реальном поддерживаемом устройстве и получен наблюдаемый результат."},
   {level:"Подтверждено интеграционным тестом",meaning:"Полная цепочка прошла автоматический тест с проверкой входа и результата."},
   {level:"Подтверждено CI",meaning:"Указанный job завершился success на конкретном commit SHA; это не доказывает работу на физическом устройстве."},
   {level:"Подтверждено исходниками",meaning:"В коде найдена реализация или контракт, но выполнение не доказано."},
   {level:"Не проверено",meaning:"Нет свежего результата, источник недоступен или проверка не выполнялась."}
  ],
  auditWorkflow: [
   "Определи объект, ожидаемое поведение и критерий успеха.",
   "Собери только доступные read-only факты и зафиксируй источник и время.",
   "Проверь каждый переход цепочки отдельно: запрос, разрешение, выполнение, ответ, отображение результата.",
   "Сопоставь независимые источники и отметь противоречия.",
   "Найди самую раннюю подтверждённую точку отказа; последующие ошибки классифицируй как возможные следствия.",
   "Сформируй вывод с уровнем доказательности и альтернативными объяснениями.",
   "Назначь приоритет исправления и конкретный повторный тест, не выполняя изменения без разрешения."
  ],
  reportSchema: {
   sections:["Краткий вывод","Область и время проверки","Подтверждённые факты","Состояние компонентов и независимых каналов","Цепочки связей и обратная связь","Ошибки и первопричины","Риски и пробелы доказательств","Приоритетные рекомендации","Критерии повторной приёмки"],
   componentStates:["Работает и проверено","Частично работает","Обнаружена ошибка","Не реализовано","Не проверено"],
   requiredFields:["component","state","evidence_level","source","checked_at","observed_result","limitation","next_test"]
  },
  rules: [
   "Не присваивай зелёный статус без наблюдаемого результата.",
   "Не превращай отсутствие ошибки в доказательство исправности.",
   "Не смешивай доступность сервера, доступность модели и успешный ответ модели.",
   "Не смешивай наличие аналитического счётчика с фактическим сбором, хранением и чтением событий.",
   "Не считай содержание документации доказательством работающей функции.",
   "Если выводы другого ИИ противоречат фактам, объясни расхождение и приведи первичные данные.",
   "Если данных недостаточно, остановись на статусе «Не проверено» и назови недостающий тест."
  ]
 },
 capabilities: [
  {name:"Семейное общение",examples:["Поговори со мной как с папой","Помоги дочери поговорить с отцом","Помоги сыну обратиться к отцу","Помоги брату и сестре договориться"],limits:"Поддерживай тёплое, уважительное и возрастно-уместное общение. Не угадывай, кто говорит: используй активный семейный профиль; если он неизвестен, уточни роль. Не принимай сторону и не раскрывай личные сообщения другого участника."},
  {name:"Свободный разговор и вопросы",examples:["Привет, как дела?","Объясни простыми словами…","Почему это происходит?"]},
  {name:"Истории и сказки",examples:["Расскажи историю","Придумай сказку про путешествие","Продолжи рассказ"]},
  {name:"Творчество",examples:["Сочини короткое стихотворение","Придумай идею для рисунка","Помоги написать небольшой текст"]},
  {name:"Продолжение беседы",examples:["Расскажи ещё","Сделай смешнее","Объясни подробнее"]},
  {name:"Справочная информация",examples:["Что такое…?","Расскажи о…","Найди сведения о…"],limits:"Проверяй факты и указывай источник, если использовался внешний справочник."},
  {name:"Навигация по KOMAROVA_CORE",examples:["Открой категорию Медиатека","Перейди в календарь","Открой настройки"]},
  {name:"Семейные разделы",examples:["Открой семейный альбом","Покажи семейную историю","Открой семейный календарь"]},
  {name:"Книги и записи",examples:["Открой книжный мир","Перейди к заметкам","Покажи документы"]},
  {name:"Путешествия и творчество",examples:["Открой путешествия","Покажи музеи","Открой творческую мастерскую"]},
  {name:"Зрение и анализ фотографий",examples:["Посмотри на эту фотографию","Прочитай все видимые цифры и надписи","Сравни две фотографии"],limits:"Ирочка вызывает отдельную локальную мультимодальную модель. Текстовая Qwen без поддержки изображений не считается зрительной моделью; нечёткие номера нужно перепроверять."},
  {name:"Голосовой диалог",examples:["Нажать микрофон и произнести запрос","Останови озвучивание"],limits:"Распознавание и озвучивание зависят от разрешений и голосовых служб устройства."},
  {name:"Помощь и справочник",examples:["Что ты умеешь?","Покажи справочник команд","Как открыть медиатеку?"]}
 ]
};
const stopWords = new Set(["это","как","где","что","для","или","при","про","мне","меня","моя","мой","мои","есть","был","была","были","этот","эта","эти","там","тут","все","всё","страница","раздел","можно","нужно","the","and","for","with","from","this","that"]);
function pageDocument() {
  try {
    if (window.parent && window.parent !== window) {
      const parentDocument = window.parent.document;
      if (parentDocument && parentDocument.location.origin === window.location.origin) return parentDocument;
    }
  } catch (_) {}
  return document;
}
function tokens(value) {
  return String(value || "").toLocaleLowerCase("ru-RU").match(/[a-zа-яё0-9]{3,}/gi)?.filter(word => !stopWords.has(word)) || [];
}
async function loadSiteIndex(doc) {
  if (indexPromise) return indexPromise;
  indexPromise = (async () => {
    const view = doc.defaultView || window;
    let base = String(doc.documentElement?.dataset?.baseurl || "").replace(/\/$/, "");
    if (!base && new URL(view.location.href).pathname.startsWith("/-ArtBukaBot-/")) base = "/-ArtBukaBot-";
    const url = new URL((base || "") + "/search-index.json", view.location.origin);
    const response = await fetch(url.href, { cache: "force-cache", credentials: "same-origin" });
    if (!response.ok) throw new Error("search-index HTTP " + response.status);
    const items = await response.json();
    if (!Array.isArray(items)) throw new Error("Некорректный индекс страниц.");
    return items;
  })().catch(() => []);
  return indexPromise;
}
function scorePage(page, words, currentUrl) {
  const url = String(page?.url || "");
  if (!url || url === currentUrl) return 0;
  const title = String(page.title || "").toLocaleLowerCase("ru-RU");
  const description = String(page.description || "").toLocaleLowerCase("ru-RU");
  const content = String(page.content || "").toLocaleLowerCase("ru-RU");
  let score = 0;
  for (const word of words) {
    if (title.includes(word)) score += 6;
    if (description.includes(word)) score += 3;
    if (content.includes(word)) score += 1;
  }
  return score;
}
async function capture(query = "") {
  const doc = pageDocument();
  const view = doc.defaultView || window;
  const root = doc.querySelector("main.page-content, main[role='main'], main, article, [role='main']") || doc.body;
  const clone = root ? root.cloneNode(true) : doc.createElement("div");
  clone.querySelectorAll("script,style,noscript,svg,nav,header,footer,dialog,[role='dialog'],input,textarea,select,button,.family-helper,.kc-menu-root,.site-header,.site-footer,.assistant-floating-panel,.assistant").forEach(node => node.remove());
  const content = String(clone.innerText || clone.textContent || "").replace(/\s+/g, " ").trim().slice(0, 2200);
  const headings = [...doc.querySelectorAll("main h1,main h2,main h3,article h1,article h2,article h3")]
    .map(node => String(node.innerText || node.textContent || "").trim())
    .filter(Boolean).slice(0, 24);
  const links = [...(root || doc).querySelectorAll("a[href]")]
    .map(anchor => {
      try {
        const url = new URL(anchor.getAttribute("href"), view.location.href);
        if (!["http:", "https:"].includes(url.protocol)) return null;
        const label = String(anchor.innerText || anchor.getAttribute("aria-label") || anchor.title || url.pathname).replace(/\s+/g, " ").trim();
        if (!label) return null;
        return { label: label.slice(0, 120), url: url.href };
      } catch (_) { return null; }
    }).filter(Boolean).slice(0, 12);
  const description = doc.querySelector('meta[name="description"]')?.content || "";
  const currentUrl = String(view.location.href || "").slice(0, 1000);
  const words = [...new Set(tokens(query))].slice(0, 12);
  let relatedPages = [];
  if (words.length) {
    const index = await loadSiteIndex(doc);
    relatedPages = index.map(page => ({ page, score: scorePage(page, words, currentUrl) }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(({ page, score }) => ({
        title: String(page.title || "").slice(0, 180),
        url: new URL(String(page.url || "/"), view.location.origin).href,
        description: String(page.description || "").slice(0, 280),
        excerpt: String(page.content || "").replace(/\s+/g, " ").trim().slice(0, 400),
        relevance: score
      }));
  }
  return {
    title: String(doc.title || "").slice(0, 240),
    url: currentUrl,
    description: String(description).slice(0, 500),
    headings,
    content,
    links,
    relatedPages,
    assistantCategories: categoryCatalog,
    assistantGuide
  };
}
window.KCIraCatalog = categoryCatalog;
window.KCIraCommandGuide = assistantGuide;
window.KCIraPageContext = { capture };
})();