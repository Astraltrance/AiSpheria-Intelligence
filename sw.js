const CACHE='aispheria-v200b9'
const assets=['./','index.html','privacy.html','theme.js','app.js?v=2.0b9','manifest.json','icon.svg','ui.css?v=2.0b9','geo/land-110m.json','geo/sverige-lan.json']
const root=new URL('./',self.location.href)
const allowed=new Set(assets.map(path=>new URL(path,root).href))
self.addEventListener('install',event=>event.waitUntil(
  caches.open(CACHE).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())
))
self.addEventListener('activate',event=>event.waitUntil(Promise.all([
  self.clients.claim(),
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('aispheria-')&&k!==CACHE).map(k=>caches.delete(k))))
])))
self.addEventListener('fetch',event=>{
  const request=event.request
  const url=new URL(request.url)
  if(request.method!=='GET'||url.origin!==root.origin) return
  if(request.mode==='navigate'){
    url.search=''
    if(url.href===new URL('index.html',root).href) url.pathname=root.pathname
  }
  if(!allowed.has(url.href)) return
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE)
    try{
      const response=await fetch(request,{cache:'no-store'})
      if(response.ok&&!response.redirected) await cache.put(url.href,response.clone()).catch(()=>{})
      return response
    }catch{
      return await cache.match(url.href)||Response.error()
    }
  })())
})
