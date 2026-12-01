const CACHE_NAME = 'heroic-counter-v7';
const FONT_CACHE_NAME = 'heroic-fonts-v1';
const urlsToCache = [
    './',
    './index.html',
    './styles.css',
    './holidays.js',
    './handbook-data.js',
    './weapon-svg.js',
    './handbook.js',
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
                    if (cacheName !== CACHE_NAME && cacheName !== FONT_CACHE_NAME) {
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

    // Кешування веб-шрифтів Google Fonts для читабельності офлайн
    if (requestUrl.origin === 'https://fonts.gstatic.com') {
        event.respondWith(
            caches.open(FONT_CACHE_NAME).then(function (cache) {
                return cache.match(event.request).then(function (cached) {
                    if (cached) return cached;
                    return fetch(event.request).then(function (response) {
                        if (response && (response.status === 200 || response.type === 'opaque')) {
                            cache.put(event.request, response.clone());
                        }
                        return response;
                    });
                });
            })
        );
        return;
    }

    if (requestUrl.origin === 'https://fonts.googleapis.com') {
        event.respondWith(
            caches.open(FONT_CACHE_NAME).then(function (cache) {
                return fetch(event.request)
                    .then(function (response) {
                        if (response && (response.status === 200 || response.type === 'opaque')) {
                            cache.put(event.request, response.clone());
                        }
                        return response;
                    })
                    .catch(function () {
                        return cache.match(event.request);
                    });
            })
        );
        return;
    }

    if (requestUrl.origin !== self.location.origin) {
        return;
    }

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
