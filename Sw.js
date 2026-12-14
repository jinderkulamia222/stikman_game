// Service worker for Stick Archers: 300 Missions
// Version badlo (v1 -> v2) jab bhi game update karo, taaki purana cache hat jaye.
const CACHE = 'stick-archers-v1';

const CORE = [
  './',
  './index.html',
  './Manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Install: core files cache karo (agar koi file missing ho to baaki phir bhi cache hongi)
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(CORE.map((url) => cache.add(url).catch(() => {})))
    ).then(() => self.skipWaiting())
  );
});

// Activate: purane cache delete karo
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Fetch: pehle cache, nahi mila to network, phir use cache mein save karo
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;

      return fetch(req)
        .then((res) => {
          // Sirf sahi (200) responses cache karo (audio range requests 206 skip hoti hain)
          if (res && res.status === 200 && (res.type === 'basic' || res.type === 'cors')) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => {
          // Offline aur page request ho to game ka main page dikhao
          if (req.mode === 'navigate') return caches.match('./index.html');
        });
    })
  );
});
    
