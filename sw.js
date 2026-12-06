/* Hors connexion : l'appli est servie depuis le cache, puis rafraîchie en arrière-plan.
   Les tuiles de carte déjà affichées sont gardées pour être revues sans réseau. */
const SHELL = 'japon-shell-v12';
const TILES = 'japon-tiles-v1';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'core.js', 'seed.js', 'seed-2026-12-06.js', 'seed-reorg-tokyo.js', 'seed-glaces.js', 'seed-quartiers.js', 'contract.js', 'manifest.webmanifest',
  'vendor/leaflet.js', 'vendor/leaflet.css', 'fonts/anton.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== TILES).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'tile.openstreetmap.org') {
    e.respondWith(caches.open(TILES).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') {
        c.put(req, res.clone());
        c.keys().then((keys) => { if (keys.length > 1500) keys.slice(0, 200).forEach((k) => c.delete(k)); });
      }
      return res;
    }).catch(() => Response.error()));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(caches.open(SHELL).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    /* Le réseau d'abord, pour que les mises à jour arrivent tout de suite ; le cache si le réseau manque ou traîne. */
    const net = fetch(req, { cache: 'no-cache' }).then((res) => { if (res.ok) c.put(req, res.clone()); return res; });
    if (!hit) return net;
    return Promise.race([net, new Promise((ok) => setTimeout(() => ok(hit), 2500))]).catch(() => hit);
  }));
});
