"use strict";
const CACHE_NAME = "artem-bulakov-icons-v1";
const ICONS = [
  "/-ArtBukaBot-/assets/icons/artem-bulakov-192.png",
  "/-ArtBukaBot-/assets/icons/artem-bulakov-512.png",
  "/-ArtBukaBot-/assets/icons/artem-bulakov.svg"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ICONS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("artem-bulakov-") && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !ICONS.some(icon => url.pathname === icon)) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
});
