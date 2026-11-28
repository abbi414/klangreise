/* Klangreise – offline: App-Dateien im Cache, Google-Fonts beim ersten Laden mitnehmen. Version ed771e3e0d */
const C = 'klangreise-ed771e3e0d', ASSETS = ["./", "index.html", "reise.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "epen/api.js", "reise/ansicht.js", "reise/baukasten.js", "reise/engine.js", "reise/gedaechtnis.js", "reise/glossar.js", "reise/lektionen.js", "reise/piano.js", "reise/spiele.js", "reise/stile.js", "reise/stuecke.js", "reise/technik.js", "reise/theorie.js", "reise/trainer.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.origin === location.origin && /\/(midi|reise\/daten)/.test(u.pathname)) return;
  // erst Netz (aktuelle Version), sonst Cache – so läuft die App auch offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok && (u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
