// Service worker de Amable Mind: primero la red (siempre la versión nueva) y, sin conexión, la copia guardada.
// Receta de autoactualización de Amable Sleep. CACHE se sube con cada versión, igual que VERSION.
const CACHE = 'amablemind-v1.51';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './img/logo-2.webp', './img/ojo.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(CORE.map(u => fetch(new Request(u, { cache: 'reload' })).then(r => r.ok && c.put(u, r)).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Solo se borran las cachés de ESTA app (todas las apps de gcalabro12.github.io comparten origen)
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('amablemind-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/Amable-Mind/')) return;
  if (/\/(audio|video)\//.test(u.pathname)) return; // la voz y el vídeo los pide el navegador a trozos (Range): directa a la red
  e.respondWith(fetch(new Request(r.url, { cache: 'no-cache', credentials: 'same-origin' }))
    .then(res => { if (res.ok && !u.search) caches.open(CACHE).then(c => c.put(r, res.clone())); return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html'))));
});
