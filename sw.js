// Keep the offline copy specific to this Pages project.
const base = self.registration.scope;
const cacheName = 'calc:' + base + ':busan2';
const assets = ['./','./manifest.json','./mask.png','./180.png','./192.png','./512.png','./app.webmanifest'].map(path=>new URL(path,base).href);
self.addEventListener('install', e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e=>e.waitUntil((async()=>{
  for(const name of await caches.keys()){
    if(name.startsWith('calc:'+base+':') && name!==cacheName) await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  url.search='';
  const key=url.href===base+'index.html'?base:url.href;
  if(!assets.includes(key))return;
  e.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const response=await fetch(e.request,{cache:'no-cache'});
      if(response.ok&&!response.redirected)await cache.put(key,response.clone()).catch(()=>{});
      if(response.status<500)return response;
    }catch{}
    return await cache.match(key)||Response.error();
  })());
});
