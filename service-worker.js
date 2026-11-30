const CACHE_NAME = "komarova-core-shell-v1";
const BASE = "/-ArtBukaBot-";
const SHELL = [
  BASE + "/",
  BASE + "/assets/css/style.css",
  BASE + "/assets/js/landscape-music.js",
  BASE + "/assets/js/site-menu.js",
  BASE + "/assets/js/device-profile.js",
  BASE + "/assets/icons/family-app.svg"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("komarova-core-") && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(BASE + "/")) return;
  // Never cache uploads, archive/API data, authentication, or personal media.
  const privateSegments = ["/api/", "/auth/", "/storage/", "/archive/", "/upload/", "/media-private/"];
  if (privateSegments.some(segment => url.pathname.toLowerCase().includes(segment))) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(BASE + "/", copy));
      }
      return response;
    }).catch(() => caches.match(BASE + "/")));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok && response.type === "basic") {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  })));
});
