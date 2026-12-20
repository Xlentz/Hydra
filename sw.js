const CACHE="hydra-logic-v2.52.0";
const ASSETS=["./","./index.html","./styles.css","./src/engine.js","./src/levels.js","./src/build-info.js","./src/app.js","./manifest.json","./assets/hydra-icon.png","./assets/hydra-icon-192.png","./assets/hydra-icon-maskable.png","./assets/apple-touch-icon.png","./assets/favicon-64.png","./assets/hydra-logo.svg","./assets/story-karte.webp"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(a=>new Request(a,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("hydra-logic-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Network-first für alle gleich-originären GET-Anfragen. Seit V2.7.1 mit cache:"no-cache":
// Der Browser fragt den Server immer nach dem aktuellen Stand, statt eine Kopie aus dem HTTP-Cache zu liefern.
// Der Offline-Cache dient nur als Rückfall ohne Netz. version.json wird nie zwischengespeichert.
// Speichert die Antwort und entfernt ältere Fassungen derselben Datei (andere Versionsmarke ?v=…),
// damit ohne Netz immer die zuletzt geladene Version startet.
async function store(req,res){
 const c=await caches.open(CACHE),url=new URL(req.url);
 const old=(await c.keys()).filter(k=>{const u=new URL(k.url);return u.pathname===url.pathname&&u.search!==url.search});
 await Promise.all(old.map(k=>c.delete(k)));
 await c.put(req,res);
}
self.addEventListener("fetch",event=>{
 const req=event.request;
 if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.origin!==location.origin)return;
 if(url.pathname.endsWith("/version.json")){event.respondWith(fetch(req,{cache:"no-store"}));return}
 event.respondWith(fetch(req,{cache:"no-cache"}).then(response=>{
  if(response.ok&&response.type==="basic"){const copy=response.clone();event.waitUntil(store(req.mode==="navigate"?new Request("./index.html"):req,copy))}
  return response;
 }).catch(()=>caches.open(CACHE).then(c=>c.match(req).then(hit=>hit||(req.mode==="navigate"?c.match("./index.html"):c.match(req,{ignoreSearch:true}))))));
});
