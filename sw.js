/* guarda o app no aparelho: abre sem internet, e a versão nova entra na próxima abertura */
const V = 'rumo-80d038101e', CASCA = ['./', 'app.bin', 'icone-180.png', 'fontes/overpass.woff2', 'fontes/figtree.woff2', 'fontes/unbounded.woff2', 'fontes/archivo.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CASCA.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('rumo-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const foto = id => new Promise(ok => {
  const r = indexedDB.open('rumo', 1), nada = () => ok(new Response('', {status: 404}));
  r.onerror = nada;
  r.onupgradeneeded = () => r.result.createObjectStore('fotos');
  r.onsuccess = () => { const q = r.result.transaction('fotos').objectStore('fotos').get(id); q.onerror = nada; q.onsuccess = () => q.result ? ok(new Response(q.result.b, {headers: {'Content-Type': q.result.t || 'image/jpeg'}})) : nada(); };
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  if (u.pathname.startsWith('/_blob/')) return e.respondWith(foto(decodeURIComponent(u.pathname.slice(7))));
  if (!u.href.startsWith(registration.scope)) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
