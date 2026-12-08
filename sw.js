const CACHE="hydra-logic-v2.7.0";
const ASSETS=["./","./index.html","./styles.css","./src/engine.js","./src/levels.js","./src/app.js","./manifest.json","./assets/hydra-icon.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("hydra-logic-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Seit V2.5.1: Network-first für alle gleich-originären GET-Anfragen, Cache nur als Offline-Rückfall.
// So können nie Dateien verschiedener Versionen gemischt werden.
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;
 const url=new URL(event.request.url);
 if(url.origin!==location.origin)return;
 event.respondWith(fetch(event.request).then(response=>{
  if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(event.request,copy))}
  return response;
 }).catch(()=>caches.match(event.request).then(hit=>hit||(event.request.mode==="navigate"?caches.match("./index.html"):undefined))));
});
