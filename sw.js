const version="a090d3f1bcae4ccb";
const files=[{"name":"index.html","hash":"69Soa6tFiVYmreYwa26TW83umbZjLtNz3DWNzJVBAdE="},{"name":"classroom.html","hash":"69Soa6tFiVYmreYwa26TW83umbZjLtNz3DWNzJVBAdE="},{"name":"app-7b5577183df5838e.js","hash":"e1V3GD31g44N+3bqFLdrt/ltKkWEDSRvnZhhY76/wPw="},{"name":"app.webmanifest","hash":"aRap9uIanUsLUED/s/Mj4GuPXlf4F19xpmqiZhKdch0="},{"name":"icon-192.png","hash":"yE7Aa+QoZJnCWYlbIdx0pSAHCAvwIzXgiu8oB836aGs="},{"name":"icon-512.png","hash":"tSb3/+6qseIhD2192NxE9w6sKk8tFD9TkvuU3amkKVg="},{"name":"assets/band.webp","hash":"xQxCLWol9/6DEIF7Ui9Q6lnCjPxPWZZS2jaTGhGDcf0="},{"name":"assets/blast-a.webp","hash":"+L8ywBzTSDO9EOQ5S6BKw8oSTzM49M+mVHbSqHLJcrA="},{"name":"assets/blast-b.webp","hash":"kOShaR4rcdhZEaYHUaehyxH8IRhgx6ZqLFwn88x/VEU="},{"name":"assets/blast-c.webp","hash":"dXBUs7Ggt/T5zI3MVKtBkvcwg2scbWvP6LmikdRMf3o="},{"name":"assets/blast.webp","hash":"vkKppKjH/VcWDsK0+jh9kYrwD9sNeuAeY6rvhjH5i6M="},{"name":"assets/dividing.webp","hash":"gktmaIrlutiPDHnMBqtL2n2m2ry7jj3xV4mtskrBZHk="},{"name":"assets/enucleating.webp","hash":"OtTJJfpGLQsT/OJFSTWBygpqTr+pFTlkyRDflcVQwyQ="},{"name":"assets/erythroblast.webp","hash":"ZsBKAQ41Xz/P0jLuIkaQMq9HFUcOEzoU3A+AjDD+luM="},{"name":"assets/erythrocyte.webp","hash":"StPRZs0CuMZ8nK+VWKFuH6MX/h/uC02GK66YLIsNhVw="},{"name":"assets/foreground.webp","hash":"2EXMQNv7UwURZEQqqS9pCJcyrtZV2Fb5qP1OGWXBVI0="},{"name":"assets/hero.webp","hash":"LXfIA8ErBKtzGzcP5qihZDaNAtu0GyVheo80ZAOQdds="},{"name":"assets/leukocyte.webp","hash":"MH6NiF1xsgKsKZagHqR1Kwt5Ei03Ffl70iyZXW3AfVA="},{"name":"assets/lymphocyte.webp","hash":"iBqvMb8xcYHEaY55Gklc8xcTp16Vk3OsgVknOofFekE="},{"name":"assets/marrow.webp","hash":"+z9Q7qJPsKV9FFLGXnLex3CX7Ujx0FYrXEuy1Mwr9Cg="},{"name":"assets/megakaryocyte.webp","hash":"y5vFlaTNrYzu/SGDn5eUmpvt3Vy0b9zBvj6i28GGlbk="},{"name":"assets/neutrophil.webp","hash":"CpgBvFkNkdQ7opXAT6X10glCPuZTaH53kc3gsSAuVrs="},{"name":"assets/plasma.webp","hash":"9tORCoUW7mid/ZHPH17y98VWD0qD8weqEAJErVuTgHw="},{"name":"assets/plasmablast.webp","hash":"bW2S+Dkb6XZsSx1JDu9rbK75AbbAVDBlnK6InHeL/Lo="},{"name":"assets/platelets.webp","hash":"L4b5QH76ngNNSL34qvjvdiDj46/RjJqoQvYF7yr/0F0="},{"name":"assets/proplatelet.webp","hash":"SWkdKTHH8RSvW9Y1Hh7IvRcJytIF1G23/AT423YyAfA="},{"name":"assets/stem-lit.webp","hash":"TG/AQeavuRREePwjeGkWnWuDtiMn8uxsEve+5jWCDZU="}];
const scope=self.registration.scope;
const prefix='hematopoiesis:'+new URL(scope).pathname+':';
const cacheName=prefix+version;
const resources=new Map(files.map(file=>[new URL(file.name,scope).href,file]));
const entry=new URL('index.html',scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  const remaining=[...resources];
  async function save(){while(remaining.length){
    const [url,file]=remaining.shift();
    if(await cache.match(url))continue;
    for(let attempt=0;;attempt++){
      try{
        const response=await fetch(new Request(url,{integrity:'sha256-'+file.hash,cache:attempt?'reload':'default',priority:'low'}));
        if(!response.ok)throw Error('Incomplete classroom resource');
        await cache.put(url,response);break;
      }catch(error){if(attempt===2)throw error;await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));}
    }
  }}
  await Promise.all([save(),save()]);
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
