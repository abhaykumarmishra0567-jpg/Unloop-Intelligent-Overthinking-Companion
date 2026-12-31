const prefix='unloop-'+self.registration.scope+'-'
const version=prefix+'1'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll([
 './','index.html','app.js','style.css','manifest.webmanifest','assets/hills.webp','assets/192.png','assets/512.png'
])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(fetch(e.request).catch(()=>caches.open(version).then(c=>c.match(e.request,{ignoreSearch:true}))))
}
