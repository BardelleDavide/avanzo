/* Fa funzionare l'app anche senza internet. Cambia VERSIONE quando modifichi i file. */
const VERSIONE = 'avanzo-3';
const FILE = ['./', 'index.html', 'stile.css', 'calcoli.js', 'scenari.js', 'sync.js', 'app.js', 'Avanzo-portatile.html', 'manifest.webmanifest',
  'fonts/titoli.woff2', 'fonts/testo.woff2', 'icone/icona.svg', 'icone/icona-180.png', 'icone/icona-192.png', 'icone/icona-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('avanzo-') && k !== VERSIONE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSIONE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
