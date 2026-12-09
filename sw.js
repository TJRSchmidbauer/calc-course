const CACHE="gridcraft-course-v6-tks-layout";
self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith("gridcraft-course-")&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=="GET"||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope)||req.headers.has("range"))return;
 const immutable=/\/editor\/[^/]+\/(?:[^/]+-[a-f0-9]{10,}[^/]*\.(?:wasm|js)|snippets\/.*\.js)$/.test(u.pathname);
 event.respondWith((async()=>{
 const cache=await caches.open(CACHE);
 if(immutable){const hit=await cache.match(req);if(hit)return hit;}
 try{const response=await fetch(req);if(response.ok&&response.status===200){try{await cache.put(req,response.clone());}catch(_){}}return response;}
 catch(error){const hit=await cache.match(req);if(hit)return hit;throw error;}
 })());
});