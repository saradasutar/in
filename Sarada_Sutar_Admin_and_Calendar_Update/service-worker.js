'use strict';
const CACHE_NAME='india-tools-v2.4.5';
const APP_SHELL=['./','./index.html','./dashboard.css?v=2.4','./dashboard.js?v=2.6','./tool-core.js?v=0.8','./leave-window.js?v=2.1','./central-government-holidays.ics','./govt-calendar.html','./govt-calendar.css?v=2.3','./govt-calendar.js?v=2.2','./holiday-reference.json','./blog/','./blog/blog.css?v=3','./blog/blog-ui.js?v=3','./blog/blog.js?v=3','./blog/cubbon-park.webp','./favicon.svg?v=2.3','./manifest.webmanifest?v=2.3','./dashboard-features.css?v=2', './calendar-editions.js?v=1', './dashboard-features.js?v=1', './calendar-editions.json', './office-templates.html', './office-templates.js?v=1', './calendar-feeds/karnataka.ics', './calendar-feeds/delhi.ics', './calendar-feeds/karnataka-2026.ics', './calendar-feeds/karnataka-2027.ics', './calendar-feeds/delhi-2026.ics', './calendar-feeds/delhi-2027.ics','./calendar-display.js?v=1','./notice-board.json','./CENTRAL-GOVT-CALCULATOR-NOTES.md'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('india-tools-')&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 // Read deployment configuration from the network on every page load.
 if(new URL(request.url).pathname===new URL('india-config.json',self.registration.scope).pathname)return;
 if(request.mode==='navigate'){
  event.respondWith(fetch(request).then(response=>{const copy=response.clone();response.ok&&caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));return response;}).catch(()=>caches.match(request).then(hit=>hit||caches.match('./index.html'))));
  return;
 }
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}return response;})));
});
