const CACHE_NAME = "obsidian-sanctuary-oisa-1.0";
const CORE_ASSETS = ["./", "./index.html", "./manifest.json", "./assets/js/oisa-core.js", "./assets/js/osar-engine.js", "./assets/js/safety-gate.js", "./assets/js/oisa-storage.js", "./assets/js/feature-registry.js"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE_ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("obsidian-sanctuary-") && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never cache external AI/CDN requests
  if (req.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        if (fresh.ok) (await caches.open(CACHE_NAME)).put("./index.html", fresh.clone());
        return fresh;
      } catch (_) {
        return (await caches.match("./index.html")) || (await caches.match("./"));
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(req);
    const network = fetch(req).then(async response => {
      if (response.ok) (await caches.open(CACHE_NAME)).put(req, response.clone());
      return response;
    }).catch(() => cached);
    return cached || network;
  })());
});
