const CACHE = 'shanghai-racer-v2-1';
const FILES = ['./', './index.html', './three.min.js', './world.js', './vehicles.js', './city_life.js', './zones.js', './night_market.js', './main.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));
