'use strict';
/* Keeps the whole reader on the device: the page, its fonts and all five books. Its scope is this folder, so it never
   touches the game's own worker one level up. The list and BUILD are written by story/tools/build_reader.py. */
// <files:begin>
const BUILD = '9d61028020cf';
const FILES = [
 "./",
 "app.js",
 "books/b1.json",
 "books/b2.json",
 "books/b3.json",
 "books/b4.json",
 "books/b5.json",
 "books/index.json",
 "fonts/alegreya-sans-latin-400-normal.woff2",
 "fonts/alegreya-sans-latin-500-normal.woff2",
 "fonts/alegreya-sans-latin-700-normal.woff2",
 "fonts/atkinson-hyperlegible-latin-400-italic.woff2",
 "fonts/atkinson-hyperlegible-latin-400-normal.woff2",
 "fonts/atkinson-hyperlegible-latin-700-italic.woff2",
 "fonts/atkinson-hyperlegible-latin-700-normal.woff2",
 "fonts/fonts.css",
 "fonts/goudy-bookletter-1911-latin-400-normal.woff2",
 "fonts/literata-latin-opsz-italic.woff2",
 "fonts/literata-latin-opsz-normal.woff2",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable-512.png",
 "manifest.webmanifest",
 "sand.js",
 "style.css"
];
// <files:end>
const CACHE = 'reader-' + BUILD;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(FILES.map(f => new Request(f, {cache:'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('reader-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/downloads/')) return;   // books to download always come fresh from the site
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, {ignoreSearch:true})).then(hit => hit || fetch(e.request)));
});
