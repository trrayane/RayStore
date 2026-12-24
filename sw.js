/* RayStore — Service Worker (PWA)
   Stratégies de cache :
   - Navigations (HTML) : réseau d'abord, secours sur la coquille mise en cache (hors ligne).
   - API publiques (products, soon, hero, settings) : réseau d'abord, secours cache.
   - Assets statiques (/p/, icônes, logo, polices) : stale-while-revalidate.
   - Mutations et appels authentifiés (Authorization) : jamais interceptés ni mis en cache. */

const VERSION = 'raystore-pwa-v104';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const API_CACHE = VERSION + '-api';

const SHELL_URL = '/';
const PRECACHE = [
  '/',
  '/favicon.png',
  '/logo.png',
  '/manifest.webmanifest',
  '/assets/fonts.css',
  '/assets/app.css',
  '/assets/app.js',
  '/p/icons/icon-192.png',
  '/p/icons/icon-512.png'
];

const PUBLIC_API = /^\/api\/(?:products|soon|hero|settings)(?:[/?]|$)/;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(PRECACHE.map(async (url) => {
      try {
        const res = await fetch(new Request(url, { cache: 'reload' }));
        if (res && res.ok) await cache.put(url, res.clone());
      } catch (e) { /* ressource indisponible : on continue */ }
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL_CACHE, RUNTIME_CACHE, API_CACHE]);
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => (keep.has(k) ? null : caches.delete(k))));
    try {
      if (self.registration.navigationPreload) await self.registration.navigationPreload.disable();
    } catch (e) { /* ignoré */ }
    await self.clients.claim();
  })());
});

function cacheable(res) {
  return res && (res.ok || res.type === 'opaque');
}

async function putSafe(cache, request, response) {
  try { await cache.put(request, response); } catch (e) { /* Vary:* ou 206 : on ignore */ }
}

function withTimeout(promise, ms) {
  if (!ms) return promise;
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); }
    );
  });
}

async function networkFirst(request, cacheName, timeoutMs) {
  const cache = await caches.open(cacheName);
  try {
    const res = await withTimeout(fetch(request), timeoutMs);
    if (cacheable(res)) await putSafe(cache, request, res.clone());
    return res;
  } catch (e) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw e;
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request).then((res) => {
    if (cacheable(res)) putSafe(cache, request, res.clone());
    return res;
  }).catch(() => null);
  return cached || (await network) || Response.error();
}

/* Assets versionnés (?v=...) : la copie en cache n'est servie que si c'est la
   même version (query comprise). Nouvelle version : réseau d'abord, sinon le
   site afficherait l'ancien design après une mise en ligne. L'ancienne copie
   (query ignorée) ne sert qu'en secours hors ligne. */
async function assetHandler(request) {
  const exact = await caches.match(request);
  if (exact) return exact;
  try {
    const res = await fetch(request);
    if (cacheable(res)) {
      caches.open(RUNTIME_CACHE).then((c) => putSafe(c, request, res.clone())).catch(() => {});
    }
    return res;
  } catch (e) {
    return (await caches.match(request, { ignoreSearch: true })) || Response.error();
  }
}

async function navigationHandler(event) {
  const request = event.request;
  const cache = await caches.open(SHELL_CACHE);
  try {
    const res = await fetch(request);
    if (res && res.ok) {
      try {
        const pathname = new URL(request.url).pathname;
        if (pathname === '/' || pathname === '') await putSafe(cache, SHELL_URL, res.clone());
      } catch (e) { /* ignoré */ }
    }
    return res;
  } catch (e) {
    const cached = (await cache.match(request)) || (await cache.match(SHELL_URL));
    if (cached) return cached;
    return new Response(
      '<!doctype html><meta charset="utf-8"><title>Hors ligne</title>' +
      '<div style="font-family:system-ui;padding:2rem;text-align:center">' +
      '<h1>Hors ligne</h1><p>Reconnectez-vous à Internet puis réessayez.</p></div>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith('/api/')) {
      if (req.headers.has('authorization') || !PUBLIC_API.test(url.pathname)) return;
      event.respondWith(networkFirst(req, API_CACHE, 10000));
      return;
    }
    if (url.pathname.startsWith('/assets/')) {
      event.respondWith(assetHandler(req));
      return;
    }
    if (req.mode === 'navigate') {
      event.respondWith(navigationHandler(event));
      return;
    }
    if (
      url.pathname.startsWith('/p/') ||
      url.pathname === '/favicon.png' ||
      url.pathname === '/logo.png' ||
      url.pathname === '/manifest.webmanifest'
    ) {
      event.respondWith(staleWhileRevalidate(req, RUNTIME_CACHE));
    }
    return;
  }

  if (/(^|\.)googleapis\.com$/.test(url.hostname) || /(^|\.)gstatic\.com$/.test(url.hostname)) {
    event.respondWith(staleWhileRevalidate(req, RUNTIME_CACHE));
  }
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
