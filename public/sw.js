/**
 * Kwasi Service Worker — Same-Origin Static Asset Cache
 * Caches permitted static assets for faster reloads on slower or school-managed
 * connections. Strictly bypasses live network probes and third-party domains.
 */

const CACHE_NAME = 'kwasi-static-v1';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './favicon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(PRECACHE_ASSETS).catch(() => {
          // Non-fatal: continue activation even if an asset cannot be cached
        })
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name !== CACHE_NAME)
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  // Only cache same-origin requests — never intercept or cache third-party domains
  if (url.origin !== self.location.origin) return;

  // Live network probes MUST bypass cache for accurate response-time measurements
  if (
    url.searchParams.has('_probe') ||
    url.searchParams.has('_conn') ||
    url.searchParams.has('_check') ||
    url.searchParams.has('_opt')
  ) {
    return;
  }

  // Navigation requests: network-first with cached shell fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached || caches.match('./')))
    );
    return;
  }

  // Same-origin static assets: stale-while-revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
