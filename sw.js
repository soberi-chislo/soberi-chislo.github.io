const CACHE="slider-game-v2";
self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.add(new URL("./",self.registration.scope))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("slider-game-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
 const url=new URL(event.request.url);
 const scope=new URL(self.registration.scope);
 if(event.request.method!=="GET"||event.request.mode!=="navigate")return;
 if(url.origin!==scope.origin||(url.pathname!==scope.pathname&&url.pathname!==scope.pathname+"index.html"))return;
 event.respondWith((async()=>{
  const key=new URL("./",self.registration.scope).href;
  try{
   const response=await fetch(event.request);
   if(response.ok){const cache=await caches.open(CACHE);await cache.put(key,response.clone());}
   return response;
  }catch(e){
   const cached=await caches.open(CACHE).then(c=>c.match(key));
   if(cached)return cached;
   throw e;
  }
 })());
});
