const CACHE_NAME = 'heroic-counter-v19';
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
    './emblem.webp',
    './icon-192.png',
    './icon-512.png',
    './og-image.jpg',
    './qr-install.svg',
    './weapons/pm-blueprint.webp',
    './weapons/aks74u-blueprint.webp',
    './leaders/air-cherevashenko.webp',
    './leaders/air.webp',
    './leaders/assault.webp',
    './leaders/cinc.webp',
    './leaders/csm.webp',
    './leaders/cyber.webp',
    './leaders/dshv-tkachuk.webp',
    './leaders/dshv.webp',
    './leaders/gs-shevchenko.webp',
    './leaders/gs-sobko.webp',
    './leaders/gs.webp',
    './leaders/land.webp',
    './leaders/logistics.webp',
    './leaders/medical.webp',
    './leaders/mod-banik.webp',
    './leaders/mod-boiev.webp',
    './leaders/mod-halan.webp',
    './leaders/mod-hvozdiar.webp',
    './leaders/mod-moisiuk.webp',
    './leaders/mod-plachynta.webp',
    './leaders/mod-reva.webp',
    './leaders/mod-stetsiuk.webp',
    './leaders/mod-vyskub.webp',
    './leaders/mod.webp',
    './leaders/navy-shatalov.webp',
    './leaders/navy-sukharevskyi.webp',
    './leaders/navy-tarasov.webp',
    './leaders/navy.webp',
    './leaders/pm.webp',
    './leaders/president.webp',
    './leaders/sbs.webp',
    './leaders/support.webp',
    './leaders/tro-chudzhanovskyi.webp',
    './leaders/tro.webp'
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
                        if (response && response.ok && response.status === 200) {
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
                        if (response && response.ok && response.status === 200) {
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
