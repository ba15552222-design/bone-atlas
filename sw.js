/* Offline: the app itself is cached when the worker installs (a couple of megabytes),
   the 3D model and the other languages are cached the first time they load.
   After one visit the atlas opens with no network at all. */
const CACHE = 'bone-atlas-ar-v3';

const CORE = [
  './',
  './index.html',
  './atlas.html',
  './shell.css',
  './atlas.css',
  './bi.css',
  './bi.js',
  './language.js',
  './atlas.js',
  './three-bundle.js',
  './answers.js',
  './text.js',
  './progress.js',
  './sound.js',
  './data.js',
  './words.js',
  './lang/ar.json',
  './lang/en.json',
  './manifest.webmanifest',
  './LICENSE',
  './NOTICE.md',
  './licenses/three.js.txt',
  './favicon.svg',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
    // the 3D model is 5.6 MB: it is fetched once, quietly, after the page is up, so the install stays quick
    const c = await caches.open(CACHE);
    if (!(await c.match('./skeleton.glb'))) {
      try {
        const r = await fetch('./skeleton.glb', { cache: 'force-cache' });
        if (r && r.ok) await c.put('./skeleton.glb', r.clone());
      } catch (err) { /* offline already: the next visit takes it */ }
    }
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => {
          if (req.mode === 'navigate') return caches.match('./index.html');
          return new Response('', { status: 504, statusText: 'offline' });
        });
    })
  );
});
