/* Spower V41 PWA shell. Public adviser intentionally has no worker or internal cache. */
const CACHE='spower-v80-backup-home-ambience-v84';
const SHELL=['./','./index.html','./v41-shell.css','./v41-shell.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;const url=new URL(event.request.url);if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).then(response=>response).catch(()=>caches.match('./index.html')));return}if(url.origin===location.origin||/cdnjs|gstatic|jsdelivr|unpkg|puter/.test(url.host)){event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(response.ok&&response.type!=='opaque')caches.open(CACHE).then(cache=>cache.put(event.request,response.clone()));return response})))}});
