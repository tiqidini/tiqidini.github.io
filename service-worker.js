const CACHE_NAME = 'heroic-counter-v2';
const urlsToCache = [
    './',
    './index.html',
    './styles.css',
    './holidays.js',
    './app.js',
    './manifest.json',
    './1.png'
];

self.addEventListener('install', function (event) {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(function (cache) {
            return cache.addAll(urlsToCache);
        })
    );
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (cacheNames) {
            return Promise.all(
                cacheNames.map(function (cacheName) {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(function () {
            return self.clients.claim();
        })
    );
});

self.addEventListener('fetch', function (event) {
    if (event.request.method !== 'GET') return;

    const requestUrl = new URL(event.request.url);
    if (requestUrl.origin !== self.location.origin) {
        return;
    }

    // Network-first для локальних ресурсів, з fallback на кеш для офлайн-режиму
    event.respondWith(
        fetch(event.request)
            .then(function (response) {
                if (response && response.status === 200 && response.type === 'basic') {
                    const responseToCache = response.clone();
                    caches.open(CACHE_NAME).then(function (cache) {
                        cache.put(event.request, responseToCache);
                    });
                }
                return response;
            })
            .catch(function () {
                return caches.match(event.request);
            })
    );
});

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'UPDATE_ICON') {
        if (self.registration && typeof self.registration.getManifest === 'function') {
            self.registration.getManifest().then(manifest => {
                if (!manifest) return;
                manifest.icons = [{
                    src: event.data.iconUrl,
                    sizes: '192x192 512x512',
                    type: 'image/png'
                }];
                if (typeof self.registration.updateManifest === 'function') {
                    self.registration.updateManifest(manifest);
                }
            }).catch(() => {});
        }
    }
});
