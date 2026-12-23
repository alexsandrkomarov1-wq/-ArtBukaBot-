(() => {
"use strict";
function pageDocument() {
  try {
    if (window.parent && window.parent !== window) {
      const parentDocument = window.parent.document;
      if (parentDocument && parentDocument.location.origin === window.location.origin) return parentDocument;
    }
  } catch (_) {}
  return document;
}
function capture() {
  const doc = pageDocument();
  const view = doc.defaultView || window;
  const root = doc.querySelector("main.page-content, main[role='main'], main, article, [role='main']") || doc.body;
  const clone = root ? root.cloneNode(true) : doc.createElement("div");
  clone.querySelectorAll("script,style,noscript,svg,nav,header,footer,dialog,[role='dialog'],input,textarea,select,button,.family-helper,.kc-menu-root,.site-header,.site-footer,.assistant-floating-panel,.assistant").forEach(node => node.remove());
  const content = String(clone.innerText || clone.textContent || "").replace(/\s+/g, " ").trim().slice(0, 8000);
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
    }).filter(Boolean).slice(0, 60);
  const description = doc.querySelector('meta[name="description"]')?.content || "";
  return {
    title: String(doc.title || "").slice(0, 240),
    url: String(view.location.href || "").slice(0, 1000),
    description: String(description).slice(0, 500),
    headings,
    content,
    links
  };
}
window.KCIraPageContext = { capture };
})();