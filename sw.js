"use strict";
const scope = self.registration.scope;
const prefix = "deposit-tracker-shell:" + scope + ":";
const cacheName = prefix + "408ac2cb186c5045cfbc";
const shell = new URL("index.html", scope).href;
const urls = new Set(["assets/index-CeAPEt7v.css","assets/index-DRl-FNpJ.js","icon-192.png","icon-512.png","icon.svg","index.html","manifest.webmanifest"].map((path) => new URL(path, scope).href));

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

async function loadShell(request, cache) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(request, { cache: "no-cache", signal: controller.signal });
    if (response.ok) return response;
  } catch {
    // The installed shell can still load when the network is unavailable.
  } finally {
    clearTimeout(timeout);
  }
  return (await cache.match(shell)) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const navigation = request.mode === "navigate" &&
    (url.origin + url.pathname === scope || url.origin + url.pathname === shell);
  if (!navigation && !urls.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (navigation) return loadShell(request, cache);
    return (await cache.match(request.url)) || fetch(request);
  })());
});
