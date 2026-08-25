const CACHE_PREFIX = 'arrow-puzzle';
const CACHE_VERSION = '__BUILD_VERSION__';
const SHELL_CACHE = `${CACHE_PREFIX}-shell-${CACHE_VERSION}`;
const ASSET_CACHE = `${CACHE_PREFIX}-assets-${CACHE_VERSION}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}-runtime-${CACHE_VERSION}`;
const CURRENT_CACHES = new Set([SHELL_CACHE, ASSET_CACHE, RUNTIME_CACHE]);

const SHELL_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/fonts.css',
  '/fonts/outfit-400.ttf',
  '/fonts/outfit-500.ttf',
  '/fonts/outfit-600.ttf',
  '/fonts/outfit-700.ttf',
  '/fonts/outfit-800.ttf',
  '/fonts/outfit-900.ttf',
  '/fonts/plus-jakarta-sans-400.ttf',
  '/fonts/plus-jakarta-sans-500.ttf',
  '/fonts/plus-jakarta-sans-600.ttf',
  '/fonts/plus-jakarta-sans-700.ttf',
  '/fonts/plus-jakarta-sans-800.ttf',
  '/icons/icon-48.webp',
  '/icons/icon-72.webp',
  '/icons/icon-96.webp',
  '/icons/icon-128.webp',
  '/icons/icon-192.webp',
  '/icons/icon-256.webp',
  '/icons/icon-512.webp',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192.svg',
  '/icons/icon-512.svg',
  '/icons/icon-maskable.svg',
  '/gardens/village.jpg',
  '/gardens/jungle.jpg',
  '/gardens/mela.jpg',
  '/gardens/haveli.jpg',
  '/gardens/himalaya.jpg'
];

function isCacheable(response) {
  return Boolean(
    response &&
    response.ok &&
    (response.type === 'basic' || response.type === 'cors')
  );
}

async function fetchAndCache(cache, request, options) {
  const response = await fetch(request, options);
  if (isCacheable(response)) {
    await cache.put(request, response.clone());
  }
  return response;
}

async function precacheShell() {
  const shellCache = await caches.open(SHELL_CACHE);
  const assetCache = await caches.open(ASSET_CACHE);

  await Promise.allSettled(
    SHELL_URLS.map(async (url) => {
      const request = new Request(url, { cache: 'reload' });
      const response = await fetch(request);
      if (isCacheable(response)) {
        await shellCache.put(request, response);
      }
    })
  );

  try {
    const indexRequest = new Request('/index.html', { cache: 'reload' });
    const indexResponse = await fetch(indexRequest);
    if (!isCacheable(indexResponse)) return;

    const indexClone = indexResponse.clone();
    await shellCache.put('/index.html', indexClone.clone());
    await shellCache.put('/', indexClone);

    const html = await indexResponse.text();
    const discoveredAssets = Array.from(
      html.matchAll(/(?:src|href)=["']([^"']+)["']/g),
      (match) => match[1]
    )
      .map((path) => new URL(path, self.location.origin))
      .filter(
        (url) =>
          url.origin === self.location.origin &&
          url.pathname.startsWith('/assets/')
      );

    await Promise.allSettled(
      discoveredAssets.map(async (url) => {
        const request = new Request(url.href, { cache: 'reload' });
        await fetchAndCache(assetCache, request);
      })
    );
  } catch {
    // The individually cached shell URLs still provide the offline fallback.
  }
}

async function notifyClients(message) {
  const windowClients = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true
  });
  windowClients.forEach((client) => client.postMessage(message));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    precacheShell().then(() =>
      notifyClients({ type: 'SW_INSTALLED', version: CACHE_VERSION })
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter(
            (cacheName) =>
              cacheName.startsWith(`${CACHE_PREFIX}-`) &&
              !CURRENT_CACHES.has(cacheName)
          )
          .map((cacheName) => caches.delete(cacheName))
      );

      await self.clients.claim();
      await notifyClients({ type: 'SW_ACTIVATED', version: CACHE_VERSION });
    })()
  );
});

async function handleNavigation(request) {
  const shellCache = await caches.open(SHELL_CACHE);

  try {
    const response = await fetch(request);
    const contentType = response.headers.get('content-type') || '';

    if (isCacheable(response) && contentType.includes('text/html')) {
      await shellCache.put('/index.html', response.clone());
      await shellCache.put('/', response.clone());
    }

    return response;
  } catch {
    return (
      (await shellCache.match('/index.html')) ||
      (await shellCache.match('/')) ||
      new Response(
        '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Arrow Flow</title><body><h1>Arrow Flow is offline</h1><p>Reconnect once to finish preparing the game for offline play.</p></body></html>',
        {
          status: 503,
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        }
      )
    );
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cachedResponse = await caches.match(request);
  if (cachedResponse) return cachedResponse;
  return fetchAndCache(cache, request);
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cachedResponse = await caches.match(event.request);
  const networkResponse = fetchAndCache(cache, event.request).catch(() => null);

  if (cachedResponse) {
    event.waitUntil(networkResponse);
    return cachedResponse;
  }

  return (await networkResponse) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }

  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/fonts/') ||
    url.pathname === '/fonts.css'
  ) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (
    url.pathname.startsWith('/gardens/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(staleWhileRevalidate(event));
  }
});

self.addEventListener('message', (event) => {
  const message = event.data || {};

  if (message.type === 'SKIP_WAITING') {
    event.waitUntil(self.skipWaiting());
    return;
  }

  if (message.type === 'GET_VERSION') {
    const response = { type: 'SW_VERSION', version: CACHE_VERSION };
    if (event.ports && event.ports[0]) {
      event.ports[0].postMessage(response);
    } else if (event.source) {
      event.source.postMessage(response);
    }
  }
});
