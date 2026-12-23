(() => {
"use strict";
let indexPromise = null;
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
  const content = String(clone.innerText || clone.textContent || "").replace(/\s+/g, " ").trim().slice(0, 5000);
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
    }).filter(Boolean).slice(0, 40);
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
        excerpt: String(page.content || "").replace(/\s+/g, " ").trim().slice(0, 900),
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
    relatedPages
  };
}
window.KCIraPageContext = { capture };
})();