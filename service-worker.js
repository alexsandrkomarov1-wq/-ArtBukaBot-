"use strict";
const scopePath = new URL(self.registration.scope).pathname.replace(/\/$/, "");
const scoped = path => scopePath + path;
const CACHE_NAME = "komarova-core-offline-v122";
const CORE_PAGES = [
  "/", "/offline.html", "/legal/", "/media/", "/media-player/", "/workspace/", "/install/", "/projects/", "/tasks/", "/movement/", "/museums/",
  "/walk/", "/travel/", "/cartography/", "/generations/", "/artbuk/", "/observatory/", "/walks-module/", "/books/",
  "/world-3d/", "/music/", "/journalism/", "/assistant/", "/ai/", "/ira-avatar-3d/", "/family-board/", "/events/", "/health/", "/ai-control/", "/sky-atlas/", "/horoscope/", "/dreams/",
  "/ira-art/", "/art-gallery/", "/account/", "/status/", "/server-control/", "/cloud-network/"
].map(scoped);
const CORE_ASSETS = [
  "/assets/js/core-module-runtime.js", "/assets/js/kc-contextual-panels.js",
  "/assets/js/kc-natal-engine.js", "/assets/js/kc-natal-chart.js", "/assets/js/kc-transit-calendar.js", "/assets/js/kc-tarot.js", "/assets/js/kc-knowledge-weather.js", "/assets/js/kc-horoscope.js", "/assets/js/kc-dream-interpreter.js",
  "/assets/css/kc-natal-chart.css", "/assets/css/kc-tarot.css", "/assets/css/kc-personal-symbolic.css",
  "/assets/js/app-update.js", "/assets/css/app-update.css", "/assets/js/kc-site-search.js", "/search-index.json",
  "/assets/js/assistant-floating-panel.js", "/assets/js/ira-assistant-settings.js", "/assets/js/ira-child-mode.js", "/assets/js/ira-avatar-3d.js", "/assets/js/ira-avatar-speech-motion.js", "/assets/images/ira-fullbody.webp.b64", "/assets/js/ira-page-context.js", "/assets/js/ira-vision.js", "/assets/js/ira-chat-media.js", "/assets/js/ira-travel-vlog.js", "/assets/js/irochka-travel-vlog.js", "/assets/js/kc-mobile-dock.js", "/assets/css/kc-mobile-dock.css", "/assets/js/live-assistant.js", "/assets/js/ira-ai-mode.js", "/assets/js/ira-memory-cards.js", "/assets/css/ira-memory-cards.css", "/assets/js/local-ai-chat.js", "/tools/local-ai-bridge.ps1",
  "/assets/js/kc-compact-player.js", "/assets/js/music-workspace.js", "/assets/js/music-rest-mode.js",
  "/assets/js/home-family-gallery.js", "/assets/js/home-favorite-quotes.js", "/assets/js/kc-desktop-wallpaper.js", "/assets/css/kc-desktop-wallpaper.css", "/assets/css/home-family-gallery.css",
  "/assets/css/kc-memory-hero.css",
  "/assets/js/experience-shell.js", "/assets/js/assistant-menu.js", "/assets/js/books-world.js", "/assets/js/book-engine.js", "/assets/js/ira-books-home.js", "/assets/css/kc-books-home.css", "/assets/data/family-album-sources.js",
  "/assets/js/kc-architecture-backdrop.js", "/assets/js/family-board-tabs.js", "/assets/js/kc-link-routing.js",
  "/assets/js/family-helper-popup.js", "/assets/js/kc-locale.js",
  "/assets/js/no-ads.js", "/assets/js/pwa-install.js",
  "/assets/js/media-archive-gallery.js", "/assets/js/media-vault.js", "/assets/js/media-library.js", "/assets/js/kc-media-compression.js", "/assets/js/camera-studio.js", "/assets/js/media-studio-light.js", "/assets/js/kc-native-media-player.js",
  "/assets/js/ira-art-space.js", "/assets/js/kc-25d-shapes.js", "/assets/js/ira-paint-by-number.js", "/assets/js/ira-art-gallery.js",
  "/assets/css/style.css", "/assets/css/assistant-menu.css", "/assets/css/experience-shell.css", "/assets/css/book-world.css",
  "/assets/css/family-board.css", "/assets/images/ira-board-portrait.webp", "/assets/css/pwa-install.css", "/assets/css/ira-soft-theme.css",
  "/assets/css/kc-floral-workspaces.css", "/assets/css/kc-festive-responsive.css",
  "/assets/css/kc-architecture-theme.css", "/assets/css/ira-home-responsive.css",
  "/assets/css/kc-museum-interiors.css", "/assets/css/kc-atelier-visual.css",
  "/assets/css/site-clean-celebration.css", "/assets/css/mini-product-polish.css",
  "/assets/css/kc-contextual-panels.css", "/assets/css/kc-mobile-experience.css",
  "/assets/css/kc-workspace.css", "/assets/css/kc-home-navigation-overrides.css", "/assets/css/kc-compact-ui.css",
  "/assets/css/media-amethyst-gallery.css", "/assets/css/media-archive-gallery.css", "/assets/css/media-readability.css", "/assets/css/media-studio-light.css", "/assets/css/media-interactions.css", "/assets/css/kc-native-media-player.css",
  "/assets/css/ira-art-space.css", "/assets/css/ira-home-responsive.css",
  "/assets/data/art-gallery/catalog.json",
  "/assets/icons/ira-komarova.svg", "/assets/icons/ira-komarova-180.png",
  "/assets/icons/ira-komarova-192.png", "/assets/icons/ira-komarova-512.png",
  "/assets/icons/komarova-core-media.svg", "/assets/icons/komarova-core-media-180.png",
  "/assets/icons/komarova-core-media-192.png", "/assets/icons/komarova-core-media-512.png"
].map(scoped);
const timeoutFetch = async (request, timeoutMs = 6000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal, cache: "no-store" });
  } finally {
    clearTimeout(timer);
  }
};
const cacheResponse = async (request, response) => {
  if (!response || !response.ok || response.type !== "basic") return response;
  const length = Number(response.headers.get("content-length") || 0);
  if (length && length > 2 * 1024 * 1024) return response;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  } catch {
    // Cache storage failure must never discard a successful network response.
  }
  return response;
};
const refresh = async (request, timeoutMs = 6000) => {
  try {
    const response = await timeoutFetch(request, timeoutMs);
    return await cacheResponse(request, response);
  } catch {
    return null;
  }
};
const navigationFallback = async request => {
  const url = new URL(request.url);
  const isHome = url.pathname === scopePath || url.pathname === scopePath + "/";
  if (isHome) {
    const rootPage = await caches.match(scoped("/"));
    if (rootPage) return rootPage;
  }
  const cachedRequest = await caches.match(request, { ignoreSearch: true });
  if (cachedRequest) return cachedRequest;
  const rootPage = await caches.match(scoped("/"));
  if (rootPage) return rootPage;
  const offlinePage = await caches.match(scoped("/offline.html"));
  if (offlinePage) return offlinePage;
  return new Response(
    "<!doctype html><html lang=\"ru\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Мой мир · Ира Комарова</title><main><h1>Сейчас нет подключения</h1><p>Сохранённая главная страница пока недоступна. Повторите подключение.</p></main></html>",
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
  );
};
const cacheRequired = async path => {
  const response = await timeoutFetch(path, 12000);
  if (!response || !response.ok || response.type !== "basic" ||
      !String(response.headers.get("content-type") || "").includes("text/html")) {
    throw new Error("Required offline shell page could not be cached: " + path);
  }
  const responseUrl = response.url ? new URL(response.url) : new URL(path, self.location.origin);
  if (responseUrl.origin !== self.location.origin) {
    throw new Error("Offline shell page redirected outside the application origin.");
  }
  await (await caches.open(CACHE_NAME)).put(path, response);
};
const cacheOne = async path => {
  try {
    const response = await timeoutFetch(path, 3000);
    if (response && response.ok && response.type === "basic") {
      const length = Number(response.headers.get("content-length") || 0);
      if (!length || length <= 2 * 1024 * 1024) {
        await (await caches.open(CACHE_NAME)).put(path, response);
      }
    }
  } catch {
    // An unavailable optional page must not cancel installation.
  }
};
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    // Do not activate a new worker until both essential HTML fallbacks are safely cached.
    // If either request fails, installation is rejected and the previous worker stays active.
    await Promise.all([cacheRequired(scoped("/")), cacheRequired(scoped("/offline.html"))]);
    const optionalPages = CORE_PAGES.filter(path =>
      path !== scoped("/") && path !== scoped("/offline.html")
    );
    await Promise.allSettled([...optionalPages, ...CORE_ASSETS].map(cacheOne));
  })());
});
self.addEventListener("message", event => {
  if (event.data && event.data.type === "KCORE_SKIP_WAITING") self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key =>
      /^(ira-komarova-|artem-bulakov-|komarova-core-pwa-|komarova-core-offline-)/.test(key) &&
      key !== CACHE_NAME
    ).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin ||
      (scopePath && !url.pathname.startsWith(scopePath + "/") && url.pathname !== scopePath)) return;
  if (/\/(api|auth|private|uploads)(\/|$)/i.test(url.pathname)) return;
  // Google Search Console verification is a plain root HTML file. Never replace it with an offline page or cached site document.
  if (/\/google[a-f0-9]{16,}\.html$/i.test(url.pathname)) {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }
  if (request.mode === "navigate") {
    const networkUpdate = refresh(request, 12000);
    event.waitUntil(networkUpdate);
    event.respondWith((async () => {
      const fresh = await networkUpdate;
      if (fresh) return fresh;
      return navigationFallback(request);
    })());
    return;
  }
  const isShellAsset = ["style", "script", "worker"].includes(request.destination) ||
    url.pathname.includes("/assets/icons/") &&
    /\.(svg|png)$/i.test(url.pathname);
  if (!isShellAsset) return;
  const networkUpdate = refresh(request);
  event.waitUntil(networkUpdate);
  event.respondWith((async () =>
    (await networkUpdate) ||
    (await caches.match(request, { ignoreSearch: true })) ||
    new Response("Ресурс временно недоступен офлайн.", {
      status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
    })
  )());
});
