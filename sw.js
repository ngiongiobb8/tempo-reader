// Tempo Reader service worker — keeps the app working offline.
// Bump VERSION whenever you upload a new index.html so phones pick it up.
const VERSION = 'v49-paper';
const SHELL = [
  './', 'index.html', 'words.js', 'jszip.min.js', 'supabase.js', 'config.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'fonts/newsreader-400.woff2', 'fonts/newsreader-500.woff2', 'fonts/newsreader-400-italic.woff2', 'fonts/newsreader-500-italic.woff2',
  'fonts/inter-400.woff2', 'fonts/inter-500.woff2', 'fonts/inter-600.woff2'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;     // cloud sync + Ask always go to the network
  const fresh = req.mode === 'navigate' || /(index\.html|config\.js)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (fresh) {   // network first, so updates show up; cached copy when offline
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
  } else {       // cache first for everything else
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const c = res.clone(); caches.open(VERSION).then(x => x.put(req, c)); return res; })));
  }
});
