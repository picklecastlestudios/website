// Permit Dash offline cache. The game is one page; after the first visit it is served from the phone.
const CACHE = 'permit-dash-7a88728764bf';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'snd/combo.mp3', 'snd/go.mp3', 'snd/lose.mp3', 'snd/medal.mp3', 'snd/right.mp3', 'snd/tap.mp3', 'snd/tick.mp3', 'snd/win.mp3', 'snd/wrong.mp3'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.indexOf('permit-dash-') === 0 && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Phones ask for sound files in byte ranges; answer those from the cached copy with a proper partial response.
function ranged(req, res) {
  const m = /bytes=([0-9]+)-([0-9]*)/.exec(req.headers.get('range') || '');
  if (!m || !res) return res;
  return res.arrayBuffer().then((buf) => {
    const start = Number(m[1]), end = m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
    return new Response(buf.slice(start, end + 1), { status: 206, headers: {
      'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + start + '-' + end + '/' + buf.byteLength, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
  });
}
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true })
    .then((hit) => hit || (e.request.mode === 'navigate' ? caches.match('./') : null))
    .then((hit) => hit ? ranged(e.request, hit) : fetch(e.request)));
});
