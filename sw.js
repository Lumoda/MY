importScripts('release.js')
const cacheName='lumoda-'+schedulerRelease
const merryAudio='merry-final-confession.m4a'
const shell=['./','index.html','release.js','app.js','player.js','player.css','model.js','style.css','planner.js','appearance.js','developer-mode.js','features.css','manifest.webmanifest','icon.png','apple-touch-icon.png','icon-192.png','icon-1024.png','lake.webp','night.jpg','night@2x.webp','default-animation.webp',merryAudio,'merry-final-confession.webp']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith('lumoda-')&&n!==cacheName).map(n=>caches.delete(n)))).then(()=>self.clients.claim())))
const resources=new Set(shell.map(path=>new URL(path,self.registration.scope).href))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!resources.has(e.request.url))return
  if(/\.(webp|jpg|png)$/.test(e.request.url)){
    e.respondWith(caches.match(e.request,{cacheName}).then(hit=>hit||fetch(e.request)))
    return
  }
  if(e.request.url===new URL(merryAudio,self.registration.scope).href){
    e.respondWith(serveMerryAudio(e.request))
    return
  }
  e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))
})
async function serveMerryAudio(request){
  const cache=await caches.open(cacheName)
  const cached=await cache.match(request.url)
  if(!cached)return fetch(request)
  const range=/^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range')||'')
  if(!range||!range[1]&&!range[2])return cached
  const body=await cached.blob()
  const size=body.size
  const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]))
  const end=range[1]&&range[2]?Math.min(Number(range[2])+1,size):size
  if(start>=end)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}})
  return new Response(body.slice(start,end),{status:206,headers:{
    'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end-1}/${size}`,
    'Content-Length':String(end-start),'Content-Type':'audio/mp4'
  }})
}
