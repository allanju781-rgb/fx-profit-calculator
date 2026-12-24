const cacheName = 'fxprofit-offline-v6';
const home = new URL('index.html', self.registration.scope).href;
const assets = ['index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(path => new Request(new URL(path, self.registration.scope), { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter(name => name.startsWith('fxprofit-offline-') && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const scope = self.registration.scope;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (request.mode === 'navigate') {
      const url = new URL(request.url);
      const path = url.pathname;
      const root = new URL(scope).pathname;
      if (path === root || path === new URL(home).pathname) {
        const savedPage = await cache.match(home);
        if (savedPage) return savedPage;
      }
    }
    return (await cache.match(request, { ignoreSearch: true })) || fetch(request);
  })());
});
