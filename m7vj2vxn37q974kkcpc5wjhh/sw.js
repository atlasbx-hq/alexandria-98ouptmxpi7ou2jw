const CACHE_PREFIX = "alexandria-phone-m7vj2vxn37q974kkcpc5wjhh-";
const CACHE_NAME = CACHE_PREFIX + "4e66e2de13ec0ff7";
const SCOPE = new URL(self.registration.scope);
const ASSETS = [
  "./",
  "./apple-touch-icon.png",
  "./brain_map.html",
  "./icon-192.png",
  "./icon-512.png",
  "./index.html",
  "./librarian.js",
  "./librarian_index.json",
  "./manifest.webmanifest"
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll(ASSETS.map(a => new Request(new URL(a, SCOPE), {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  // Other GitHub Pages apps share this origin; remove only this app's old caches.
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME)
      .map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req, {ignoreSearch: true});
    if (cached) return cached;
    try {
      const resp = await fetch(req);
      if (resp && resp.status === 200 && resp.type === 'basic') await cache.put(req, resp.clone());
      return resp;
    } catch (err) {
      if (req.mode === 'navigate') {
        const fallback = await cache.match(new URL('./index.html', SCOPE).href);
        if (fallback) return fallback;
      }
      throw err;
    }
  })());
});
