// オフラインでも開けるようにする。更新したら V の数字を上げる
const V = 'kanji-v18';
const FILES = ['./', 'index.html', 'kanji.js', 'strokes.js', 'ginga.js', 'pet.js', 'KleeOne.ttf', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  // 字体ファイルは大きいので、一度取ったら取り直さない。ほかはネット優先、つながらなければ保存分
  if (u.pathname.endsWith('.ttf')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
    return;
  }
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const cl = res.clone(); caches.open(V).then(c => c.put(e.request, cl)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
