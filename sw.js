// Service Worker de la Calculadora de Reciclaje.
// Estrategia "red primero": siempre intenta traer la versión más reciente y,
// si no hay conexión, sirve la última copia guardada del propio sitio.
const CACHE = 'reciclaje-v1';
const PRECACHE = ['/', '/index.html', '/manifest.json', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png', '/logo-transparente.png'];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE)
            .then((cache) => cache.addAll(PRECACHE))
            .catch(() => {})
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    if (new URL(req.url).origin !== self.location.origin) return; // CDN (Tailwind, fuentes) los maneja el navegador

    event.respondWith(
        fetch(req)
            .then((res) => {
                if (res && res.ok) {
                    const copia = res.clone();
                    caches.open(CACHE).then((cache) => cache.put(req, copia));
                }
                return res;
            })
            .catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('/index.html') : undefined)))
    );
});
