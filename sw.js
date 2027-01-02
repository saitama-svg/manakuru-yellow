const CACHE_NAME = 'manakuru-yellow-v263';
const APP_SHELL = [
  './apple-touch-icon-180-v25611.png',
  './favicon-16-v25611.png',
  './favicon-32-v25611.png',
  './favicon-48-v25611.png',
  './favicon-v25611.ico',
  './icon-192-maskable-v25611.png',
  './icon-192-v25611.png',
  './icon-512-maskable-v25611.png',
  './icon-512-v25611.png',

  './',
  './index.html',
  './legal260.html',
  './core2581.css',
  './shared-filters2582.js', './form-links2582.js', './startup2582.js', './official-words2582.js', './official-prepositions2582.js', './official-preposition-extra2582.js', './official-idioms2582.js', './official-bulk2582.js',
  './device212.css',
  './mobile21315.css',
  './landscape21316.css',
  './writing21317.css',
  './writing21317.js',
  './design2362.css',
  './design2362.js',
  './course2362.css',
  './learning2363.css',
  './game2364.css',
  './settings2365.css',
  './device237.css',
  './guides254.css', './guides254.js',
  './tutorial238.css',
  './tutorial238.js',
  './guide239.css',
  './guide239.js',
  './polish242.css',
  './polish242.js',
  './journey244.css',
  './journey244.js',
  './apple-touch-icon-180-v237.png',
  './icon-192-v237.png',
  './icon-512-v237.png',
  './update2365.js',
  './course2363.css',
  './brand-wordmark.png',
  './brand-wordmark-dark.png',
  './brand-symbol.png',
  './favicon-16.png',
  './polish213.css',
  './accessibility2135.css',
  './library2139.css',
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
  './companion217.js',
  './companion217.css',
  './assets/companions/01/fleio-sm.webp',
  './assets/companions/01/fleio.webp',
  './assets/companions/01/lumidra-sm.webp',
  './assets/companions/01/lumidra.webp',
  './assets/companions/01/lunaris-sm.webp',
  './assets/companions/01/lunaris.webp',
  './assets/companions/01/nebula-sm.webp',
  './assets/companions/01/nebula.webp',
  './assets/companions/01/noc-sm.webp',
  './assets/companions/01/noc.webp',
  './assets/companions/01/steral-sm.webp',
  './assets/companions/01/steral.webp',
  './assets/companions/02/fleio-sm.webp',
  './assets/companions/02/fleio.webp',
  './assets/companions/02/lumidra-sm.webp',
  './assets/companions/02/lumidra.webp',
  './assets/companions/02/lunaris-sm.webp',
  './assets/companions/02/lunaris.webp',
  './assets/companions/02/nebula-sm.webp',
  './assets/companions/02/nebula.webp',
  './assets/companions/02/noc-sm.webp',
  './assets/companions/02/noc.webp',
  './assets/companions/02/steral-sm.webp',
  './assets/companions/02/steral.webp',
  './assets/companions/03/fleio-sm.webp',
  './assets/companions/03/fleio.webp',
  './assets/companions/03/lumidra-sm.webp',
  './assets/companions/03/lumidra.webp',
  './assets/companions/03/lunaris-sm.webp',
  './assets/companions/03/lunaris.webp',
  './assets/companions/03/nebula-sm.webp',
  './assets/companions/03/nebula.webp',
  './assets/companions/03/noc-sm.webp',
  './assets/companions/03/noc.webp',
  './assets/companions/03/steral-sm.webp',
  './assets/companions/03/steral.webp',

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
  './sync235.js',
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
  './courses223.js',
  './courses223.css',
  './course225.js',
  './course-editor2251.html',
  './course-editor2251.css',
  './course-editor2251.js',
  './course-media2252.js',
  './visual2282.js',
  './lesson2253.js',
  './official-catalog22802.js',
  './official22802.js',
  './renewal22804.js',
  './lesson2253.css',
  './bank226.js',
  './mastery226.js',
  './assessment226.js',
  './review227.js',
  './assessment226.css',
  './roadmap224.js',
  './roadmap224.css',
  './probability-course.html',
  './middle-math-advanced-course.html',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon-180.png',
  './favicon-32.png',
  './favicon-48.png',
  './favicon.ico'
];

// Large decorative images are cached when first requested, not during installation.
const ON_DEMAND = new Set(['./assets/companions/02/fleio.webp', './assets/companions/02/lumidra.webp', './assets/companions/02/lunaris.webp', './assets/companions/02/nebula.webp', './assets/companions/02/noc.webp', './assets/companions/02/steral.webp', './assets/companions/03/fleio.webp', './assets/companions/03/lumidra.webp', './assets/companions/03/lunaris.webp', './assets/companions/03/nebula.webp', './assets/companions/03/noc.webp', './assets/companions/03/steral.webp', './shop-scenes-0.webp', './shop-scenes-1.webp']);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const essential = new Set(['./','./index.html','./sync235.js','./account-auth.js',
      './focus206.css','./focus206.js','./writing21317.js','./writing21317.css',
  './legal260.html','./core2581.css','./shared-filters2582.js', './form-links2582.js', './startup2582.js', './official-words2582.js', './official-prepositions2582.js', './official-preposition-extra2582.js', './official-idioms2582.js', './official-bulk2582.js','./design2362.css','./design2362.js','./settings2365.css','./device237.css','./update2365.js','./brand-symbol.png',
      './journey244.css','./journey244.js','./game-hub.js','./companion217.js','./game-observatory.webp',
      './tutorial238.css','./tutorial238.js','./guides254.css','./guides254.js','./learning2363.css','./home205.js','./home205.css']);
    await cache.addAll([...essential].map(path => new Request(new URL(path, self.registration.scope), { cache: 'reload' })));
    await Promise.allSettled(APP_SHELL.filter(path => !essential.has(path) && !ON_DEMAND.has(path)).map(async path => {
      const request = new Request(new URL(path, self.registration.scope), { cache: 'reload' });
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response);
    }));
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

// Only cache known public app-shell files, never API or account requests.
const SHELL_URLS = new Set(APP_SHELL.map(path => new URL(path, self.registration.scope).href));
async function shellResponse(request, key, navigation) {
  const cache = await caches.open(CACHE_NAME);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(request, { signal: controller.signal, cache: 'no-store' });
    if (response.ok) {
      // A cache write failure must not hide a valid network response.
      try { await cache.put(key, response.clone()); } catch (_) {}
      return response;
    }
    if (response.status < 500 && response.status !== 408 && response.status !== 429) return response;
    return (await cache.match(key)) || response;
  } catch (_) {
    return (await cache.match(key)) || new Response(navigation ? 'オフラインです。接続後にもう一度開いてください。' : '', {
      status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  } finally { clearTimeout(timer); }
}
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('range')) return;
  const navigation = request.mode === 'navigate';
  // Ignore query strings only for known navigation pages, not assets or APIs.
  if (navigation) { url.search = ''; url.hash = ''; }
  const key = url.href;
  if (!SHELL_URLS.has(key)) return;
  event.respondWith(shellResponse(request, key, navigation));
});
