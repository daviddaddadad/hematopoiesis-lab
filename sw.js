const version="4c8159ea9e4474e0";
const files=[{"name":"index.html","hash":"6pSKthzMg/i8ekq5EJbS4XzWRt14prG5Be1S2zk6YoA="},{"name":"app.webmanifest","hash":"nXm0pa6Fgd4mxMyABCT/B/9nDaH9wKyaCIUUnJp5gak="},{"name":"icon-192.png","hash":"yE7Aa+QoZJnCWYlbIdx0pSAHCAvwIzXgiu8oB836aGs="},{"name":"icon-512.png","hash":"tSb3/+6qseIhD2192NxE9w6sKk8tFD9TkvuU3amkKVg="}];
const scope=self.registration.scope;
const prefix='hematopoiesis:'+new URL(scope).pathname+':';
const cacheName=prefix+version;
const resources=new Map(files.map(file=>[new URL(file.name,scope).href,file]));
const entry=new URL('index.html',scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  for(const [url,file] of resources){
    if(await cache.match(url))continue;
    const response=await fetch(new Request(url,{integrity:'sha256-'+file.hash}));
    if(!response.ok)throw Error('Incomplete classroom resource');
    await cache.put(url,response);
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('message',event=>event.waitUntil((async()=>{
  if(event.data?.type!=='check-offline')return;
  const cache=await caches.open(cacheName);
  const results=await Promise.all([...resources.keys()].map(url=>cache.match(url)));
  event.source?.postMessage({type:'hematopoiesis-offline',ready:results.every(Boolean)});
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);url.search='';url.hash='';
  const key=url.href===scope?entry:url.href;
  if(resources.has(key))event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    return (await cache.match(key))||fetch(event.request);
  })());
});
