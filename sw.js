// Cangkang aplikasi: buka tanpa sinyal. Data tidak pernah disimpan di sini (itu urusan localStorage di aplikasi).
const V = 'duit-7447ebde', SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const own = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if ((!own && !font) || u.pathname.endsWith('/sw.js') || u.pathname.includes('/demo/')) return;
  // Penanda waktu di alamat: server GitHub menahan salinan lama sampai 10 menit, alamat baru selalu mendapat isi terbaru.
  // Halaman: ambil yang terbaru bila ada sinyal, kalau tidak pakai salinan di HP. Font: salinan dulu.
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: own });
    if (font && hit) return hit;
    try { const n = await (r.mode === 'navigate' ? fetch(u.origin + u.pathname + '?t=' + Date.now(), { cache: 'no-store' }) : fetch(r, own ? { cache: 'no-cache' } : undefined)); if (n.ok || n.type === 'opaque') c.put(own ? new Request(u.pathname === '/' || u.pathname.endsWith('/') ? './' : r) : r, n.clone()); return n; }
    catch (err) { if (hit) return hit; if (r.mode === 'navigate') return c.match('index.html'); throw err; }
  }));
});
