// Retire the previous dashboard worker so that old bookmarks reach the redirects.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('india-tools-')).map(name => caches.delete(name)));
    await self.registration.unregister();
  })());
});
