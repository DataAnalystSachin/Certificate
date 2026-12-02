var CACHE_NAME = 'xlb-pwa-v2';
var SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon.svg'];
self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(CACHE_NAME).then(function(c) { return c.addAll(SHELL); }));
  self.skipWaiting();
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.filter(function(k) { return k !== CACHE_NAME; }).map(function(k) { return caches.delete(k); }));
  }).then(function() { return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.slice(-9) === 'data.json') {
    e.respondWith(fetch(e.request).then(function(r) {
      var copy = r.clone();
      caches.open(CACHE_NAME).then(function(c) { c.put('./data.json', copy); });
      return r;
    }).catch(function() { return caches.match('./data.json'); }));
    return;
  }
  e.respondWith(fetch(e.request).then(function(r) {
    var copy = r.clone();
    caches.open(CACHE_NAME).then(function(c) { c.put(e.request, copy); });
    return r;
  }).catch(function() { return caches.match(e.request); }));
});