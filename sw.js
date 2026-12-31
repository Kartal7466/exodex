const SHELL='exodex-web-204';
const MEDIA='exodex-web-203';
const base=new URL(self.registration.scope);
const index=new URL('index.html',base).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const r=await fetch(index,{cache:'no-store'});
 if(!r.ok||!(await r.clone().text()).includes('name="exodex-version" content="2.04"'))throw Error('Waiting for 2.04');
 try{const c=await caches.open(SHELL);await c.put(index,r)}catch{}
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.headers.has('range'))return;
 const loc=new URL(req.url);
 if(loc.origin!==base.origin||!loc.pathname.startsWith(base.pathname))return;
 const name=loc.pathname.slice(base.pathname.length);
 if((!name||name==='index.html')&&req.mode==='navigate'){
  event.respondWith((async()=>{
   let c;try{c=await caches.open(SHELL)}catch{}
   try{
    const live=await fetch(req,{cache:'no-store'});
    if(live.ok){
     try{if(c&&live.headers.get('content-type')?.includes('text/html'))await c.put(index,live.clone())}catch{}
     return live
    }
    return (c&&await c.match(index))||live
   }catch(err){
    const saved=c&&await c.match(index);if(saved)return saved;throw err
   }
  })());return
 }
 if(!name.startsWith('v203/')&&!['exodex-icon-192.png','exodex-logo.png','manifest.json'].includes(name))return;
 event.respondWith((async()=>{
  let c;try{c=await caches.open(MEDIA);const hit=await c.match(req);if(hit)return hit}catch{}
  const result=await fetch(req);
  if(result.ok&&c)try{await c.put(req,result.clone())}catch{}
  return result
 })())
});
