const CACHE_NAME = 'cacao-express-v2';
const APP_SHELL = [
  './',
  './index.html',
  './supabase-config.js',
  './site.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
];
const EXTERNAL_ASSETS = [
  { url: 'https://cdn.tailwindcss.com', mode: 'no-cors' },
  {
    url: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap',
    mode: 'no-cors',
  },
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);

    await Promise.all(EXTERNAL_ASSETS.map(async ({ url, mode }) => {
      const request = new Request(url, { mode });
      try {
        const response = await fetch(request);
        if (response.ok || response.type === 'opaque') {
          await cache.put(request, response);
        }
      } catch (error) {
        console.warn('Ressource externe non mise en cache :', url, error);
      }
    }));

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter((name) => name.startsWith('cacao-express-') && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isAppAsset = url.origin === self.location.origin;
  const isExternalAsset = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com']
    .includes(url.hostname);
  if (!isAppAsset && !isExternalAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (url.pathname.endsWith('/supabase-config.js')) {
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch (error) {
        const cachedConfig = await cache.match(request);
        if (cachedConfig) return cachedConfig;
        throw error;
      }
    }

    const cachedResponse = await cache.match(request);
    if (cachedResponse) return cachedResponse;

    try {
      const response = await fetch(request);
      if (response.ok || response.type === 'opaque') {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      if (request.mode === 'navigate') {
        const indexUrl = new URL('./index.html', self.registration.scope);
        const cachedIndex = await cache.match(indexUrl.href);
        if (cachedIndex) return cachedIndex;
      }
      throw error;
    }
  })());
});
