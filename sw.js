/*
 * AgroMarket - Service Worker
 * PWA offline support with caching strategies
 */

const CACHE_NAME = 'agromarket-v1';
const STATIC_CACHE = 'agromarket-static-v1';
const DYNAMIC_CACHE = 'agromarket-dynamic-v1';

// Files to cache immediately
const STATIC_FILES = [
    '/marketplace/index.html',
    '/marketplace/login.html',
    '/marketplace/panel-productor.html',
    '/marketplace/panel-empresa.html',
    '/marketplace/estilos.css',
    '/marketplace/app.js',
    '/marketplace/manifest.json'
];

// Install event - cache static files
self.addEventListener('install', (event) => {
    console.log('[SW] Installing Service Worker...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('[SW] Caching static files');
                return cache.addAll(STATIC_FILES);
            })
            .then(() => self.skipWaiting())
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating Service Worker...');
    
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames
                        .filter(name => name !== STATIC_CACHE && name !== DYNAMIC_CACHE)
                        .map(name => caches.delete(name))
                );
            })
            .then(() => self.clients.claim())
    );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip cross-origin requests
    if (url.origin !== location.origin) {
        return;
    }

    // Cache-first strategy for static files
    if (STATIC_FILES.some(file => url.pathname.includes(file))) {
        event.respondWith(
            caches.match(request)
                .then(response => {
                    return response || fetch(request)
                        .then(fetchResponse => {
                            return caches.open(STATIC_CACHE)
                                .then(cache => {
                                    cache.put(request, fetchResponse.clone());
                                    return fetchResponse;
                                });
                        });
                })
                .catch(() => {
                    // Return offline page if available
                    return caches.match('/marketplace/index.html');
                })
        );
        return;
    }

    // Network-first strategy for API-like requests
    if (url.pathname.includes('/api/') || url.pathname.includes('/productos')) {
        event.respondWith(
            fetch(request)
                .then(response => {
                    // Clone the response
                    const responseClone = response.clone();
                    
                    // Cache the response
                    caches.open(DYNAMIC_CACHE)
                        .then(cache => {
                            cache.put(request, responseClone);
                        });
                    
                    return response;
                })
                .catch(() => {
                    // Fallback to cache
                    return caches.match(request)
                        .then(response => {
                            return response || new Response(
                                JSON.stringify({ offline: true, message: 'No hay conexión' }),
                                { 
                                    headers: { 'Content-Type': 'application/json' },
                                    status: 503
                                }
                            );
                        });
                })
        );
        return;
    }

    // Default: cache-first with network fallback
    event.respondWith(
        caches.match(request)
            .then(response => {
                if (response) {
                    return response;
                }
                
                return fetch(request)
                    .then(fetchResponse => {
                        return caches.open(DYNAMIC_CACHE)
                            .then(cache => {
                                // Only cache successful responses
                                if (fetchResponse.ok && request.method === 'GET') {
                                    cache.put(request, fetchResponse.clone());
                                }
                                return fetchResponse;
                            });
                    });
            })
            .catch(() => {
                // Return offline fallback
                if (request.destination === 'image') {
                    return caches.match('/marketplace/offline-image.png');
                }
                return new Response('Sin conexión', { status: 503 });
            })
    );
});

// Background sync for queued actions
self.addEventListener('sync', (event) => {
    console.log('[SW] Background sync:', event.tag);
    
    if (event.tag === 'sync-products') {
        event.waitUntil(
            syncProducts()
        );
    }
    
    if (event.tag === 'sync-messages') {
        event.waitUntil(
            syncMessages()
        );
    }
});

// Push notifications
self.addEventListener('push', (event) => {
    console.log('[SW] Push notification received');
    
    const data = event.data ? event.data.json() : {};
    const title = data.title || 'AgroMarket';
    const options = {
        body: data.body || 'Nueva notificación',
        icon: '/marketplace/icon-192.png',
        badge: '/marketplace/icon-96.png',
        vibrate: [200, 100, 200],
        data: data.url || '/marketplace/index.html'
    };
    
    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

// Notification click
self.addEventListener('notificationclick', (event) => {
    console.log('[SW] Notification clicked');
    
    event.notification.close();
    
    event.waitUntil(
        clients.openWindow(event.notification.data || '/marketplace/index.html')
    );
});

// Helper functions
async function syncProducts() {
    try {
        // Get queued product actions from IndexedDB
        const queuedActions = await getQueuedActions('products');
        
        // Process each action
        for (const action of queuedActions) {
            await fetch('/api/products', {
                method: action.method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(action.data)
            });
        }
        
        // Clear queue
        await clearQueue('products');
        
        console.log('[SW] Products synced successfully');
    } catch (error) {
        console.error('[SW] Error syncing products:', error);
        throw error;
    }
}

async function syncMessages() {
    try {
        // Get queued messages
        const queuedMessages = await getQueuedActions('messages');
        
        // Send each message
        for (const message of queuedMessages) {
            await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(message.data)
            });
        }
        
        // Clear queue
        await clearQueue('messages');
        
        console.log('[SW] Messages synced successfully');
    } catch (error) {
        console.error('[SW] Error syncing messages:', error);
        throw error;
    }
}

async function getQueuedActions(type) {
    // In real implementation, this would read from IndexedDB
    // For now, return empty array
    return [];
}

async function clearQueue(type) {
    // In real implementation, this would clear IndexedDB queue
    console.log(`[SW] Clearing ${type} queue`);
}

// Message handler for cache updates
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        event.waitUntil(
            caches.keys()
                .then(cacheNames => {
                    return Promise.all(
                        cacheNames.map(name => caches.delete(name))
                    );
                })
                .then(() => {
                    console.log('[SW] All caches cleared');
                    return self.clients.claim();
                })
        );
    }
});

console.log('[SW] Service Worker loaded');