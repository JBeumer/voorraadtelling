// Keeps the counting tool working without a connection after it has been opened once.
const cacheName = 'voorraadtelling-v1';
const filesToKeep = [
  './',
  './index.html',
  'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => Promise.all(filesToKeep.map(fileUrl => cache.add(fileUrl).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names.filter(name => name !== cacheName).map(name => caches.delete(name)))).then(() => self.clients.claim()));
});
// Network first (so updates arrive), cache as fallback when offline.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).then(response => {
      if (response.ok || response.type === 'opaque') { const copy = response.clone(); caches.open(cacheName).then(cache => cache.put(event.request, copy)); }
      return response;
    }).catch(() => caches.match(event.request, { ignoreSearch: true }).then(cached => cached || caches.match('./index.html')))
  );
});
