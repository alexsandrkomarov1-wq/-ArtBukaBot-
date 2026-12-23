(() => {
"use strict";
let indexPromise = null;
const categoryCatalog = [
 {name:"Мой мир",keywords:["главная","домашний экран","рабочий стол","обои","мой мир"],description:"Главный экран и быстрые переходы",sections:[{name:"Главная",tools:[["Мой мир","/"],["Рабочее пространство","/workspace/"]]}]},
 {name:"Семья",keywords:["семья","семейный альбом","близкие","поколения","семейные даты"],description:"Фотографии, близкие и общие даты",sections:[{name:"Семейная память",tools:[["Семейный альбом","/media/"],["Семейная история","/family-board/"],["Поколения","/generations/"]]},{name:"События и даты",tools:[["Семейный календарь","/events/"],["Семейная карта","/family-board/#fb-map-panel"]]}]},
 {name:"Путешествия",keywords:["путешествия","поездки","города","маршруты","карты","экскурсии","прогулки"],description:"Города, карты и интересные места",sections:[{name:"Города и маршруты",tools:[["Путешествия","/travel/"],["Картография","/cartography/"],["Городской гид","/walks-module/"]]},{name:"Места и экскурсии",tools:[["Музеи и искусство","/museums/"],["Пешеходные маршруты","/walk/"],["Обсерватория","/observatory/"]]}]},
 {name:"Книги и истории",keywords:["книги","чтение","библиотека","рассказы","истории","документы"],description:"Чтение, рассказы и личные тексты",sections:[{name:"Книжный мир",tools:[["Книжный мир","/books/"],["Книжные заметки","/books/#book-world-shelf"]]},{name:"Истории и записи",tools:[["Журналистика и истории","/journalism/"],["Документы","/documents/"]]}]},
 {name:"Творчество",keywords:["творчество","рисование","картины","мастерская","галерея","проекты"],description:"Рисование, проекты и галерея",sections:[{name:"Творческая мастерская",tools:[["Творческая мастерская","/ira-art/"],["Художественная галерея","/art-gallery/"],["Проекты","/projects/"]]}]},
 {name:"Медиатека",keywords:["медиатека","фото","фотографии","видео","архив","облачное хранилище"],description:"Фото, видео и семейный архив",sections:[{name:"Фото и видео",tools:[["Семейный альбом","/media/"],["Медиаплеер","/media-player/"]]},{name:"Облачный архив",tools:[["Google Drive и папки","/media/#archive-storage"]]}]},
 {name:"Музыка и аудио",keywords:["музыка","аудио","песни","аудиокниги","аудиогиды","плеер"],description:"Музыка, аудиокниги и экскурсии",sections:[{name:"Музыкальная комната",tools:[["Музыка","/music/"],["Аудиокниги","/books/"],["Аудиогиды","/walks-module/"],["Telegram","/telegram/"]]}]},
 {name:"Движение и здоровье",keywords:["движение","здоровье","самочувствие","йога","активность","прогулки"],description:"Активность, йога и личные записи",sections:[{name:"Самочувствие и движение",tools:[["Здоровье","/health/"],["Движение и йога","/movement/"],["Прогулки и дистанция","/movement/#walk-log-title"]]}]},
 {name:"Заметки и задачи",keywords:["заметки","задачи","планы","список дел","поручения","записи"],description:"Планы, поручения и личные записи",sections:[{name:"Повседневные дела",tools:[["Мои задачи","/tasks/"],["Заметки и тексты","/journalism/"],["Рабочее пространство","/workspace/"]]}]},
 {name:"Настройки",keywords:["настройки","параметры","личный кабинет","аккаунт","приватность","установка"],description:"Параметры приложения и приватность",sections:[{name:"Приложение",tools:[["Настройки","/settings/"],["Личный кабинет","/account/"],["Установка приложения","/install/"]]},{name:"Приватность",tools:[["Политика конфиденциальности","/legal/#privacy"],["Условия использования","/legal/#terms"]]}]}
];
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
    assistantCategories: categoryCatalog
  };
}
window.KCIraCatalog = categoryCatalog;
window.KCIraPageContext = { capture };
})();