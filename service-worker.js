const cacheName = 'buurserbeek-ontdekkaart-v1';
const home = new URL('./', self.registration.scope);
const index = new URL('index.html', home);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.add(new Request(home.href, { cache: 'reload' }))
  ));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.mode !== 'navigate' || request.method !== 'GET' ||
      url.origin !== home.origin ||
      (url.pathname !== home.pathname && url.pathname !== index.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    let response;
    try {
      response = await fetch(request);
    } catch (error) {
      const offline = await cache.match(home.href);
      if (offline) return offline;
      throw error;
    }
    if (response.ok && !response.redirected) {
      try {
        await cache.put(home.href, response.clone());
      } catch (error) {
        console.warn('Offline opslaan is mislukt.', error);
      }
    }
    return response;
  })());
});
