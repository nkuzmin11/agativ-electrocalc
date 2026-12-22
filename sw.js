const PREFIX='agativ-electrocalc-';
const CACHE=PREFIX+'v1.5.0';
const FILES=['./','./index.html','./bypass.js?v=150','./angle.js?v=150','./manifest.json','./manifest-pl.json','./manifest-en.json','./manifest-ru.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith(PREFIX)&&key!==CACHE) await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 const root=new URL('./',self.registration.scope),index=new URL('./index.html',root);
 if(request.mode==='navigate' && [root.pathname,index.pathname].includes(url.pathname)){
   event.respondWith((async()=>{
     const cache=await caches.open(CACHE);
     const offline=async()=>await cache.match(index.href)||await cache.match(root.href)||Response.error();
     if(!self.navigator.onLine)return offline();
     try{const response=await fetch(request);return response.status>=500?offline():response;}
     catch{return offline();}
   })());
   return;
 }
 event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(request)||fetch(request)));
});
