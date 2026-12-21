/* OSPS53 — service worker
   Bump CACHE_VERSION whenever you change index.html (or any cached asset)
   so returning users get the update instead of a stale copy. */
const CACHE_VERSION = 'osps53-v3';

const ASSETS = [
  './',
  './index.html',
  './usability-osps53.b64',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

// Precache the app shell on install.
// Each file is cached individually and failures are ignored, so a single
// missing/renamed asset can never break the whole install (and offline still works).
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      Promise.all(
        ASSETS.map((url) =>
          cache.add(url).catch((e) => console.warn('Skipped caching', url, e))
        )
      )
    )
  );
  self.skipWaiting();
});

// Drop old caches when a new version activates.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Cache-first: everything the app needs is precached, so this is instant + offline.
// Falls back to the network for anything not cached; offline navigations get the app shell.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).catch(() =>
        event.request.mode === 'navigate' ? caches.match('./index.html') : undefined
      );
    })
  );
});
