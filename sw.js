/* guarda o app no aparelho: abre sem internet. a versão nova só entra se chegou inteira */
const V = 'rumo-16e78eb570', CASCA = ['./', 'app.bin', 'icone-180.png', 'fontes/overpass.woff2', 'fontes/figtree.woff2', 'fontes/unbounded.woff2', 'fontes/archivo.woff2'];
async function baixa() {
  const c = await caches.open(V);
  /* o ?versão pula a cópia velha que o servidor ainda possa ter guardada */
  await c.addAll(CASCA.map(u => new Request(`${u}?${V}`, {cache: 'reload'})));
  const partes = await Promise.all(['app.bin', './'].map(async u => (await c.match(u, {ignoreSearch: true})).arrayBuffer()));
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await new Blob(partes).arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('');
  if ('rumo-' + h.slice(0, 10) !== V) { await caches.delete(V); throw new Error('metade nova, metade velha'); }
}
self.addEventListener('install', e => e.waitUntil(baixa().then(() => self.skipWaiting())));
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
