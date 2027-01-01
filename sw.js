const CACHE_NAME = 'german-trainer-v41';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=41',
  './manifest.webmanifest',
  './vendor/react.min.js',
  './vendor/react-dom.min.js',
  './vendor/htm.min.js',
  './vendor/tailwind.min.js',
  './data/initialData.js?v=41',
  './src/i18n.js?v=41',
  './src/icons.js?v=41',
  './src/storage.js?v=41',
  './src/sheetSync.js?v=41',
  './src/mistakeBank.js?v=41',
  './src/progressTracker.js?v=41',
  './src/verbConjugator.js?v=41',
  './src/translator.js?v=41',
  './src/germanAutoFill.js?v=41',
  './src/videoStudio.js?v=41',
  './src/useStickyHeader.js?v=41',
  './src/App.js?v=41',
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
    url.hostname.includes('mymemory.translated.net') ||
    url.hostname.includes('noembed.com') ||
    url.hostname.includes('youtube.com') ||
    url.hostname.includes('ytimg.com') ||
    url.hostname.includes('instagram.com') ||
    url.hostname.includes('cdninstagram.com') ||
    url.hostname.includes('facebook.com') ||
    url.hostname.includes('fbcdn.net') ||
    url.hostname.includes('tiktok.com') ||
    url.hostname.includes('wiktionary.org')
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
