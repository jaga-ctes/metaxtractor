/* MetaXtractor: service worker. Guarda el sitio y la app para abrirlos sin conexión.
   No envía datos: solo sirve, desde la caché, los mismos archivos publicados en este sitio. */
const VERSION = '1.0.0';
const BUILD = '7861079a8fd9';
const CACHE = 'metaxtractor-' + VERSION + '-' + BUILD;
const PRECACHE = [
  "/",
  "/app/",
  "/manifest.webmanifest",
  "/fuentes/atkinson-hyperlegible-next-latin-400-normal.woff2",
  "/fuentes/atkinson-hyperlegible-next-latin-700-normal.woff2",
  "/fuentes/atkinson-hyperlegible-next-latin-ext-400-normal.woff2",
  "/fuentes/barlow-condensed-latin-700-normal.woff2",
  "/iconos/apple-touch-icon.png",
  "/iconos/favicon-48.png",
  "/iconos/favicon.svg",
  "/iconos/icon-192.png",
  "/iconos/icon-512.png",
  "/iconos/maskable-192.png",
  "/iconos/maskable-512.png",
  "/img/app-indicios-oscuro.webp"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('metaxtractor-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  let path = url.pathname;
  if (path.endsWith('/index.html')) path = path.slice(0, -10);
  if (path === '/app') path = '/app/';
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(path))
    .then(hit => hit || fetch(req).catch(() => caches.match(req.mode === 'navigate' ? '/' : path)).then(r => r || Response.error())));
});
