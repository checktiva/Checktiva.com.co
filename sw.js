/* CheckTiva PWA SW v23 - Network-first para la pagina, no cachea Supabase ni API */
const CACHE = 'checktiva-v23';
const CORE = ['manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = e.request.url;
  // Nunca cachear Supabase / APIs / mantledb / kvdb - siempre red
  if (url.includes('supabase.co') || url.includes('/rest/v1/') || url.includes('mantledb.sh') || url.includes('kvdb.io')) {
    e.respondWith(fetch(e.request));
    return;
  }
  // Navegacion: red primero, si falla, cache
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request)));
    return;
  }
  // Resto: cache primero, luego red
  e.respondWith(caches.match(e.request).then((cached) => cached || fetch(e.request).then((res) => {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(e.request, copy));
    return res;
  }).catch(() => cached)));
});
