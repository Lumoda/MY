const cacheName='lumoda-v14'
const shell=['./','index.html','app.js','player.js','player.css','model.js','style.css','planner.js','appearance.js','features.css','manifest.webmanifest','icon.png','icon-192.png','icon-1024.png','lake.png','night.jpg','night@2x.webp']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith('lumoda-')&&n!==cacheName).map(n=>caches.delete(n)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!shell.some(path=>new URL(path,self.registration.scope).href===e.request.url))return
  e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))
})
