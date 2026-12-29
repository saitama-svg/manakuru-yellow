const CACHE_NAME = 'manakuru-yellow-v213.3-performance';
const APP_SHELL = [
  './',
  './index.html',
  './device212.css',
  './polish213.css',
  './home205.js',
  './focus206.js',
  './focus206.css',
  './review209.css',
  './review209.js',
  './home205.css',
  './home-study205.webp',
  './star-link.html',
  './registration-tools.js',
  './settings-navigation.js',
  './settings-navigation.css',
  './study-compact.css',
  './layout-v200.1.css',
  './nav-finder.css',
  './nav-finder.js',
  './game-hub.js',
  './game-seasons.js',
  './game-shop-art.js',
  './game-shop-scenes.js',
  './shop-scenes-0.webp',
  './shop-scenes-1.webp',
  './game-shop.js',
  './game-shop.css',
  './game-missions.js',
  './game-missions.css',
  './game-stars.js',
  './game-catalog.js',
  './game-achievements.js',
  './game-profile.js',
  './public-profile.js',
  './social199.js',
  './qrcode-generator.js',
  './friends198.css',
  './game-landscapes.webp',
  './game-hub.css',
  './game-observatory.webp',
  './progression.js',
  './wallet.js',
  './progression.css',
  './study-trends.js',
  './study-trends.css',
  './account-auth.css',
  './community-polish.css',
  './account-auth.js',
  './supabase-config.js',
  './mobile-ui.css',
  './mobile-ui.js',
  './manifest.webmanifest',
  './shared-sets.json',
  './shared-library.js',
  './creator-community.js',
  './battle.js',
  './battle.css',
  './announcements.css',
  './announcements.js',
  './announcements.json',
  './announcements-featured.json',
  './manatan-official-data.js',
  './manatan-prepositions-data.js',
  './manatan-prepositions-23-data.js',
  './manatan-prepositions-45-data.js',
  './manatan-idioms-series-data.js',
  './manakuru-geography-official-data.js',
  './manakuru-history-official-data.js',
  './manatan-official.css',
  './manatan-vocab-highschool-basic-001-100.json',
  './manatan-vocab-highschool-basic-101-200.json',
  './manatan-vocab-university-standard-201-300.json',
  './manatan-vocab-university-application-301-400.json',
  './manatan-vocab-university-advanced-401-500.json',
  './trigonometry-course.html',
  './probability-course.html',
  './middle-math-advanced-course.html',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon-180.png',
  './favicon-32.png',
  './favicon-48.png',
  './favicon.ico'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('manakuru-yellow-') && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, response.clone());
        }
        return response;
      } catch (_error) {
        return (await caches.match(request)) || (await caches.match('./')) || (await caches.match('./index.html')) || new Response('オフラインです。インターネット接続後にもう一度開いてください。', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  if (APP_SHELL.some(path => new URL(path, self.registration.scope).href === url.href)) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, response.clone());
        }
        return response;
      } catch (_error) {
        return (await caches.match(request)) || new Response('', { status: 504 });
      }
    })());
  }
});
