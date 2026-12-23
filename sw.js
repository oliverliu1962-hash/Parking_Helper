importScripts('files.js');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  // Only this app's old caches: other apps on the same github.io address are left alone.
  for (const k of await caches.keys()) if (k.startsWith('parking-helper-') && k !== PH_VERSION) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(PH_VERSION);
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const big = /\/(model|vendor)\//.test(e.request.url);
    if (hit && big) return hit;
    const net = fetch(e.request);
    if (!hit) return net;
    net.catch(() => {});
    // Newest version when online; the saved copy when offline or slow.
    return Promise.race([net.then(r => r.ok ? r : hit).catch(() => hit), new Promise(r => setTimeout(() => r(hit), 2500))]);
  })());
});
