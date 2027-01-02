const SHELL='exodex-web-217b', MEDIA='exodex-web-203';
const base=new URL(self.registration.scope);
const abs=name=>new URL(name,base).href;
const index=abs('index.html');
const release=["v208/app.css", "v214/media.js", "v205/profiles.js", "v205/guides.js", "v206/catalog.js", "v217/app-hd.js", "v217/studio.js", "v217/profile.css", "v217/profile.js"];
release.push('v217/fish.webp','v217/treefrog.webp','v217/leopard.webp','v217/betta.webp','v217/clown.webp','v217/shrimp.webp','v217/hab0.webp','v217/hab3.webp','v217/wood.webp','manifest.json','v216/frog-192.png','v216/frog-512.png','v216/frog-maskable.png','v215/canopy.webp','apple-touch-icon.png?v=216');
const files=new Set(release.map(abs));
const check=async(r,key)=>{
 if(!r.ok)throw Error('Download '+r.status);
 if(key===index){
  const page=await r.clone().text();
  if(!page.includes('name="exodex-version" content="2.17"')||!page.includes('</html>'))throw Error('Incomplete entry');
 }else if((r.headers.get('content-type')||'').includes('text/html'))throw Error('Bad asset');
};
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(SHELL);
 const page=await fetch(abs('dene.html'),{cache:'no-store'});
 await check(page,index);
 // Versioned assets are immutable. Do not promote a partial download.
 await Promise.all([...files].map(async key=>{
  const manifest=key===abs('manifest.json');
  const asset=await fetch(manifest?key+'?release=216':key,{cache:manifest?'no-store':'force-cache'});
  if(manifest&&!(await asset.clone().json()).icons?.some(i=>i.src==='v216/frog-512.png'))throw Error('Outdated manifest');
  await check(asset,key);
  await cache.put(key,asset)
 }));
 await cache.put(index,page);
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>/^exodex-web-2(0[4-9]|1[0-2])$/.test(k)).map(k=>caches.delete(k)));
})()));
async function openApp(req){
 let timer;
 const online=fetch(req,{cache:'no-store'}).then(async r=>{
  if(!r.ok)return null;
  const page=await r.clone().text();
  const tag=page.match(/name="exodex-version" content="([0-9.]+)"/);
  return tag&&tag[1].localeCompare('2.17','en',{numeric:true})>=0&&page.includes('</html>')?r:null
 }).catch(()=>null);
 try{
  const response=await Promise.race([online,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),450)})]);
  if(response)return response;
  const cache=await caches.open(SHELL);
  const local=await cache.match(index);
  if(local)return local
 }catch{}finally{clearTimeout(timer)}
 return (await online)||Response.error()
}
async function cached(req,key,bucket){
 let c;
 try{c=await caches.open(bucket);const hit=await c.match(key);if(hit)return hit}catch{}
 const result=await fetch(req);
 if(result.ok&&c&&!(result.headers.get('content-type')||'').includes('text/html')){
  try{await c.put(key,result.clone())}catch{}
 }
 return result
}
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.headers.has('range'))return;
 const loc=new URL(req.url);
 if(loc.origin!==base.origin||!loc.pathname.startsWith(base.pathname))return;
 const name=loc.pathname.slice(base.pathname.length);
 if((!name||name==='index.html'||name==='ac.html'||name==='dene.html')&&req.mode==='navigate'){
  event.respondWith(openApp(req));return
 }
 if(name==='manifest.json'){
  event.respondWith(cached(req,abs('manifest.json'),SHELL));return
 }
 if(files.has(loc.href)){event.respondWith(cached(req,loc.href,SHELL));return}
 if(name.startsWith('v217/')||name.startsWith('v214/')||name.startsWith('v210/pair-')||name.startsWith('v209/sea-')||name.startsWith('v207/sea-')||name.startsWith('v203/')){
  event.respondWith(cached(req,req,MEDIA))
 }
});
