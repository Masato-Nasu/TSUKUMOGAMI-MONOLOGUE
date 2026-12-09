const CACHE="tsukumogami-v3";
const SHELL=["/","/manifest.webmanifest","/favicon.svg"];
function cacheable(request,url){
 return request.method==="GET"&&url.origin===location.origin&&!request.headers.has("Authorization")&&!url.search&&
 (SHELL.includes(url.pathname)||url.pathname.startsWith("/_next/static/"));
}
function safeResponse(response){
 return response.ok&&!response.redirected&&!/\b(?:no-store|private)\b/i.test(response.headers.get("Cache-Control")||"");
}
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("tsukumogami-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const r=e.request,u=new URL(r.url);
 if(!cacheable(r,u))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{const response=await fetch(r);if(safeResponse(response))await c.put(r,response.clone()).catch(()=>{});return response;}
  catch{const hit=await c.match(r);if(hit)return hit;throw Error("Offline asset unavailable");}
 })());
});
