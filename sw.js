const cacheName = 'violet-commerce-demo-1';
const shell=['index.html','app.js','editor.js','model.js','operations.js','forms.js','seed.js','style.css','mark.svg','delivery.webp','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  const file=req.url.slice(self.registration.scope.length);
  if(file&&!shell.includes(file)&&!file.startsWith('product-images/')&&!file.startsWith('studio/'))return;
  e.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const res=await fetch(req);
      if(res.ok)cache.put(req,res.clone()).catch(()=>{});
      return res;
    } catch {
      return await cache.match(req)||(!file&&await cache.match('index.html'))||Response.error();
    }
  })());
});
