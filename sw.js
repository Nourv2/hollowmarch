/* Each version is downloaded whole and used whole. Nothing is mixed: pages always come from one cache. */
const C = 'hollowmarch-1798890597', FILES = ["./", "app.js", "awake.mp4", "fonts/alegreya-sans-latin-400-normal.woff2", "fonts/alegreya-sans-latin-500-normal.woff2", "fonts/alegreya-sans-latin-700-normal.woff2", "fonts/jersey-10-latin-400-normal.woff2", "hollowmarch.css", "hollowmarch.js", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.json", "march.css", "march.js", "menu/hm-band.png", "menu/hm-logo.png", "menu/hm-scene.png", "menu/lm-band.png", "menu/lm-logo.png", "menu/lm-scene.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('message', e => { if (e.data === 'use-new-version') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('hollowmarch-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(h => h || fetch(e.request)));
});
