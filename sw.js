/* sw.js — hanya menyimpan aset tampilan. Data dari server tidak pernah disimpan. Naikkan VERSI setiap rilis. */
const VERSI = 'amalku-1.5.1', ASET = ['./', 'index.html', 'manifest.json', 'img/ikon.svg', 'css/style.css', 'js/config.js', 'js/api.js', 'js/ui.js', 'js/siswa.js', 'js/guru.js', 'js/admin.js', 'js/app.js'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSI).then((c) => c.addAll(ASET.map((x) => new Request(x, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('amalku-') && x !== VERSI).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.search.includes('sso_kode')) return;
  /* Tampil dari simpanan, lalu diperbarui di latar */
  e.respondWith(caches.open(VERSI).then(async (c) => { const ada = await c.match(e.request, { ignoreSearch: true }), baru = fetch(e.request).then((r) => { if (r.ok) c.put(e.request.url.split('?')[0], r.clone()); return r; }); if (ada) { baru.catch(() => { }); return ada; } return baru; }));
});
