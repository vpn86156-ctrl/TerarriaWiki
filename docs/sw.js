const CACHE_NAME = 'noch-7fde9712321d';
const BASE = '/TerarriaWiki/';
const PRECACHE_ASSETS = [
  "/TerarriaWiki/",
  "/TerarriaWiki/assets/index-DFCSmZIx.js",
  "/TerarriaWiki/assets/index-DOe70boJ.css",
  "/TerarriaWiki/assets/manrope-cyrillic-wght-normal-Dvxsihut.woff2",
  "/TerarriaWiki/assets/manrope-greek-wght-normal-DL7QRZyv.woff2",
  "/TerarriaWiki/assets/manrope-latin-ext-wght-normal-Ch3YOpNY.woff2",
  "/TerarriaWiki/assets/manrope-latin-wght-normal-DHIcAJRg.woff2",
  "/TerarriaWiki/assets/manrope-vietnamese-wght-normal-usUDDRr7.woff2",
  "/TerarriaWiki/favicon.svg",
  "/TerarriaWiki/icons/apple-touch-icon.png",
  "/TerarriaWiki/icons/icon-192.png",
  "/TerarriaWiki/icons/icon-512.png",
  "/TerarriaWiki/icons/maskable-512.png",
  "/TerarriaWiki/index.html",
  "/TerarriaWiki/manifest.webmanifest"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith('noch-') && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch {
        return (await caches.match(`${BASE}index.html`)) || (await caches.match(BASE));
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
