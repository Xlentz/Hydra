const CACHE="hydra-logic-v2.75.0";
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
// V2.63.0: Hängt das Netz (schwacher Empfang) oder antwortet der Server mit einem Fehler, startet die App nach WAIT aus dem
// Offline-Cache, statt endlos zu warten. Kam die Startseite aus dem Cache, kommen für kurze Zeit auch ihre Dateien daher, damit
// keine alten und neuen Dateien gemischt werden; verspätete Antworten werden aus demselben Grund nicht gespeichert.
const WAIT=4000;
let cacheFirstUntil=0;
async function answer(event,req){
 const c=await caches.open(CACHE),nav=req.mode==="navigate",loose=()=>c.match(nav?"./index.html":req,{ignoreSearch:true});
 if(!nav&&Date.now()<cacheFirstUntil){const hit=await loose();if(hit)return hit}
 const hit=await c.match(nav?"./index.html":req);
 let late=false;
 const net=fetch(req,{cache:"no-cache"}).then(res=>{
  if(!late&&res.ok&&res.type==="basic"){const copy=res.clone();event.waitUntil(store(nav?new Request("./index.html"):req,copy))}
  return res;
 }).catch(()=>null);
 if(!hit)return (await net)||(await loose())||Response.error();
 const res=await Promise.race([net,new Promise(done=>setTimeout(done,WAIT,null))]);
 if(res&&res.status<500)return res;
 late=true;if(nav)cacheFirstUntil=Date.now()+15000;
 return hit;
}
self.addEventListener("fetch",event=>{
 const req=event.request;
 if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.origin!==location.origin)return;
 if(url.pathname.endsWith("/version.json")){event.respondWith(fetch(req,{cache:"no-store"}));return}
 event.respondWith(answer(event,req));
});
