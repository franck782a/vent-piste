
const C='wind-check-1';
const F=['./','index.html','manifest.webmanifest','icon.png'];

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c=>c.addAll(F)));
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>
      Promise.all(
        keys.filter(k=>k!==C).map(k=>caches.delete(k))
      )
    ).then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(
    fetch(e.request).then(r=>{
      if(r.ok){
        const k=r.clone();
        caches.open(C).then(c=>c.put(e.request,k));
      }
      return r;
    }).catch(()=>caches.match(e.request,{ignoreSearch:true}))
  );
});
