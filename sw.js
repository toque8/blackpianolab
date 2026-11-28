var CACHE = 'bpl-shell-10';
var SHELL = ['./', './index.html', './styles.css', './app.js', './manifest.json', './favicon.svg', './icon-192.png', './icon-512.png'];
var EXTRA = ['./mp3-encoder.js'];
self.addEventListener('install', function (e) {
e.waitUntil(
caches.open(CACHE).then(function (c) {
return Promise.all(SHELL.concat(EXTRA).map(function (u) {
return fetch(u, { cache: 'reload' }).then(function (r) { if (r && r.ok) return c.put(u, r); }).catch(function () {});
}));
}).then(function () { return self.skipWaiting(); })
);
});
self.addEventListener('activate', function (e) {
e.waitUntil(
caches.keys().then(function (keys) {
return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf('bpl-') === 0; }).map(function (k) { return caches.delete(k); }));
}).then(function () { return self.clients.claim(); })
);
});
self.addEventListener('fetch', function (e) {
var req = e.request;
if (req.method !== 'GET') return;
var url;
try { url = new URL(req.url); } catch (err) { return; }
if (url.origin !== self.location.origin) return;
e.respondWith(
fetch(req).then(function (res) {
if (res && res.ok) {
var copy = res.clone();
caches.open(CACHE).then(function (c) { c.put(req, copy); });
}
return res;
}).catch(function () {
return caches.match(req).then(function (hit) {
return hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error());
});
})
);
});