const PREFIX='agativ-electrocalc-';
const CACHE=PREFIX+'v1.2.3';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith(PREFIX)&&key!==CACHE) await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 const root=new URL('./',self.registration.scope),index=new URL('./index.html',root);
 if(request.mode==='navigate' && [root.pathname,index.pathname].includes(url.pathname)){
   event.respondWith(fetch(request).catch(async()=>await (await caches.open(CACHE)).match(index.href)));
   return;
 }
 event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(request)||fetch(request)));
});
