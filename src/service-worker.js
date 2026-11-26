const { cacheName, paths } = self.APP_SHELL
const scope = self.registration.scope
const prefix = `living-room:${scope}:`
const cacheKey = `${prefix}${cacheName}`
const shell = new URL('./', scope).href
const assets = new Set(paths.map(path => new URL(path, scope).href))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheKey).then(cache => cache.addAll([...assets])))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheKey).map(key => caches.delete(key)),
  )).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.open(cacheKey)).match(shell)))
    return
  }
  if (assets.has(request.url)) {
    event.respondWith(caches.open(cacheKey).then(async cache => await cache.match(request) || fetch(request)))
  }
})
