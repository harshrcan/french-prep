/* Service worker: offline app shell. Progress lives in localStorage / Supabase and is never touched here. */
const VERSION = 'fr-v9';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './css/style.css?v=9',
  './css/magic.css?v=9',
  './js/data/verbs.js?v=9',
  './js/data/lessons1.js?v=9',
  './js/data/lessons2.js?v=9',
  './js/data/lessons3.js?v=9',
  './js/data/stories.js?v=9',
  './js/data/vocab.js?v=9',
  './js/data/writing.js?v=9',
  './js/data/speaking1.js?v=9',
  './js/data/speaking2.js?v=9',
  './js/data/words50.js?v=9',
  './js/data/expressions.js?v=9',
  './js/data/fiction.js?v=9',
  './js/data/verb50.js?v=9',
  './js/verbs2.js?v=9',
  './js/core.js?v=9',
  './js/engine.js?v=9',
  './js/magic.js?v=9',
  './js/characters.js?v=9',
  './js/pages.js?v=9',
  './js/pwa.js?v=9',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;                       // chat, cloud save: always live
  if (url.hostname.endsWith('supabase.co')) return;
  if (req.mode === 'navigate') {                          // pages: network first so updates arrive, cache when offline
    e.respondWith(fetch(req).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put('./index.html', copy)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  const sameOrFont = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrFont) return;
  e.respondWith(caches.match(req).then((hit) => {       // assets: cached copy instantly, refresh in the background
    const net = fetch(req).then((r) => { if (r && (r.ok || r.type === 'opaque')) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
