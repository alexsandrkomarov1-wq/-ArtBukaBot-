"use strict";
const scopePath = new URL(self.registration.scope).pathname.replace(/\/$/, "");
const scoped = path => scopePath + path;
const CACHE_NAME = "komarova-core-offline-v28";
const CORE_PAGES = ["/", "/offline.html", "/media/"].map(scoped);
const CORE_ASSETS = [
  "/assets/js/app-update.js", "/assets/js/experience-shell.js", "/assets/js/assistant-menu.js",
  "/assets/js/kc-media-compression.js", "/assets/js/media-vault.js", "/assets/js/media-library.js",
  "/assets/css/style.css", "/assets/css/assistant-menu.css", "/assets/css/experience-shell.css",
  "/assets/css/media-amethyst-gallery.css"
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
  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, response.clone());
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
    await Promise.allSettled([...CORE_PAGES, ...CORE_ASSETS].map(cacheOne));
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
  if (request.mode === "navigate") {
    const networkUpdate = refresh(request, 2500);
    event.waitUntil(networkUpdate);
    event.respondWith((async () => {
      const fresh = await networkUpdate;
      if (fresh) return fresh;
      return (await caches.match(request, { ignoreSearch: true })) ||
        (await caches.match(scoped("/offline.html"))) ||
        (await caches.match(scoped("/")));
    })());
    return;
  }
  const isShellAsset = ["style", "script", "worker"].includes(request.destination) ||
    url.pathname.includes("/assets/icons/") &&
    /\\.(svg|png)$/i.test(url.pathname);
  if (!isShellAsset) return;
  const networkUpdate = refresh(request);
  event.waitUntil(networkUpdate);
  event.respondWith((async () =>
    (await caches.match(request, { ignoreSearch: true })) ||
    (await networkUpdate) ||
    new Response("Ресурс временно недоступен офлайн.", {
      status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
    })
  )());
});
