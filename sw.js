/* FitPath offline support. Pages open from cache when there is no signal; everything refreshes in the background when online.
   Your data is never cached here: sign-in, sync (Supabase) and AI calls always go to the network. */
const CACHE = 'fitpath-v5';
const SHELL = ['./', 'index.html', 'app.js', 'data.js', 'engine.js', 'figures.js', 'muscles.js', 'cloud.js', 'config.js', 'pwa.js',
  'manifest.webmanifest', 'icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'privacy.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const CDN = /^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|images\.unsplash\.com)$/;

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const same = u.origin === location.origin;
  if (same && u.pathname.includes('/api/')) return;           // AI / account calls: network only
  if (!same && !CDN.test(u.hostname)) return;                  // Supabase and everything else: network only

  if (r.mode === 'navigate') {                                  // pages: fresh when online, cached copy offline
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put('index.html', c)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {           // files: instant from cache, refreshed in the background
    const hit = await c.match(r);
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
