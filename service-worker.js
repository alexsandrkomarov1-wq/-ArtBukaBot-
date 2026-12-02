"use strict";

const scopeParts = new URL(self.registration.scope).pathname.split("/").filter(Boolean);
const BASE_PATH = scopeParts.length ? "/" + scopeParts.join("/") : "";
const scoped = path => `${BASE_PATH}${path}`;
const CACHE_NAME = "komarova-core-offline-v14";
const CORE_PAGES = [
  scoped("/"),
  scoped("/offline.html"),
  scoped("/tasks/"),
  scoped("/books/"),
  scoped("/movement/"),
  scoped("/museums/"),
  scoped("/walk/"),
  scoped("/world-3d/"),
  scoped("/world-3d/panoramas/"),
  scoped("/music/"),
  scoped("/journalism/"),
  scoped("/media/"),
  scoped("/family-board/"),
  scoped("/install/"),
  scoped("/observatory/"),
  scoped("/events/"),
  scoped("/generations/"),
  scoped("/health/"),
  scoped("/ai-control/"),
  scoped("/account/"),
  scoped("/status/"),
  scoped("/server-control/"),
  scoped("/cloud-network/")
];
const CORE_ASSETS = [
  scoped("/assets/js/writing-store.js"),
  scoped("/assets/js/tasks-workspace.js"),
  scoped("/assets/js/experience-shell.js"),
  scoped("/assets/js/assistant-menu.js"),
  scoped("/assets/js/kc-media-compression.js"),
  scoped("/assets/js/media-vault.js"),
  scoped("/assets/js/ira-home-facade.js"),
  scoped("/assets/js/network-status-popover.js"),
  scoped("/assets/js/books-notes.js"),
  scoped("/assets/js/museum-notebook.js"),
  scoped("/assets/js/museum-portal.js"),
  scoped("/assets/js/walking-guide.js"),
  scoped("/assets/js/movement-studio.js"),
  scoped("/assets/js/journalism-studio.js"),
  scoped("/assets/js/music-workspace.js"),
  scoped("/assets/js/site-guide.js"),
  scoped("/assets/js/places-gallery.js"),
  scoped("/assets/css/style.css"),
  scoped("/assets/css/assistant-menu.css"),
  scoped("/assets/css/media-amethyst-gallery.css"),
  scoped("/assets/css/experience-shell.css"),
  scoped("/assets/css/ira-soft-theme.css"),
  scoped("/assets/css/ira-home-responsive.css"),
  scoped("/assets/css/tasks-workspace.css")
];
const ICONS = [
  scoped("/assets/icons/ira-komarova-180.png"),
  scoped("/assets/icons/ira-komarova-192.png"),
  scoped("/assets/icons/ira-komarova-512.png"),
  scoped("/assets/icons/ira-komarova.svg"),
  scoped("/assets/icons/komarova-core-media-180.png"),
  scoped("/assets/icons/komarova-core-media-192.png"),
  scoped("/assets/icons/komarova-core-media-512.png"),
  scoped("/assets/icons/komarova-core-media.svg")
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll([...CORE_PAGES, ...CORE_ASSETS, ...ICONS]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key =>
        (key.startsWith("ira-komarova-") ||
         key.startsWith("artem-bulakov-") ||
         key.startsWith("komarova-core-pwa-") ||
         key.startsWith("komarova-core-offline-")) &&
        key !== CACHE_NAME
      ).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin ||
      (BASE_PATH && !url.pathname.startsWith(BASE_PATH + "/"))) return;

  // Never cache API responses, private endpoints, or user-uploaded media.
  if (/\/(api|auth|private|uploads)(\/|$)/i.test(url.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok && response.type === "basic") {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
        }
        return response;
      }).catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        return (await caches.match(scoped("/offline.html"))) ||
          (await caches.match(scoped("/")));
      })
    );
    return;
  }

  // Cache the lightweight application shell, not large photos or videos.
  if (["style", "script", "worker"].includes(request.destination) ||
      ICONS.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then(cached => {
        const network = fetch(request).then(response => {
          const length = Number(response.headers.get("content-length") || 0);
          if (response && response.ok && response.type === "basic" &&
              (!length || length <= 2 * 1024 * 1024)) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
          }
          return response;
        });
        return cached || network;
      })
    );
  }
});