const CACHE_NAME = 'german-trainer-v28';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=28',
  './manifest.webmanifest',
  './vendor/react.min.js',
  './vendor/react-dom.min.js',
  './vendor/htm.min.js',
  './vendor/tailwind.min.js',
  './data/initialData.js?v=28',
  './src/icons.js?v=28',
  './src/storage.js?v=28',
  './src/sheetSync.js?v=28',
  './src/mistakeBank.js?v=28',
  './src/progressTracker.js?v=28',
  './src/verbConjugator.js?v=28',
  './src/translator.js?v=28',
  './src/useStickyHeader.js?v=28',
  './src/App.js?v=28',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Never intercept live Google Sheets or Apps Script requests — always go straight to network
  const url = new URL(event.request.url);
  if (
    url.hostname.includes('google.com') ||
    url.hostname.includes('googleusercontent.com') ||
    url.hostname.includes('mymemory.translated.net')
  ) {
    return;
  }

  // Network-first bypassing stale HTTP cache when online, falling back to SW cache offline
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
