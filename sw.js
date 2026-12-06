/* ============================================================
   JONATHAN — OFFLINE SERVICE WORKER (v2.9)
   Strategy: Network-First with Offline Cache Fallback
   ============================================================ */
const CACHE_NAME = 'jonathan-shell-v2.9';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './lang.js?v=2.6',
  './content-sync.js?v=2.9',
  './chat.js?v=2.9',
  './diary.js?v=1.3',
  './timer.js?v=1.4',
  './media.js?v=2.3',
  './word.js?v=2.6',
  './voice.js?v=2.7',
  './ai-worker.js?v=2.5',
  './routine.js?v=2.6',
  './tools.js?v=2.8',
  './alarms.js?v=2.9'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Let data/*.json live-sync fetches bypass the shell cache (content-sync.js caches them in IndexedDB/localStorage)
  if (url.pathname.includes('/data/') && url.pathname.endsWith('.json')) {
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === 'navigate') {
          return (await caches.match('./index.html')) || (await caches.match('./'));
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      })
  );
});
