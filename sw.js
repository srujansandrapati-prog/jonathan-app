/* ============================================================
   JONATHAN — OFFLINE SERVICE WORKER (v3.0)
   Strategy: Network-First for App Shell + Cache-First for CDN
   ============================================================ */
const CACHE_NAME = 'jonathan-shell-v3.0';
const CDN_CACHE_NAME = 'jonathan-cdn-v3.0';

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
  './routine.js?v=2.6',
  './tools.js?v=2.8',
  './alarms.js?v=2.9',
  './jonathan-intents.js',
  './jonathan-brain.js',
  './brain-bridge.js?v=3.0',
  './ai-worker.js?v=3.0'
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
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== CDN_CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Cache-first for pinned Transformers.js CDN module so ai-worker.js works 100% offline
  if (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('@huggingface/transformers')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CDN_CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Let data/*.json live-sync fetches bypass the shell cache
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
