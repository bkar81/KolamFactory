// Kolam Factory service worker. App files: cache first. Kolam data: network first, so new packs show up on the next open.
var VER = 'kf-1.1.0';
var ROOT = new URL('./', self.registration.scope).pathname;
var SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VER).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VER && k !== 'kf-data'; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.indexOf('/data/') >= 0) {
    e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); if (r.ok) caches.open('kf-data').then(function (c) { c.put(e.request, cp); }); return r; })
      .catch(function () { return caches.open('kf-data').then(function (c) { return c.match(e.request, { ignoreSearch: false }).then(function (m) { return m || c.match(e.request, { ignoreSearch: true }); }); }); }));
    return;
  }
  // only the app itself is kept for offline; other pages on the site (test, preview) go straight to the network
  if (e.request.mode === 'navigate' && u.pathname !== ROOT && u.pathname !== ROOT + 'index.html') return;
  if (u.pathname === ROOT || u.pathname === ROOT + 'index.html') {
    e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); if (r.ok) caches.open(VER).then(function (c) { c.put('index.html', cp); }); return r; })
      .catch(function () { return caches.match('index.html'); }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (m) {
    return m || fetch(e.request).then(function (r) { if (r.ok && (u.pathname.endsWith('/') || /\.(html|png|svg|webmanifest|js)$/.test(u.pathname))) { var cp = r.clone(); caches.open(VER).then(function (c) { c.put(e.request, cp); }); } return r; });
  }));
});
