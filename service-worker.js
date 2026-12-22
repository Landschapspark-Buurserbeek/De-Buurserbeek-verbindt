const cacheName = 'buurserbeek-ontdekkaart-v1';
const home = new URL('./', self.registration.scope);
const index = new URL('index.html', home);

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.mode !== 'navigate' || request.method !== 'GET' ||
      url.origin !== home.origin ||
      (url.pathname !== home.pathname && url.pathname !== index.pathname)) return;

  const network = fetch(request);
  const cacheUpdate = network.then(response => {
    if (!response.ok || response.redirected) return;
    const copy = response.clone();
    return caches.open(cacheName).then(cache => cache.put(home.href, copy));
  }).catch(() => {
    // De kaart blijft bruikbaar als de verbinding of lokale opslag wegvalt.
  });
  event.waitUntil(cacheUpdate);
  event.respondWith(network.catch(async error => {
    const cache = await caches.open(cacheName);
    const offline = await cache.match(home.href);
    if (offline) return offline;
    throw error;
  }));
});
