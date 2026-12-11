"use strict";
const scope = self.registration.scope;
const prefix = "deposit-tracker-shell:" + scope + ":";
const cacheName = prefix + "39cf691071ed621fbddf";
const shell = new URL("index.html", scope).href;
const urls = new Set(["assets/index-JBNP7PHl.css","assets/index-qDnYf49j.js","icon-192.png","icon-512.png","icon.svg","index.html","manifest.webmanifest"].map((path) => new URL(path, scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...urls].map((url) => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys())
      .filter((name) => name.startsWith(prefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const navigation = request.mode === "navigate" &&
    (url.origin + url.pathname === scope || url.origin + url.pathname === shell);
  if (!navigation && !urls.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(navigation ? shell : request.url);
    return cached || fetch(request);
  })());
});
