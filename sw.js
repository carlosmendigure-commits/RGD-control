// Guarda la app en el teléfono para usarla sin señal
const CACHE='aceros-5';
const BASE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const EXTRA=['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})));
  self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('aceros-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
  // SheetJS es opcional: sin ella la app usa su propio lector
  const c=await caches.open(CACHE);
  Promise.allSettled(EXTRA.map(u=>c.add(new Request(u,{mode:'cors'}))));
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),nav=e.request.mode==='navigate';
    const g=nav?await c.match('index.html'):await c.match(e.request,{ignoreVary:true});
    // Responde al instante con lo guardado y, si hay señal, actualiza para la próxima vez
    const red=fetch(nav?new Request('index.html',{cache:'no-cache'}):e.request).then(async r=>{
      if(r.ok||r.type==='opaque')await c.put(nav?'index.html':e.request,r.clone());return r});
    if(g){e.waitUntil(red.catch(()=>{}));return g}
    return red.catch(()=>Response.error());
  })());
});
