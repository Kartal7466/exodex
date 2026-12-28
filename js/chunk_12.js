
'use strict';
const $=s=>document.querySelector(s);
const main=$('#main'), head=$('#head'), nav=$('#nav'), modal=$('dialog');
const esc=t=>String(t??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const svg=(key,cl='')=>`<svg class="${cl}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]||icons.Leaf}</svg>`;
const pic=(k,cl='')=>display23.has(k)?(display23.get(k)?rawPic(display23.get(k),cl):'<span class="noFish23" aria-label="Görsel bekleniyor">'+svg('Fish')+'</span>'):rawPic(k,cl);
const hasPic=k=>Boolean(globalThis.pictures?.[k]||globalThis.PIC_INDEX?.[k]);
const _phImg="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3Crect width='1' height='1' fill='%23123528' fill-opacity='.16'/%3E%3C/svg%3E";
const rawPic=(k,cl='')=>{const s=String(k);if(s.startsWith('sea175_')||s.startsWith('morph24_clown_'))cl+=' seaSquare';if(s.startsWith('data:image/'))return `<img loading="lazy" alt="" class="${cl}" src="${esc(s)}">`;const v=globalThis.pictures?.[k];if(v)return `<img loading="lazy" alt="" class="${cl}" src="${esc(v)}">`;if(globalThis.PIC_INDEX?.[k]){return `<img data-pk="${esc(k)}" loading="lazy" alt="" class="${cl}" src="${_phImg}">`;}return `<img loading="lazy" alt="" class="${cl}" src="${esc('assets/'+k+(s.endsWith('.jpg')?'':'.webp'))}">`;};
const button=(op,html,cl='',name='')=>`<button type="button" data-do="${esc(op)}" class="${cl}"${name?' aria-label="'+esc(name)+'"':''}>${html}</button>`;
const icon=(op,key,name)=>button(op,svg(key),'icon',name);
const action=(op,t,ic='',cl='primary')=>button(op,(ic?svg(ic):'')+esc(t),cl);
const desc=t=>t===''?'':`<small>${esc(t)}</small>`;
const row=(op,t,key='Leaf',sub='')=>button(op,`${svg(key)}<span>${esc(t)}${desc(sub)}</span>${svg('ChevronRight')}`,'row');
const thumb=(op,img,t,sub='',round=false)=>button(op,`${pic(img,fullPics.has(img)?'wholeFish':round?'round':'')}<span>${esc(t)}${desc((display23.has(img)?display23.get(img):String(img).startsWith('p_ai17_'))&&!String(sub).includes('Yapay zekâ')?[sub,'Yapay zekâ · Temsili çizim'].filter(Boolean).join(' · '):sub)}</span>${svg('ChevronRight')}`,'thumb');
const block=s=>`<section class="card">${s}</section>`;
const stack=s=>`<div class="card stack">${s}</div>`;
const title=t=>`<h2>${esc(t)}</h2>`;
const note=(t,warn=false)=>`<div class="note ${warn?'warm':''}">${esc(t)}</div>`;
const tabs=(arr,i,op)=>`<div class="tabs" style="--w:${100/arr.length}%;--pos:${i*100}%">${arr.map((v,j)=>button(`${op}:${j}`,v,j===i?'active':'')).join('')}</div>`;
const duo=(a,b)=>`<div class="hstack">${a+b}</div>`;
const field=(key,t,val='',type='text',attrs='')=>`<label>${esc(t)}<input type="${type}" name="${key}" value="${esc(val)}" ${attrs}></label>`;
const decimal=(key,t,v='',attrs='')=>field(key,t,v,'number','step="any" '+attrs);
const memo=(name,label,v='')=>`<label>${label}<textarea name="${name}" maxlength="5000">${esc(v)}</textarea></label>`;
const select=(key,t,list,val,byIndex=false)=>`<label>${esc(t)}<select name="${key}">${list.map((v,i)=>{let [code,label]=Array.isArray(v)?v:[byIndex?i:v,v];return `<option value="${esc(code)}" ${String(code)===String(val)?'selected':''}>${esc(label)}</option>`}).join('')}</select></label>`;
const toggle=(key,t,on=false)=>`<label class="check"><input name="${key}" type="checkbox" ${on?'checked':''}>${esc(t)}</label>`;
const photoField=`<label>Fotoğraf ekle<input type="file" name="image" accept="image/jpeg,image/png,image/webp"></label>`;
const now=()=>dateKey()+'T'+new Date().toTimeString().slice(0,5);
const timeString=v=>new Date(v).toLocaleString('tr-TR',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
const decimalTR=v=>Number(v).toLocaleString('tr-TR',{maximumFractionDigits:3});
const uid=()=>Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,9);
let db,state,focusId,scene={name:'home',args:[]},stackNav=[],tab=0,mode=0,view=0,compare=[],filter={},selectedDay=dateKey(),currentGuide,saveTimer;
const items=()=>catalog.concat(state.custom);
const byId=new Map(catalog.map(c=>[c.id,c]));
const item=id=>byId.get(id)||state.custom.find(c=>c.id===id);
const current=()=>state.spaces.find(s=>s.id===focusId)||state.spaces[0];
const spaceSelect=(id=current()?.id)=>select('space','Yaşam alanı',state.spaces.map(t=>[t.id,t.name]),id);
const ordered=()=>state.logs.filter(x=>x.space===current()?.id).sort((a,b)=>b.date.localeCompare(a.date));
function toast(t){clearTimeout(saveTimer);$('#toast').textContent=t;saveTimer=setTimeout(()=>$('#toast').textContent='',3200)}
const storageKey='vivaryum.v1';
function load(){
 return new Promise(resolve=>{
  const lsFallback=()=>{try{const raw=localStorage.getItem(storageKey);return raw?JSON.parse(raw):undefined}catch{return undefined}};
  let open;
  try{open=indexedDB.open('vivaryum',1)}catch{resolve(lsFallback());return}
  open.onupgradeneeded=()=>open.result.createObjectStore('records');
  open.onerror=()=>resolve(lsFallback());
  open.onsuccess=()=>{db=open.result;const r=db.transaction('records').objectStore('records').get(storageKey);
   r.onsuccess=()=>resolve(r.result||lsFallback());r.onerror=()=>{db=null;resolve(lsFallback())}};
 });
}
let queue=Promise.resolve();
function persist(){
 try{checkData(state,catalog)}catch(err){toast(err.message);return}
 try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}
 if(!db)return;
 const saved=structuredClone(state);
 queue=queue.catch(()=>{}).then(()=>new Promise((resolve,reject)=>{
  const tx=db.transaction('records','readwrite');
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
  tx.objectStore('records').put(saved,storageKey);
 })).then(()=>window.syncDevice(saved),()=>{db=null});
}
async function readPhoto(file){
 if(!file?.size)return '';
 if(file.size>16000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('16 MB altında JPG, PNG veya WebP seç.');
 const im=await createImageBitmap(file),ratio=Math.min(1,1100/Math.max(im.width,im.height)),canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.round(im.width*ratio));canvas.height=Math.max(1,Math.round(im.height*ratio));
 canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);im.close();
 return canvas.toDataURL('image/jpeg',.8);
}
function download(filename,contents,mime){
 if(window.VivaryumDevice){window.VivaryumDevice.save(filename,contents);return}
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([contents],{type:mime}));
 link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function dialog(t,inner,onSave=null,submit='Kaydet'){
 modal.innerHTML=`<header><h1>${esc(t)}</h1>${icon('close','X','Kapat')}</header><form>${inner}<p class="danger" role="alert"></p>${onSave?`<button class="primary" type="submit">${esc(submit)}</button>`:''}</form>`;
 if(typeof translateDOM==='function')translateDOM(modal);
 if(!modal.open)modal.showModal();modal.scrollTop=0;
 const form=modal.querySelector('form');
 form.onsubmit=async ev=>{
   ev.preventDefault(); if(!onSave)return;
   const btn=form.querySelector('[type=submit]');btn.disabled=true;
   try{
    const f=Object.fromEntries(new FormData(form));const photo=await readPhoto(f.image);
    if(form!==modal.querySelector('form')||!modal.open)return;
    const next=await onSave(f,photo);
    if(next===false)return;
    modal.close(); persist(); if(typeof next==='function')next();else render(true);
   }catch(e){form.querySelector('[role=alert]').textContent=(typeof trUI==="function"?trUI(e.message||'Kaydedilemedi.'):(e.message||'Kaydedilemedi.'))}
   finally{btn.disabled=false}
 };
}
function confirmAct(title,msg,fn,ok='Sil'){dialog(title,note(msg,true),()=>fn(),ok)}
function setPage(t,body,active=0,tools='',extra='',root=false){
 const navL=typeof getNavLabels==='function'?getNavLabels():['Yaşam<br>Alanlarım','Ansiklopedi','','Araçlar','Profil'];
 const tt=typeof trUI==='function'?trUI(t):t;
 head.innerHTML=`<header>${root?'':icon('back','ArrowLeft',typeof trUI==='function'?trUI('Geri'):'Geri')}<h1>${esc(tt)}</h1>${tools}</header>`+extra;
 main.innerHTML=(!db?note('Kalıcı depolama kapalı. Sayfayı kapatmadan önce Profil’den yedek al.',true):'')+body;
 nav.innerHTML=['House','BookOpen','Plus','CalendarDays','User'].map((ic,i)=>button('root:'+i,`<span>${svg(ic)}</span>${navL[i]}`,i===2?'add':active===i?'active':'',navL[i].replace(/<br>/g,' '))).join('');
 if(typeof translateDOM==='function'){translateDOM(head);translateDOM(main);}
 document.title=tt+' · Exodex';
}
const _rootOrder=['home','books','add','tools','profile'];
const _swipeTabs=[0,1,3,4]; // Yaşam Alanlarım ↔ Ansiklopedi ↔ Araçlar ↔ Profil
let _navDir=0;
if(!document.getElementById('exoAnimCss')){
 const st=document.createElement('style');st.id='exoAnimCss';
 st.textContent=`
@keyframes exoInL{from{opacity:.35;transform:translateX(34px)}to{opacity:1;transform:none}}
@keyframes exoInR{from{opacity:.35;transform:translateX(-34px)}to{opacity:1;transform:none}}
@keyframes exoPop{from{opacity:0;transform:scale(.94) translateY(10px)}to{opacity:1;transform:none}}
@keyframes exoTabPop{0%{transform:scale(.82)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
.exo-slide-l{animation:exoInL .22s cubic-bezier(.22,1,.36,1)}
.exo-slide-r{animation:exoInR .22s cubic-bezier(.22,1,.36,1)}
dialog[open]{animation:exoPop .22s cubic-bezier(.22,1,.36,1)}
nav .active span{animation:exoTabPop .26s cubic-bezier(.22,1,.36,1)}
.row,.tile,.chip,.primary,.secondary,.cover{transition:transform .14s cubic-bezier(.22,1,.36,1),filter .14s}
.row:active,.tile:active,.chip:active,.primary:active,.secondary:active,.cover:active{transform:scale(.975)}
:root[data-theme="dark"]{--bg:#0c1713;--fg:#e8f4ec;--acc:#34d399;--mut:#94b3a3;--card:#14251e;--pale:#1a362b;--nut:#2c1f17;--shadow:0 6px 16px rgba(0,0,0,0.45);background:#070f0c}
:root[data-theme="dark"] input,:root[data-theme="dark"] select,:root[data-theme="dark"] textarea{background:#0f1d17;border-color:rgba(148,179,163,0.28);color:#e8f4ec}
:root[data-theme="dark"] dialog .card{background:#182d24}
:root[data-theme="dark"] hr{background:rgba(232,244,236,0.12)}
:root[data-theme="dark"] nav{color:#e8f4ec}
:root[data-theme="dark"] nav .active span{background:#34d399;color:#0c1713}
:root[data-theme="blue"]{--bg:#e3edf3;--fg:#0f2c3f;--acc:#1a6585;--mut:#4b6778;--card:#f4f8fb;--pale:#cfe3ef;--nut:#234457;--shadow:0 5px 12px #0f2c3f22;background:#cbdce6}
:root[data-theme="blue"] input,:root[data-theme="blue"] select,:root[data-theme="blue"] textarea{background:#eaf2f7;border-color:#23445735;color:#0f2c3f}
:root[data-theme="blue"] dialog .card{background:#e7f0f6}
:root[data-theme="blue"] hr{background:#0f2c3f1e}
:root[data-theme="oled"]{--bg:#09090b;--fg:#f4f4f5;--acc:#e4e4e7;--mut:#a1a1aa;--card:#141417;--pale:#222227;--nut:#18181b;--shadow:0 6px 16px rgba(0,0,0,0.6);background:#000000}
:root[data-theme="oled"] input,:root[data-theme="oled"] select,:root[data-theme="oled"] textarea{background:#111114;border-color:rgba(244,244,245,0.18);color:#f4f4f5}
:root[data-theme="oled"] dialog .card{background:#1c1c21}
:root[data-theme="oled"] hr{background:rgba(244,244,245,0.12)}
:root[data-theme="oled"] nav{color:#f4f4f5}
:root[data-theme="oled"] nav .active span{background:#f4f4f5;color:#09090b}
`;
 document.head.appendChild(st);
}
function _pushHist(){try{history.pushState({ex:1},'')}catch{}}
function go(name,...args){modal.close();stackNav.push({...scene,scroll:main.scrollTop});scene={name,args};_navDir=1;_pushHist();render()}
function root(i){
 const prevIdx=_rootOrder.indexOf(scene.name),nextIdx=+i;
 modal.close();stackNav=[];scene={name:_rootOrder[nextIdx],args:[]};
 _navDir=prevIdx>=0&&prevIdx!==nextIdx?(nextIdx>prevIdx?1:-1):0;
 if(nextIdx!==0)_pushHist();render();
}
function back(){if(modal.open){modal.close();return true}if(!stackNav.length){if(scene.name==='home')return false;_navDir=-1;root(0);return true}scene=stackNav.pop();_navDir=-1;render();main.scrollTop=scene.scroll||0;return true}
_pushHist();
window.addEventListener('popstate',()=>{if(back())_pushHist();});
window.vivaryumBack=back;
// Parmağı sağa/sola kaydırarak ekranlar arası animasyonlu geçiş
(function(){
 let sx=0,sy=0,ok=false;
 main.addEventListener('touchstart',e=>{
  if(e.touches.length!==1||modal.open){ok=false;return;}
  const t=e.touches[0],el=e.target;
  if(t.clientX<22||el.closest('canvas,input,select,textarea,.chips')){ok=false;return;}
  sx=t.clientX;sy=t.clientY;ok=true;
 },{passive:true});
 main.addEventListener('touchend',e=>{
  if(!ok||!e.changedTouches.length)return;
  ok=false;
  const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  if(Math.abs(dx)<64||Math.abs(dx)<Math.abs(dy)*1.45)return;
  if(stackNav.length>0){if(dx>0)back();return;}
  const curIdx=_rootOrder.indexOf(scene.name);
  const pos=_swipeTabs.indexOf(curIdx);
  if(pos<0)return;
  if(dx<0&&pos<_swipeTabs.length-1)root(_swipeTabs[pos+1]);
  else if(dx>0&&pos>0)root(_swipeTabs[pos-1]);
 },{passive:true});
})();
const tabTitles=['Mevcut','Planlanan','Kültürler'];
const quickTypes=['Gözlem','Ölçüm','Bakım','Hatırlatıcı','Canlı','Ekipman','Gider'];
const phases=['Aktif','Dry Start','Kurulum','Karantina','Plan','Kışlama','Dinlenme'];
const pages={};
const handlers={go,back,root,close:()=>modal.close()};
function render(keep=false){
 const scroll=main.scrollTop;
 pages[scene.name](...scene.args);
 main.scrollTop=keep?scroll:0;
 if(!keep&&_navDir){
  const cls=_navDir>0?'exo-slide-l':'exo-slide-r';
  main.classList.remove('exo-slide-l','exo-slide-r');
  void main.offsetWidth;
  main.classList.add(cls);
 }
 _navDir=0;
}
function requireSpace(cb){if(state.spaces.length)cb();else spaceEditor(0)}
function run(value){
 const [cmd,...args]=value.split(':');
 if(handlers[cmd])handlers[cmd](...args);
}
let touch,held,press;
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-do]'); if(modal.open)return;
 touch=[e.clientX,e.clientY];held=false;
 if(!b)return;
 const op=b.dataset.do;
 if(op==='root:2'||op.startsWith('space:'))press=setTimeout(()=>{held=true;if(op==='root:2')quickMenu();else editMenu(op.split(':')[1])},520);
});
document.addEventListener('pointermove',e=>{if(touch&&Math.hypot(e.clientX-touch[0],e.clientY-touch[1])>12)clearTimeout(press)});
document.addEventListener('pointercancel',()=>{clearTimeout(press);touch=null});
document.addEventListener('pointerup',e=>{
 clearTimeout(press);if(!touch||held||modal.open)return;
 const dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null;
 if(Math.abs(dx)>64&&Math.abs(dx)>2*Math.abs(dy)&&['home','detail','add'].includes(scene.name)){
 held=true;const pos=scene.name==='home'?tab:scene.name==='detail'?view:mode;
 handlers[scene.name+'Tab'](Math.min(2,Math.max(0,pos+(dx>0?-1:1))));
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return;
 if(held&&!modal.contains(b)&&e.detail){held=false;return}
 held=false;run(b.dataset.do)
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open)back()});
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-do^="space:"],.add'))e.preventDefault()});
function dimensions(t){
 const l=volume(t);return [l?`${t.width} × ${t.depth} × ${t.height} cm`:habitats[t.type],t.water<4?waters[t.water]:''].filter(Boolean).join('   ·   ');
}
function tankPic(t,cl=''){
 if(!t.photo&&['cube','dry'].includes(t.pic))return '<span class="tankframe '+cl+'">'+pic(t.pic)+'</span>';
 return pic(t.photo||t.pic,cl);
}
function tile(op,img,t,ic){return button(op,`${pic(img)}<div class="title">${svg(ic)}<span>${esc(t)}</span>${svg('ChevronRight')}</div>`,'cover card tile')}
let nudgeSent=false;
function fireGentleNudge(){
 if(nudgeSent||state.nudgesOff)return;
 const dismissed=state.dismissedNudges||={},nowMs=Date.now(),out=[];
 const isDismissed=k=>dismissed[k]&&(nowMs-new Date(dismissed[k]).getTime())<7*864e5;
 for(const t of state.spaces.filter(x=>x.tab===0&&x.phase==='Aktif')){
  const logs=state.logs.filter(x=>x.space===t.id).sort((a,b)=>b.date.localeCompare(a.date));
  const daysSince=arr=>arr.length?Math.floor((nowMs-new Date(arr[0].date).getTime())/864e5):null;
  const waterLogs=logs.filter(x=>x.kind==='Bakım'&&/su|değişim|ekle|buhar/i.test(x.title+' '+(x.note||'')));
  const wd=daysSince(waterLogs);
  if((wd===null&&logs.length>0||wd>=7)&&!isDismissed('w:'+t.id)){
   out.push({key:'w:'+t.id,msg:`💧 ${t.name}: ${wd===null?'Uzun zamandır su ekleme / değişim kaydı yok.':wd+' gündür su ekleme / değişim kaydı girilmedi.'}`});
  }
  const hasAnimals=t.stock.some(a=>{const sp=item(a.id);return sp&&sp.section!=='plants';});
  const feedLogs=logs.filter(x=>/yem|besle|besin/i.test(x.title+' '+(x.note||'')));
  const fd=daysSince(feedLogs);
  if(hasAnimals&&(fd===null&&logs.length>0||fd>=3)&&!isDismissed('f:'+t.id)){
   out.push({key:'f:'+t.id,msg:`🍽️ ${t.name}: ${fd===null?'Uzun zamandır yemleme kaydı yok.':fd+' gündür yemleme kaydı girilmedi.'}`});
  }
  const mLogs=logs.filter(x=>x.metric);
  const md=daysSince(mLogs);
  if(md!==null&&md>=14&&!isDismissed('m:'+t.id)){
   out.push({key:'m:'+t.id,msg:`🧪 ${t.name}: ${md} gündür ölçüm kaydı yapılmadı.`});
  }
  if(out.length)break;
 }
 if(!out.length)return;
 nudgeSent=true;
 const first=out[0];
 try{
  if(typeof Notification!=='undefined'&&Notification.permission==='granted'){
   new Notification('Vivaryum · Nazik hatırlatma',{body:first.msg});
  }else{
   toast(first.msg);
  }
 }catch{toast(first.msg)}
}
pages.home=()=>{
 const rows=state.spaces.filter(x=>x.tab===tab);
 const cards=rows.map(t=>{
  const liveCount=t.stock.reduce((s,a)=>s+(+a.count||1),0);
  const dueCount=state.tasks.filter(x=>!x.done&&x.space===t.id&&x.date<=now()).length;
  const meta=[dimensions(t),liveCount?liveCount+' canlı':'',dueCount?dueCount+' görev':''].filter(Boolean).join(' · ');
  return button('space:'+t.id,`${tankPic(t)}<div class="badge ${t.phase==='Aktif'?'':'warm'}">${t.phase==='Aktif'?'● ':''}${esc(t.phase)}</div><div class="title"><span>${esc(t.name)}${desc(meta)}</span>${svg('ChevronRight','arr')}</div>`,'card cover');
 }).join('');
 const late=state.tasks.filter(t=>!t.done&&t.date<=now());
 setPage('Yaşam Alanlarım',(late.length?row('go:calendar','Bekleyen görevler · '+late.length,'Bell'):'')+(cards?`<div class="${state.grid?'grid':''}">${cards}</div>`:note('Buraya henüz kayıt eklemedin.'))+
 row('new:'+tab,['Yeni yaşam alanı','Yeni plan','Yeni kültür'][tab],'Plus')+row('go:diary','Günlüklerim','NotebookPen'),
 0,icon('grid',state.grid?'Rows2':'LayoutGrid','Görünüm değiştir'),tabs(tabTitles,tab,'homeTab'),true);
 fireGentleNudge();
};
function spaceEditor(k,existing=null,clone=false){
 const t=existing||{},isCulture=k===2;
 const body=field('name','Ad',clone?t.name+' · Plan':t.name,'text','required maxlength="65"')+
 (isCulture?'':select('type','Yaşam alanı türü',habitats.slice(0,6),t.type??0,true))+
 duo(select('water','Ortam',waters,t.water??(isCulture?4:0),true),select('phase','Aşama',phases,k===1?'Plan':t.phase||'Aktif'))+
 `<details ${isCulture?'':'open'}><summary>Boyut ve hacim</summary><div class="hstack">${['width','depth','height'].map((v,i)=>decimal(v,['En (cm)','Derinlik','Yükseklik'][i],t[v],'min="0.01" max="100000"')).join('')}</div><p id="volume"></p>`+decimal('net','Net su (L) · isteğe bağlı',t.net,'min="0"')+'</details>'+
 `<details><summary>Düzen ve teknik</summary>${select('tech','Teknoloji',['','Low tech','High tech'],t.tech)+select('style','Stil',['','Nature Aquarium','Vadi','Iwagumi','Orman','Hollanda','Diğer'],t.style)+select('biome','Biyotop / karma',['','Biyotop','Karma'],t.biome)+field('region','Bölge',t.region)}</details>`+memo('notes','Notlar',t.notes)+photoField+(t.photo?toggle('remove','Kapak fotoğrafını kaldır'):'');
 dialog(existing&&!clone?'Düzenle':['Yeni yaşam alanı','Yeni plan','Yeni kültür'][k],body,(f,photo)=>{
   if(!f.name.trim())throw Error('Bir ad yaz.');
   const n=existing&&!clone?existing:{id:uid(),stock:clone?structuredClone(t.stock):[],equipment:clone?structuredClone(t.equipment):[],targets:clone?structuredClone(t.targets):{}};
   const type=isCulture?6:+f.type,changed=type!==t.type;
   const {image,remove,...values}=f;
   Object.assign(n,values,{name:f.name.trim(),tab:k,type,water:+f.water,photo:f.remove?'':photo||t.photo||'',pic:changed?(isCulture?'spring':'hab'+type):t.pic});
   if(!existing||clone)state.spaces.push(n);
   tab=k;focusId=n.id;view=0;
   return ()=>{root(0);go('detail')};
 });
 const form=modal.querySelector('form');
 function change(){
  const f=Object.fromEntries(new FormData(form)),v=volume(f);
  $('#volume').textContent=v?`Brüt ${decimalTR(v)} L · %85 doluluk varsayımıyla ${decimalTR(v*.85)} L`:'Hacim için üç ölçüyü de girebilirsin.';
 }
 form.oninput=change;change();
 if(!isCulture)form.elements.type.onchange=()=>{form.elements.water.value=[1,2].includes(+form.elements.type.value)?3:0};
}
function editMenu(id){
 const t=state.spaces.find(x=>x.id===id);
 dialog(t.name,row('edit:'+id,'Düzenle','Pencil')+row('clone:'+id,'Plan olarak kopyala','Copy')+
 (t.tab===1?row('activate:'+id,'Mevcut alanlara taşı','Play'):'')+
 duo(action('shift:'+id+':-1','Yukarı','ArrowUp','secondary'),action('shift:'+id+':1','Aşağı','ArrowDown','secondary'))+
 action('removeSpace:'+id,'Kaydı sil','Trash2','secondary danger'));
}
Object.assign(handlers,{
 homeTab:i=>{tab=+i;render()},detailTab:i=>{view=+i;render()},addTab:i=>{mode=+i;render()},
 grid(){state.grid=!state.grid;persist();render()},
 space(id){focusId=id;view=0;go('detail')},new:k=>spaceEditor(+k),
 edit:id=>{const t=state.spaces.find(x=>x.id===id);spaceEditor(t.tab,t)},
 clone:id=>spaceEditor(1,state.spaces.find(t=>t.id===id),true),
 menu:()=>editMenu(current().id),
 shift(id,d){const a=state.spaces,t=a.find(x=>x.id===id),local=a.filter(x=>x.tab===t.tab),next=local[local.indexOf(t)+(+d)];if(next){const i=a.indexOf(t),j=a.indexOf(next);[a[i],a[j]]=[next,t];persist()}modal.close();render(true)},
 activate(id){const t=state.spaces.find(x=>x.id===id);t.tab=0;t.phase='Kurulum';tab=0;persist();root(0)},
 removeSpace(id){confirmAct('Yaşam alanını sil','Bu alandaki canlı kayıtları, günlükler, ölçümler ve görevler de silinecek.',()=>{
  for(const key of ['spaces','tasks','logs'])state[key]=state[key].filter(x=>(key==='spaces'?x.id:x.space)!==id);
  delete state.checks[id];focusId=state.spaces[0]?.id;return ()=>root(0);
 })}
});


function contextPicker(next=''){
 const t=current();return t?row('pick:'+next,t.name,'Waves',`${habitats[t.type]} · ${waters[t.water]}`):row('new:0','Yaşam alanı oluştur','Plus');
}
const fmtLog=x=>x.kind==='Gider'?x.title+' · '+decimalTR(x.value)+' TL':x.metric?`${x.metric} · ${decimalTR(x.value)} ${metricNames[x.metric]||''}`:x.title;
function dayList(records){
 const dates=Array.from(new Set(records.map(x=>x.date.slice(0,10))));
 if(!dates.length)return note('Henüz kayıt yok. İlk gözlemini ekleyebilirsin.');
 return dates.map((day,j)=>`<details ${j?'':'open'}><summary>${esc(new Date(day+'T12:00').toLocaleDateString('tr-TR',{dateStyle:'long'}))} · ${records.filter(x=>x.date.startsWith(day)).length}</summary>`+records.filter(x=>x.date.startsWith(day)).map(x=>`<hr><div class="hstack"><b>${esc(fmtLog(x))}</b>${icon('logMenu:'+x.id,'Ellipsis','Kaydı düzenle')}</div>${desc(`${x.date.slice(-5)} · ${x.kind} · ${state.spaces.find(s=>s.id===x.space)?.name}`)}${x.note?`<p class="clip">${esc(x.note)}</p>`:''}${x.photo?pic(x.photo,'hero'):''}`).join('')+'</details>').join('');
}
pages.diary=()=>setPage('Günlüklerim',action('record:Gözlem','Gün ekle','Plus')+dayList([...state.logs].sort((a,b)=>b.date.localeCompare(a.date))));
pages.discover=()=>setPage('Keşfet',note('Bu cihazda paylaşmaya ayırdığın kayıtlar. İnternette yayımlanmaz.')+dayList(state.logs.filter(x=>x.share).sort((a,b)=>b.date.localeCompare(a.date))));
pages.detail=()=>{
 const t=current(),logs=ordered(),measures=logs.filter(x=>x.metric);
 let html=tankPic(t,'hero')+desc(dimensions(t)+' · '+t.phase);
 const phaseSteps=(t)=>{
  const isLand=t.water===3||[1,2,5].includes(t.type);
  if(t.phase==='Plan')return ['Boyut, konum ve elektrik/ışık yerini belirle','Ekipman ve taban malzemelerini listele','Canlı ve bitki uyumluluğunu kontrol et (Simülasyon)','Malzeme alışverişini tamamla'];
  if(t.phase==='Kurulum'||t.phase==='Dry Start'){
   if(t.type===5)return ['Test tüpü / nem haznesini hazırla','Outworld bariyerini sür','Kraliçe / koloniyi karanlık ve titreşimsiz yere al'];
   if(isLand)return ['Drenaj + ayırıcı tül + substrat katmanını kur','Kök, kaya ve bitkileri yerleştir','Isıtıcı / UVB ve zamanlayıcıyı test et','Temizlik ekibini (Springtail / İzopod) ekle','Sıcaklık ve nemi 48 saat doğrula'];
   return ['Taban + hardscape (kaya/kök) yerleşimini yap','Kloru giderilmiş suyu yavaşça doldur','Filtre, ısıtıcı ve aydınlatmayı çalıştır','Azot döngüsünü tamamla (Amonyak=0, Nitrit=0)','İlk canlıları damlatma ile alıştırarak ekle'];
  }
  return routines[t.type]||['Haftalık bakım ve gözlem','Su / nem ölçümü','Ekipman kontrolü'];
 };
 if(view===0){
 const keys=[...new Set(measures.map(x=>x.metric))].slice(0,3);
 html+=`<div class="chips">${volume(t)?`<span class="pill">${decimalTR(volume(t))} L brüt</span>`:''}${t.net!==''&&t.net!=null?`<span class="pill">${esc(t.net)} L net</span>`:''}${[t.tech,t.style,t.biome,t.region].filter(Boolean).map(x=>`<span class="pill">${esc(x)}</span>`).join('')}</div>`;
 const dueHere=state.tasks.filter(x=>!x.done&&x.space===t.id&&x.date<=now());
 if(dueHere.length)html+=row('go:calendar','Bu alanda bekleyen görev · '+dueHere.length,'Bell',dueHere[0].title);
 if(t.phase==='Dry Start')html+=row('go:guide:dry','Dry Start · Dikim planı','Leaf','Henüz su eklenmedi');
 // Otomatik Aşama Kontrol Listesi (Plan -> Kurulum -> Aktif)
 const pKey='phase_'+(t.phase||'Aktif'),steps=phaseSteps(t),doneArr=state.checks[t.id]?.[pKey]||[];
 const allDone=steps.length>0&&doneArr.length>=steps.length;
 const nextPhase=t.phase==='Plan'?'Kurulum':(t.phase==='Kurulum'||t.phase==='Dry Start')?'Aktif':null;
 html+=`<details class="card" style="padding:10px 12px;margin:10px 0" ${t.phase!=='Aktif'?'open':''}><summary style="font-weight:700;cursor:pointer">📋 ${esc(t.phase)} Kontrol Listesi · ${doneArr.length}/${steps.length}</summary>`+
  `<progress max="${steps.length}" value="${doneArr.length}" style="width:100%;margin:8px 0 6px"></progress>`+
  steps.map((s,i)=>`<label style="display:flex;align-items:center;gap:8px;padding:4px 0;font-size:.88rem;cursor:pointer"><input type="checkbox" class="pchk" data-i="${i}" ${doneArr.includes(i)?'checked':''}><span>${esc(s)}</span></label>`).join('')+
  (allDone&&nextPhase?`<div style="margin-top:8px">${action('advancePhase:'+nextPhase,nextPhase+' aşamasına geç →','ChevronRight')}</div>`:'')+
  (t.phase==='Aktif'&&doneArr.length?`<div style="margin-top:8px">${action('resetPhaseChk','Haftalık listeyi sıfırla','RotateCcw','secondary')}</div>`:'')+
  `</details>`;
 if(t.notes)html+=block(`<p class="clip">${esc(t.notes)}</p>`);
 html+=duo(title('Son ölçümler'),action('record:Ölçüm','Ölçüm ekle','Plus','compact'))+(keys.length?stack(keys.map(k=>row('go:stats:'+k,fmtLog(measures.find(x=>x.metric===k)),'ChartLine')).join('')):note('Henüz ölçüm yok. Bilmediğin değerleri boş bırakabilirsin.'))+
 stack(row('go:stock','Canlılar ve bitkiler','Fish',t.stock.length+' kayıt')+row('go:tracks','Takipler','NotebookPen','Bireysel sağlık, karantina ve üreme')+row('go:calc','Hesaplayıcılar','Calculator')+row('go:equipment','Ekipman ve malzemeler','Settings')+row('go:stats','İstatistikler','ChartLine')+row('go:sim','3D Akvaryum simülasyonu','Waves')+row('go:problems','Sağlık ve sorunlar','TriangleAlert'));
 }else if(view===1)html+=action('record:Gözlem','Gün ekle','Plus')+dayList(logs.filter(x=>!['Bakım','Ölçüm','Gider'].includes(x.kind)));
 else html+=title('Bakım kaydı')+duo(action('record:Bakım','İşlem ekle','Plus'),action('task','Planla','CalendarPlus','secondary'))+`<div class="chips">${routines[t.type].map(k=>button('routine:'+k,esc(k))).join('')}</div>`+row('go:care','Beslenme ve gübreleme','Leaf','Uygulamalar ve sonraki hatırlatmalar')+row('record:Ölçüm','Ölçüm ekle','Thermometer')+row('multi','Toplu ölçüm','ChartLine','Bildiğin değerleri tek seferde kaydet')+row('go:calendar','Bakım takvimi','CalendarDays')+dayList(logs.filter(x=>['Bakım','Ölçüm','Gider'].includes(x.kind)));
 setPage(t.name,html,0,icon('menu','Ellipsis','Alan menüsü'),tabs(['Genel','Günlük','Bakım'],view,'detailTab'));
 main.querySelectorAll('.pchk').forEach(box=>box.onchange=()=>{
  const pKey='phase_'+(t.phase||'Aktif'),idx=+box.dataset.i;
  state.checks[t.id]??={};
  const cur=state.checks[t.id][pKey]||[];
  state.checks[t.id][pKey]=box.checked?[...new Set([...cur,idx])]:cur.filter(v=>v!==idx);
  persist();render(true);
 });
 handlers.advancePhase=np=>{
  t.phase=np;if(np==='Aktif')t.tab=0;
  persist();toast(t.name+' → '+np+' aşamasına geçti!');render(true);
 };
 handlers.resetPhaseChk=()=>{
  const pKey='phase_'+(t.phase||'Aktif');
  if(state.checks[t.id])state.checks[t.id][pKey]=[];
  persist();toast('Haftalık kontrol listesi sıfırlandı.');render(true);
 };
};
function record(kind='Gözlem',prefill='',old=null){
 const t=current(),m=kind==='Ölçüm',cost=kind==='Gider';
 const metrics=Object.keys(metricNames);
 if([1,2,6].includes(t.type))metrics.unshift(...metrics.splice(metrics.indexOf('Hava sıcaklığı')));
 let body=spaceSelect(old?.space)+field('date','Tarih ve saat',old?.date||now(),'datetime-local','required')+
 (m?select('metric','Parametre',metrics.map(k=>[k,k+(metricNames[k]?' ('+metricNames[k]+')':'')]),old?.metric||prefill)+decimal('value','Ölçülen değer',old?.value,'required')+(old?'':row('unknown','Bilmiyorum · Gözlem ekle','NotebookPen')):
 field('title','Başlık',old?.title||prefill||kind,'text','required maxlength="100"')+(cost?decimal('value','Tutar (TL)',old?.value,'min="0" required'):''));
 body+=memo('note','Ayrıntılar',old?.note)+photoField+(old?.photo?toggle('remove','Fotoğrafı kaldır'):'');
 dialog(kind,body,(v,photo)=>{
  const value=m||cost?number(v.value):null;
  if(m&&!validReading(v.metric,value))throw Error('Ölçüm aralığını kontrol et.');
  const x={id:old?.id||uid(),kind,space:v.space,date:v.date,title:m?v.metric:v.title.trim(),note:v.note,metric:v.metric||'',value,photo:v.remove?'':photo||old?.photo||'',share:!!v.share};
  if(!x.title)throw Error('Başlık yaz.');
  if(old)Object.assign(old,x);else state.logs.unshift(x);
  toast('Kayıt eklendi · '+timeString(v.date));
 });
}
pages.equipment=()=>{
 const t=current(),eq=t.equipment||[];
 const equip=eq.filter(x=>!['Kaya / Taş','Kök / Ağaç','Taban kumu / Toprak'].includes(x.cat));
 const decor=eq.filter(x=>['Kaya / Taş','Kök / Ağaç','Taban kumu / Toprak'].includes(x.cat));
 const fmtEq=x=>[x.cat,x.power&&x.power+' W',x.flow&&x.flow+' L/sa',x.lumen&&x.lumen+' lm',x.kelvin&&x.kelvin+' K',x.lime,x.amount,x.status].filter(Boolean).join(' · ');
 setPage('Ekipman ve malzemeler',contextPicker()+action('equipment','Ekipman veya malzeme ekle','Plus')+
 (equip.length?title('Teknik ekipman ('+equip.length+')')+stack(equip.map(x=>row('equipment:'+x.id,x.name,'Settings',fmtEq(x))).join('')):'')+
 (decor.length?title('Dekor ve taban malzemeleri ('+decor.length+')')+stack(decor.map(x=>row('equipment:'+x.id,x.name,'Trees',fmtEq(x))).join('')):'')+
 (!eq.length?note('Isıtıcı (W), ışık (W/lm/K), filtre (L/sa) veya kaya/kök (kireç ve pH etkisi) kayıtlarını buradan ekleyebilirsin.'):'')+
 row('go:guide:decor','Taşlar ve kökler rehberi','Trees'));
};
function quickMenu(){dialog('Hızlı işlemler',state.quick.map(v=>row('quick:'+v,v,'Plus')).join('')+row('customQuick','Özelleştir','Settings'))}
function quick(type){modal.close();requireSpace(()=>{
 if(type==='Hatırlatıcı')taskEditor();
 else if(type==='Canlı'){filter={};go('list')}
 else if(type==='Ekipman')go('equipment');
 else record(type);
})}
pages.add=()=>{
 const body=mode===0?tile('new:0','plan','Yeni yaşam alanı','Waves')+tile('new:2','spring','Yeni kültür','Bug')+tile('new:1','dry','Yeni plan','Pencil')+row('attach','Mevcut alana ekle','Plus'):
 contextPicker()+stack((mode===1?['Gözlem','Kişisel not','Fotoğraf','Gelişim kaydı']:['Bakım','Ölçüm','Gider','Hatırlatıcı','Ekipman']).map((v,i)=>row('quick:'+v,v,['NotebookPen','ChartLine','Camera','CalendarPlus','Settings'][i])).join(''));
 setPage('Ekle',body,2,icon('quickMenu','Menu','Hızlı işlemler'),tabs(['Oluştur','Günlük','Bakım'],mode,'addTab'),true);
};
Object.assign(handlers,{
 pick(next){dialog('Yaşam alanı seç',state.spaces.map(t=>thumb('pickDone:'+t.id+':'+(next||''),t.photo||t.pic,t.name,t.phase)).join(''))},
 pickDone(id,next){focusId=id;modal.close();if(next==='attach')handlers.attach();else {if(next==='water')filter.water=current().water;render()}},
 quickMenu,quick,customQuick(){dialog('Hızlı işlemler',quickTypes.map((v,i)=>toggle('q'+i,v,state.quick.includes(v))).join(''),f=>{state.quick=quickTypes.filter((v,i)=>f['q'+i])})},
 attach(){requireSpace(()=>dialog('Mevcut alana ekle',contextPicker('attach')+row('quick:Canlı','Canlı','Fish')+row('kind:1','Bitki','Leaf')+row('equipment','Ekipman veya malzeme','Settings')+row('quick:Gider','Gider','Plus')))},
 record:(...a)=>requireSpace(()=>record(...a)),
 logMenu(id){const x=state.logs.find(v=>v.id===id);
 if(x.care)return dialog(x.title,row('careEntry:0:'+id,'Düzenle','Pencil')+row('share:'+id,'Metni cihazdan paylaş','Share2')+action('removeCare:'+id,'Sil','Trash2','secondary danger'));
 if(x.kind==='Takip')return handlers.manageTrackLog(id);
 dialog(x.title,(x.photo?pic(x.photo,'hero'):'')+row('editLog:'+id,'Düzenle','Pencil')+row('share:'+id,'Metni cihazdan paylaş','Share2')+action('deleteLog:'+id,'Sil','Trash2','secondary danger'))},
 share(id){const x=state.logs.find(v=>v.id===id),text=fmtLog(x)+'\n'+x.note;
 if(navigator.share)navigator.share({text}).catch(()=>{});else download('vivaryum-not.txt',text,'text/plain')},
 editLog(id){const x=state.logs.find(v=>v.id===id);record(x.kind,'',x)},
 deleteLog(id){confirmAct('Kaydı sil','Bu kayıt ve ekli fotoğrafı kaldırılacak.',()=>{state.logs=state.logs.filter(x=>x.id!==id)})},
 equipment(id){
  const t=current();if(!t)return toast('Önce bir yaşam alanı seç.');
  t.equipment=t.equipment||[];
  const x=id?t.equipment.find(v=>v.id===id):null;
  const cats=['Isıtıcı','Filtre','Işık / Aydınlatma','CO₂ / Hava','Kaya / Taş','Kök / Ağaç','Taban kumu / Toprak','Diğer'];
  const limes=['','Kireçsiz · Nötr','Hafif kireçli · GH/pH artırabilir','Kireçli · Sert su','Tanen salar · pH düşürür','Belirsiz'];
  dialog('Ekipman ve malzeme',
   select('cat','Tür / Kategori',cats,x?.cat||'Isıtıcı')+
   field('name','Ad (ör. 50W Isıtıcı, Dragon Stone, Yati kökü)',x?.name||'','text','required maxlength="80"')+
   select('status','Durum',['Var','Planlandı','Yedek','Yok'],x?.status||'Var')+
   `<div id="eqPower">${decimal('power','Güç (W)',x?.power??'','min="0"')}</div>`+
   `<div id="eqFlow">${decimal('flow','Debi (L/sa)',x?.flow??'','min="0"')}</div>`+
   `<div id="eqLight">${duo(decimal('lumen','Işık gücü (lm)',x?.lumen??'','min="0"'),decimal('kelvin','Renk sıcaklığı (K)',x?.kelvin??'','min="0"'))}</div>`+
   `<div id="eqDecor">${select('lime','Kireç / Su etkisi',limes,x?.lime||'')+field('amount','Miktar / İşlem (ör. 4 kg · kaynatıldı)',x?.amount||'','text')}</div>`+
   memo('note','Notlar',x?.note||'')+(x?action('deleteEquip:'+id,'Sil','Trash2','secondary danger'):''),
   v=>{
    const rec={id:x?.id||uid(),cat:v.cat,name:v.name.trim(),status:v.status,power:v.power||'',flow:v.flow||'',lumen:v.lumen||'',kelvin:v.kelvin||'',lime:v.lime||'',amount:v.amount||'',note:v.note||''};
    if(!rec.name)throw Error('Bir ad yaz.');
    if(x)Object.assign(x,rec);else t.equipment.push(rec);
    toast(x?'Kayıt güncellendi':'Ekipman/malzeme eklendi');
    return ()=>go('equipment');
   });
  const form=modal.querySelector('form');
  const syncFields=()=>{
   const c=form.elements.cat.value;
   const isDecor=['Kaya / Taş','Kök / Ağaç','Taban kumu / Toprak'].includes(c);
   $('#eqPower').hidden=isDecor;
   $('#eqFlow').hidden=c!=='Filtre';
   $('#eqLight').hidden=c!=='Işık / Aydınlatma';
   $('#eqDecor').hidden=!isDecor&&c!=='CO₂ / Hava';
  };
  form.elements.cat.onchange=syncFields;syncFields();
 },
 deleteEquip(id){confirmAct('Ekipmanı kaldır','Ekipman kaydı silinecek.',()=>{current().equipment=current().equipment.filter(x=>x.id!==id)})}
});


const searchBox=()=>`<label class="search">${svg('Search')}<input id="query" type="search" placeholder="Tür, grup veya bilimsel ad ara" value="${esc(filter.q||'')}"></label>`;
const favTool=()=>icon('favorites','Bookmark','Favorilerim');
pages.books=()=>setPage('Ansiklopedi',button('all',svg('Search')+'Tür, grup veya bilimsel ad ara','row')+`<div class="gap"></div>`+
 tile('go:live','beta','Canlı ansiklopedisi · '+species.filter(x=>x.type==='Kayıt'&&!x.hiddenDup).length+' tür','BookOpen')+
 tile('go:problems','clown','Hastalık ve sorun rehberleri','Search')+
 tile('go:habitatGuides','hab0','Kurulum ve alan bakımı','Waves')+
 tile('go:materials','wood','Doğal malzemeler ve botanikler','Trees'),1,favTool(),'',true);
pages.browseBooks=()=>setPage('Dizin ve filtreler',row('go:reader','Tüm kartlar','BookOpen')+
 row('go:reader::bio','Yaşam döngüsü','Search')+row('go:findings','Gördüğünü tarif et','Eye')+
 title('Su canlıları')+row('go:reader:fish1','Acı su ve geçiş balıkları','Droplets','Yaşam evresi, tuzluluk ve grup önerileri')+row('go:reader:fish2','Tuzlu su balıkları','Fish','Yayılış, resif ve komşu seçimi')+row('go:reader:fish2:reefrisk','Resif ve hacim rehberi','Waves','Deniz balıkları · mercan ve omurgasız riski')+row('go:reef','Resif ansiklopedisi','Waves','Mercanlar, polipler ve diğer deniz canlıları')+row('go:fresh','Tatlı su balıkları','Fish','Köken, üreme, su değerleri ve tank boyu')+row('go:shells','Tatlı su omurgasızları','Shrimp','Karidesler, salyangozlar, kerevitler ve yengeçler')+title('Tüm yaşam alanları')+row('go:reader:plants','Bitki dizini','Leaf','Yerleşim, ışık ve gelişim')+row('go:reader:verte','Sürüngenler ve amfibiler','BookOpen')+row('go:reader:ants','Karıncalar','Bug')+row('directory','Bakım kartları','BookOpen',directoryCount.toLocaleString('tr-TR')+' kart · Tür aralıkları ve grup rehberleri')+row('go:recent','Bitki filtreleri ve seçkiler','Leaf','48 bitki · 14 balık · 2 kabuklu')+row('go:examples','Hobide bakılan canlılar','Leaf','Hayvanlar, bitkiler ve kültürler')+row('go:observations','Gözlem rehberi','Eye','Algler, mantarlar ve diğer bulgular')+row('fishes','Balık profilleri','Fish',species.filter(x=>x.section.startsWith('fish')).length+' kayıt · Tatlı, acı ve tuzlu su')+row('go:varieties','Varyete rehberi','Eye','Kuyruk biçimleri, renkler ve desenler'),1,favTool());
pages.live=()=>setPage('Canlı ansiklopedisi',button('all',svg('Search')+'Tüm kayıtlarda ara','row')+
 row('go:browseBooks','Dizin ve filtreler','Search','Su tipleri, varyeteler ve özel seçkiler')+classes.map((v,i)=>thumb(['go:animals','section:plants','section:fungi','section:micro','section:algae'][i],'cat'+i,v,['Omurgalılar ve omurgasızlar','Sucul, karasal ve yarı sucul','Şapkalı mantarlar, küfler, mayalar','Mikrofauna ve benzer gruplar','Diyatomlar ve diğer gruplar'][i],true)).join('')+action('custom','Kendi türünü ekle','Plus','secondary'),1,favTool());
pages.animals=()=>setPage('Hayvanlar',tile('go:verte','beta','Omurgalılar','Fish')+tile('section:inv','shrimp','Omurgasızlar','Shrimp'),1,favTool());
pages.verte=()=>setPage('Omurgalılar',tile('section:fish','fish','Balıklar','Fish')+tile('group:group_verte_0','treefrog','Amfibiler','Leaf')+tile('group:group_verte_1','leopard','Sürüngenler','Leaf'),1,favTool());
const sectionTitles={plants:'Bitkiler',fungi:'Mantarlar',algae:'Algler',micro:'Mikro yaşam',inv:'Omurgasızlar',ants:'Karıncalar',fish:'Balıklar'};
pages.section=(key,w)=>{
 const fish=key==='fish',water=+w,actual=fish?'fish'+water:key;
 const cards=groupCards.filter(x=>x.section===actual);
 const bubble=x=>button(x.pic==='inv_0'?'section:ants':'group:'+x.id,pic(x.pic)+esc(x.name));
 const switcher=fish?tabs(waters.slice(0,3),water,'water'):key==='ants'?tabs(['Cinsler','Türler'],0,'antMode'):'';
 setPage(sectionTitles[key],duo(action('browse:'+actual,'Tüm kayıtlar','Search','secondary'),action('sectionFilter:'+actual,'Filtrele','SlidersHorizontal','secondary'))+
 `<div class="bubbles">${(fish&&water===2?cards.slice(0,9):cards).map(bubble).join('')}</div>`+
 (sectionNames[actual]?row('go:reader:'+actual,'Kartları süz','SlidersHorizontal',sectionNames[actual]):'')+
 (actual==='inv'?row('go:shells','Tatlı su omurgasızları','Shrimp','Karidesler, salyangozlar, kerevitler ve yengeçler'):'')+
 (['inv','plants','algae','micro','fish2'].includes(actual)?row('go:reef','Resif ansiklopedisi','Waves','Tüm deniz canlısı gruplarını incele'):'')+
 (actual==='fish0'?row('go:fresh','Su ve alan filtreleri','SlidersHorizontal')+row('card:dario','Dario dario','Fish','Scarlet badis'):'' )+
 (key==='inv'||key==='micro'?row('sectionFilter:'+key,'Su tipine göre filtrele','Droplets'):'')+
 (['algae','fungi','micro'].includes(key)?row('go:problems','Benzer oluşumlar','Eye'):'')+
 (fish&&water===2?fold('Diğer tuzlu su grupları · '+(cards.length-9),cards.slice(9).map((g,i)=>row('group:'+g.id,g.name,'Fish',reefBranches[i][2])).join('')):'')+action('custom','Tür ekle','Plus','secondary'),1,favTool(),switcher);
};
function filtered(){
 const q=normal(filter.q).trim();
 return items().filter(x=>
 !x.hiddenDup&&(!filter.reefBranch||reefBelongs(x,filter.reefBranch))&&(!filter.onlyIndex||x.edition==='0.6.0'&&(!filter.dTab||(filter.dTab===2)===x.groupOnly))&&(!filter.hobby||examplesList[filter.hobby-1].includes(x.id))&&(!filter.onlyProfiles||(!x.indexEntry&&!x.watchOnly&&(x.profile||x.guide)))&&(!filter.fishOnly||x.type==='Kayıt'&&x.section.startsWith('fish'))&&(!q||normal(morphIndex(x)).includes(q))&&
 (!filter.commons||!x.art23&&!x.hidden23&&x.credit&&!x.groupImage)&&(!filter.fav||state.favorites.includes(x.id))&&(!filter.sourced||x.source)&&
 (!filter.space||current()?.stock.some(v=>v.id===x.id))&&
 (filter.kind==null||x.kind===+filter.kind)&&(!filter.section||filter.section===x.section||(filter.section==='inv'&&x.section==='ants'))&&
 (!filter.group||x.group===filter.group)&&(!filter.water&&filter.water!==0||x.water===+filter.water||x.waterOptions?.includes(+filter.water)||x.water===4&&filter.unknown)
 &&(!filter.types||x.type!=='Grup')).sort((a,b)=>filter.sort==='Ad sırası'?a.name.localeCompare(b.name,'tr'):filter.sort==='Önce favoriler'?Number(state.favorites.includes(b.id))-Number(state.favorites.includes(a.id)):0);
}
function listContent(){
 const results=filtered(),limit=filter.limit||60;
 const branch=filter.groupId&&item(filter.groupId);
 return (branch?reefSubgroups(branch)+row('go:speciesCare:'+branch.id,'Grubu tanı','BookOpen',branch.observation):'')+desc(`${results.length} sonuç`)+(results.length===0?note('Bu filtrelerle eşleşme yok. Grup kartlarına bakabilir veya bir tür ekleyebilirsin.')+action('resetFilters','Tümünü göster','RotateCcw','secondary'):'')+
 results.slice(0,limit).map(cardRow).join('')+(results.length>limit?action('moreRows','Daha fazla göster · '+(results.length-limit)+' kaldı','ChevronRight','secondary'):'')+action('custom','Kendi türünü ekle','Plus','secondary');
}
handlers.moreRows=()=>{filter.limit=(filter.limit||60)+60;$('#results').innerHTML=listContent()};
handlers.directoryTab=i=>{filter.dTab=+i;filter.limit=60;render()};
handlers.directory=()=>{filter={onlyIndex:true,types:true};go('list')};
pages.list=()=>{
 setPage(filter.onlyIndex?'Yeni bakım kartları':filter.fav?'Favorilerim':filter.fishOnly?'Balık profilleri':filter.reefBranch||filter.group||'Canlı ara',(filter.onlyIndex?desc(['Tür, familya veya bölge adıyla ara.','En az bir ölçüm için türe özgü aralık var.','Bakım notları grup düzeyinde. Türe özel ölçüm hedefi yok.'][filter.dTab||0]):'')+searchBox()+duo(action('filters','Filtrele','SlidersHorizontal','secondary'),action('compare',compare.length?'Karşılaştır ('+compare.length+')':'Karşılaştır','GitCompare','secondary'))+`<div id="results">${listContent()}</div>`,1,favTool(),filter.onlyIndex?tabs(['Tümü','Tür aralıkları','Grup rehberi'],filter.dTab||0,'directoryTab'):'');
 $('#query').oninput=e=>{filter.limit=60;filter.q=e.target.value;$('#results').innerHTML=listContent()};
};
function filters(){
 dialog('Filtrele',select('class','Kategori',[['','Tümü'],...classes.map((x,i)=>[i,x])],filter.kind)+select('water','Ortam',[['','Tümü'],...waters.map((x,i)=>[i,x])],filter.water)+select('sort','Sıralama',['Varsayılan','Ad sırası','Önce favoriler'],filter.sort)+
 select('coverage','Bilgi kapsamı',['Tüm kayıtlar','Bakım profilleri','Yeni bakım kartları'],filter.onlyProfiles?'Bakım profilleri':filter.onlyIndex?'Yeni bakım kartları':'Tüm kayıtlar')+toggle('commons','Çevrim dışı kaynaklı görsel',filter.commons)+toggle('fav','Yalnızca favoriler',filter.fav)+toggle('space','Sadece seçili alanda kayıtlı olanlar',filter.space)+toggle('types','Grup başlıklarını gizle',filter.types)+toggle('sourced','Yalnızca kaynak bağlantısı olanlar',filter.sourced)+toggle('unknown','Ortamı belirsiz grupları da göster',filter.unknown)+action('resetFilters','Sıfırla','RotateCcw','secondary'),v=>{
  filter={...filter,limit:60,onlyIndex:v.coverage==='Yeni bakım kartları',onlyProfiles:v.coverage==='Bakım profilleri',kind:v.class||null,water:v.water,sort:v.sort,commons:!!v.commons,fav:!!v.fav,space:!!v.space,types:!!v.types,sourced:!!v.sourced,unknown:!!v.unknown};
 },'Sonuçları göster');
}
const fold=(key,html,open=false)=>`<details ${open?'open':''}><summary>${esc(key)}</summary>${html}</details>`;
pages.card=id=>{
 const x=item(id),fav=state.favorites.includes(id);
 const caption=x.latin||x.group;
 const cv=['ras','beta','shrimp','spring','cow','monte','gecko','frog'].includes(x.pic)?pic(x.pic,'hero'):`<div style="display:grid;place-items:center">${pic(x.pic,'round big')}</div>`;
 const tc='Bakım aralıkları henüz doğrulanmadı.';
 const source=x.source?`<a href="${esc(x.source)}" target="_blank" rel="noopener noreferrer">${esc(x.scope)} · Aç</a><small>Kaynak, bilimsel ad veya grup düzeyinde olabilir. Kişisel notları, ticari adları ve görseldeki türü doğrulamaz.</small>`:'<p>Bu kayıt çalışma notu veya kategori başlığıdır. Doğrulanmış dış kaynak yok.</p>';
 const linked=state.spaces.filter(t=>t.stock.some(a=>a.id===id));
 setPage(x.name,cv+desc(caption+(x.example?' · Temsili grup görseli':' · Temsili görsel'))+'<div class="gap"></div>'+contextPicker()+
 duo(action('go:compat:'+id,'Uyumluluk','Heart','secondary'),action('compareItem:'+id,compare.includes(id)?'Seçimi kaldır':'Karşılaştır','GitCompare','secondary'))+
 action('stockForm:'+id,'Yaşam alanına ekle','Plus')+
 (compare.length===2?action('compare','İki kaydı karşılaştır','Scale','secondary'):'')+
 fieldSections(x)+careAction(x)+(x.observation?block(title('Neleri kaydedebilirim?')+esc(x.observation)+desc('Grup kartı · Bakım değerleri için tür seç.')+(x.id==='group_inv_0'?row('section:ants','Cinslere göz at','Bug'):items().filter(y=>y.type!=='Grup'&&y.section===x.section&&y.group===x.group).map(cardRow).join(''))):'')+
 supplement(x)+fold('Genel bilgiler',`<p>${esc(x.note)}</p>`+desc([classes[x.kind],x.group,waters[x.water]].join(' · ')),true)+
 (x.detail||waterKeys(x).length?'':fold('Ortam ve ölçümler',`<p>${esc(tc)}</p>`))+
 fold('Kayıtlı yaşam alanları',linked.map(t=>row('space:'+t.id,t.name,'Leaf',String(total(t,id))+' · '+t.phase)).join('')||desc('Henüz kayıt yok.'))+
 fold('Davranış ve bakım',row('go:compat:'+id,'Uyumluluk kontrolü','Heart'))+
 fold('Kaynaklar',source+(x.extraSource?guideSource({source:x.extraSource,scope:'GBIF · Ad kaydı'}):''),!!x.source),1,icon('fav:'+id,fav?'Star':'Heart',fav?'Favorilerden çıkar':'Favorilere ekle'));
};
pages.compare=()=>{
 if(compare.length!==2)return pages.list();
 const list=compare.map(item);
 const r=(t,fn)=>scene.args[0]==='diff'&&fn(list[0])===fn(list[1])?'':title(t)+duo(...list.map(x=>block(esc(fn(x)))));
 setPage('Karşılaştır',duo(...list.map(x=>button('card:'+x.id,pic(x.pic)+`<div class="title">${esc(x.name)}</div>`,'card cover comparePic')))+
 action('diff',scene.args[0]==='diff'?'Tüm bilgileri göster':'Yalnızca farkları göster','GitCompare','secondary')+
 riverCompare(list)+extraCompare(list,r)+
 (list.some(x=>x.river)?r('Yayılış',x=>x.river?.area||x.guide?.range||'—')+r('Üreme',x=>x.river?broodNotes[x.river.cycle][0]:x.guide?.breeding||x.profile?.cycle||'—'):'')+
 (list.some(x=>x.edition==='0.6.0')?r('Kayıt kapsamı',x=>x.edition==='0.6.0'?x.profile.form:'Profil'):'')+
 r('Grup',x=>x.group)+r('Bilimsel ad',x=>x.latin||'Belirsiz')+r('Ortam',waterName)+r('Sıcaklık',x=>x.tempTolerance?'12–28 °C · tolerans':x.temp?x.temp.join('–')+' °C':'Veri yok')+
 (list.some(x=>x.guide)?r('Azami standart boy',x=>x.guide?decimalTR(x.guide.size)+' cm':'—'):'')+
 ['pH','GH'].filter(k=>list.some(x=>waterRanges(x)[k])).map(k=>r(k,x=>waterRanges(x)[k]?trRange(waterRanges(x)[k],waterUnit(k)):'—')).join('')+
 (list.some(x=>x.guide||x.profile?.dims)?r('Önerilen taban',x=>x.guide?tankBase(x.guide):x.profile?.dims?x.profile.dims.slice(0,2).join(' × ')+' cm':'—'):'')+
 (list.some(x=>x.guide||x.profile)?r(list.some(x=>x.edition==='0.6.0')?'Tür kimliği':'Ayırt edici özellik',x=>x.guide?.mark||x.profile?.mark||'—'):'')+
 (list.some(x=>x.guide||x.profile?.facts.some(a=>a[0]==='Sosyal yapı'))?r('Sosyal yapı',x=>x.guide?.social||x.profile?.facts.find(a=>a[0]==='Sosyal yapı')?.[1]||'—'):'')+
 (list.some(x=>x.profile)?[...new Set(list.flatMap(x=>x.profile?.facts.map(a=>a[0])||[]))].filter(k=>!['Ortam','Grup','Su sıcaklığı','Sıcaklık','pH','GH','Önerilen pH','Önerilen sıcaklık','Sosyal yapı'].includes(k)).map(label=>r(label,x=>x.profile?.facts.find(a=>a[0]===label)?.[1]||'—')).join(''):'')+
 (list.some(x=>sexInfo(x))?r('Dişi–erkek ayrımı',x=>sexInfo(x)?.slice(0,2).filter(Boolean).join(' ')||sexInfo(x)?.[2]||'—'):'')+
 (list.some(x=>axesFor(x.id).length)?r('Görünüm',x=>axesFor(x.id).map(a=>a[1]).join(' · ')||'—'):'')+
 (current()?r(current().name,x=>current().stock.some(y=>y.id===x.id)?total(current(),x.id):'Kayıt yok'):'')+
 row('comparePick','Seçimleri değiştir','Pencil'),1);
};
pages.stock=()=>{
 const t=current();
 setPage(t.phase==='Dry Start'||t.tab===1?'Planlanan canlılar':'Canlılar ve bitkiler',contextPicker()+action('all','Canlı veya bitki ekle','Plus')+
 t.stock.map(x=>{const rec=item(x.id);return thumb('stockInfo:'+x.uid,rec.pic,x.nickname||stockLabel(x),[x.nickname?stockLabel(x):'',x.mode,x.count??'',x.sex,appearanceText(x),x.notes].filter(z=>z!=null&&z!=='').join(' · '),true)}).join('')+row('go:compat','Uyumluluğu incele','Heart'));
};
function stockForm(id,uidOld,suggestion={}){
 if(!current())return spaceEditor(0);
 const x=item(id),t=current(),old=t.stock.find(z=>z.uid===uidOld);
 dialog(old?'Kaydı düzenle':'Canlı ekle',(x.indexEntry?cardRow(x):thumb('card:'+id,x.pic,id==='bloody'?'Neocaridina davidi':x.name,x.latin))+(old?desc(t.name):spaceSelect())+
 select('mode','Sayım',['Kesin','Tahmini','Bilmiyorum'],old?.mode||(x.kind===1?'Bilmiyorum':'Kesin'))+field('count','Birey sayısı',old?.count??1,'number','min="0" step="1" max="100000000"')+`<div id="stockInfo"></div>`+
 fold('Birey bilgileri · isteğe bağlı',field('nickname','İsim veya grup',old?.nickname,'text','maxlength="45"')+select('sex','Cinsiyet',['','Erkek','Dişi','Karışık','Bilinmiyor'],old?.sex)+field('arrival','Eklenme tarihi',old?.arrival,'date'))+
 morphFields(id,old?.appearance||suggestion)+memo('notes','Notlar',old?.notes)+(old?action('removeStock:'+uidOld,'Bu kaydı kaldır','Trash2','secondary danger'):''),
 f=>{
  const target=old?t:state.spaces.find(v=>v.id===f.space);
  const count=f.mode==='Bilmiyorum'?null:number(f.count);
  if(count!==null&&(!Number.isSafeInteger(count)||count<0))throw Error('Sayıyı kontrol et.');
  const rec={id,uid:old?.uid||uid(),count,mode:f.mode,notes:f.notes,nickname:f.nickname?.trim()||'',sex:f.sex||'',arrival:f.arrival||''};
  if(axesFor(id).length)rec.appearance=readAppearance(id,f);
  window.writeStockEvent(target,old,rec);
  if(old)Object.assign(old,rec);else target.stock.push(rec);
  focusId=target.id;toast('Kayıt güncellendi.');
  if(scene.name!=='stock'&&scene.name!=='animal')return ()=>go('stock');
 });
 const form=modal.querySelector('form');
 function update(){
  const target=old?t:state.spaces.find(v=>v.id===form.elements.space.value);
  const unknown=form.elements.mode.value==='Bilmiyorum';
  form.elements.count.closest('label').hidden=unknown;form.elements.count.disabled=unknown;
  const preview={...target,stock:[...target.stock.filter(x=>x.uid!==uidOld),{id,mode:form.elements.mode.value,count:unknown?null:Number(form.elements.count.value)}]};
  $('#stockInfo').innerHTML=note(`Önceki sayı ${total(target,id)} · Yeni toplam ${total(preview,id)}`)+desc(evaluation(preview,x,state.logs).explain);
 }
 form.oninput=update;update();
}
Object.assign(handlers,{
 all(){filter={};go('list');$('#query').focus()},
 favorites(){filter={fav:true};go('list')},
 kind(k){filter={kind:+k};go('list')},
 card:id=>go('card',id),section:key=>go('section',key,String(current()?.water<3?current().water:0)),
 water(i){scene.args[1]=i;render()},antMode(i){if(+i){filter={section:'ants',types:true};go('list')}},
 browse(k){filter={section:k};go('list')},
 sectionFilter(k){filter={section:k};go('list');filters()},
 group(id){const g=item(id);filter={section:g.section,group:g.group,groupId:id,types:species.some(x=>x.group===g.group&&x.section===g.section)};go('list')},
 filters,resetFilters(){filter={};modal.close();render()},
 fav(id){state.favorites=state.favorites.includes(id)?state.favorites.filter(v=>v!==id):[...state.favorites,id];persist();render(true)},
 custom(group){
  dialog('Kişisel kayıt',field('name','Ad','','text','required maxlength="80"')+field('latin','Bilimsel ad')+select('kind','Kategori',classes,filter.kind??kinds[filter.section]??0,true)+select('water','Ortam',waters,group?2:filter.section==='ants'?3:filter.section?.startsWith('fish')?Number(filter.section.slice(-1)):current()?.water??4,true)+field('group','Grup',group||filter.group||'')+memo('note','Kişisel not'),f=>{
    const name=f.name.trim();if(!name)throw Error('Bir ad yaz.');
    const x={...f,name,id:uid(),kind:+f.kind,water:+f.water,type:'Kişisel',pic:'cat'+f.kind,section:group?'fish2':filter.section||'custom'};
    state.custom.push(x);return ()=>go('card',x.id);
  })
 },
 compareItem(id){compare=compare.includes(id)?compare.filter(v=>v!==id):compare.slice(-1).concat(id);render(true);toast(compare.length+' kayıt seçildi.')},
 compare(){if(compare.length===2)go('compare');else handlers.comparePick()},
 diff(){scene.args=scene.args[0]==='diff'?[]:['diff'];render(true)},
 comparePick(){const arr=items().map(x=>[x.id,x.name]);dialog('İki kayıt seç',select('a','Birinci',arr,compare[0]||'hengeli')+select('b','İkinci',arr,compare[1]||'espei'),f=>{
  if(f.a===f.b)throw Error('Farklı iki kayıt seç.');compare=[f.a,f.b];if(scene.name!=='compare')return ()=>go('compare')
 },'Karşılaştır')},
 stockForm,stockEdit(uid){stockForm(current().stock.find(x=>x.uid===uid).id,uid)},
 removeStock(id){confirmAct('Kaydı kaldır','Bu kayıt kaldırılacak. Geçmişi günlükte kalır.',()=>{const t=current();window.writeStockEvent(t,t.stock.find(x=>x.uid===id),null);t.stock=t.stock.filter(x=>x.uid!==id);if(scene.name==='animal')return ()=>back()})}
});


pages.tools=()=>{
 const next=state.tasks.filter(t=>!t.done).sort((a,b)=>a.date.localeCompare(b.date))[0];
 setPage('Araçlar',contextPicker()+(state.vacation>=dateKey()?note('Tatil modu · '+state.vacation+' '+(state.vacationNote||'')):'')+title('Bakım ve planlama')+
 stack(row('go:calendar','Takvim ve hatırlatıcılar','CalendarDays',next?timeString(next.date)+' · '+next.title:'Planlanmış görev yok')+
 row('task','Hatırlatıcı oluştur','Bell')+row('vacation','Tatil modu','Sun',state.vacation||'Kapalı'))+
 title('Hesaplama ve analiz')+stack(row('go:calc','Hesaplama araçları','Calculator')+
 row('need:stats','İstatistikler','ChartLine')+row('need:sim','Simülasyon','Waves')),3,'','',true);
};
pages.calc=(tabIdx=0)=>{
 const idx=+tabIdx||0,t=current()||{};
 const calcTabs=['Hacim & Kurulum','Dozlama','Tuzluluk','RO Karışım','CO₂ (pH–KH)','Elektrik'];
 const navBar=tabs(calcTabs,idx,'calcTab');
 const baseNet=number(t.net)>0?number(t.net):(volume(t)?Math.round(volume(t)*0.85*10)/10:100);
 let body='';
 if(idx===0){
  body=title('Hacim, taban, ısıtıcı ve filtre')+block(`<form id="calc">
  ${duo(decimal('w','En (cm)',t.width||60),decimal('d','Derinlik (cm)',t.depth||35))}
  ${duo(decimal('h','Yükseklik (cm)',t.height||35),decimal('sub','Taban kumu yüksekliği (cm)',5))}
  ${duo(decimal('drop','Buharlaşma düşüşü (cm)',1),decimal('percent','Su değişimi (%)',25))}
  </form><div id="answer"></div>`)+note('Kum yoğunluğu ortalama 1,5 kg/L, cam+dekor dahil toplam ağırlık yaklaşık tahmindir. Varsa kayıtlı net hacim su değişiminde kullanılır.');
 }else if(idx===1){
  body=title('Gübre, ilaç veya su düzenleyici dozlama')+block(`<form id="calc">
  ${decimal('vol','Tank net hacmi (L)',baseNet,'min="0.1"')}
  ${duo(decimal('dose','Etiket dozu (ml)',5,'min="0.01"'),decimal('per','Kaç litre için? (L)',100,'min="1"'))}
  ${duo(decimal('freq','Haftalık uygulama sayısı',2,'min="1"'),decimal('bottle','Şişe boyutu (ml)',250,'min="1"'))}
  </form><div id="answer"></div>`)+note('1 ml sıvı yaklaşık 20 damladır. İlaç ve gübrede her zaman üretici etiketindeki üst sınırı kontrol et.');
 }else if(idx===2){
  body=title('Tuzluluk (SG ↔ PPT) ve tuz miktarı')+block(`<form id="calc">
  ${decimal('vol','Hazırlanacak su hacmi (L)',Math.min(baseNet,30),'min="0.1"')}
  ${duo(decimal('sg','Hedef özgül ağırlık (SG)',t.water===1?1.010:1.025,'step="0.001" min="1.000" max="1.035"'),decimal('gpl','Tuz oranı (g/L · 35 ppt için ~38 g)',38,'min="25" max="45"'))}
  </form><div id="answer"></div>`)+note('Acı su genellikle 1.005–1.015 SG (7–20 ppt), deniz/resif akvaryumu 1.024–1.026 SG (32–35 ppt) aralığındadır. Son değeri mutlaka refraktometre ile doğrula.');
 }else if(idx===3){
  body=title('RO (Ozmoz) + Musluk suyu karışımı')+block(`<form id="calc">
  ${decimal('vol','Hazırlanacak toplam su (L)',Math.min(baseNet,30),'min="0.5"')}
  ${duo(decimal('tap','Musluk suyu GH veya TDS',250,'min="1"'),decimal('ro','RO suyu GH veya TDS',5,'min="0"'))}
  ${decimal('target','Hedef GH veya TDS',120,'min="0"')}
  </form><div id="answer"></div>`)+note('Aynı birimi kullandığın sürece (ikisi de °dGH veya ikisi de ppm TDS) karışım oranı birebir geçerlidir.');
 }else if(idx===4){
  body=title('pH ve KH ile çözünmüş CO₂ tahmini')+block(`<form id="calc">
  ${duo(decimal('ph','Ölçülen pH',6.8,'step="0.05" min="5.0" max="9.0"'),decimal('kh','Ölçülen KH (°dKH)',4,'step="0.5" min="0.5" max="20"'))}
  </form><div id="answer"></div>`)+note('Bu hesaplama karbonat tamponlu tatlı su içindir. Aktif toprak, humus asitleri veya fosfat tamponları pH’ı düşürdüğü için sonucu gerçekte olduğundan yüksek gösterebilir; kesin kontrol için drop checker kullan.');
 }else{
  body=title('Cihaza göre elektrik tüketimi ve maliyet')+block(`<form id="calc">
  ${select('devType','Ürün / Cihaz türü',['Isıtıcı','Aydınlatma / Işık','Filtre / Hava Motoru','Diğer'],'Isıtıcı')}
  ${duo(decimal('watt','Güç (Watt)',100,'min="1"'),decimal('price','Elektrik birim fiyatı (TL/kWh)',2.6,'step="0.1" min="0.1"'))}
  <div id="eHeater">${duo(decimal('targetT','Hedef su sıcaklığı (°C)',25,'min="15" max="35"'),decimal('roomT','Oda sıcaklığı (°C)',20,'min="5" max="35"'))}</div>
  <div id="eHours" style="display:none">${decimal('hours','Günlük çalışma süresi (saat)',8,'min="0.5" max="24"')}</div>
  </form><div id="answer"></div>`)+note('Isıtıcılar 24 saat sürekli yanmaz; oda sıcaklığı ile hedef sıcaklık arasındaki farka göre termostatın günde tahmini devrede kalma süresi hesaplanır.');
 }
 setPage('Hesaplama araçları',contextPicker()+body,3,'',navBar);
 handlers.calcTab=i=>{scene.args=[+i];render()};
 const form=$('#calc');
 function update(){
  const v=Object.fromEntries(new FormData(form));
  if(idx===0){
   const gross=liters(v.w,v.d,v.h),loss=number(v.drop)===0?0:liters(v.w,v.d,v.drop),percent=number(v.percent),subH=number(v.sub)||0;
   const net=volume(t)===gross&&number(t.net)>=0?number(t.net):gross*0.85;
   const subL=liters(v.w,v.d,subH)||0,subKg=subL*1.5;
   const heatW=Math.ceil(gross/25)*25,flowMin=Math.round(gross*5),flowMax=Math.round(gross*10),totalKg=Math.round(gross*1.18+subKg);
   $('#answer').innerHTML=!gross||loss===null||loss>gross||!(percent>=0&&percent<=100)?note('Ölçüleri ve yüzdeyi kontrol et.',true):
    `<hr>${facts([['Brüt hacim',decimalTR(gross)+' L'],['Tahmini net su',decimalTR(net)+' L'],['Su değişimi (%'+decimalTR(percent)+')',decimalTR(net*percent/100)+' L'],['Buharlaşma telafisi',decimalTR(loss)+' L'],['Taban kumu ('+decimalTR(subH)+' cm)',decimalTR(subL)+' L · ~'+decimalTR(subKg)+' kg'],['Isıtıcı önerisi',heatW+' W'],['Filtre debisi (5–10×)',flowMin+'–'+flowMax+' L/saat'],['Tahmini dolu ağırlık','~'+totalKg+' kg']])}`;
  }else if(idx===1){
   const vol=number(v.vol),dose=number(v.dose),per=number(v.per),freq=number(v.freq)||1,bottle=number(v.bottle)||0;
   if(!vol||!dose||!per){$('#answer').innerHTML=note('Hacim ve doz değerlerini gir.',true);return}
   const ml=vol*dose/per,drops=Math.round(ml*20),weekly=ml*freq,weeks=bottle>0?Math.floor(bottle/weekly):0;
   $('#answer').innerHTML=`<hr>${desc('Tek seferlik doz')}<b class="large">${decimalTR(ml)} ml</b>${facts([['Damla karşılığı','~'+drops+' damla'],['Haftalık toplam',decimalTR(weekly)+' ml'],['Şişe ömrü ('+decimalTR(bottle)+' ml)',weeks?weeks+' hafta (~'+decimalTR(weeks/4.3)+' ay)':'—']])}`;
  }else if(idx===2){
   const vol=number(v.vol),sg=number(v.sg),gpl=number(v.gpl)||38;
   if(!vol||!sg||sg<1||sg>1.04){$('#answer').innerHTML=note('Geçerli hacim ve 1.000–1.035 arası SG gir.',true);return}
   const ppt=(sg-1)*1000/0.753,grams=vol*(ppt/35)*gpl;
   const mode=ppt<2?'Tatlı su':ppt<22?'Acı su':ppt<31?'Düşük tuzlu su':'Deniz / Resif';
   $('#answer').innerHTML=`<hr>${desc('Gerekli deniz tuzu')}<b class="large">${decimalTR(grams)} g</b>${facts([['Tuzluluk karşılığı',decimalTR(ppt)+' ppt (‰)'],['Ortam sınıfı',mode],['Litre başına tuz',decimalTR(grams/vol)+' g/L']])}`;
  }else if(idx===3){
   const vol=number(v.vol),tap=number(v.tap),ro=number(v.ro),target=number(v.target);
   if(!vol||tap===null||ro===null||target===null||tap<=ro||target<ro||target>tap){$('#answer').innerHTML=note('Hedef değer RO ile musluk suyu arasında olmalıdır.',true);return}
   const tapRatio=(target-ro)/(tap-ro),tapL=vol*tapRatio,roL=vol-tapL;
   $('#answer').innerHTML=`<hr>${facts([['RO (ozmoz) suyu',decimalTR(roL)+' L (%'+Math.round((1-tapRatio)*100)+')'],['Musluk suyu',decimalTR(tapL)+' L (%'+Math.round(tapRatio*100)+')'],['Karışım sonucu',decimalTR(target)+' (hedef)']])}`;
  }else if(idx===4){
   const ph=number(v.ph),kh=number(v.kh);
   if(!ph||!kh){$('#answer').innerHTML=note('Geçerli pH ve KH değeri gir.',true);return}
   const co2=3*kh*Math.pow(10,7-ph);
   const status=co2<12?'Düşük · Bitkiler için yetersiz olabilir':co2<=30?'İdeal · Bitkili akvaryum hedef aralığı':co2<=40?'Yüksek · Balık solunumunu yakından izle':'Tehlikeli · Balıklar için zehirlenme riski!';
   $('#answer').innerHTML=`<hr>${desc('Tahmini çözünmüş CO₂')}<b class="large">${decimalTR(co2)} mg/L</b>${note(status,co2>30)}`;
  }else{
   const dev=v.devType||'Isıtıcı',watt=number(v.watt)||0,price=number(v.price)||2.6;
   const isH=dev==='Isıtıcı',isF=dev==='Filtre / Hava Motoru';
   const eh=$('#eHeater'),eh2=$('#eHours');
   if(eh)eh.style.display=isH?'':'none';
   if(eh2)eh2.style.display=isH?'none':'';
   if(isF&&form.hours&&!form._fSet){form.hours.value='24';form._fSet=true;}
   if(!isF)form._fSet=false;
   if(!watt){$('#answer').innerHTML=note('Cihazın Watt değerini gir.',true);return}
   let hrs=number(v.hours)||8,extraNote='';
   if(isH){
    const diff=Math.max(0,(number(v.targetT)||25)-(number(v.roomT)||20));
    const duty=diff===0?0.05:Math.min(0.85,diff*0.065);
    hrs=Math.round(24*duty*10)/10;
    extraNote=`Oda–su farkı ${decimalTR(diff)} °C → termostat günde tahmini ${decimalTR(hrs)} saat (%${Math.round(duty*100)}) devrede kalır.`;
   }
   const dayKwh=(watt*hrs)/1000,monKwh=dayKwh*30,monTL=monKwh*price,yrTL=monTL*12;
   $('#answer').innerHTML=`<hr>${desc('Tahmini aylık maliyet')}<b class="large">${decimalTR(monTL)} TL / ay</b>${facts([['Cihaz',dev+' ('+watt+' W)'],['Günlük çalışma',decimalTR(hrs)+' saat/gün'],['Günlük tüketim',decimalTR(dayKwh)+' kWh'],['Aylık tüketim',decimalTR(monKwh)+' kWh'],['Yıllık maliyet','~'+decimalTR(yrTL)+' TL']])}`+(extraNote?note(extraNote):'');
  }
 }
 form.oninput=update;update();
};
pages.sim=()=>{
 const t=current()||{width:27,depth:27,height:27,water:0,type:0,stock:[]};
 const simState=scene.simState||(scene.simState={
  habType:0,shape:0,water:0,w:45,d:27,h:30,
  waterLvl:.85,sub:'Dere kumu',subH:4,
  decor:'Kaya + Kök',woodCount:1,rockCount:4,autoSpin:false,
  species:[],
  yaw:-0.58,pitch:0.36,zoom:1
 });
 if(simState.shape===undefined)simState.shape=0;
 if(simState.zoom===undefined)simState.zoom=1;
 if(simState.woodCount===undefined)simState.woodCount=0;
 if(simState.rockCount===undefined)simState.rockCount=0;
 if(!simState.species){simState.species=[];}
 const shapeOpts=['Köşeli (Dikdörtgen / Küp)','Silindir / Kavanoz (Köşesiz)','Küre / Fanus (Köşesiz)'];
 const calcSimVol=()=>{
  const sw=number(simState.w)||0,sd=number(simState.d)||0,shv=number(simState.h)||0;
  if(simState.shape===1)return sw>0&&shv>0?Math.round(Math.PI*(sw/2)*(sw/2)*shv)/1000:null;
  if(simState.shape===2)return sw>0?Math.round((4/3)*Math.PI*Math.pow(sw/2,3))/1000:null;
  return liters(sw,sd,shv);
 };

 // Yaşam alanı türüne göre ortam, taban, dekor ve su doluluğu kuralları
 const isLandHab=[1,2,5].includes(simState.habType);
 const isAquaHab=simState.habType===0;
 if(isLandHab){simState.water=3;simState.waterLvl=0;}
 else if(isAquaHab&&simState.water===3){simState.water=0;}

 const aquaSubs={'Yok':null,'Aktif toprak':'#3b2b20','Silis kum':'#d8c7a3','Dere kumu':'#9b896f','Siyah bazalt':'#272a2e','Mercan kumu':'#ece4d4'};
 const landSubs={'Yok':null,'Torf / Toprak':'#4a3525','Hindistan cevizi torfu':'#5c3d24','Orman tabanı':'#3d3322','Çöl kumu':'#d9b37c','Alçı / Ytong':'#d5d8dc'};
 const activeSubs=isLandHab?landSubs:(isAquaHab?aquaSubs:{...aquaSubs,...landSubs});
 if(!(simState.sub in activeSubs))simState.sub='Yok';
 const subColors={...aquaSubs,...landSubs};

 const waterOpts=isLandHab?[[3,'Karasal']]:isAquaHab?[[0,'Tatlı su'],[1,'Tuzlu su'],[2,'Acı su']]:[[0,'Tatlı su'],[2,'Acı su'],[3,'Karasal']];
 const decorOpts=isLandHab?['Yok','Kaya + Kök / Dal','Sadece Dal / Kabuk','Sadece Kaya / Mağara']:['Yok','Kaya + Kök','Sadece Kaya','Sadece Kök'];
 if(!decorOpts.includes(simState.decor))simState.decor='Yok';

 const getChosen=()=>simState.species.map(e=>({sp:item(e.id),qty:e.qty})).filter(x=>x.sp);

 function analyzeSetup(gross){
  const entries=getChosen();
  if(!entries.length)return note('Simülasyona canlı veya bitki ekleyerek olası riskleri, avlanma tehlikelerini ve dikim kurallarını anında gör.');
  const risks=[],cautions=[],benefits=[];
  const tw=simState.water;
  for(const {sp,qty} of entries){
   if(sp.water!==4&&sp.water!==tw&&!(sp.waterOptions?.includes(tw))){
    risks.push(`Ortam uyumsuzluğu: ${sp.name} (${waterName(sp)}), seçilen ${waters[tw]} ortamında yaşayamaz.`);
   }
   const minVol=sp.guide?.base?(sp.guide.base[0]*sp.guide.base[1]*(sp.guide.base[2]||30)/1000):0;
   if(minVol&&gross&&gross<minVol*0.75){
    risks.push(`Hacim yetersiz: ${sp.name} için önerilen hacim ~${Math.round(minVol)} L, bu kurulum ${decimalTR(gross)} L.`);
   }
   if(sp.guide?.min&&qty<sp.guide.min){
    cautions.push(`Sürü sayısı (${sp.name}): ${qty} adet ekledin, en az ${sp.guide.min} adetlik grup önerilir.`);
   }
   if(sp.section==='plants'){
    const isEpi=['Epifitler','Eğreltiler','Yosunlar'].includes(sp.group)||/rizom|epifit|anubias|buce|microsorum|bolbitis|yosun/i.test(sp.name+' '+sp.latin+' '+(sp.detail23?.origin||''));
    const isFloat=sp.group==='Yüzenler';
    if(isEpi)cautions.push(`Dikim kuralı (${sp.name}): Rizomlu/epifit bitkidir — kuma gömemezsin! Kaya veya köke sabitle.`);
    else if(isFloat)benefits.push(`Yerleşim (${sp.name}): Su yüzeyinde serbest yüzer, ışığı yumuşatır.`);
    else benefits.push(`Dikim (${sp.name}): Taban malzemesine gömülerek dikilebilir.`);
   }
  }
  for(let i=0;i<entries.length;i++){
   for(let j=i+1;j<entries.length;j++){
    const a=entries[i].sp,b=entries[j].sp;
    for(const [x,y] of [[a,b],[b,a]]){
     if(x.section==='verte'&&y.section==='inv'&&['Diğer böcekler','Solucanlar'].includes(y.group)){
      risks.push(`Avlanma riski: ${x.name}, aynı alandaki ${y.name} bireyini avlayıp yiyebilir.`);
     }
     if(x.section==='verte'&&y.section==='verte'){
      risks.push(`Farklı tür birlikte bakım riski: ${x.name} ile ${y.name} aynı kafes/teraryumda stres, baskınlık veya avlanma sorunu çıkarır.`);
     }
     if(x.section==='plants'&&y.section?.startsWith('fish')&&/japon|goldfish|oscar|ciklet|skat|balon|silver dollar/i.test(y.name+' '+y.latin+' '+(y.detail23?.behavior||''))){
      cautions.push(`Bitki hasarı riski: ${y.name}, ${x.name} bitkisini sökebilir veya yapraklarını kemirebilir.`);
     }
    }
    const cmpHtml=riverCompare([a,b]);
    if(cmpHtml.includes('🔴 Riskli')){
     risks.push(`${a.name} + ${b.name}: Yüksek riskli eşleşme (ayrıntı için karttan uyum kontrolüne bak).`);
    }else if(cmpHtml.includes('Faydalı etkileşim')||cmpHtml.includes('Simbiyotik')||cmpHtml.includes('Biyoaktif')){
     benefits.push(`${a.name} + ${b.name}: Birbirini destekleyen faydalı etkileşim.`);
    }
   }
  }
  const u=arr=>[...new Set(arr)],uR=u(risks),uC=u(cautions),uB=u(benefits);
  const lvl=uR.length?'risk':uC.length?'caution':'good';
  return block(
   title('Kurulum Simülasyon Raporu')+
   `<div class="badge ${lvl==='good'?'':'warm'}" style="position:static;display:inline-block;margin-bottom:8px">${lvl==='risk'?'🔴 Bu kurulumda kritik riskler var':lvl==='caution'?'🟡 Dikkat edilmesi gereken noktalar var':'🟢 Uyumlu kurulum görünüyor'}</div>`+
   (uR.length?title('Karşılaşabileceğin problemler')+uR.map(s=>note(s,true)).join(''):'')+
   (uC.length?title('Dikkat edilecekler')+uC.map(s=>note(s,true)).join(''):'')+
   (uB.length?title('Faydalı noktalar')+uB.map(s=>note(s,false)).join(''):'')
  );
 }

 function renderSpeciesSection(){
  const entries=getChosen();
  const totalCount=entries.reduce((s,e)=>s+e.qty,0);
  const cEl=$('#simCount');if(cEl)cEl.textContent=`Simülasyondaki canlılar ve bitkiler (${entries.length} tür · ${totalCount} adet)`;
  const chEl=$('#simChips');
  if(chEl){
   chEl.innerHTML=entries.length?entries.map(({sp,qty})=>
    `<div class="card" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;margin-bottom:6px;gap:8px">`+
    `<span style="font-weight:600;font-size:.92rem">${esc(sp.name)}</span>`+
    `<div style="display:flex;align-items:center;gap:6px">`+
    button('simQty:'+sp.id+':-1','−','chip')+
    `<strong style="min-width:24px;text-align:center">${qty}</strong>`+
    button('simQty:'+sp.id+':1','+','chip')+
    button('simRemSp:'+sp.id,'×','chip')+
    `</div></div>`
   ).join(''):'';
  }
  const gross=liters(simState.w,simState.d,simState.h);
  const vEl=$('#simVerdict');if(vEl)vEl.innerHTML=analyzeSetup(gross);
 }

 const waterSelectHtml=`<label>Ortam<select name="water">${waterOpts.map(([val,lbl])=>`<option value="${val}" ${simState.water===val?'selected':''}>${lbl}</option>`).join('')}</select></label>`;
 const dimHtml=simState.shape===1
  ?duo(decimal('width','Çap (cm)',simState.w,'min="5" max="300"'),decimal('height','Yükseklik (cm)',simState.h,'min="5" max="200"'))
  :simState.shape===2
   ?decimal('width','Çap (cm)',simState.w,'min="5" max="200"')
   :duo(decimal('width','En (cm)',simState.w,'min="5" max="300"'),decimal('depth','Derinlik (cm)',simState.d,'min="5" max="200"'))+decimal('height','Yükseklik (cm)',simState.h,'min="5" max="150"');

 const forestText=({
  en:['Forest Creek · 45P','Explore the 3D sample aquarium','Back to setup'],
  de:['Waldbach · 45P','3D-Beispielaquarium ansehen','Zurück zur Planung']
 })[state.lang]||['Orman Deresi · 45P','Örnek akvaryumu 3D keşfet','Kuruluma dön'];
 const useBench=isAquaHab&&simState.shape===0&&!simState.classic;
 const benchSoils=['Silis kum','Dere kumu','Siyah bazalt','Aktif toprak','Mercan kumu','Yok'];
 const labels=({
  en:['Tank studio','Environment and tank shape','Classic view','Open saved layout','Illustrative fish and plants are separate from your species list.'],
  de:['Aquarienplanung','Umgebung und Beckenform','Klassische Ansicht','Gespeicherten Entwurf öffnen','Beispielfische und Pflanzen sind unabhängig von der Artenliste.']
 })[state.lang]||['Tank Atölyesi','Ortam ve tank biçimi','Klasik görünüm','Kayıtlı planı aç','Modeldeki balık ve bitkiler örnektir. Canlı listene otomatik eklenmez.'];
 const layouts=state.spaces.filter(s=>s.tankDesign);
 const plans='<select '+(layouts.length?'':'hidden ')+'id="layoutPicker" style="margin:10px 0" aria-label="'+labels[3]+'"><option value="">'+labels[3]+'</option>'+layouts.map((s,i)=>'<option value="'+i+'">'+esc(s.name)+'</option>').join('')+'</select>';
 const preview=`<div class="card" style="padding:10px;margin-bottom:12px"><canvas id="sim3d" width="480" height="300" style="width:100%;height:auto;border-radius:12px;background:radial-gradient(circle at 30% 15%,#163228,#07110d);touch-action:none;cursor:grab"></canvas>`+
  `<div class="chips" style="margin-top:8px">${[['iso','Sol Üst 3D'],['front','Önden'],['top','Üstten'],['zout','− Uzaklaştır'],['zin','+ Yakınlaştır'],['zreset','1×'],['auto',simState.autoSpin?'Durdur':'Döndür']].map(([k,l])=>button('simCam:'+k,l,k==='auto'&&simState.autoSpin?'chip on':'chip')).join('')}</div>`+
  `${desc('Sürükleyerek döndür · İki parmakla veya +/− ile yakınlaştır.')}</div>`;
 setPage('3D Kurulum Simülasyonu',
  (useBench?'<iframe id="tankBench" title="'+labels[0]+'" style="width:100%;height:695px;display:block;border:none;border-radius:14px;background:white"></iframe>'+plans+
   '<details style="margin:12px 0"><summary style="cursor:pointer;font-weight:650;padding:8px 0">'+labels[1]+'</summary>':contextPicker()+preview)+
  block(`<form id="sim">
   ${duo(select('habType','1. Yaşam alanı türü',habitats.slice(0,6),simState.habType,true),waterSelectHtml)}
   ${select('shape','Form / Şekil (Köşeli veya Köşesiz)',shapeOpts,simState.shape,true)}
   <div ${useBench?"hidden":""}>${dimHtml}
   ${select('sub','Taban malzemesi',Object.keys(activeSubs),simState.sub)}
   ${isLandHab?decimal('subH','Taban yüksekliği (cm)',simState.subH,'min="0" max="25"'):duo(decimal('subH','Taban yüksekliği (cm)',simState.subH,'min="0" max="25"'),decimal('waterPct','Su doluluğu (%)',Math.round(simState.waterLvl*100),'min="0" max="100"'))}
   ${select('decor','Dekor / Hardscape',decorOpts,simState.decor)}
   ${duo(field('woodCount','Dal / Kök sayısı (0-6)',simState.woodCount,'number','min="0" max="6"'),field('rockCount','Kaya sayısı (0-8)',simState.rockCount,'number','min="0" max="8"'))}
  </div></form><div id="answer" ${useBench?"hidden":""}></div>`)+
  (isAquaHab&&simState.shape===0?action('simSwitch',labels[useBench?2:0],'Box','secondary'):'')+
  (useBench?'</details>'+desc(labels[4]):'')+
  `<h2 class="sec" id="simCount">Simülasyondaki canlılar ve bitkiler</h2>`+
  action('simPickSpecies','Canlı veya bitki ekle','Plus')+
  `<div id="simChips" style="margin:8px 0"></div>`+
  `<div id="simVerdict"></div>`+
  duo(action('simClear','Listeyi temizle','RotateCcw','secondary'),action('newSim','Plan olarak kaydet','Copy'))+
  (isAquaHab?'<div id="forestLink" class="card" style="padding:5px 10px;margin-bottom:12px">'+row('openForest45',forestText[0],'Fish',forestText[1])+'</div>':''),3);
 handlers.simSwitch=()=>{simState.classic=!simState.classic;render(true)};
 const picker=$('#layoutPicker');
 if(picker)picker.onchange=()=>{if(picker.value)handlers.loadSimLayout(+picker.value)};
 handlers.loadSimLayout=i=>{
  const plan=state.spaces.filter(s=>s.tankDesign)[i],v=plan.tankDesign;
  Object.assign(simState,{tankDesign:v,w:v.w,d:v.d,h:v.h,waterLvl:v.fill/100,water:plan.water||0,
   sub:benchSoils[v.soil],subH:v.layer,species:(plan.stock||[]).map(x=>({id:x.id,qty:+x.count||1}))});
  render(true)
 };

 handlers.openForest45=()=>{
  if(!isAquaHab||simState.water!==0||document.getElementById('forest45'))return;
  const overlay=document.createElement('dialog'),back=document.createElement('button'),frame=document.createElement('iframe');
  overlay.id='forest45';overlay.setAttribute('aria-label',forestText[0]);
  overlay.style.cssText='position:fixed;inset:0;width:100vw;max-width:none;height:100vh;height:100dvh;max-height:none;margin:0;padding:0;border:none;border-radius:0;background:#082322;overflow:hidden;color:#efffee';
  back.type='button';back.textContent='←  '+forestText[2];
  back.style.cssText='display:block;height:42px;margin:0;padding:0 20px;border:0;font:inherit;font-weight:600;font-size:14px;background:transparent;color:#d7f5c8;cursor:pointer';
  back.onclick=()=>overlay.close();
  const n=simState.species.find(e=>e.id==='hengeli')?.qty;
  frame.title=forestText[0];frame.allow='fullscreen';
  frame.style.cssText='display:block;background:#082322;width:100%;height:calc(100% - 42px);border:none';
  frame.src='Exodex-45P.html?lang='+encodeURIComponent(state.lang||'tr')+(n>0&&n<=24?'&n='+n:'');
  overlay.append(back,frame);
  overlay.onclose=()=>{frame.remove();overlay.remove()};
  document.body.append(overlay);overlay.showModal();
 };
 handlers.simCam=k=>{
  if(k==='front'){simState.yaw=0;simState.pitch=0.14;simState.autoSpin=false;}
  else if(k==='iso'){simState.yaw=-0.58;simState.pitch=0.36;simState.autoSpin=false;}
  else if(k==='top'){simState.yaw=-0.02;simState.pitch=0.92;simState.autoSpin=false;}
  else if(k==='zin'){simState.zoom=Math.min(3.8,+(simState.zoom*1.25).toFixed(2));}
  else if(k==='zout'){simState.zoom=Math.max(0.65,+(simState.zoom/1.25).toFixed(2));}
  else if(k==='zreset'){simState.zoom=1;}
  else if(k==='auto'){simState.autoSpin=!simState.autoSpin;}
 };

 // Seçilen yaşam alanına göre filtrelenmiş Mini Ansiklopedi
 handlers.simPickSpecies=()=>{
  const pool=species.filter(x=>{
   if(x.type!=='Kayıt'||x.hiddenDup)return false;
   if(isLandHab){
    // Teraryum / Vivaryum / Formikaryum -> Balık ASLA çıkmaz!
    if(x.section.startsWith('fish'))return false;
    if(simState.habType===5&&!['ants','inv','plants'].includes(x.section))return false;
    return x.water===3||x.water===4||(x.waterOptions?.includes(3))||x.section==='verte'||x.section==='ants';
   }
   if(isAquaHab){
    // Akvaryum -> Sürüngen ve Karınca çıkmaz; seçilen su tipine uygun canlılar çıkar
    if(['verte','ants'].includes(x.section))return false;
    return x.water===simState.water||x.water===4||(x.waterOptions?.includes(simState.water));
   }
   return true;
  });
  let cat='all',q='';
  const cats=isLandHab
   ?(simState.habType===5?[['all','Tümü'],['ants','Karınca'],['inv','Omurgasız'],['plants','Bitki']]:[['all','Tümü'],['verte','Sürüngen/Amfibi'],['inv','Omurgasız'],['ants','Karınca'],['plants','Bitki']])
   :isAquaHab
    ?[['all','Tümü'],['fish','Balık'],['plants','Bitki'],['inv','Omurgasız']]
    :[['all','Tümü'],['fish','Balık'],['plants','Bitki'],['inv','Omurgasız'],['verte','Sürüngen/Amfibi'],['ants','Karınca']];
  const renderList=()=>{
   const nq=normal(q).trim();
   const hits=pool.filter(x=>(cat==='all'||(cat==='fish'?x.section.startsWith('fish'):x.section===cat))&&(!nq||normal(x.name+' '+(x.latin||'')+' '+x.group).includes(nq))).slice(0,30);
   return hits.length?hits.map(x=>thumb('simAddSp:'+x.id,x.pic,x.name,[x.latin,x.group,waterName(x)].filter(Boolean).join(' · '),true)).join(''):note('Bu yaşam alanı için eşleşen tür bulunamadı.');
  };
  dialog(`Mini Ansiklopedi · ${habitats[simState.habType]}`,
   `<div class="chips" id="simCats" style="margin-bottom:8px">${cats.map(([k,l])=>button('simCat:'+k,l,k==='all'?'chip on':'chip')).join('')}</div>`+
   '<label class="search">'+svg('Search')+'<input id="simQ" type="search" placeholder="Tür veya grup ara..."></label><div id="simList" style="margin-top:10px">'+renderList()+'</div>');
  handlers.simCat=k=>{cat=k;$('#simList').innerHTML=renderList();};
  const inp=$('#simQ');if(inp)inp.oninput=e=>{q=e.target.value;$('#simList').innerHTML=renderList()};
 };

 handlers.simAddSp=id=>{
  const ex=simState.species.find(e=>e.id===id);
  if(ex)ex.qty=Math.min(99,ex.qty+1);
  else simState.species.push({id,qty:1});
  modal.close();renderSpeciesSection();
 };
 handlers.simQty=(id,delta)=>{
  const ex=simState.species.find(e=>e.id===id);if(!ex)return;
  ex.qty=Math.max(1,Math.min(99,ex.qty+(+delta)));
  renderSpeciesSection();
 };
 handlers.simRemSp=id=>{simState.species=simState.species.filter(e=>e.id!==id);renderSpeciesSection();};
 handlers.simClear=()=>{simState.species=[];renderSpeciesSection();};

 function update(e){
  const v=Object.fromEntries(new FormData($('#sim')));
  const newHab=+v.habType||0,newShape=+v.shape||0;
  const habChanged=newHab!==simState.habType,shapeChanged=newShape!==simState.shape;
  simState.habType=newHab;simState.shape=newShape;
  if(habChanged||shapeChanged){
   if(habChanged){
    if([1,2,5].includes(newHab)){simState.water=3;simState.waterLvl=0;simState.sub='Yok';}
    else{simState.water=0;simState.sub='Yok';}
    if(newHab===4&&!shapeChanged)simState.shape=1; // Jararyum seçilince otomatik Silindir/Kavanoz!
   }
   return render(true);
  }
  simState.water=+v.water??simState.water;
  if(useBench&&e?.target?.name==='water'){
   const target=$('#tankBench')?.contentWindow;
   target?.postMessage({channel:'exodex-tank',op:'showFish',data:simState.water===0},'*')
  }
  const forestLink=document.getElementById('forestLink');if(forestLink)forestLink.hidden=simState.water!==0;
  simState.w=v.width===''?'':Math.max(0,number(v.width)||0);
  simState.d=simState.shape===0?(v.depth===''?'':Math.max(0,number(v.depth)||0)):simState.w;
  simState.h=simState.shape===2?simState.w:(v.height===''?'':Math.max(0,number(v.height)||0));
  simState.sub=v.sub||'Yok';
  simState.subH=v.subH===''?'':Math.max(0,number(v.subH)||0);
  const oldDec=simState.decor;
  simState.decor=v.decor||'Yok';
  let wc=Math.max(0,Math.min(6,Math.round(number(v.woodCount)||0)));
  let rc=Math.max(0,Math.min(8,Math.round(number(v.rockCount)||0)));
  if(simState.decor!==oldDec){
   if(simState.decor==='Yok'){wc=0;rc=0;}
   else{
    if((simState.decor.includes('Kök')||simState.decor.includes('Dal'))&&wc===0)wc=2;
    if(!simState.decor.includes('Kök')&&!simState.decor.includes('Dal'))wc=0;
    if(simState.decor.includes('Kaya')&&rc===0)rc=3;
    if(!simState.decor.includes('Kaya'))rc=0;
   }
   const wi=$('#sim [name=woodCount]'),ri=$('#sim [name=rockCount]');
   if(wi)wi.value=wc;if(ri)ri.value=rc;
  }
  simState.woodCount=wc;simState.rockCount=rc;
  if(!isLandHab&&v.waterPct!==undefined)simState.waterLvl=simState.water===3?0:Math.max(0,Math.min(1,(number(v.waterPct)||0)/100));
  const gross=calcSimVol();
  $('#answer').innerHTML=gross?facts([['Brüt hacim',decimalTR(gross)+' L'],['Taban malzemesi',decimalTR((gross*(number(simState.subH)||0)/Math.max(1,number(simState.h)||1))*1.5)+' kg']]):'';
  renderSpeciesSection();
 }
 $('#sim').oninput=update;update();

 // Akıcı 60fps 3D Perspektif Motoru (Gerçek cm ölçeği, yakınlaştırma, çok dallı kökler, yüksek detaylı canlılar)
 if(window._simRaf){cancelAnimationFrame(window._simRaf);window._simRaf=0;}
 const editor=$('#tankBench');
 if(editor){
  const onMessage=e=>{
   if(!editor.isConnected||e.source!==editor.contentWindow||e.data?.channel!=='exodex-tank')return;
   const {op,data:v}=e.data;
   if(op==='height'&&Number.isFinite(v))editor.style.height=Math.max(280,Math.min(1300,v))+'px';
   if(op!=='ready'&&op!=='change')return;
   if(!v||![v.w,v.d,v.h,v.layer,v.fill].every(Number.isFinite)||!benchSoils[v.soil]||!Array.isArray(v.items)||v.items.length>38)return;
   const wc=v.items.filter(x=>x.kind===1).length,rc=v.items.filter(x=>x.kind===0).length;
   const decor=wc?(rc?'Kaya + Kök':'Sadece Kök'):(rc?'Sadece Kaya':'Yok');
   const sub=benchSoils[v.soil];
   Object.assign(simState,{tankDesign:v,w:v.w,d:v.d,h:v.h,subH:v.layer,waterLvl:v.fill/100,woodCount:wc,rockCount:rc,sub,decor});
   const form=$('#sim');
   for(const [k,n] of Object.entries({width:v.w,depth:v.d,height:v.h,waterPct:v.fill,subH:v.layer,sub,woodCount:wc,rockCount:rc,decor}))form.elements[k].value=n;
   renderSpeciesSection()
  };
  addEventListener('message',onMessage);
  const cleanup=new MutationObserver(()=>{if(!editor.isConnected){removeEventListener('message',onMessage);cleanup.disconnect()}});
  cleanup.observe(main,{childList:true,subtree:true});
  const seed={...simState.tankDesign,w:+simState.w||45,d:+simState.d||27,h:+simState.h||30,
   fill:simState.waterLvl*100,layer:+simState.subH||0,soil:benchSoils.indexOf(simState.sub)};
  editor.src='Exodex-Atolye.html?embed=1&lang='+encodeURIComponent(state.lang||'tr')+(simState.water===0?'':'&fish=off')+'#'+encodeURIComponent(JSON.stringify(seed));
  return
 }
 const cvs=$('#sim3d');
 const ctx=cvs&&cvs.getContext?cvs.getContext('2d'):null;
 if(ctx){
  let drag=false,lx=0,ly=0,pinchDist=0,frame=0;
  let curSub=number(simState.subH)||0,curWtr=simState.waterLvl||0;
  const bubbles=Array.from({length:10},(_,i)=>({x:(Math.sin(i*7.3)*0.36),z:(Math.cos(i*4.1)*0.36),y:Math.random(),r:1.2+(i%3)*0.5,spd:0.002+(i%3)*0.0008}));
  const aquaLight=ctx.createRadialGradient(160,24,10,240,120,230);
  aquaLight.addColorStop(0,'rgba(140,235,255,0.22)');aquaLight.addColorStop(1,'rgba(0,0,0,0)');
  const landLight=ctx.createRadialGradient(160,24,10,240,120,230);
  landLight.addColorStop(0,'rgba(255,214,130,0.24)');landLight.addColorStop(1,'rgba(0,0,0,0)');

  const down=e=>{
   simState.autoSpin=false;
   if(e.touches&&e.touches.length===2){
    drag=false;
    pinchDist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
    return;
   }
   drag=true;const p=e.touches?e.touches[0]:e;lx=p.clientX;ly=p.clientY;
  };
  const move=e=>{
   if(e.touches&&e.touches.length===2){
    const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
    if(pinchDist>0){simState.zoom=Math.max(0.65,Math.min(3.8,simState.zoom*(d/pinchDist)));}
    pinchDist=d;return;
   }
   if(!drag)return;const p=e.touches?e.touches[0]:e;
   simState.yaw+=(p.clientX-lx)*0.009;
   simState.pitch=Math.max(0.14,Math.min(0.92,simState.pitch+(p.clientY-ly)*0.007));
   lx=p.clientX;ly=p.clientY;
  };
  const up=()=>{drag=false;pinchDist=0;};
  cvs.onmousedown=down;cvs.ontouchstart=down;cvs.onmousemove=move;cvs.ontouchmove=move;cvs.onmouseup=up;cvs.ontouchend=up;
  cvs.onwheel=e=>{e.preventDefault();simState.zoom=Math.max(0.65,Math.min(3.8,simState.zoom*(e.deltaY<0?1.12:0.89)));};

  function proj(x,y,z){
   const cy=Math.cos(simState.yaw),sy=Math.sin(simState.yaw),cp=Math.cos(simState.pitch),sp=Math.sin(simState.pitch);
   const x1=x*cy-z*sy,z1=x*sy+z*cy;
   const y2=y*cp+z1*sp,z2=-y*sp+z1*cp;
   const fov=(410*(simState.zoom||1))/(4.1+z2);
   return [240+x1*fov,162-y2*fov,z2,fov/100];
  }
  function poly(pts,fill,stroke,lw=1.2){
   ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
   if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}
  }
  function ring(y,rx,rz,n=28){
   const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pts.push(proj(Math.cos(a)*rx,y,Math.sin(a)*rz));}
   return pts;
  }
  function draw(){
   if(!document.querySelector('#sim3d')){window._simRaf=0;return;}
   if(document.getElementById('forest45')){window._simRaf=requestAnimationFrame(draw);return;}
   frame++;
   if(simState.autoSpin)simState.yaw+=0.003;
   const targetSub=number(simState.subH)||0;
   curSub+=(targetSub-curSub)*0.10;
   curWtr+=((simState.waterLvl||0)-curWtr)*0.08;
   ctx.clearRect(0,0,480,300);

   const isLandNow=simState.water===3||[1,2,5].includes(simState.habType);
   ctx.fillStyle=isLandNow?landLight:aquaLight;ctx.fillRect(0,0,480,300);

   const sw=number(simState.w)||0,sd=simState.shape===0?(number(simState.d)||0):sw,shv=simState.shape===2?sw:(number(simState.h)||0);
   if(sw<=0||sd<=0||shv<=0){
    ctx.fillStyle='rgba(220,248,238,0.75)';ctx.font='600 14px system-ui,sans-serif';ctx.textAlign='center';
    ctx.fillText(simState.shape===2?'Çap (cm) girerek 3B fanusu oluştur.':simState.shape===1?'Çap ve Yükseklik (cm) girerek 3B kavanozu oluştur.':'En, Derinlik ve Yükseklik (cm) girerek',240,142);
    if(simState.shape===0)ctx.fillText('3B yaşam alanını oluştur.',240,164);
    window._simRaf=requestAnimationFrame(draw);return;
   }

   const mx=Math.max(sw,sd,shv,1);
   const W=sw/mx*1.65,D=sd/mx*1.65,H=shv/mx*1.65;
   const hw=W/2,hd=D/2,hh=H/2;
   const box=(y0,y1)=>[[-hw,y0,-hd],[hw,y0,-hd],[hw,y0,hd],[-hw,y0,hd],[-hw,y1,-hd],[hw,y1,-hd],[hw,y1,hd],[-hw,y1,hd]].map(p=>proj(...p));

   if(simState.shape===0){
    const sh=box(-hh-0.04,-hh-0.04);
    poly([sh[0],sh[1],sh[2],sh[3]],'rgba(0,0,0,0.34)');
   }else{
    poly(ring(-hh-0.04,hw,hd),'rgba(0,0,0,0.34)');
   }

   const subCol=subColors[simState.sub];
   const subFrac=Math.min(0.45,curSub/Math.max(1,shv));
   const floorY=-hh+H*subFrac;
   if(subCol&&subFrac>0.005){
    if(simState.shape===0){
     const s=box(-hh,floorY);
     poly([s[0],s[1],s[5],s[4]],subCol);poly([s[1],s[2],s[6],s[5]],subCol);
     poly([s[2],s[3],s[7],s[6]],subCol);poly([s[3],s[0],s[4],s[7]],subCol);
     poly([s[4],s[5],s[6],s[7]],subCol,'rgba(255,255,255,0.14)',1);
    }else{
     const r0=ring(-hh,hw,hd),r1=ring(floorY,hw,hd);
     poly(r0,subCol);poly(r1,subCol,'rgba(255,255,255,0.16)',1);
    }
   }

   const drawables=[];
   const unitPerCm=W/Math.max(12,sw);
   const cmScale=(cm,ps)=>Math.max(0.16,(cm*unitPerCm*100)/22)*ps;

   // Çoklu doğal kayalar (Seiryu / Dragon tarzı fasetli 3B gölgelendirme)
   const rockCnt=simState.rockCount||0;
   for(let r=0;r<rockCnt;r++){
    const a=r*2.15+0.4,dist=0.14+(r%3)*0.11;
    const rx3=Math.cos(a)*W*dist,rz3=Math.sin(a)*D*dist;
    const rw=(12+(r%3)*6),rh=(10+(r%2)*7);
    const [rx,ry,rz,rs]=proj(rx3,floorY+0.04,rz3);
    drawables.push({z:rz,fn:()=>{
     const k=rs*Math.min(1.25,Math.max(0.55,unitPerCm*32));
     ctx.fillStyle='rgba(0,0,0,0.28)';ctx.beginPath();ctx.ellipse(rx,ry+rh*0.45*k,rw*1.05*k,rh*0.32*k,0,0,Math.PI*2);ctx.fill();
     const rg=ctx.createLinearGradient(rx-rw*k,ry-rh*k,rx+rw*k,ry+rh*k);
     rg.addColorStop(0,'#7b8794');rg.addColorStop(0.5,'#52606d');rg.addColorStop(1,'#323f4b');
     ctx.fillStyle=rg;ctx.beginPath();
     ctx.moveTo(rx-rw*k,ry+rh*0.4*k);ctx.lineTo(rx-rw*0.65*k,ry-rh*0.6*k);ctx.lineTo(rx+rw*0.2*k,ry-rh*k);
     ctx.lineTo(rx+rw*0.95*k,ry-rh*0.15*k);ctx.lineTo(rx+rw*0.75*k,ry+rh*0.45*k);ctx.closePath();ctx.fill();
     ctx.fillStyle='rgba(255,255,255,0.16)';ctx.beginPath();
     ctx.moveTo(rx-rw*0.65*k,ry-rh*0.6*k);ctx.lineTo(rx+rw*0.2*k,ry-rh*k);ctx.lineTo(rx+rw*0.05*k,ry-rh*0.1*k);ctx.closePath();ctx.fill();
    }});
   }

   // Çoklu doğal dal & kökler (kalın ana gövde + kıvrımlı yan dallar + ince örümcek kök uçları)
   const woodCnt=simState.woodCount||0;
   for(let wIdx=0;wIdx<woodCnt;wIdx++){
    const side=wIdx%2===0?1:-1,spread=(Math.floor(wIdx/2)*0.18);
    const bx=side*(W*(0.16+spread*0.45)),bz=(wIdx%3-1)*D*0.18;
    const topH=H*(0.42+(wIdx%3)*0.14);
    const p0=proj(bx,floorY,bz);
    const pMid=proj(bx-side*W*0.14,floorY+topH*0.52,bz-D*0.06);
    const pTip=proj(bx-side*W*0.28,floorY+topH,bz-D*0.14);
    const b1=proj(bx-side*W*0.06,floorY+topH*0.86,bz+D*0.12);
    const b2=proj(bx-side*W*0.22,floorY+topH*0.74,bz+D*0.06);
    const b3=proj(bx+side*W*0.04,floorY+topH*0.58,bz-D*0.15);
    const t1=proj(bx-side*W*0.34,floorY+topH*1.08,bz-D*0.18);
    const t2=proj(bx-side*W*0.14,floorY+topH*0.98,bz+D*0.18);
    drawables.push({z:pMid[2],fn:()=>{
     const k=p0[3];ctx.lineCap='round';ctx.lineJoin='round';
     // Ana gövde (koyu kabuk + açık vurgu)
     ctx.strokeStyle='#4a2c16';ctx.lineWidth=7.2*k;ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.quadraticCurveTo(pMid[0]+5*k,pMid[1]+3*k,pTip[0],pTip[1]);ctx.stroke();
     ctx.strokeStyle='#7c4d2b';ctx.lineWidth=3.2*k;ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.quadraticCurveTo(pMid[0]+4*k,pMid[1]+2*k,pTip[0],pTip[1]);ctx.stroke();
     // Taban kök ayakları
     ctx.strokeStyle='#4a2c16';ctx.lineWidth=4.2*k;
     ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p0[0]+side*9*k,p0[1]+4*k);ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p0[0]-side*8*k,p0[1]+5*k);ctx.stroke();
     // Yan dallar
     ctx.strokeStyle='#5c381d';ctx.lineWidth=3.8*pMid[3];
     ctx.beginPath();ctx.moveTo(pMid[0],pMid[1]);ctx.quadraticCurveTo((pMid[0]+b1[0])/2,(pMid[1]+b1[1])/2-5,b1[0],b1[1]);ctx.stroke();
     ctx.lineWidth=3.0*pMid[3];
     ctx.beginPath();ctx.moveTo(pMid[0],pMid[1]);ctx.lineTo(b2[0],b2[1]);ctx.moveTo(pMid[0],pMid[1]);ctx.lineTo(b3[0],b3[1]);ctx.stroke();
     // İnce spiderwood / dal uçları
     ctx.strokeStyle='#8b5a34';ctx.lineWidth=1.5*pTip[3];
     ctx.beginPath();ctx.moveTo(pTip[0],pTip[1]);ctx.lineTo(t1[0],t1[1]);ctx.moveTo(b1[0],b1[1]);ctx.lineTo(t2[0],t2[1]);ctx.stroke();
    }});
   }

   const waterTop=-hh+H*curWtr+Math.sin(frame*0.025)*0.008;
   if(curWtr>0.15){
    for(const b of bubbles){
     b.y+=b.spd;if(b.y>1)b.y=0;
     const by=floorY+(waterTop-floorY)*b.y;
     const [bx,by2,bz,bs]=proj(b.x*W+Math.sin(frame*0.04+b.y*6)*0.015,by,b.z*D);
     drawables.push({z:bz,fn:()=>{ctx.strokeStyle='rgba(205,245,255,0.40)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(bx,by2,b.r*bs,0,Math.PI*2);ctx.stroke();}});
    }
   }

   // Yüksek detaylı 3B balık gövdesi + solungaç + yüzgeç ışını yardımcıları
   function drawShadedBody(px,py,rx,ry,dir,topC,midC,botC){
    const g=ctx.createLinearGradient(px,py-ry,px,py+ry);
    g.addColorStop(0,topC);g.addColorStop(0.55,midC);g.addColorStop(1,botC);
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(px,py,rx,ry,0,0,Math.PI*2);ctx.fill();
    // Solungaç kapağı (operculum)
    ctx.strokeStyle='rgba(0,0,0,0.22)';ctx.lineWidth=Math.max(0.6,ry*0.14);
    ctx.beginPath();ctx.arc(px+dir*rx*0.38,py,ry*0.62,dir>0?Math.PI*0.65:-Math.PI*0.35,dir>0?Math.PI*1.35:Math.PI*0.35);ctx.stroke();
    // Şeffaf göğüs yüzgeci (hafif çırpınan)
    const flut=Math.sin(frame*0.16)*ry*0.18;
    ctx.fillStyle='rgba(255,255,255,0.28)';ctx.beginPath();
    ctx.ellipse(px+dir*rx*0.12,py+ry*0.38+flut,rx*0.26,ry*0.18,dir*0.45,0,Math.PI*2);ctx.fill();
   }
   function drawEye(px,py,r,iris='#f8fafc'){
    ctx.fillStyle=iris;ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#09090b';ctx.beginPath();ctx.arc(px,py,r*0.58,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px-r*0.22,py-r*0.22,r*0.22,0,Math.PI*2);ctx.fill();
   }
   function drawFinRays(x0,y0,x1,y1,x2,y2,col,cnt=5){
    ctx.strokeStyle=col;ctx.lineWidth=0.7;
    for(let i=1;i<cnt;i++){const t=i/cnt;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1+(x2-x1)*t,y1+(y2-y1)*t);ctx.stroke();}
   }

   // Tüm canlı ailelerini kapsayan gerçek cm ölçekli, yüksek detaylı 3B çizim motoru
   let gIdx=0;
   getChosen().forEach(({sp,qty})=>{
    const n=Math.min(10,Math.max(1,qty));
    const nm=(sp.name+' '+(sp.latin||'')+' '+(sp.group||'')).toLowerCase();
    const isCoral=/mercan|coral|anemon|polip|zoa|euphyllia|acropora|montipora|torch|hammer|leather|xenia|mushroom|gorgon/i.test(nm);
    for(let c=0;c<n;c++){
     const idx=gIdx++;
     const ang=idx*2.35,rad=0.22+((idx%3)*0.08);
     if(isCoral){
      const bx=Math.cos(ang)*rad*W,bz=Math.sin(ang)*rad*D;
      const [px,py,pz,ps]=proj(bx,floorY+0.05,bz);
      const s=cmScale(8,ps);
      const col=['#f472b6','#fb7185','#a78bfa','#34d399','#fbbf24','#38bdf8'][idx%6];
      drawables.push({z:pz,fn:()=>{
       ctx.fillStyle='#475569';ctx.beginPath();ctx.ellipse(px,py+4*s,10*s,4.5*s,0,0,Math.PI*2);ctx.fill();
       for(let k=-3;k<=3;k++){
        const a=-Math.PI/2+k*0.28+Math.sin(frame*0.04+idx+k)*0.08;
        const len=(10+(k%2?3:0))*s;
        ctx.strokeStyle=col;ctx.lineWidth=2.6*s;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(px+k*1.5*s,py+1*s);ctx.lineTo(px+Math.cos(a)*len,py+Math.sin(a)*len);ctx.stroke();
        ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px+Math.cos(a)*len,py+Math.sin(a)*len,1.5*s,0,Math.PI*2);ctx.fill();
       }
      }});
     }else if(sp.section==='plants'){
      const bx=Math.cos(ang)*rad*W,bz=Math.sin(ang)*rad*D,sway=Math.sin(frame*0.022+idx)*0.022;
      const isRed=/rotala|ludwigia|alternanthera|red|kırmızı|macrandra|reineckii|blood/i.test(nm);
      const isCarpet=/monte carlo|micranthemum|cuba|callitrichoides|glosso|parvula|eleocharis|hairgrass|lilaeopsis|marsilea|utricularia|staurogyne|zemin|halı|taban/i.test(nm)||sp.group==='Zemin';
      const isFloat=sp.group==='Yüzenler'||/salvinia|frogbit|limnobium|pistia|su marulu|su mercimeği|duckweed|lemna|phyllanthus|red root|azolla|yüzen/i.test(nm);
      const isMoss=sp.group==='Yosunlar'||/moss|yosun|fissidens|riccia|pelia|subwassertang/i.test(nm);
      const isFern=sp.group==='Eğreltiler'||/fern|microsorum|bolbitis|eğrelti/i.test(nm);
      const isEpi=isMoss||isFern||sp.group==='Epifitler'||/anubias|buce|epifit|rizom/i.test(nm);
      const isRibbon=/vallisneria|saz|crinum|cyperus|sagittaria/i.test(nm);
      const isRosette=/echinodorus|kılıç|amazon|cryptocoryne|kripto|aponogeton|lotus|nymphaea|rozet/i.test(nm);

      if(isCarpet){
       // Gerçek zemin kaplama halısı (Monte Carlo / Cuba / Parvula çimi) — zemine yayılır!
       const isGrass=/parvula|eleocharis|hairgrass|lilaeopsis|çim|utricularia/i.test(nm);
       const patches=5;
       for(let p=0;p<patches;p++){
        const pa=(idx*1.7+p*1.25),pr=0.06+((idx+p)%5)*0.095;
        const cx3=Math.cos(pa)*W*pr,cz3=Math.sin(pa)*D*pr;
        const [px,py,pz,ps]=proj(cx3,floorY+0.008,cz3);
        const s=cmScale(6,ps);
        drawables.push({z:pz,fn:()=>{
         if(isGrass){
          for(let b=-4;b<=4;b++){
           const bx2=px+b*2.1*s,bh=(7+(Math.abs(b)%3)*3)*s;
           ctx.strokeStyle=b%2?'#22c55e':'#4ade80';ctx.lineWidth=Math.max(0.7,1.1*s);
           ctx.beginPath();ctx.moveTo(bx2,py);ctx.quadraticCurveTo(bx2+b*0.7*s+sway*40,py-bh*0.6,bx2+b*1.4*s+sway*65,py-bh);ctx.stroke();
          }
         }else{
          // Monte Carlo / Cuba: sık, yuvarlak parlak yeşil halı yaprakçıkları
          ctx.fillStyle='#15803d';ctx.beginPath();ctx.ellipse(px,py+1*s,12*s,4.8*s,0,0,Math.PI*2);ctx.fill();
          for(let k=0;k<9;k++){
           const ka=k*0.7+p,kr=(2.5+(k%3)*2.8)*s;
           ctx.fillStyle=k%3===0?'#86efac':k%2?'#4ade80':'#22c55e';
           ctx.beginPath();ctx.ellipse(px+Math.cos(ka)*kr,py+Math.sin(ka)*kr*0.42-1.2*s,2.8*s,1.8*s,ka,0,Math.PI*2);ctx.fill();
          }
         }
        }});
       }
      }else if(isFloat&&curWtr>0.08){
       // Yüzey bitkileri: su üstünde yüzen rozet/yapraklar + suya sarkan ince kökler
       const isRedRoot=/red root|phyllanthus/i.test(nm);
       const isDuck=/duckweed|mercimeği|lemna/i.test(nm);
       const [px,py,pz,ps]=proj(bx+sway,waterTop,bz);
       const s=cmScale(isDuck?3.2:5.5,ps);
       drawables.push({z:pz,fn:()=>{
        if(isDuck){
         for(let k=0;k<7;k++){
          const dx=(k-3)*3.2*s,dy=Math.sin(k*2.1)*2*s;
          ctx.fillStyle=k%2?'#4ade80':'#86efac';ctx.beginPath();ctx.ellipse(px+dx,py+dy,2.3*s,1.2*s,0,0,Math.PI*2);ctx.fill();
         }
        }else{
         ctx.strokeStyle=isRedRoot?'rgba(239,68,68,0.65)':'rgba(180,220,160,0.55)';ctx.lineWidth=Math.max(0.7,0.9*s);
         for(let r=-2;r<=2;r++){
          const rl=(14+(Math.abs(r)%2)*7)*s;
          ctx.beginPath();ctx.moveTo(px+r*2.2*s,py+1*s);ctx.quadraticCurveTo(px+r*2.5*s+sway*50,py+rl*0.55,px+r*1.8*s+sway*80,py+rl);ctx.stroke();
         }
         for(let k=0;k<5;k++){
          const a=k*Math.PI*2/5+idx;
          ctx.fillStyle=isRedRoot?(k%2?'#dc2626':'#4ade80'):(k%2?'#22c55e':'#86efac');
          ctx.beginPath();ctx.ellipse(px+Math.cos(a)*4.2*s,py+Math.sin(a)*1.8*s,4.8*s,2.3*s,a*0.3,0,Math.PI*2);ctx.fill();
         }
        }
       }});
      }else if(isEpi){
       // Epifitler & Yosunlar: dal/kök veya kaya varsa üzerine tutunur, yoksa küçük lav taşına sabitlenir!
       let ex=bx,ey=floorY+0.04,ez=bz,anchored=false;
       if(woodCnt>0){
        const wi=idx%woodCnt,side=wi%2===0?1:-1,spread=(Math.floor(wi/2)*0.18),topH=H*(0.42+(wi%3)*0.14);
        ex=side*(W*(0.16+spread*0.45))-side*W*0.14;ey=floorY+topH*0.52;ez=(wi%3-1)*D*0.18-D*0.06;anchored=true;
       }else if(rockCnt>0){
        const ri=idx%rockCnt,ra=ri*2.15+0.4,rd=0.14+(ri%3)*0.11;
        ex=Math.cos(ra)*W*rd;ey=floorY+0.09;ez=Math.sin(ra)*D*rd;anchored=true;
       }
       const [px,py,pz,ps]=proj(ex,ey,ez);
       const s=cmScale(isMoss?7:9.5,ps);
       drawables.push({z:pz-0.01,fn:()=>{
        if(!anchored){ctx.fillStyle='#3f464d';ctx.beginPath();ctx.ellipse(px,py+3.5*s,8.5*s,4*s,0,0,Math.PI*2);ctx.fill();}
        if(isMoss){
         // Yosun: yumuşak tüylü yastık doku
         for(let k=0;k<11;k++){
          const ka=k*0.6+idx,kr=(2+(k%3)*3.2)*s;
          ctx.fillStyle=k%3===0?'#4ade80':k%2?'#16a34a':'#15803d';
          ctx.beginPath();ctx.arc(px+Math.cos(ka)*kr,py+Math.sin(ka)*kr*0.55-1*s,2.6*s,0,Math.PI*2);ctx.fill();
         }
        }else if(isFern){
         // Java Fern / Bolbitis: uzun sivri mızraksı yapraklar
         for(let k=-2;k<=2;k++){
          const a=-Math.PI/2+k*0.32+sway*1.5;
          ctx.fillStyle=k%2?'#15803d':'#22c55e';
          ctx.beginPath();ctx.ellipse(px+Math.cos(a)*11*s,py+Math.sin(a)*11*s,10.5*s,2.3*s,a,0,Math.PI*2);ctx.fill();
         }
        }else{
         // Anubias / Bucephalandra: rizom + parlak koyu geniş yapraklar + orta damar
         const isBuce=/buce/i.test(nm);
         ctx.strokeStyle='#14532d';ctx.lineWidth=Math.max(1.2,2.4*s);ctx.beginPath();ctx.moveTo(px-6*s,py+1*s);ctx.lineTo(px+6*s,py+1*s);ctx.stroke();
         for(let k=-2;k<=2;k++){
          const a=-Math.PI/2+k*0.42+sway;
          const lx=px+Math.cos(a)*8.5*s,ly=py+Math.sin(a)*8.5*s;
          ctx.fillStyle=isBuce?(k%2?'#115e59':'#0f766e'):(k%2?'#14532d':'#166534');
          ctx.beginPath();ctx.ellipse(lx,ly,6.5*s,3.4*s,a,0,Math.PI*2);ctx.fill();
          ctx.strokeStyle='rgba(187,247,208,0.45)';ctx.lineWidth=0.7;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(lx,ly);ctx.stroke();
         }
        }
       }});
      }else if(isRibbon){
       // Vallisneria / Saz: su yüzeyine kadar uzanan ince kıvrımlı şeritler
       const p0=proj(bx,floorY,bz),pTop=proj(bx+sway*2.2,Math.min(waterTop,floorY+H*0.72),bz);
       drawables.push({z:p0[2],fn:()=>{
        const s=cmScale(9,p0[3]);
        for(let k=-2;k<=2;k++){
         ctx.strokeStyle=k%2?'#22c55e':'#4ade80';ctx.lineWidth=Math.max(1.1,2.2*s);
         ctx.beginPath();ctx.moveTo(p0[0]+k*2.5*s,p0[1]);ctx.quadraticCurveTo(p0[0]+k*6*s+sway*90,(p0[1]+pTop[1])/2,pTop[0]+k*5*s+sway*140,pTop[1]+Math.abs(k)*4*s);ctx.stroke();
        }
       }});
      }else if(isRosette){
       // Amazon Sword / Cryptocoryne: merkezden dışa açılan geniş rozet yapraklar
       const [px,py,pz,ps]=proj(bx,floorY+0.02,bz);
       const s=cmScale(12,ps);
       drawables.push({z:pz,fn:()=>{
        for(let k=-3;k<=3;k++){
         const a=-Math.PI/2+k*0.30+sway;
         ctx.fillStyle=isRed?(k%2?'#991b1b':'#dc2626'):(k%2?'#15803d':'#22c55e');
         ctx.beginPath();ctx.ellipse(px+Math.cos(a)*11*s,py+Math.sin(a)*11*s,9.5*s,3.4*s,a,0,Math.PI*2);ctx.fill();
        }
       }});
      }else{
       // Gövdeli arka/orta plan bitkileri (Rotala, Ludwigia, Bacopa, Hygrophila vb.)
       const p0=proj(bx,floorY,bz),p1=proj(bx+sway*0.5,floorY+H*0.24,bz),p2=proj(bx+sway,floorY+H*0.48,bz);
       drawables.push({z:p1[2],fn:()=>{
        const s=cmScale(10,p1[3]);
        ctx.strokeStyle=isRed?'#991b1b':'#2a823c';ctx.lineWidth=Math.max(1,2.0*s);ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.quadraticCurveTo(p1[0]+3*s,p1[1],p2[0],p2[1]);ctx.stroke();
        for(let step=1;step<=6;step++){
         const t=step/6,lx=p0[0]*(1-t)+p2[0]*t,ly=p0[1]*(1-t)+p2[1]*t;
         ctx.fillStyle=isRed?(step>4?'#f87171':'#dc2626'):(step%2?'#22c55e':'#4ade80');
         ctx.beginPath();ctx.ellipse(lx-4.8*s,ly,5.2*s,2.1*s,-0.45,0,Math.PI*2);ctx.fill();
         ctx.beginPath();ctx.ellipse(lx+4.8*s,ly,5.2*s,2.1*s,0.45,0,Math.PI*2);ctx.fill();
        }
       }});
      }
     }else if(sp.section?.startsWith('fish')){
      const isBottom=/çöpçü|cory|vatoz|pleco|ancistrus|otocinclus|loach|botia|kuhli|goby|blenny/i.test(nm);
      const isKuhli=/kuhli|yılan balığı|eel|müren/i.test(nm);
      const isBetta=/beta|betta/i.test(nm);
      const isGuppy=/lepistes|guppy|endler|poecilia reticulata/i.test(nm);
      const isSword=/kılıç|swordtail|plati|platy|moli|molly/i.test(nm);
      const isRasbora=/rasbora|hengeli|espei|trigonostigma|chili/i.test(nm);
      const isNeon=/neon|kardinal|paracheirodon/i.test(nm);
      const isRummy=/kırmızı burun|rummy|rhodostomus|bleheri/i.test(nm);
      const isClown=/palyaço|nemo|ocellaris|amphiprion/i.test(nm);
      const isTang=/tang|cerrah|dory|hepatus|flavescens|zebrasoma/i.test(nm);
      const isGoldfish=/japon|goldfish|oranda|ranchu|ryukin|koi/i.test(nm);
      const isPuffer=/balon|puffer|tetraodon|carinotetraodon/i.test(nm);
      const isSeahorse=/denizatı|seahorse|hippocampus/i.test(nm);
      const isDiscus=/diskus|discus|melek|angelfish|pterophyllum/i.test(nm);
      const isGourami=/gurami|gourami|trichogaster|colisa/i.test(nm);
      const isCichlid=/ciklet|cichlid|malawi|tanganyika|apisto|ramirezi|oscar|frontosa|mbuna/i.test(nm);

      // Gerçekçi ortalama cm boyu (80 cm tankta 6.5 cm beta tam %8 yer kaplar!)
      const realCm=isRasbora?(/chili/i.test(nm)?2.2:3.4):isNeon?3.6:isRummy?4.5:isGuppy?4.5:isBetta?6.5:isSword?7.0:isClown?8.0:isGourami?9.0:isPuffer?5.5:isSeahorse?10:isCichlid?11:isGoldfish?14:isDiscus?15:isTang?16:isKuhli?9:isBottom?(/vatoz|pleco|ancistrus/i.test(nm)?11:5.2):6.5;

      const t0=frame*0.0055+idx*1.65,fx=Math.sin(t0)*0.36*W,fz=Math.cos(t0*0.85+idx)*0.36*D;
      const dir=Math.cos(t0)>=0?1:-1;
      const fy=isBottom?(floorY+0.04):(floorY+H*(0.16+(idx%4)*0.16)*Math.max(0.25,curWtr-subFrac));
      const [px,py,pz,ps]=proj(fx,fy,fz);
      const s=cmScale(realCm,ps);
      const wag=Math.sin(frame*0.10+idx)*2.6*s;

      drawables.push({z:pz,fn:()=>{
       if(isBetta){
        const pal=[['#1d4ed8','#3b82f6','#93c5fd'],['#991b1b','#ef4444','#fca5a5'],['#5b21b6','#8b5cf6','#c4b5fd'],['#0e7490','#06b6d4','#67e8f9']][idx%4];
        // Tül kuyruk + yüzgeç ışınları
        ctx.fillStyle=pal[1];ctx.globalAlpha=0.82;
        ctx.beginPath();ctx.moveTo(px-dir*6*s,py);ctx.quadraticCurveTo(px-dir*23*s,py-15*s+wag,px-dir*21*s,py+wag);ctx.quadraticCurveTo(px-dir*23*s,py+15*s+wag,px-dir*6*s,py);ctx.fill();
        drawFinRays(px-dir*6*s,py,px-dir*21*s,py-12*s+wag,px-dir*21*s,py+12*s+wag,'rgba(255,255,255,0.35)',7);
        // Sırt ve anal yüzgeç
        ctx.beginPath();ctx.moveTo(px+dir*2*s,py-4*s);ctx.quadraticCurveTo(px-dir*6*s,py-15*s,px-dir*11*s,py-3*s);ctx.fill();
        ctx.beginPath();ctx.moveTo(px+dir*2*s,py+4*s);ctx.quadraticCurveTo(px-dir*6*s,py+15*s,px-dir*11*s,py+3*s);ctx.fill();
        ctx.globalAlpha=1;
        drawShadedBody(px+dir*2*s,py,9*s,4.2*s,dir,pal[0],pal[1],pal[2]);
       }else if(isGuppy){
        const gc=['#f97316','#38bdf8','#facc15','#ec4899'][idx%4];
        ctx.fillStyle=gc;ctx.globalAlpha=0.88;
        ctx.beginPath();ctx.moveTo(px-dir*4*s,py);ctx.lineTo(px-dir*17*s,py-8.5*s+wag);ctx.quadraticCurveTo(px-dir*19*s,py+wag,px-dir*17*s,py+8.5*s+wag);ctx.closePath();ctx.fill();
        drawFinRays(px-dir*4*s,py,px-dir*17*s,py-7*s+wag,px-dir*17*s,py+7*s+wag,'rgba(255,255,255,0.4)',5);
        ctx.beginPath();ctx.moveTo(px+dir*1*s,py-3*s);ctx.lineTo(px-dir*6*s,py-8*s);ctx.lineTo(px-dir*6*s,py-2*s);ctx.closePath();ctx.fill();
        ctx.globalAlpha=1;
        drawShadedBody(px+dir*2*s,py,7.5*s,3.4*s,dir,'#94a3b8','#e2e8f0','#f8fafc');
       }else if(isSword){
        const isM=/moli|molly/i.test(nm);
        ctx.fillStyle=isM?'#1e293b':'#ea580c';
        ctx.beginPath();ctx.moveTo(px-dir*8*s,py);ctx.lineTo(px-dir*16*s,py-5.5*s+wag);ctx.lineTo(px-dir*16*s,py+5.5*s+wag);ctx.closePath();ctx.fill();
        if(/kılıç|sword/i.test(nm)){ctx.strokeStyle='#f97316';ctx.lineWidth=1.6*s;ctx.beginPath();ctx.moveTo(px-dir*12*s,py+3*s);ctx.lineTo(px-dir*24*s,py+4.5*s+wag);ctx.stroke();}
        drawShadedBody(px,py,10*s,4.6*s,dir,isM?'#09090b':'#c2410c',isM?'#27272a':'#f97316',isM?'#52525b':'#fed7aa');
       }else if(isRasbora){
        const isCh=/chili/i.test(nm);
        ctx.fillStyle='rgba(255,255,255,0.45)';
        ctx.beginPath();ctx.moveTo(px-dir*8*s,py);ctx.lineTo(px-dir*14.5*s,py-5*s+wag);ctx.lineTo(px-dir*11.5*s,py);ctx.lineTo(px-dir*14.5*s,py+5*s+wag);ctx.closePath();ctx.fill();
        drawShadedBody(px,py,9.5*s,4.3*s,dir,isCh?'#b91c1c':'#ea580c',isCh?'#ef4444':'#fb923c','#fef3c7');
        ctx.fillStyle='#0f172a';ctx.beginPath();ctx.moveTo(px+dir*1*s,py-1*s);ctx.lineTo(px-dir*8.5*s,py-1.8*s);ctx.lineTo(px-dir*5.5*s,py+2.8*s);ctx.closePath();ctx.fill();
       }else if(isNeon){
        ctx.fillStyle='rgba(255,255,255,0.4)';
        ctx.beginPath();ctx.moveTo(px-dir*8*s,py);ctx.lineTo(px-dir*14*s,py-4.5*s+wag);ctx.lineTo(px-dir*11*s,py);ctx.lineTo(px-dir*14*s,py+4.5*s+wag);ctx.closePath();ctx.fill();
        drawShadedBody(px,py,9*s,3.5*s,dir,'#64748b','#cbd5e1','#f8fafc');
        ctx.strokeStyle='#00f0ff';ctx.lineWidth=2.1*s;ctx.beginPath();ctx.moveTo(px+dir*7*s,py-0.8*s);ctx.lineTo(px-dir*7*s,py-0.8*s);ctx.stroke();
        ctx.strokeStyle='#ef4444';ctx.lineWidth=2.1*s;ctx.beginPath();ctx.moveTo(px+dir*2*s,py+1.5*s);ctx.lineTo(px-dir*8*s,py+1.5*s);ctx.stroke();
       }else if(isRummy){
        ctx.fillStyle='#f1f5f9';ctx.beginPath();ctx.moveTo(px-dir*8*s,py);ctx.lineTo(px-dir*15.5*s,py-5.5*s+wag);ctx.lineTo(px-dir*12*s,py);ctx.lineTo(px-dir*15.5*s,py+5.5*s+wag);ctx.closePath();ctx.fill();
        ctx.strokeStyle='#0f172a';ctx.lineWidth=1.1*s;ctx.beginPath();ctx.moveTo(px-dir*9*s,py);ctx.lineTo(px-dir*14.5*s,py-3.2*s+wag);ctx.moveTo(px-dir*9*s,py);ctx.lineTo(px-dir*14.5*s,py+3.2*s+wag);ctx.moveTo(px-dir*8*s,py);ctx.lineTo(px-dir*13*s,py+wag*0.5);ctx.stroke();
        drawShadedBody(px,py,9*s,3.8*s,dir,'#94a3b8','#e2e8f0','#ffffff');
        ctx.fillStyle='#ef4444';ctx.beginPath();ctx.arc(px+dir*6.5*s,py,3.2*s,0,Math.PI*2);ctx.fill();
       }else if(isClown){
        ctx.fillStyle='#ea580c';ctx.beginPath();ctx.arc(px-dir*10*s,py+wag*0.5,4.2*s,0,Math.PI*2);ctx.fill();
        drawShadedBody(px,py,10*s,5.5*s,dir,'#c2410c','#f97316','#fb923c');
        ctx.strokeStyle='#09090b';ctx.lineWidth=3.1*s;ctx.beginPath();ctx.moveTo(px+dir*4*s,py-4.5*s);ctx.lineTo(px+dir*4*s,py+4.5*s);ctx.moveTo(px-dir*1*s,py-5*s);ctx.lineTo(px-dir*1*s,py+5*s);ctx.stroke();
        ctx.strokeStyle='#fff';ctx.lineWidth=2.0*s;ctx.beginPath();ctx.moveTo(px+dir*4*s,py-4.5*s);ctx.lineTo(px+dir*4*s,py+4.5*s);ctx.moveTo(px-dir*1*s,py-5*s);ctx.lineTo(px-dir*1*s,py+5*s);ctx.stroke();
       }else if(isTang){
        const isY=/sarı|yellow|flavescens/i.test(nm);
        ctx.fillStyle='#facc15';ctx.beginPath();ctx.moveTo(px-dir*9*s,py);ctx.lineTo(px-dir*16*s,py-6*s+wag);ctx.lineTo(px-dir*16*s,py+6*s+wag);ctx.closePath();ctx.fill();
        drawShadedBody(px,py,11*s,7*s,dir,isY?'#ca8a04':'#1e3a8a',isY?'#facc15':'#2563eb',isY?'#fef08a':'#60a5fa');
        if(!isY){ctx.strokeStyle='#0f172a';ctx.lineWidth=2.8*s;ctx.beginPath();ctx.moveTo(px-dir*7*s,py-2*s);ctx.lineTo(px+dir*4*s,py-2*s);ctx.stroke();}
       }else if(isGoldfish){
        ctx.fillStyle='#fb923c';ctx.globalAlpha=0.82;
        ctx.beginPath();ctx.moveTo(px-dir*8*s,py);ctx.lineTo(px-dir*20*s,py-9.5*s+wag);ctx.lineTo(px-dir*15*s,py);ctx.lineTo(px-dir*20*s,py+9.5*s+wag);ctx.closePath();ctx.fill();
        drawFinRays(px-dir*8*s,py,px-dir*19*s,py-8*s+wag,px-dir*19*s,py+8*s+wag,'rgba(255,255,255,0.4)',6);
        ctx.globalAlpha=1;
        drawShadedBody(px,py,10*s,7*s,dir,'#c2410c','#f97316','#ffedd5');
       }else if(isPuffer){
        ctx.fillStyle='#fde047';ctx.beginPath();ctx.moveTo(px-dir*8*s,py);ctx.lineTo(px-dir*13*s,py-3*s+wag);ctx.lineTo(px-dir*13*s,py+3*s+wag);ctx.closePath();ctx.fill();
        drawShadedBody(px,py,8.5*s,6.8*s,dir,'#a16207','#eab308','#fef9c3');
        ctx.fillStyle='#422006';ctx.beginPath();ctx.arc(px-dir*2*s,py-2*s,1.5*s,0,Math.PI*2);ctx.arc(px-dir*5*s,py+1*s,1.3*s,0,Math.PI*2);ctx.fill();
       }else if(isSeahorse){
        ctx.strokeStyle='#f59e0b';ctx.lineWidth=4*s;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(px+dir*3*s,py-9*s);ctx.quadraticCurveTo(px-dir*3*s,py-3*s,px+dir*2*s,py+3*s);ctx.quadraticCurveTo(px-dir*4*s,py+10*s,px+dir*2*s,py+12*s);ctx.stroke();
       }else if(isDiscus){
        const pal=[['#0284c7','#38bdf8','#bae6fd'],['#d97706','#f59e0b','#fde68a'],['#e11d48','#fb7185','#fecdd3']][idx%3];
        drawShadedBody(px,py,9.5*s,10.5*s,dir,pal[0],pal[1],pal[2]);
        ctx.strokeStyle='rgba(0,0,0,0.22)';ctx.lineWidth=1.4*s;ctx.beginPath();ctx.moveTo(px-3*s,py-9*s);ctx.lineTo(px-3*s,py+9*s);ctx.moveTo(px+2*s,py-9*s);ctx.lineTo(px+2*s,py+9*s);ctx.stroke();
       }else if(isGourami){
        drawShadedBody(px,py,10.5*s,6*s,dir,'#c2410c','#fb923c','#ffedd5');
        ctx.strokeStyle='#fed7aa';ctx.lineWidth=1*s;ctx.beginPath();ctx.moveTo(px+dir*2*s,py+5*s);ctx.lineTo(px-dir*9*s,py+12*s);ctx.stroke();
       }else if(isCichlid){
        const pal=[['#1d4ed8','#3b82f6','#93c5fd'],['#ca8a04','#facc15','#fef08a'],['#c2410c','#f97316','#fed7aa'],['#6d28d9','#8b5cf6','#ddd6fe']][idx%4];
        ctx.fillStyle=pal[1];ctx.beginPath();ctx.moveTo(px-dir*10*s,py);ctx.lineTo(px-dir*17*s,py-5*s+wag);ctx.lineTo(px-dir*17*s,py+5*s+wag);ctx.closePath();ctx.fill();
        drawShadedBody(px,py,12*s,5.5*s,dir,pal[0],pal[1],pal[2]);
       }else if(isKuhli){
        ctx.strokeStyle='#f59e0b';ctx.lineWidth=3.2*s;ctx.lineCap='round';
        ctx.beginPath();for(let k=0;k<=6;k++){const sx=px+(k-3)*4*s,sy=py+Math.sin(frame*0.08+k)*2.5*s;k?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy);}ctx.stroke();
       }else if(isBottom){
        drawShadedBody(px,py,9*s,4.5*s,dir,'#64748b','#cbd5e1','#f1f5f9');
        ctx.strokeStyle='#0f172a';ctx.lineWidth=2.0*s;ctx.beginPath();ctx.moveTo(px-dir*7*s,py);ctx.lineTo(px+dir*6*s,py);ctx.stroke();
        // Bıyıklar (barbels)
        ctx.strokeStyle='#475569';ctx.lineWidth=0.9*s;ctx.beginPath();ctx.moveTo(px+dir*8.5*s,py+1.5*s);ctx.lineTo(px+dir*11.5*s,py+3.5*s);ctx.stroke();
       }else{
        const pal=[['#c2410c','#f97316','#fed7aa'],['#0284c7','#38bdf8','#bae6fd'],['#ca8a04','#facc15','#fef08a'],['#be123c','#f43f5e','#fecdd3']][idx%4];
        ctx.fillStyle=pal[1];ctx.beginPath();ctx.moveTo(px-dir*8*s,py);ctx.lineTo(px-dir*15*s,py-5.5*s+wag);ctx.lineTo(px-dir*12*s,py);ctx.lineTo(px-dir*15*s,py+5.5*s+wag);ctx.closePath();ctx.fill();
        drawShadedBody(px,py,10*s,4.8*s,dir,pal[0],pal[1],pal[2]);
       }
       if(!isSeahorse&&!isKuhli){drawEye(px+dir*6*s,py-1.2*s,Math.max(1.0,1.7*s));}
      }});
     }else if(sp.section==='verte'){
      const isPython=/piton|python|boa/i.test(nm);
      const isCorn=/mısır|corn|pantherophis|süt yılanı|milk/i.test(nm);
      const isSnake=isPython||isCorn||/yılan|snake/i.test(nm);
      const isSkink=/skink|banded|peter/i.test(nm);
      const isCham=/bukalemun|chameleon/i.test(nm);
      const isTurtle=/kaplumbağa|turtle|tortoise/i.test(nm);
      const isAxo=/aksolotl|axolotl/i.test(nm);
      const isCrested=/tepeli|crested|correlophus|geko|gecko/i.test(nm);
      const isFrog=/kurbağa|semender|frog|toad|newt/i.test(nm);
      const realCm=isPython?42:isCorn?38:isCham?22:isAxo?20:isSkink?18:isCrested?18:isTurtle?15:isFrog?6.5:16;
      const fx=Math.sin(frame*0.0035+idx*2.1)*0.24*W,fz=Math.cos(frame*0.0035+idx)*0.24*D;
      const hop=isFrog?Math.max(0,Math.sin(frame*0.035+idx)*0.06):0;
      const [px,py,pz,ps]=proj(fx,floorY+0.04+hop,fz);
      const s=cmScale(realCm,ps);
      drawables.push({z:pz,fn:()=>{
       if(isSnake){
        ctx.strokeStyle=isCorn?'#ea580c':isPython?'#78350f':'#a16207';
        ctx.lineWidth=(isPython?6.5:4.2)*s;ctx.lineCap='round';ctx.lineJoin='round';
        ctx.beginPath();for(let k=0;k<=8;k++){const sx=px+(k-4)*3.8*s,sy=py+Math.sin(frame*0.05+k*0.8)*3.8*s;k?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy);}ctx.stroke();
        ctx.strokeStyle=isCorn?'#fef08a':'#d97706';ctx.lineWidth=2*s;ctx.setLineDash([3*s,4*s]);ctx.stroke();ctx.setLineDash([]);
        drawEye(px+15*s,py+Math.sin(frame*0.05+6.4)*3.8*s-1*s,Math.max(1,1.3*s),'#fde047');
       }else if(isTurtle){
        ctx.fillStyle='#4d7c0f';ctx.beginPath();ctx.arc(px,py,9*s,Math.PI,0);ctx.fill();
        ctx.fillStyle='#84cc16';ctx.beginPath();ctx.arc(px+11*s,py-2*s,3.2*s,0,Math.PI*2);ctx.fill();
       }else if(isAxo){
        ctx.fillStyle='#fbcfe8';ctx.beginPath();ctx.ellipse(px,py,11*s,4.5*s,0,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle='#ec4899';ctx.lineWidth=2*s;ctx.beginPath();ctx.moveTo(px+6*s,py-3*s);ctx.lineTo(px+4*s,py-8*s);ctx.moveTo(px+8*s,py-3*s);ctx.lineTo(px+9*s,py-8*s);ctx.stroke();
        drawEye(px+9*s,py-1*s,Math.max(1,1.2*s));
       }else if(isFrog){
        ctx.fillStyle='#22c55e';ctx.beginPath();ctx.ellipse(px,py,9*s,5.8*s,0,0,Math.PI*2);ctx.fill();
        drawEye(px+4.5*s,py-4.5*s,Math.max(1.1,2.2*s),'#ef4444');
       }else if(isSkink){
        ctx.fillStyle='#e7d3b0';ctx.beginPath();ctx.ellipse(px,py,12*s,4.2*s,0,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle='#451a03';ctx.lineWidth=2.2*s;
        for(let b=-8;b<=6;b+=4.5){ctx.beginPath();ctx.moveTo(px+b*s,py-3.8*s);ctx.lineTo(px+b*s,py+3.8*s);ctx.stroke();}
        drawEye(px+10*s,py-1*s,Math.max(1,1.2*s));
       }else if(isCham){
        ctx.fillStyle='#10b981';ctx.beginPath();ctx.ellipse(px,py,10*s,6*s,0,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle='#059669';ctx.lineWidth=2.4*s;ctx.beginPath();ctx.arc(px-12*s,py+3*s,4*s,0,Math.PI*1.6);ctx.stroke();
        drawEye(px+9*s,py-2*s,Math.max(1.2,2.2*s),'#fde047');
       }else{
        ctx.fillStyle=isCrested?'#f59e0b':'#65a30d';ctx.strokeStyle=isCrested?'#b45309':'#3f6212';ctx.lineCap='round';
        ctx.lineWidth=2.8*s;ctx.beginPath();ctx.moveTo(px-7*s,py);ctx.quadraticCurveTo(px-16*s,py-3*s+Math.sin(frame*0.03)*2.5,px-22*s,py+2*s);ctx.stroke();
        ctx.lineWidth=2*s;ctx.beginPath();ctx.moveTo(px-3*s,py+3*s);ctx.lineTo(px-6*s,py+7*s);ctx.moveTo(px+4*s,py+3*s);ctx.lineTo(px+7*s,py+7*s);ctx.stroke();
        ctx.beginPath();ctx.ellipse(px,py,10.5*s,4.5*s,0,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.ellipse(px+10.5*s,py-1*s,5.5*s,3.8*s,0,0,Math.PI*2);ctx.fill();
        drawEye(px+12*s,py-2*s,Math.max(1.1,1.8*s),'#fde047');
       }
      }});
     }else{
      const isAnt=sp.section==='ants';
      const isSpider=/örümcek|tarantula|spider|jumping|phidippus|brachypelma/i.test(nm);
      const isScorpion=/akrep|scorpion|heterometrus|pandinus/i.test(nm);
      const isCrab=/yengeç|crab|kerevit|crayfish|hermit/i.test(nm);
      const isMantis=/peygamber|mantis|dal böceği|stick|yaprak böceği/i.test(nm);
      const isWorm=/kırkayak|çıyan|solucan|millipede|centipede|worm/i.test(nm);
      const isStar=/yıldız|starfish|kestane|urchin/i.test(nm);
      const isIsopod=/izopod|isopod|armadillidium|porcellio|cubaris/i.test(nm);
      const isSnail=/salyangoz|nerit|ramshorn|elma|tavşan/i.test(nm);
      const isShrimp=/karides|shrimp|neocaridina|caridina|amano/i.test(nm);
      const realCm=isAnt?1.2:isIsopod?1.8:isShrimp?2.8:isSnail?3.0:isSpider?8.0:isScorpion?10:isCrab?7.0:isMantis?8.5:isWorm?11:isStar?9.0:3.5;
      const spd=isAnt?0.015:isSnail||isStar?0.002:0.0055;
      const fx=Math.sin(frame*spd+idx*2.4)*0.34*W,fz=Math.cos(frame*spd*1.15+idx)*0.34*D;
      const [px,py,pz,ps]=proj(fx,floorY+0.025,fz);
      const s=cmScale(realCm,ps);
      drawables.push({z:pz,fn:()=>{
       if(isAnt){
        ctx.fillStyle='#7c2d12';ctx.beginPath();ctx.arc(px-3.5*s,py,2*s,0,Math.PI*2);ctx.arc(px,py,1.5*s,0,Math.PI*2);ctx.arc(px+3.2*s,py,1.8*s,0,Math.PI*2);ctx.fill();
       }else if(isSpider){
        ctx.strokeStyle='#27272a';ctx.lineWidth=Math.max(0.8,1.4*s);
        for(let l=-1.5;l<=1.5;l+=1){ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+l*5*s,py-7*s);ctx.moveTo(px,py);ctx.lineTo(px+l*5*s,py+7*s);ctx.stroke();}
        ctx.fillStyle='#3f3f46';ctx.beginPath();ctx.arc(px-3*s,py,4.5*s,0,Math.PI*2);ctx.arc(px+3.5*s,py,3*s,0,Math.PI*2);ctx.fill();
       }else if(isScorpion){
        ctx.fillStyle='#18181b';ctx.strokeStyle='#18181b';ctx.lineWidth=2.5*s;
        ctx.beginPath();ctx.ellipse(px,py,7*s,3.5*s,0,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.moveTo(px-6*s,py);ctx.quadraticCurveTo(px-13*s,py-8*s,px-6*s,py-11*s);ctx.stroke();
       }else if(isCrab){
        ctx.fillStyle='#dc2626';ctx.beginPath();ctx.ellipse(px,py,6.5*s,4.5*s,0,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(px+7*s,py-4*s,2.8*s,0,Math.PI*2);ctx.arc(px+7*s,py+4*s,2.8*s,0,Math.PI*2);ctx.fill();
       }else if(isMantis){
        ctx.strokeStyle='#4ade80';ctx.lineWidth=2.4*s;ctx.beginPath();ctx.moveTo(px-10*s,py+2*s);ctx.lineTo(px+6*s,py-3*s);ctx.lineTo(px+10*s,py-8*s);ctx.stroke();
       }else if(isWorm){
        ctx.strokeStyle='#78350f';ctx.lineWidth=3*s;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(px-10*s,py);ctx.quadraticCurveTo(px,py-4*s+Math.sin(frame*0.06)*2,px+10*s,py);ctx.stroke();
       }else if(isStar){
        ctx.fillStyle='#f97316';ctx.beginPath();for(let k=0;k<5;k++){const a=k*Math.PI*2/5;ctx.lineTo(px+Math.cos(a)*8*s,py+Math.sin(a)*8*s);ctx.lineTo(px+Math.cos(a+0.6)*3*s,py+Math.sin(a+0.6)*3*s);}ctx.closePath();ctx.fill();
       }else if(isIsopod){
        ctx.fillStyle='#64748b';ctx.beginPath();ctx.ellipse(px,py,6.5*s,3.5*s,0,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle='#cbd5e1';ctx.lineWidth=Math.max(0.6,1*s);for(let k=-4;k<=4;k+=2.5){ctx.beginPath();ctx.moveTo(px+k*s,py-3*s);ctx.lineTo(px+k*s,py+3*s);ctx.stroke();}
       }else if(isSnail){
        ctx.fillStyle='#c99b52';ctx.beginPath();ctx.ellipse(px,py+2*s,6.8*s,2.4*s,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#8c5a2b';ctx.beginPath();ctx.arc(px-1*s,py-2*s,5*s,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle='#e3c088';ctx.lineWidth=Math.max(0.6,1.1*s);ctx.beginPath();ctx.arc(px-1*s,py-2*s,2.4*s,0,Math.PI*1.5);ctx.stroke();
       }else if(isShrimp){
        const sCol=/mavi|blue/i.test(nm)?'#3b82f6':/sarı|yellow/i.test(nm)?'#facc15':/amano/i.test(nm)?'#cbd5e1':'#ef4444';
        ctx.strokeStyle=sCol;ctx.lineWidth=Math.max(1.4,3.8*s);ctx.lineCap='round';ctx.beginPath();ctx.arc(px,py+2*s,6.5*s,Math.PI*1.15,Math.PI*1.9);ctx.stroke();
        ctx.strokeStyle='rgba(255,215,215,0.8)';ctx.lineWidth=Math.max(0.6,0.9*s);ctx.beginPath();ctx.moveTo(px+5*s,py-1*s);ctx.lineTo(px+13*s,py-4.5*s+Math.sin(frame*0.08)*1.5);ctx.stroke();
       }else{
        ctx.fillStyle='#c47d3b';ctx.beginPath();ctx.ellipse(px,py,5.5*s,3*s,0,0,Math.PI*2);ctx.fill();
       }
      }});
     }
    }
   });

   drawables.sort((a,b)=>b.z-a.z).forEach(d=>d.fn());

   if(curWtr>0.02){
    if(simState.shape===0){
     const wpts=box(floorY,waterTop);
     poly([wpts[0],wpts[1],wpts[5],wpts[4]],'rgba(40,165,200,0.14)');
     poly([wpts[2],wpts[3],wpts[7],wpts[6]],'rgba(40,165,200,0.19)');
     poly([wpts[4],wpts[5],wpts[6],wpts[7]],'rgba(120,230,250,0.24)','rgba(170,245,255,0.48)',1.2);
    }else{
     poly(ring(waterTop,hw*0.97,hd*0.97),'rgba(120,230,250,0.24)','rgba(170,245,255,0.48)',1.2);
    }
   }

   if(simState.shape===0){
    const g=box(-hh,hh);
    const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    ctx.strokeStyle='rgba(220,248,238,0.78)';ctx.lineWidth=1.5;
    for(const [a,b] of edges){ctx.beginPath();ctx.moveTo(g[a][0],g[a][1]);ctx.lineTo(g[b][0],g[b][1]);ctx.stroke();}
   }else if(simState.shape===1){
    const rb=ring(-hh,hw,hd),rt=ring(hh,hw,hd);
    poly(rb,null,'rgba(220,248,238,0.65)',1.5);
    poly(rt,null,'rgba(220,248,238,0.85)',1.6);
    const leftB=rb.reduce((a,b)=>a[0]<b[0]?a:b),rightB=rb.reduce((a,b)=>a[0]>b[0]?a:b);
    const leftT=rt.reduce((a,b)=>a[0]<b[0]?a:b),rightT=rt.reduce((a,b)=>a[0]>b[0]?a:b);
    ctx.strokeStyle='rgba(220,248,238,0.78)';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(leftB[0],leftB[1]);ctx.lineTo(leftT[0],leftT[1]);ctx.moveTo(rightB[0],rightB[1]);ctx.lineTo(rightT[0],rightT[1]);ctx.stroke();
   }else{
    const [cx,cy,cz,cs]=proj(0,0,0);
    ctx.strokeStyle='rgba(220,248,238,0.82)';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(cx,cy,hw*100*cs,0,Math.PI*2);ctx.stroke();
    poly(ring(hh*0.82,hw*0.58,hd*0.58),null,'rgba(220,248,238,0.85)',1.5);
   }
   ctx.fillStyle='rgba(220,248,238,0.68)';ctx.font='600 11px system-ui,sans-serif';ctx.textAlign='left';
   ctx.fillText(`${Math.round(sw)}×${Math.round(sd)}×${Math.round(shv)} cm · ${(simState.zoom||1).toFixed(1)}×`,12,20);
   window._simRaf=requestAnimationFrame(draw);
  }
  draw();
 }
};
function chart(rows){
 const values=rows.map(v=>v.value),min=Math.min(...values),max=Math.max(...values);
 const label=x=>new Date(x.date).toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'2-digit'});
 const points=values.map((v,i)=>[43+248*i/Math.max(1,values.length-1),max===min?61:103-86*(v-min)/(max-min)]);
 const info=(x,y,txt,align='start')=>`<text x="${x}" y="${y}" font-size="11" text-anchor="${align}" fill="currentColor">${esc(txt)}</text>`;
 return `<svg class="chart" role="img" aria-label="Tarihe göre ölçümler" viewBox="0 0 310 140"><path d="M40 12V114H301" stroke="#95856d" fill="none"/>${info(2,19,decimalTR(max))}${min!==max?info(2,105,decimalTR(min)):''}${info(40,134,label(rows[0]))}${info(300,134,label(rows.at(-1)),'end')}<polyline points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#216347" stroke-width="2"/>${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="#216347"><title>${esc(timeString(rows[i].date))} · ${decimalTR(values[i])}</title></circle>`).join('')}</svg>`;
}
function barChart(items){
 const mx=Math.max(1,...items.map(x=>x[1]));
 const bw=Math.floor(240/Math.max(1,items.length))-8;
 return `<svg class="chart" role="img" aria-label="Sütun grafiği" viewBox="0 0 310 140"><path d="M36 12V112H300" stroke="#95856d" fill="none"/>`+
  items.map(([lbl,val],i)=>{
   const h=Math.max(3,Math.round(88*val/mx)),x=46+i*(bw+8),y=112-h;
   return `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="4" fill="#216347"/><text x="${x+bw/2}" y="${y-4}" font-size="10" text-anchor="middle" fill="currentColor">${val}</text><text x="${x+bw/2}" y="128" font-size="10" text-anchor="middle" fill="currentColor">${esc(lbl)}</text>`;
  }).join('')+`</svg>`;
}
function scatterChart(pts,xLbl,yLbl){
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
 return `<svg class="chart" role="img" aria-label="X-Y dağılım grafiği" viewBox="0 0 310 145"><path d="M40 12V112H300" stroke="#95856d" fill="none"/>`+
  `<text x="170" y="138" font-size="10" text-anchor="middle" fill="currentColor">${esc(xLbl)}</text>`+
  `<text x="6" y="18" font-size="10" fill="currentColor">${decimalTR(ymax)}</text><text x="6" y="110" font-size="10" fill="currentColor">${decimalTR(ymin)}</text>`+
  pts.map(([xv,yv])=>{
   const cx=xmax===xmin?170:50+236*(xv-xmin)/(xmax-xmin),cy=ymax===ymin?62:102-82*(yv-ymin)/(ymax-ymin);
   return `<circle cx="${cx}" cy="${cy}" r="5" fill="#216347" opacity="0.85"><title>${esc(xLbl)}: ${decimalTR(xv)} · ${esc(yLbl)}: ${decimalTR(yv)}</title></circle>`;
  }).join('')+`</svg>`;
}
pages.stats=key=>{
 const t=current(),rows=ordered(),measures=rows.filter(x=>x.metric);
 const active=key||measures[0]?.metric||'Su sıcaklığı';
 const selected=measures.filter(x=>x.metric===active).reverse(),last=selected.at(-1),prev=selected.at(-2);
 const target=t.targets[active];
 const nowMs=Date.now(),day30=new Date(nowMs-30*864e5).toISOString().slice(0,10);
 const maint=rows.filter(x=>x.kind==='Bakım'),lastMaint=maint[0];
 const maintDays=lastMaint?Math.max(0,Math.floor((nowMs-new Date(lastMaint.date).getTime())/864e5)):null;
 const expenses=rows.filter(x=>x.kind==='Gider');
 const totalExp=expenses.reduce((s,x)=>s+(+x.value||0),0);
 const monthExp=expenses.filter(x=>x.date.slice(0,10)>=day30).reduce((s,x)=>s+(+x.value||0),0);
 const liveTotal=t.stock.reduce((s,a)=>s+(+a.count||1),0);
 const latestByMetric=new Map();
 for(const m of measures)if(!latestByMetric.has(m.metric))latestByMetric.set(m.metric,m);
 let outOfRange=0;
 const snapRows=[...latestByMetric.entries()].map(([mk,m])=>{
  const tg=t.targets[mk],bad=tg&&(m.value<tg[0]||m.value>tg[1]);
  if(bad)outOfRange++;
  const u=metricNames[mk]?' '+metricNames[mk]:'';
  return [mk,decimalTR(m.value)+u+(bad?' · ⚠ Hedef dışı':tg?' · ✓':'')+' ('+m.date.slice(0,10)+')'];
 });
 let trendBlock='';
 if(last){
  const vals=selected.map(x=>x.value),avg=vals.reduce((a,b)=>a+b,0)/vals.length;
  const delta=prev!=null?last.value-prev.value:null;
  const deltaStr=delta===null?'':delta===0?' · → Değişim yok':delta>0?` · ↑ +${decimalTR(delta)}`:` · ↓ ${decimalTR(delta)}`;
  trendBlock=block(`<b class="large">${decimalTR(last.value)} ${esc(metricNames[active]||'')}</b>`+desc(timeString(last.date)+deltaStr)+
   (selected.length>1?chart(selected)+facts([['Ölçüm sayısı',String(selected.length)],['Ortalama',decimalTR(avg)+' '+(metricNames[active]||'')],[ 'En düşük',decimalTR(Math.min(...vals))+' '+(metricNames[active]||'')],[ 'En yüksek',decimalTR(Math.max(...vals))+' '+(metricNames[active]||'')]]):'')+
   (target?note(`Kişisel hedef ${target[0]} – ${target[1]}`,last.value<target[0]||last.value>target[1]):''));
 }else{
  trendBlock=note('Bu parametre için kayıt yok.');
 }
 // Sütun grafiği: Aktivite dağılımı
 const actBars=[['Bakım',maint.length],['Ölçüm',measures.length],['Gözlem',rows.filter(x=>x.kind==='Gözlem').length],['Gider',expenses.length]];
 // X-Y grafiği: İki parametre ilişkisi (ör. aynı günlerdeki ilk iki ölçüm türü)
 const metricKeys=[...latestByMetric.keys()];
 let xyBlock='';
 if(metricKeys.length>=2){
  const k1=metricKeys[0],k2=metricKeys[1],byDay={};
  for(const m of measures){const d=m.date.slice(0,10);(byDay[d]=byDay[d]||{})[m.metric]=m.value;}
  const pts=Object.values(byDay).filter(o=>o[k1]!=null&&o[k2]!=null).map(o=>[o[k1],o[k2]]);
  if(pts.length>=2)xyBlock=block(title(`X–Y İlişki Grafiği (${k1} × ${k2})`)+scatterChart(pts,k1,k2));
 }
 const healthBadge=latestByMetric.size?(outOfRange?`⚠ ${outOfRange} hedef dışı`:'✓ Tümü normal'):'Ölçüm yok';
 setPage('İstatistikler',contextPicker()+
 duo(block(`${desc('Canlı & bitki')}<b class="large">${liveTotal}</b>${desc(t.stock.length+' kayıt')}`),block(`${desc('Bakım işlemi')}<b class="large">${maint.length}</b>${desc(maintDays===null?'Henüz yok':maintDays===0?'Son bakım bugün':'Son bakım '+maintDays+' gün önce')}`))+
 duo(block(`${desc('Son 30 gün gider')}<b>${decimalTR(monthExp)} TL</b>${desc('Toplam · '+decimalTR(totalExp)+' TL')}`),block(`${desc('Parametre sağlığı')}<b>${healthBadge}</b>${desc(latestByMetric.size+' farklı ölçüm')}`))+
 (snapRows.length?fold('Son ölçümler özeti ('+snapRows.length+')',facts(snapRows)+desc('Aşağıdan parametre seçerek çizgi grafiğini inceleyebilirsin.')):'')+
 select('stat','Çizgi grafiği parametresi',Object.keys(metricNames),active)+
 trendBlock+xyBlock+
 duo(action('record:Ölçüm:'+active,'Ölçüm ekle','Plus'),action('target:'+active,'Hedef aralığı','Pencil','secondary'))+row('multi','Toplu ölçüm gir','ChartLine')+
 (last?dayList(selected.reverse()):''),3);
 $('select[name=stat]').onchange=e=>{scene.args=[e.target.value];render()};
};
function taskEditor(id){
 const old=state.tasks.find(x=>x.id===id);
 dialog('Hatırlatıcı',spaceSelect(old?.space)+field('title','Görev',old?.title,'text','required maxlength="100"')+
 field('date','Tarih ve saat',old?.date||selectedDay+'T10:00','datetime-local','required')+
 select('repeat','Tekrar',[[0,'Bir kez'],[1,'Her gün'],[7,'Her hafta'],[14,'İki haftada bir'],[30,'30 günde bir']],old?.repeat)+
 desc(window.VivaryumDevice?'Telefon bildirimlerini Takvim ekranından açabilirsin.':'Anımsatıcı için kaydı takvimine aktarabilirsin.')+
 (old?(old.done?'':row('snooze:'+id,'Bir gün ertele','Timer'))+row('ics:'+id,'Takvime aktar (.ics)','CalendarPlus')+action('removeTask:'+id,'Sil','Trash2','secondary danger'):''),
 f=>{
  const x={id:old?.id||uid(),...f,title:f.title.trim(),repeat:+f.repeat,done:old?.done||false};
  if(!x.title)throw Error('Bir görev adı yaz.');
  if(old){if((old.track||old.careId)&&x.space!==old.space)throw Error('Bağlı kontrolü kendi yaşam alanında tut.');Object.assign(old,x,{edited:true})}else state.tasks.push(x);selectedDay=x.date.slice(0,10);
  if(scene.name!=='calendar')return ()=>go('calendar');
 });
}
pages.calendar=()=>{
 const date=new Date(selectedDay+'T12:00'),month=date.getMonth(),year=date.getFullYear(),first=new Date(year,month,1),days=new Date(year,month+1,0).getDate();
 const rows=[...state.tasks].sort((x,y)=>x.date.localeCompare(y.date));
 const dayButtons=Array.from({length:days},(_,k)=>{
 const key=dateKey(new Date(year,month,k+1));
 return button('day:'+key,k+1, (key===selectedDay?'on ':'')+(rows.some(x=>x.date.startsWith(key)&&!x.done)?'dot':''));
 }).join('');
 const tasks=list=>list.map(x=>`<div class="card hstack">${icon('done:'+x.id,x.done?'CheckCheck':'CircleCheck',x.done?'Geri al':'Tamamla')}${button('task:'+x.id,`<span>${x.done?'✓ ':''}${esc(x.title)}${desc(timeString(x.date)+' · '+state.spaces.find(t=>t.id===x.space)?.name)}</span>`,'row')}${icon('ics:'+x.id,'CalendarPlus','Takvime aktar')}</div>`).join('');
 setPage('Takvim',block(`<div class="hstack">${icon('month:-1','ChevronLeft','Önceki ay')}<b style="text-align:center">${date.toLocaleDateString('tr-TR',{month:'long',year:'numeric'})}</b>${icon('month:1','ChevronRight','Sonraki ay')}</div><div class="calendar">${['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(desc).join('')+'<span></span>'.repeat((first.getDay()+6)%7)+dayButtons}</div>`)+
 action('task','Hatırlatıcı ekle','Plus')+title(date.toLocaleDateString('tr-TR',{month:'long',day:'numeric'}))+
 (tasks(rows.filter(x=>x.date.startsWith(selectedDay)))||desc('Bu güne ait görev yok.'))+
 title('Diğer bekleyenler')+tasks(rows.filter(x=>!x.done&&!x.date.startsWith(selectedDay))),3,icon('today','CalendarDays','Bugün'));
};
Object.assign(handlers,{
 need:key=>requireSpace(()=>go(key)),
 newSim(){
  const s=scene.simState;if(!s||!liters(s.w,s.d,s.h))return toast('Üç boyutu da kontrol et.');
  const newPlan={
   id:uid(),tab:1,phase:'Plan',type:s.habType??0,water:s.water??0,
   name:`${habitats[s.habType??0]} Planı (${s.w}×${s.d}×${s.h})`,
   width:String(s.w),depth:String(s.d),height:String(s.h),net:'',
   tankDesign:s.habType===0&&s.shape===0&&!s.classic&&s.tankDesign?structuredClone(s.tankDesign):undefined,
   pic:'hab'+(s.habType??0),photo:'',notes:`Taban: ${s.sub} (${s.subH} cm)`,
   stock:(s.species||[]).map(e=>({uid:uid(),id:e.id,count:e.qty||1,mode:'Kesin',notes:'Simülasyondan eklendi'})),
   equipment:[],targets:{}
  };
  state.spaces.push(newPlan);persist();toast('Simülasyon otomatik olarak Planlara kaydedildi!');
  if(newPlan.tankDesign){
   const select=$('#layoutPicker');select.hidden=false;
   select.add(new Option(newPlan.name,String(select.options.length-1)))
  }
 },
 target(k){const t=current(),a=t.targets[k]||[];dialog('Kişisel hedef',note('Bu aralığı yalnızca sen belirlersin. İki alanı boş bırakarak kaldırabilirsin.')+duo(decimal('low','Alt sınır',a[0]),decimal('high','Üst sınır',a[1])),v=>{
 if(!v.low&&!v.high){delete t.targets[k];return}if(!(number(v.low)<=number(v.high)))throw Error('İki sınırı da sırayla yaz.');t.targets[k]=[+v.low,+v.high]
 })},
 vacation(){
  const buildAdvice=(startStr,endStr)=>{
   if(!startStr||!endStr)return note('Gidiş ve dönüş tarihini seçtiğinde, mevcut yaşam alanlarına göre tatilden en az zararla çıkma planı burada otomatik oluşur.');
   const d1=new Date(startStr+'T12:00'),d2=new Date(endStr+'T12:00');
   const days=Math.round((d2-d1)/86400000);
   if(days<1)return note('Dönüş tarihi gidiş tarihinden sonra olmalı.',true);
   const active=state.spaces.filter(t=>t.tab===0);
   const badge=`<div class="badge ${days>7?'warm':''}" style="position:static;display:inline-block;margin-bottom:8px">📅 ${days} günlük tatil planı · ${active.length} aktif yaşam alanı</div>`;
   if(!active.length)return badge+note('Aktif yaşam alanın henüz yok. Genel kural: Zamanlayıcılı priz kullan, gitmeden 2 gün önce bakım yap ve yemleri porsiyonla.');
   const cards=active.map(t=>{
    const tips=[];
    const isLand=t.water===3||[1,2,5].includes(t.type);
    const hasShrimp=(t.stock||[]).some(a=>/karides|shrimp|neocaridina|caridina/i.test((item(a.id)?.name||'')+' '+(item(a.id)?.latin||'')));
    if(t.type===5){
     tips.push('Su/nem haznesini ve test tüpü pamuğunu doldur — karıncalar için en kritik şey sudur.');
     tips.push('Gitmeden 1 gün önce protein + şekerli su/bal damlası ver.');
     if(days<=10)tips.push(days+' gün boyunca susuz kalmazlarsa ekstra besleme gerekmeden güvenle dayanırlar.');
     else tips.push('10+ gün için koloniye güvenilir birinin haftada 1 su/şeker takviyesi yapması iyi olur.');
    }else if(isLand){
     tips.push('Devrilmez, sığ ve temiz bir su kabını ağzına kadar doldur.');
     tips.push('Isıtıcı ve UVB/aydınlatmayı mutlaka zamanlayıcılı prize bağla.');
     if(days<=3)tips.push('Gitmeden iyice sisleme yap ve nem tutan yosun (sphagnum) köşesini ıslat.');
     else if(days<=7)tips.push('Yetişkin geko/yılanlar 5–7 gün aç kalabilir; taze su ve nem (ıslak yosun/otomatik sisleme) en kritik noktadır.');
     else tips.push('7+ gün için mutlaka bir bakıcı ayarla (su tazeleme + sisleme + besleme).');
    }else{
     tips.push('Gitmeden 2 gün önce %25–35 su değişimi yap (son gün büyük müdahale yapma ki sorun çıkarsa görebilesin).');
     tips.push('Aydınlatmayı zamanlayıcılı prizle günde 5–6 saate düşür — alg patlamasını ve besin tüketimini azaltır.');
     if(days<=3)tips.push('Sağlıklı yetişkin balıklar 2–3 gün aç kalabilir; tatil yemi bloğu ATMA (suyu bozar).');
     else if(days<=7)tips.push('Otomatik yemleyiciyi günde 1 kez az dozla test ederek kur veya güvendiğin birine günlük porsiyon poşetleri bırak.');
     else tips.push('8+ gün için otomatik yemleyici + buharlaşmaya karşı kapak/su tamamlama (ATO) şart.');
     if(t.water===1||t.water===2)tips.push('Tuzlu/acı suda buharlaşma tuzluluğu yükseltir — otomatik tatlı su tamamlama (ATO) kritik!');
     if(hasShrimp)tips.push('Karidesler için gitmeden 1–2 adet kuru catappa/meşe yaprağı ekle, doğal biyofilmle rahatça beslenirler.');
    }
    return `<div class="card" style="padding:10px;margin-bottom:8px"><b>${esc(t.name)}</b> <span style="opacity:.7;font-size:.82rem">(${habitats[t.type]||''} · ${waters[t.water]||''})</span><ul style="margin:6px 0 0 18px;font-size:.86rem;line-height:1.45">${tips.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
   }).join('');
   return badge+cards+note('Acil durum için filtre/ısıtıcı fişlerini etiketle ve eve bakacak kişiye kısa bir fotoğraf/not bırak.');
  };
  const s0=state.vacationStart||dateKey(),e0=state.vacation||'';
  dialog('Tatil Modu & Hazırlık Planı',
   duo(field('start','Gidiş tarihi',s0,'date'),field('end','Dönüş tarihi',e0,'date'))+
   memo('note','Bakıcı / acil durum notları',state.vacationNote)+
   `<div id="vacPlan" style="margin-top:10px">${buildAdvice(s0,e0)}</div>`,
   v=>{state.vacationStart=v.start;state.vacation=v.end;state.vacationNote=v.note;toast('Tatil planı kaydedildi!');},'Planı kaydet');
  const f=modal.querySelector('form');
  if(f)f.oninput=()=>{const d=Object.fromEntries(new FormData(f));const el=$('#vacPlan');if(el)el.innerHTML=buildAdvice(d.start,d.end);};
 },
 task:id=>requireSpace(()=>taskEditor(id)),today(){selectedDay=dateKey();render()},day:d=>{selectedDay=d;render(true)},
 month(n){const d=new Date(selectedDay+'T12:00');d.setDate(1);d.setMonth(d.getMonth()+(+n));selectedDay=dateKey(d);render()},
 done(id){
 const x=state.tasks.find(t=>t.id===id);x.done=!x.done;
 taskNext(state.tasks,x);
 persist();render(true)
 },
 removeTask(id){confirmAct('Görevi sil','Bu görev kaldırılacak.',()=>{state.tasks=state.tasks.filter(x=>x.id!==id)})},
 ics(id){const task=state.tasks.find(t=>t.id===id); download('vivaryum.ics',ics(task),'text/calendar')}
});


const guideData={
 dry:['Dry Start','step',['Dikim bölgelerini planla','Bitkilerin yerleşimini fotoğrafla','Nem gözlemini kaydet','Gelişim fotoğraflarını karşılaştır','Suya geçişi ve ölçümleri planla']],
 decor:['Taşlar ve kökler','stone',['Kökeni ve işlem geçmişini kaydet','Kireç içeriğini kontrol et. Emin değilsen bilinmiyor olarak bırak','Önceki ve sonraki su değerlerini kaydet','Renk veya yüzey değişimini gözlemle']],
 brown:['Kahverengi tabaka','leaf',['Yaprak ve camı ayrı gözlemle','Tortu veya diyatom olasılığını not et','Su ölçümlerini ve son bakımı gözden geçir','Aynı noktayı yeniden fotoğrafla']],
 cycle:['Azot döngüsü ve ilk kurulum','hab0',['Klor giderici ile suyu hazırla, filtreyi ve ısıtıcıyı kesintisiz çalıştır','Bakteri kültürü veya az miktarda yem ile döngüyü başlat','İlk 3–6 hafta amonyak ve nitritin yükselip 0 mg/L’ye inmesini ölçümle takip et','Nitrat oluşmaya başladığında %25–30 su değişimi yapıp canlıları kademeli ekle']],
 acclimate:['Yeni canlı alıştırma (Damlatma)','bloody',['Işıkları kıs, taşıma poşetini 15–20 dk su yüzeyinde yüzdürerek sıcaklığı eşitle','Hava hortumuyla saniyede 1–2 damla olacak şekilde tank suyunu 30–60 dk boyunca yavaşça ekle','Karides, deniz balığı ve omurgasızlarda tuzluluk/pH farkını ölçerek süreyi uzat','Taşıma suyunu ana tanka dökmeden canlıyı kepçeyle nazikçe aktar']],
 quarantine:['Karantina tankı kurulumu','clown',['Ayrı bir kap/tankta olgun sünger filtre, ısıtıcı ve PVC/kaya saklanma alanı kur','Yeni canlıları en az 2–4 hafta gözlemle; iştah, solunum ve deri belirtilerini kaydet','Tuzlu suda beyaz benek/velvet belirtilerini izle; omurgasız ve pulsuz balıklarda bakır kullanma','Karantina ekipmanlarını (kepçe, hortum) ana tanktan ayrı tut']],
 planted:['Bitkili tankta ışık, CO₂ ve gübre','anubias',['Yeni kurulumda ışığı günde 6 saatle başlat, alg durumuna göre kademeli 7–8 saate çıkar','CO₂ kullanıyorsan ışıklardan 1 saat önce aç, 1 saat önce kapat; drop checker’ı yeşil tonda tut','Hızlı büyüyen gövde bitkileri ve epifitlerin ihtiyacına göre haftalık makro + mikro gübrele','Haftalık %30–50 su değişimi ile fazla besin birikimini sıfırla']],
 bioactive:['Biyoaktif teraryum kurulumu','crest',['En alta 3–5 cm kil bilyesi/volkanik drenaj katmanı ve üzerine tül ayırıcı yerleştir','Nem tutan, kimyasalsız toprak/torf/ağaç kabuğu karışımı ve üstüne kuru yaprak örtüsü ekle','İzopod ve springtail temizlik ekibini ekleyip 2–3 hafta yerleşmelerini bekle','Sıcaklık gradyanı, nem ve çapraz havalandırmayı canlıyı eklemeden önce test et']],
 anttube:['Karınca tüp kurulumu ve diapoz','messor',['Test tüpünün yarısını klorsuz suyla doldurup pamuğu hava kabarcığı kalmadan sıkıca it','Kraliçeyi yerleştirip ucunu hava alan pamukla kapat; karanlık ve titreşimsiz bir yerde tut','Claustral türlerde ilk işçiler çıkana kadar besleme yapma, haftada bir kısa kontrol et','Kış uykusu (diapoz) isteyen türlerde sonbaharda sıcaklığı kademeli 5–10 °C’ye düşür']]
};
for(let i=0;i<habitats.length;i++){
 guideData['setup'+i]=[habitats[i]+' · Kurulum',i===6?'spring':'hab'+i,['Boyut ve konumu kaydet','Ekipman ve malzemeleri listele','Canlı listesini kontrol et','Başlangıç fotoğrafı ekle']];
 guideData['care'+i]=[habitats[i]+' · Rutin bakım',i===6?'spring':'hab'+i,routines[i]];
}
const articlesBooklet={
 aqua:{title:'Sıfırdan Akvaryum Kurulumu Kitapçığı',sub:'Yer seçimi · Taban · Döngü · İlk canlılar',img:'hab0',sections:[
  ['1. Konum ve Zemin Hazırlığı','Akvaryumu doğrudan güneş ışığı almayan, kalorifer/klima akımından uzak ve düz, sağlam bir mobilyaya yerleştir. Tankın altına mutlaka ince bir köpük/mat koyarak camdaki gerilimi dengele.'],
  ['2. Taban ve Hardscape (Kaya & Kök)','Bitkili kurulumda aktif toprak (aquasoil) veya gübreli taban + üstüne 3–5 cm nötr kum kullan. Kaya ve kökleri su doldurmadan önce yerleştir; kireç salınımı şüphesi olan kayaları sirke testiyle kontrol et.'],
  ['3. Su Doldurma ve Ekipman','Tabanı bozmamak için kumun üzerine bir tabak veya poşet koyup kloru giderilmiş suyu yavaşça dök. Filtre ve ısıtıcıyı çalıştır (ısıtıcıyı fişe takmadan önce 15 dk su içinde beklet).'],
  ['4. Azot Döngüsü (En Kritik Aşama)','İlk gün hemen balık ekleme! Faydalı bakterilerin oluşması için 2–4 hafta bakteri kültürü + çok az yemleme (hayalet yemleme) ile döngüyü başlat. Amonyak = 0 ve Nitrit = 0 ölçülmeden canlı girişi yapma.'],
  ['5. İlk Canlılar ve Rutin Bakım','Canlıları tek seferde değil, haftalık küçük gruplar halinde damlatma yöntemiyle alıştırarak ekle. Haftada %20–30 su değişimi yap; filtre süngerini ASLA musluk suyunda değil, tanktan çektiğin suda hafifçe sık.']
 ]},
 planted:{title:'Bitkili Akvaryum ve Aquascaping Rehberi',sub:'Işık · CO₂ · Gübre üçgeni ve alg dengesi',img:'leaf',sections:[
  ['1. Low-Tech mi, High-Tech mi?','Low-Tech (CO₂’siz): Anubias, Java Fern, Bucephalandra, Cryptocoryne, Moss ve Vallisneria gibi dayanıklı bitkilerle düşük bakım. High-Tech (Basınçlı CO₂): Monte Carlo halısı, Rotala Blood Red gibi kırmızı ve hızlı büyüyen bitkiler için güçlü ışık + düzenli gübre gerekir.'],
  ['2. Işık – CO₂ – Gübre Dengesi','Alglerin bir numaralı sebebi bu üçlünün dengesizliğidir. Çok güçlü ışık verip CO₂ veya gübre vermezsen bitkiler durur, algler patlar. Yeni kurulumda ışığı günde 6 saatle başlatıp haftalar içinde 7–8 saate çıkar.'],
  ['3. Dikim Kuralları','Rizomlu bitkileri (Anubias, Bucephalandra, Microsorum) ASLA kuma gömme — rizomu çürür; kaya veya köke ip/jel yapıştırıcıyla sabitle. Gövdeli bitkileri (Rotala, Ludwigia) cımbızla 3–4 cm derinliğe dik.'],
  ['4. Budama ve Temizlik Ekibi','Gövdeli bitkileri uzadıkça ortadan budayıp üst parçayı tekrar dikerek gür orman görünümü elde edersin. Amano karidesi, Nerite salyangozu ve Otocinclus bitkili tankın en iyi doğal temizlik ekibidir.']
 ]},
 bioactive:{title:'Biyoaktif Teraryum & Vivaryum Kitapçığı',sub:'Drenaj · Substrat · Temizlik ekibi · Nem',img:'hab1',sections:[
  ['1. Drenaj Katmanı (Sahte Taban)','En alta 3–5 cm kil bilyesi (LECA) veya lav kırığı koy. Fazla su burada toplanır ve toprağın çamurlaşmasını/çürümesini engeller.'],
  ['2. Ayırıcı Tül ve Biyoaktif Substrat','Drenajın üstüne sineklik tülü ser ki toprak aşağı karışmasın. Üstüne ABG karışımı (hindistan cevizi torfu, ağaç kabuğu, sphagnum yosunu, aktif kömür) ve üst katmana kuru yaprak döküntüsü ekle.'],
  ['3. Temizlik Ekibi (Clean-Up Crew)','Springtail (Sıçrar kuyruk) ve İzopodlar teraryumun görünmez kahramanlarıdır: küfü, dışkıyı ve çürüyen yaprakları yiyerek toprağı sürekli canlı ve kokusuz tutarlar.'],
  ['4. Sıcaklık ve Nem Gradyanı','Teraryumun bir tarafı sıcak (basking), diğer tarafı serin olmalı; böylece sürüngen/amfibi kendi vücut ısısını seçebilir. Isıtıcı ve UVB lambaları mutlaka termostat/zamanlayıcıyla kontrol et.']
 ]},
 paludarium:{title:'Paludaryum & Jararyum (Kapalı Ekosistem)',sub:'Su–kara geçişi · Kavanoz dengesi',img:'hab3',sections:[
  ['1. Su ve Kara Dengesi','Paludaryumda su bölümü ile kara bölümü arasında kayalar, kökler veya sünger bariyerle sağlam bir geçiş kur. Su altında kalan kök ve taşların kara tarafında yosun (Fissidens, Java Moss) harika tutunur.'],
  ['2. Kavanoz (Jararyum) Kurulumu','Filtresiz kavanoz ekosistemlerinde başarı sırrı bol bitki ve çok düşük canlı yüküdür. Küçük kavanozlara balık koyma; salyangoz, karides veya sadece bitki + mikro yaşam (su piresi, siklops) tercih et.'],
  ['3. Işık ve Buharlaşma','Kavanozu direkt güneşin yakıcı sıcağına koyma (su haşlanır ve yeşil su patlar). Dolaylı gün ışığı veya küçük bir LED lamba ile günde 6–8 saat aydınlatma idealdir.']
 ]},
 ant:{title:'Formikaryum ve Karınca Kolonisi Rehberi',sub:'Test tüpü · İlk işçiler · Outworld · Diapoz',img:'hab5',sections:[
  ['1. Test Tüpü Kurulumu','Yeni kraliçe karıncayı asla büyük formikaryuma koyma! Su + sıkı pamuk + yaşam alanı + hava alan pamuk şeklinde hazırlanan test tüpünde karanlık ve titreşimsiz bir yerde beklet.'],
  ['2. Claustral Dönem ve İlk İşçiler','Çoğu türün kraliçesi ilk işçiler çıkana kadar (4–8 hafta) hiç yem istemez; kendi kanat kaslarını eriterek yavrularını besler. Haftada 1 kereden fazla kontrol etme, stres yumurtalarını yemesine yol açar.'],
  ['3. Outworld ve Beslenme','İşçi sayısı 15–20’yi geçince tüpü küçük bir outworld’e bağla. Karbonhidrat (şekerli su/ballı su) enerji verir, protein (meyve sineği, un kurdu, dubia) ise larvaların büyümesi için şarttır.'],
  ['4. Kış Uykusu (Diapoz)','Ilıman iklim türleri (Lasius, Messor, Camponotus vb.) sonbahar–kış döneminde 2–4 ay 5–12 °C serinlikte dinlenmeye ihtiyaç duyar; bu koloninin ömrünü ve verimini korur.']
 ]},
 water101:{title:'Su Kimyası 101: pH, GH, KH ve Azot',sub:'Her hobicinin bilmesi gereken temel değerler',img:'hab2',sections:[
  ['Amonyak (NH₃) ve Nitrit (NO₂)','İkisi de canlılar için zehirlidir ve oturmuş bir tankta her zaman 0 ppm olmalıdır. Artış görürsen hemen su değişimi yap ve yemlemeyi kes.'],
  ['Nitrat (NO₃)','Azot döngüsünün son ürünüdür. Bitkiler tarafından tüketilir; çoğu tatlı su tankında 5–25 ppm arası güvenlidir. 40+ ppm üzerine çıkarsa su değişimi gerekir.'],
  ['pH (Asitlik / Bazlık)','7.0 nötrdür; altı asidik (Amazon/karides), üstü baziktir (Malawi/Tanganyika/deniz). Değerin kendisinden çok SABİT kalması önemlidir; ani pH dalgalanması canlıları şoka sokar.'],
  ['GH ve KH (Sertlik)','GH suda çözünmüş kalsiyum/magnezyum miktarıdır (özellikle karideslerin kabuk değişimi için kritiktir). KH ise pH’ın ani düşmesini engelleyen karbonat tamponudur.']
 ]},
 foraging:{title:'Doğadan Malzeme Toplama & Test Etme Rehberi',sub:'Taş · Dal · Yaprak · Kozalak toplama ve sterilizasyon',img:'wood',sections:[
  ['1. Nereden Toplanır, Nereden ASLA Toplanmaz?','Şehir içi yol kenarları (egzoz/ağır metal), tarım arazisi yakınları (pestisit/ilaç) ve sanayi derelerinden ASLA malzeme toplama. Orman içleri, yüksek yaylalar ve temiz dağ dereleri en güvenli kaynaklardır.'],
  ['2. Taş Testi (Kireç ve Metal Kontrolü)','Taşı iyice fırçalayıp kurut, üzerine birkaç damla beyaz sirke veya seyreltilmiş tuz ruhu damlat. Köpürme/cızırdama varsa kireç (karbonat) içerir ve suyun pH/GH değerini yükseltir. Pas rengi veya parlak metalik damarlı taşları akvaryuma koyma (ağır metal salabilir).'],
  ['3. Odun ve Dal Seçimi','Sadece ölü, tamamen kurumuş ve kabuğu soyulmuş SERT ağaç dalları (meşe, kayın, gürgen, asma, meyve ağaçları) kullan. Çam, sedir, servi, ladin gibi iğne yapraklı ve reçineli ağaçlar suda/teraryumda toksik yağ salar — ASLA kullanma!'],
  ['4. Yaprak ve Kozalak Toplama','Ağaçtan yeşil yaprak koparma (içinde şeker ve özsu vardır, suyu bozar). Sonbaharda kendiliğinden kuruyup yere düşmüş, küfsüz kahverengi yaprakları (meşe, kayın, ceviz, çınar) ve açık kahverengi kuru kozalakları (kızılağaç, demir ağacı) topla.'],
  ['5. Güvenli Sterilizasyon (Patlama Uyarısı!)','Yaprak/kozalakları 1–2 dk sıcak suda bekletmek yeterlidir. Odunları 30–60 dk kaynatabilir veya 100 °C fırında 45 dk kurutabilirsin. DİKKAT: Taşları ASLA fırınlama ve uzun süre kaynatma — taşın içindeki mikro hava/su cepleri genleşip bomba gibi patlayabilir! Taşları sadece sıcak su + fırça ile temizle.']
 ]},
 plantedMethods:{title:'Bitkili Akvaryum Kurulum Metotları & Kritik Uyarılar',sub:'Walstad · Father Fish (Dere/Gölet) · Biyotop · Nature · Dutch · Iwagumi · DSM',img:'hab0',sections:[
  ['1. Walstad Metodu (Doğal Toprak Tabanlı / Low-Tech)','Diana Walstad tarafından geliştirilen bu metotta tabana 2–3 cm gübresiz/katkısız organik saksı toprağı serilir, üzerine 3–4 cm ince kum veya dere kumu "kapak" (cap) yapılır. Amaç, toprağın suya yavaşça besin ve CO₂ salması; bol ve hızlı büyüyen bitkilerin (su üstü + gövdeli + köklü) filtreye gerek kalmadan suyu temizlemesidir.'],
  ['⚠️ KRİTİK UYARI: Walstad İle Normal Ev Akvaryumu ASLA Karıştırılmamalı!','Walstad tankına standart ev akvaryumu gibi davranmak felakete yol açar: (1) Dip çekimi yaparsan veya tabanı karıştırırsan alttaki toprak suya karışır; ani amonyak (NH₃) patlaması, bulanıklık ve oksijen çöküşüyle tüm balık/karidesleri bir gecede kaybedebilirsin. (2) Güçlü iç/dış filtre veya yüksek akıntı toprağı oyar ve bitkilerin doğal CO₂’sini sudan uçurur. (3) Kazıcı balıklar (Japon, Ciklet, büyük Vatoz/Loach) kum kapağını delip toprağı patlatır — Walstad’a konulmaz! (4) Kimyasal gübre/ilaç/alg giderici kullanmak toprak mikrobiyolojisini öldürür. (5) Toprakta kesinlikle kimyasal gübre, perlit veya vermikülit olmamalıdır.'],
  ['2. Father Fish / Doğadan Dere-Gölet Aşılamalı Metot (Resurrection Jar)','Doğal dere, gölet veya temiz nehir kıyısından alınan bir avuç çamur, kuru yaprak ve çürümüş dal ile "canlı mikrofauna" (infusoria, kopepod, daphnia, yararlı bakteri ve mikro kurtlar) aşılama yöntemidir. Tabanda zengin organik karışım + üzerinde en az 5 cm kalın kum kapağı (Deep Sand Bed) bulunur; amaç kendi kendini besleyen kapalı bir doğa ekosistemi kurmaktır.'],
  ['⚠️ Dere / Gölet Aşılaması Uyarıları ve Riskleri','Doğadan alınan çamur/yaprak beraberinde istenmeyen avcıları da getirebilir: Yusufçuk larvası (balık ve karides avlar), sülük, planarya, hidra ve balık parazitleri! Bu yüzden (1) Çamuru ASLA direkt balıkların olduğu tanka dökme; önce 2–4 hafta ayrı bir kavanozda ("diriliş kavanozu") bekletip büyüteçle gözle. (2) Tarım ilacı/kanalizasyon karışan sulardan değil, sadece temiz orman içi dere/göletlerden al. (3) Balık eklemeden önce sistemin en az 3–4 hafta oturmasını bekle.'],
  ['3. Biyotop Akvaryum (Gerçek Doğal Habitat Taklidi)','Dünyadaki belirli bir nehir, dere veya gölün (ör. Amazon Rio Negro Kara Su, Güneydoğu Asya Turba Bataklığı, Malawi Gölü) su değerlerini (pH, GH, sıcaklık), tabanını, taş/köklerini, kuru yapraklarını ve YALNIZCA o bölgede birlikte yaşayan canlı ile bitkilerini birebir taklit etmektir. Balıklar en doğal renk ve üreme davranışlarını biyotopta sergiler. Uyarı: Farklı kıtaların türlerini karıştırma ve kara su (blackwater) biyotopunda tanen/pH düşüşünü KH testiyle takip et.'],
  ['4. Nature Aquarium (Takashi Amano — High-Tech & Low-Tech)','Aktif toprak (Aquasoil), doğal kök (Yati/Mangrow) ve kayalarla (Seiryu/Dragon) doğadan bir manzara (dağ, orman, nehir) kompozisyonu kurmaktır. High-Tech’te tüplü CO₂, yüksek PAR ışık ve düzenli sıvı gübreyle hızlı büyüme/kırmızı renkler alınır; Low-Tech’te CO₂ olmadan Anubias, Bucephalandra, Java Fern, Cryptocoryne ve Moss ile düşük bakım sağlanır. Uyarı: High-Tech’te ışık/CO₂/gübre dengesi şaşarsa (ör. CO₂ dalgalanırsa) hızla sakal yosunu (BBA) veya yeşil nokta algi patlar.'],
  ['5. Dutch Style (Hollanda Tarzı Bitki Bahçesi)','Kaya ve kök neredeyse hiç kullanılmaz; tüm odak farklı yaprak şekli, boyu ve renk kontrastına (yeşil-kırmızı-mor) sahip bitkileri "bitki sokakları" halinde teraslayarak dizmektir. Düzenli budama ve hassas gübreleme ister; yoğun bitki kütlesi nedeniyle su sirkülasyonunun her köşeye ulaşması şarttır.'],
  ['6. Iwagumi Tarzı (Minimalist Kaya & Halı)','Genellikle tek tip taş (3, 5 veya 7 gibi tek sayıda Seiryu/Dragon taşı; en büyüğü "Oyaishi" ana taş) ve tek tip zemin halısı (Monte Carlo, Cuba/HC veya Eleocharis Parvula) ile kurulur. Uyarı: Bitki kütlesi başlangıçta az olduğu için ilk 3–4 haftada alg riski yüksektir; sık su değişimi ve geçici su üstü bitkisiyle desteklemek gerekir.'],
  ['7. Dry Start Method (DSM — Kuru Başlangıç Metodu)','Monte Carlo, Cuba veya Parvula gibi zemin bitkilerini su doldurmadan önce nemli aktif toprak üzerine ekip tankın üstünü streç filmle kapatarak 4–6 hafta emers (su dışı) ortamda köklendirmektir. Avantajı: Havadaki bol CO₂ sayesinde bitkiler hızla kök salar ve su dolunca yerinden çıkmaz. Uyarı: Her gün 15–20 dk havalandırma yapılmazsa beyaz küf oluşur; su doldurduğunda bitkiler su içi (submers) forma geçerken 1–2 hafta hafif erime (melt) yapabilir, panikleme!']
 ]}
};
const naturalMaterials=[
 {cat:'botanik',name:'Catappa Yaprağı (Hint Bademi)',badge:'🟢 Çok Güvenli',
  use:'Doğal tanen ve hümik asit salar; suyu hafif kehribar (blackwater) rengine boyar. Balık ve karideslerde stresi azaltır, doğal antibakteriyel/antifungal koruma sağlar. Karidesler üzerinde oluşan biyofilmi bayılarak yer.',
  water:'pH’ı hafifçe düşürür (asidik/yumuşak su severler için ideal), suyu yumuşatır.',
  risk:'Çok küçük tankta aşırı fazla koymak (ör. 10 L’ye 3 büyük yaprak) pH’ı fazla düşürebilir ve çürürken organik yükü artırır.',
  prep:'1–2 dk sıcak suda durulayıp tanka ekle; 1–2 günde batar. 50 L için 1 büyük yaprak idealdir.'},
 {cat:'botanik',name:'Kızılağaç Kozalağı (Alder Cones)',badge:'🟢 Çok Güvenli',
  use:'Catappa yaprağına göre çok daha yoğun tanen içerir. Karides, Beta, Rasbora ve Apistogramma tanklarında doğal su düzenleyici ve mantar önleyici olarak kullanılır.',
  water:'Suyu hızlıca çay rengine boyar ve düşük KH’lı sularda pH’ı belirgin düşürür.',
  risk:'Aşırı dozda (özellikle KH’ı 0–1 olan RO sularda) ani pH düşüşü yapabilir.',
  prep:'Önce sıcak suda kısa durula; 15–20 L için 1–2 adetle başlayıp su rengini gözle.'},
 {cat:'botanik',name:'Demir Ağacı Kozalağı (Casuarina)',badge:'🟢 Güvenli',
  use:'Sert ve odunsu yapısı sayesinde suda çok uzun süre (aylarca) dağılmadan kalır. Karides ve yavru balıklar için doğal saklanma ve biyofilm yüzeyi oluşturur; teraryumlarda da dekoratif olarak harikadır.',
  water:'Hafif–orta düzeyde tanen salar, pH’a etkisi kızılağaçtan daha yumuşaktır.',
  risk:'Doğadan toplandıysa böcek/toprak kalıntısı olabilir; iyice temizlenmelidir.',
  prep:'5–10 dk kaynar suda bekletip soğuduktan sonra tanka veya teraryuma ekle.'},
 {cat:'botanik',name:'Kızılçam / Çam Kozalağı',badge:'🔴 Akvaryumda Riskli',
  use:'Kuru teraryumlarda (sadece tamamen reçinesiz, çok eski ve fırınlanmışsa) dekor olarak denenebilir ama akvaryum için önerilmez.',
  water:'Suya reçine, terebentin ve uçucu yağlar salabilir.',
  risk:'Balık solungaçları ve karidesler için TOKSİKTİR! Sürüngen/amfibi teraryumlarında da çam/sedir reçinesi solunum yolu tahrişi yapar.',
  prep:'Akvaryum ve nemli vivaryumlarda bunun yerine Kızılağaç veya Demir Ağacı kozalağı kullan.'},
 {cat:'botanik',name:'Meşe ve Kayın Yaprağı (Kuru)',badge:'🟢 Güvenli',
  use:'Catappa yaprağına en iyi yerli alternatiftir. Akvaryumda karides/blackwater biyotoplarında, biyoaktif teraryumlarda ise İzopod ve Springtail’lerin ana besin kaynağı (yaprak döküntüsü) olarak kullanılır.',
  water:'Orta düzeyde tanen salar, suyu hafif yumuşatır.',
  risk:'Yeşil koparılmış yapraklar suda çürüyüp amonyak patlaması yapar; sadece sonbaharda kendiliğinden düşmüş kuru kahverengi yaprakları kullan.',
  prep:'Yıka, 2 dk kaynar suda haşla ve kullan.'},
 {cat:'tas',name:'Dragon Stone (Ohko Taşı)',badge:'🟢 Nötr · Kireçsiz',
  use:'Delikli, killi ve ejderha pulu dokusuyla aquascaping’in en popüler kayasıdır. Deliklerine Anubias, Bucephalandra ve moss sıkıştırmak çok kolaydır.',
  water:'Tamamen NÖTRDÜR — pH, GH ve KH değerlerini değiştirmez (karides ve yumuşak su için %100 güvenli).',
  risk:'Deliklerinin içinde çok fazla kuru kil/çamur vardır; iyi yıkanmazsa tankı günlerce çamur gibi bulandırır.',
  prep:'Taşın deliklerini çöp şiş/fırça ve tazyikli suyla iyice temizle.'},
 {cat:'tas',name:'Lav Kayası (Volkanik Kaya)',badge:'🟢 Nötr · Biyolojik',
  use:'Aşırı gözenekli yapısı sayesinde devasa bir faydalı bakteri yuvası görevi görür. Hem akvaryumda hem teraryum drenaj katmanında mükemmeldir.',
  water:'Tamamen NÖTRDÜR; su değerlerini etkilemez.',
  risk:'Kenarları keskin ve pürüzlü olabilir; uzun yüzgeçli Beta veya yumuşak karınlı dip balıklarının yüzgeçlerini çizebilir.',
  prep:'Tozunu akıtmak için iyice yıka; sivri uçları törpüleyebilirsin.'},
 {cat:'tas',name:'Seiryu Taşı',badge:'🟡 Hafif Kireçli',
  use:'Gri-mavi rengi ve beyaz kuvars damarlarıyla Iwagumi ve Nature Aquarium tasarımlarının vazgeçilmezidir.',
  water:'İçindeki beyaz damarlar hafif kalsiyum karbonat salar — zamanla GH, KH ve pH’ı bir miktar yükseltir.',
  risk:'Çok yumuşak/asidik su isteyen Caridina karideslerinde su değerlerini bozabilir (Neocaridina ve çoğu bitkili balık tankında düzenli su değişimiyle sorun çıkarmaz).',
  prep:'Fırçalayıp yıka; haftalık su değişimiyle sertlik birikimini dengede tut.'},
 {cat:'tas',name:'Nehir / Dere Taşı (Yuvarlak)',badge:'🟢 Genelde Nötr',
  use:'Pürüzsüz, yuvarlak hatlı olduğu için çöpçü (Corydoras), vatoz ve Beta gibi hassas canlılar için en güvenli taş tipidir.',
  water:'Çoğu granit/kuvars bazlıdır ve nötrdür; ancak toplandığı bölgeye göre kireçli olanlar çıkabilir.',
  risk:'Test edilmeden konulursa kireçli veya metalik damarlı çıkabilir.',
  prep:'Mutlaka sirke testi yap (köpürmüyorsa güvenli), sıcak suyla fırçala (kaynatma!).'},
 {cat:'odun',name:'Mangrow & Yati (Spiderwood) Kökü',badge:'🟢 Çok Güvenli',
  use:'Doğal akvaryum ve teraryumların temel iskeletidir. Vatozlar (Ancistrus/Otocinclus) sindirimleri için odun lifi kemirmeye ihtiyaç duyar.',
  water:'Hafif–orta tanen salar, pH’ı nazikçe yumuşatır. İlk 2–3 haftada zararsız beyaz biyofilm oluşabilir.',
  risk:'Yati kökü ilk başta yüzer (batması 1–2 hafta sürebilir); altına taş bağlamak gerekebilir.',
  prep:'İyice fırçala, 1–2 hafta ayrı kovada su içinde beklet veya 30–60 dk kaynat.'},
 {cat:'odun',name:'Cholla Wood (Kaktüs İskeleti)',badge:'🟢 Karides Favorisi',
  use:'İçi boş ve delikli yapısıyla yavru karidesler için kusursuz saklanma ve biyofilm kaynağıdır.',
  water:'Hafif tanen salar; yumuşak yapısı nedeniyle 1–2 yılda yavaşça çözünür.',
  risk:'İçi dar delikli olduğu için meraklı küçük balıklar (ör. Beta) sıkışabilir — karides tanklarında kullanmak en güvenlisidir.',
  prep:'5–10 dk kaynatınca hemen batar.'},
 {cat:'odun',name:'Mantar Ağacı Kabuğu (Cork Bark)',badge:'🟢 Teraryum Favorisi',
  use:'Tepeli Geko, tarantula, izopod ve nemli vivaryumlar için 1 numaralı doğal kabuktur. Nemli ortamda bile kolay kolay küflenmez ve çürümez.',
  water:'Karasal/teraryum kullanımı içindir (suda sürekli yüzer).',
  risk:'Doğal yarıklarında toz veya küçük böcek yumurtası olabilir.',
  prep:'Sıcak suyla fırçala ve 90–100 °C fırında 30 dk sterilize et.'}
];
pages.materials=(cat='all')=>{
 const cats=[['all','Tümü'],['botanik','Botanik & Yaprak'],['tas','Taş & Kaya'],['odun','Odun & Dal']];
 const list=cat==='all'?naturalMaterials:naturalMaterials.filter(m=>m.cat===cat);
 const chips=`<div class="chips" style="margin-bottom:10px">${cats.map(([k,l])=>button('matCat:'+k,l,cat===k?'chip on':'chip')).join('')}</div>`;
 const cards=list.map(m=>block(
  `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px"><b style="font-size:1rem">${esc(m.name)}</b><span class="badge" style="position:static;font-size:.72rem;white-space:nowrap">${esc(m.badge)}</span></div>`+
  `<div style="font-size:.86rem;line-height:1.45;display:grid;gap:6px">`+
  `<div><b>✨ Ne İşe Yarar:</b> ${esc(m.use)}</div>`+
  `<div><b>💧 Su / Ortam Etkisi:</b> ${esc(m.water)}</div>`+
  `<div><b>⚠️ Riskler:</b> ${esc(m.risk)}</div>`+
  `<div style="background:rgba(52,211,153,0.1);border-left:3px solid #34d399;padding:7px 10px;border-radius:8px"><b>🛠️ Hazırlık:</b> ${esc(m.prep)}</div>`+
  `</div>`
 )).join('');
 setPage('Doğal Malzemeler & Botanikler',chips+row('go:article:foraging','Doğadan Malzeme Toplama & Test Rehberi','BookOpen','Sirke testi, ağaç ayrımı ve güvenli sterilizasyon')+cards,1);
 handlers.matCat=k=>{scene.args=[k];render(true);};
};
pages.article=key=>{
 const a=articlesBooklet[key];if(!a)return go('habitatGuides');
 const body=pic(a.img,'hero')+
  a.sections.map(([h,p])=>block(`<b style="display:block;font-size:.98rem;margin-bottom:6px;color:var(--accent,#34d399)">${esc(h)}</b><p style="margin:0;font-size:.88rem;line-height:1.55">${esc(p)}</p>`)).join('');
 setPage(a.title,body,1);
};
pages.habitatGuides=()=>setPage('Kurulum ve alan bakımı',
 `<div class="grid">${habitats.slice(0,6).map((v,i)=>button('go:guideMenu:'+i,pic('hab'+i)+`<div class="title">${v}</div>`,'cover card')).join('')}</div>`+
 title('Pratik hobi kılavuzları')+stack(
  row('go:guide:cycle','Azot döngüsü ve ilk kurulum','Waves','Bakteri kültürü, amonyak/nitrit takibi')+
  row('go:guide:acclimate','Yeni canlı alıştırma (Damlatma)','Droplets','Sıcaklık, pH ve tuzluluk uyumu')+
  row('go:guide:quarantine','Karantina tankı kurulumu','ShieldAlert','Tatlı ve tuzlu suda 2–4 hafta gözlem')+
  row('go:guide:planted','Bitkili tankta ışık, CO₂ ve gübre','Leaf','Işık süresi, gübreleme ve alg dengesi')+
  row('go:guide:bioactive','Biyoaktif teraryum kurulumu','Sprout','Drenaj, temizlik ekibi ve nem dengesi')+
  row('go:guide:anttube','Karınca tüp kurulumu ve diapoz','Bug','Test tüpü, claustral dönem ve kış uykusu')
 )+
 title('Kurulum ve Bakım Kitapçığı (Makaleler)')+stack(
  Object.entries(articlesBooklet).map(([k,a])=>row('go:article:'+k,a.title,'BookOpen',a.sub)).join('')
 )+
 title('Diğer rehberler')+stack(row('go:guideMenu:6','Canlı yem kültürleri','Bug')+row('go:guide:decor','Dekor malzemeleri','Trees')),1);
pages.guideMenu=i=>setPage(habitats[i]+' rehberleri',thumb('go:guide:setup'+i,guideData['setup'+i][1],'Kurulum')+
 (i==='0'?thumb('go:guide:dry','step','Dry Start')+thumb('go:guide:decor','wood','Dekor malzemeleri'):'')+
 thumb('go:guide:care'+i,'guide','Rutin bakım'),1);
pages.guide=key=>{
 const [name,img,steps]=guideData[key],t=current();
 const checks=state.checks[t?.id]?.[key]||[];
 setPage(name,contextPicker()+pic(img,'hero')+
 (key==='brown'?note('Fotoğrafla kesin tanı konulamaz. Kahverengi tabaka, tankın canlı eklemeye hazır olduğunu kanıtlamaz.',true):'')+
 (key==='decor'?note('Hedefin su değerlerini korumaksa kireç içermeyen, suyu etkilemeyen kaya ve işlem görmemiş, akvaryuma uygun odun tercih et. Bazı kurulumlarda karbonatlı kaya bilinçli seçilebilir. Malzemenin adı tek başına güvenli olduğunu göstermez.',true):'')+
 (key==='brown'?block(title('Su değerlerini biliyor musun?')+desc('Amonyak ve nitrit bilinmiyorsa hazır olma durumu belirsiz kalır. Kurulum yaşı veya algin rengi ölçüm yerine geçmez.')+(t?action('multi','Değerleri kaydet','Droplets','secondary')+action('record:Gözlem:Kahverengi tabaka','Bilmiyorum · Gözlem ekle','NotebookPen','secondary'):'')+row('go:findings:film','Benzer yüzeyleri incele','Search')):'')+
 title('Kontrol listesi')+
 (t?block(`<progress max="${steps.length}" value="${checks.length}"></progress>`+desc(`${checks.length} / ${steps.length}`)+steps.map((v,i)=>toggle('step'+i,v,checks.includes(i))).join('')):'')+
 row('record:Gözlem:'+name,'Gözlem ekle','NotebookPen')+row('task','Takip planla','Bell')+row('need:stats','Ölçümler','ChartLine'),1);
 main.querySelectorAll('[type=checkbox]').forEach((box,i)=>box.onchange=()=>{
  state.checks[t.id]??={};state.checks[t.id][key]=box.checked?[...checks,i]:checks.filter(v=>v!==i);
  persist();render(true);
 });
};
const issues=['Hayvan sağlığı','Bitki sağlığı','Algler ve tortular','Küf ve mantarlar','Su ve ortam','Malzeme ve ekipman'];
const diseaseCatalog={
 0:[
  {name:'Beyaz Benek (Ich / Ichthyophthirius)',sev:'🔴 Yüksek · Hızlı yayılır',
   sym:'Vücutta ve yüzgeçlerde tuz tanesi gibi küçük beyaz noktalar, dekorlara sürtünme, hızlı soluma, yüzgeç kısma.',
   cause:'Ani sıcaklık düşüşü, karantinasız yeni balık ekleme, nakliye stresi ve zayıf bağışıklık.',
   effect:'Tedavi edilmezse solungaçlara yerleşerek nefes almayı engeller; birkaç gün içinde tüm tanka yayılıp toplu ölüme yol açabilir.',
   fix:'Sıcaklığı kademeli 28–29 °C’ye çıkar (tür uygunsa) ve oksijeni/havalandırmayı artır. Karantina veya ana tankta parazit ilacı (malakit yeşili / formalin bazlı) uygula; aktif karbonu filtreden çıkar. Belirtiler geçtikten sonra 3–4 gün daha devam et.'},
  {name:'Yüzgeç / Kuyruk Erimesi (Fin Rot)',sev:'🟠 Orta–Yüksek',
   sym:'Yüzgeç uçlarında beyazlaşma, saçaklanma, yırtılma ve zamanla gövdeye doğru kısalma.',
   cause:'Kötü su kalitesi (yüksek nitrat/amonyak), yüzgeç ısıran tank arkadaşları veya keskin dekor yaralanmaları.',
   effect:'Erken aşamada durdurulabilir; ilerlerse gövde dokusuna ulaşıp ölümcül sistemik bakteriyel enfeksiyona dönüşür.',
   fix:'Önce su değerlerini ölç ve %30–40 temiz su değişimi yap. Saldırgan balıkları ayır. Hafif vakalarda temiz su + catappa yaprağı yeterlidir; ilerlemiş vakalarda karantina tankında antibakteriyel tedavi uygula.'},
  {name:'Mantar Enfeksiyonu (Saprolegnia)',sev:'🟠 Orta–Yüksek',
   sym:'Yaralı bölgede, ağızda veya yüzgeçte pamuksu beyaz/grimsi tüy gibi küme.',
   cause:'Mekanik yaralanma sonrası kötü su kalitesi, düşük sıcaklık ve organik atık birikimi.',
   effect:'Açık dokuyu hızla sarar, ikincil bakteriyel enfeksiyonlara kapı açar ve balığı zayıf düşürür.',
   fix:'Su değişimi ve dip çekimiyle organik yükü düşür. Karantina tankında metilen mavisi veya mantar ilacı uygula; tuz toleranslı tatlı su balıklarında hafif akvaryum tuzu banyosu destek sağlar.'},
  {name:'Dropsy (Pul Kabarması & Şişlik)',sev:'🔴 Kritik',
   sym:'Karında aşırı şişlik, pulların çam kozalağı gibi dışa kabarması, göz fırlaması, halsizlik ve iştahsızlık.',
   cause:'İleri böbrek/organ yetmezliği, kronik kötü su kalitesi veya şiddetli iç bakteriyel enfeksiyon.',
   effect:'İleri aşamada kurtulma şansı düşüktür; sıvı birikimi iç organlara baskı yaparak kısa sürede ölüme yol açar.',
   fix:'Balığı hemen ayrı karantina tankına al. Epsom tuzu banyosu (magnezyum sülfat) sıvı basıncını azaltmaya yardımcı olur; geniş spektrumlu antibakteriyel tedavi ve kusursuz su kalitesi şarttır.'},
  {name:'İç Parazit / Çökük Karın',sev:'🟠 Orta–Yüksek',
   sym:'Yem yemesine rağmen aşırı zayıflama, içe çökmüş karın, şeffaf/beyaz ipliksi dışkı.',
   cause:'Karantinasız canlı ekleme, kirli canlı yemler veya stres altında parazit çoğalması.',
   effect:'Besin emilimini engeller, balığı yavaş yavaş eritir ve dışkı yoluyla diğer balıklara bulaşır.',
   fix:'Karantinada parazit karşıtı (praziquantel / metronidazol bazlı) ilaçlı yem veya su tedavisi uygula; dip çekimiyle dışkıları düzenli temizle.'},
  {name:'Karideslerde Kabuk Değiştirme Sorunu (White Ring)',sev:'🔴 Yüksek',
   sym:'Karidesin sırtında baş ile gövde arasında belirgin beyaz halka/çatlak, hareketsizlik.',
   cause:'Yanlış GH/KH mineral dengesi (aşırı yumuşak veya aşırı sert su), ani su değişimi veya mineral eksikliği.',
   effect:'Karides eski kabuğundan çıkamaz ve kısa süre içinde ölür.',
   fix:'GH (6–8 °dGH Neocaridina, 4–6 °dGH Caridina) ve KH değerlerini ölç. Su değişimlerini damla yöntemiyle yavaş yap; mineral takviyesi ve dengeli yem kullan.'},
  {name:'Sürüngenlerde Deri Dökme Sorunu (Stuck Shed)',sev:'🟡 Orta',
   sym:'Parmak uçlarında, kuyruk ucunda veya göz çevresinde kopmayan kuru eski deri parçaları.',
   cause:'Teraryumda yetersiz nem, nemli saklanma mağarasının (humid hide) olmaması veya vitamin eksikliği.',
   effect:'Parmak ve kuyruk ucunda kan dolaşımını sıkıştırıp doku kaybına (nekroz) yol açabilir.',
   fix:'Teraryum nemini türün ideal aralığına çek, ıslak sphagnum yosunlu nem kutusu koy. Hayvanı ılık nemli havlu kutusunda 15 dk bekletip yumuşayan deriyi ıslak pamuklu çubukla nazikçe al (asla kuru çekme!).'},
  {name:'Sürüngenlerde Metabolik Kemik Hastalığı (MBD)',sev:'🔴 Kritik',
   sym:'Yumuşak/bükülen çene, titreme, eğri bacaklar, tırmanamama ve yürürken sürünme.',
   cause:'UVB lambasının olmaması veya ömrünün bitmesi, kalsiyum + D3 takviyesi eksikliği.',
   effect:'Kalıcı kemik deformasyonu, kırıklar ve tedavi edilmezse organ yetmezliği ile ölüm.',
   fix:'Acilen egzotik veteriner desteği al. Doğru oranlı UVB lamba tak (6–12 ayda bir yenile) ve yemleri düzenli kalsiyum/D3 ile tozla.'}
 ],
 1:[
  {name:'Yaprak Sararması / Kloroz (Azot & Demir Eksikliği)',sev:'🟡 Orta',
   sym:'Eski yaprakların geneli sararıyorsa Azot (N); yeni genç yapraklar damarları yeşil kalıp sararıyorsa Demir (Fe) eksikliğidir.',
   cause:'Yetersiz sıvı/kök gübreleme, çok düşük balık yükü veya besinsiz nötr kum.',
   effect:'Bitki büyümesi durur, zayıflayan yapraklar çürüyüp suda alg patlamasını tetikler.',
   fix:'Eski yaprak sararmasında makro (NPK), yeni yaprak sararmasında mikro/demir gübresini düzenli dozla. Çürüyen yaprakları budayıp tanktan çıkar.'},
  {name:'Yapraklarda Küçük Delikler (Potasyum Eksikliği)',sev:'🟡 Orta',
   sym:'Özellikle eski yapraklarda iğne deliği gibi başlayıp büyüyen sarı kenarlı delikler.',
   cause:'Suda potasyum (K) eksikliği — musluk suyunda ve balık atıklarında potasyum çok az bulunur.',
   effect:'Yapraklar parçalanır, bitki fotosentez gücünü kaybeder.',
   fix:'Haftalık potasyum (K) içeren sıvı gübre ekle; hızlı büyüyen bitkilerde haftada 2–3 kez bölünmüş dozlama yap.'},
  {name:'Bitki Erimesi (Crypt / Adaptasyon Erimesi)',sev:'🟡 Düşük–Orta',
   sym:'Yeni dikilen bitkilerin yapraklarının şeffaflaşıp jel gibi erimesi.',
   cause:'Emers (su dışı) yetiştirilen bitkinin su altına geçişi veya ani sıcaklık/pH/CO₂ değişimi.',
   effect:'Genellikle sadece eski yapraklar erir; kök/rizom sağlamsa yeni su altı yaprakları çıkar.',
   fix:'Eriyen yaprakları kesip tanktan al (amonyak yapmasın). Kökü sökme, su değerlerini sabit tut — 2–3 haftada taze yaprak verir.'}
 ],
 2:[
  {name:'Kahverengi Diyatom (Yeni Tank Algi)',sev:'🟢 Düşük',
   sym:'Camda, kumda ve yapraklarda parmakla kolayca silinen kahverengi tozlu tabaka.',
   cause:'Yeni kurulan tanklarda sudaki silikat artışı ve henüz oturmamış biyolojik döngü.',
   effect:'Canlılara doğrudan zararı yoktur; sadece bitki yapraklarını kaplarsa ışığı keser.',
   fix:'Sabırlı ol! Haftalık su değişimi yap, camı sil, otocinclus/nerite/karides ekle. Tank oturdukça 3–6 haftada kendiliğinden kaybolur.'},
  {name:'Siyah Sakal Yosunu (BBA)',sev:'🟠 Orta',
   sym:'Dekor kenarlarında, filtre çıkışında ve yavaş büyüyen yaprak uçlarında koyu gri/siyah fırça gibi tüyler.',
   cause:'Dalgalanan CO₂ seviyesi, yetersiz su akıntısı ve organik atık birikimi.',
   effect:'Balıklara zararsızdır ama yaprakları boğar ve mekanik olarak temizlemesi zordur.',
   fix:'CO₂ seviyesini sabitle, akıntıyı ölü nokta kalmayacak şekilde ayarla, filtre ve dip temizliği yap. Çok kaplı yaprakları buda; Siamese Algae Eater (SAE) veya lokal sıvı karbon destek olur.'},
  {name:'Yeşil Saç / İplik Algi',sev:'🟡 Düşük–Orta',
   sym:'Bitki ve mosslara dolanan uzun yeşil ipliksi lifler.',
   cause:'Aşırı uzun/güçlü aydınlatma süresi, yüksek ışık + düşük CO₂/besin dengesizliği.',
   effect:'Mossları ve ince yapraklı bitkileri boğabilir; küçük yavrular dolanabilir.',
   fix:'Işık süresini günde 6–7 saate düşür. Diş fırçası/çubukla sararak topla, düzenli su değişimi yap; Amano karidesi çok etkilidir.'},
  {name:'Mavi-Yeşil Alg (Siyanobakteri)',sev:'🔴 Yüksek',
   sym:'Tabanı ve bitkileri battaniye gibi saran parlak mavi-yeşil jelimsi tabaka, ağır bataklık kokusu.',
   cause:'Çok düşük nitrat (0 ppm), durgun su akıntısı ve organik tortu birikimi (aslında bir bakteridir).',
   effect:'Hızla tüm tankı boğar, toksin salgılayabilir ve oksijeni tüketir.',
   fix:'Tüm tabakayı hortumla sifonla, akıntıyı artır, nitrat sıfırsa hafifçe yükselt. 3–4 gün tam karartma (blackout) + ardından büyük su değişimi çok etkilidir.'}
 ],
 3:[
  {name:'Teraryumda Beyaz Tüylü Küf',sev:'🟡 Orta',
   sym:'Odun, torf veya yaprak döküntüsünde beyaz pamuksu küf tabakası.',
   cause:'Yeni kurulumda yüksek nem + yetersiz hava sirkülasyonu + yenmemiş yem/çürüyen organik madde.',
   effect:'Aşırı çoğalırsa teraryum canlılarında solunum yolu stresine yol açabilir.',
   fix:'Havalandırmayı artır, yenmemiş yemleri hemen al. Biyoaktif teraryumlara **Springtail (Sıçrar kuyruk)** ve **İzopod** eklemek küfü doğal yoldan tamamen yok eder!'},
  {name:'Akvaryum Odununda Beyaz Biyofilm',sev:'🟢 Çok Düşük (Zararsız)',
   sym:'Yeni suya konulan mangrow/yati kökünde şeffaf-beyaz jölemsi tabaka.',
   cause:'Odunun içindeki doğal şekerlerle beslenen zararsız bakteriler.',
   effect:'Canlılara hiçbir zararı yoktur, hatta salyangoz ve karidesler bayılarak yer.',
   fix:'Hiç ilaç kullanma! İstersen su değişiminde hortumla çekebilirsin; 2–4 hafta içinde kendiliğinden tamamen yok olur.'}
 ],
 4:[
  {name:'Amonyak / Nitrit Zehirlenmesi (Yeni Tank Sendromu)',sev:'🔴 Kritik',
   sym:'Balıklarda hızlı solungaç hareketi, kızarık solungaçlar, yüzeyde nefes alma, ani ölümler.',
   cause:'Azot döngüsü oturmadan canlı ekleme, aşırı yemleme veya filtre süngerini musluk suyuyla yıkama.',
   effect:'Çok düşük seviyelerde bile solungaçları yakar ve saatler içinde ölümcül olur.',
   fix:'HEMEN %40–50 kloru giderilmiş su değişimi yap! Yemlemeyi 2–3 gün kes, havalandırmayı maksimuma al, bakteri kültürü ve amonyak bağlayıcı su düzenleyici ekle.'},
  {name:'Bakteri Patlaması (Süt Gibi Bulanık Su)',sev:'🟡 Düşük–Orta',
   sym:'Suyun beyaz/süt renginde puslu görünmesi.',
   cause:'Yeni kurulum, aşırı yemleme veya filtre temizliği sonrası faydalı bakteri dengesinin şaşması.',
   effect:'Sudaki çözünmüş oksijeni hızlı tüketebilir.',
   fix:'Yüzey dalgalanmasını/havalandırmayı artır, yemlemeyi azalt. Filtreye dokunma; döngü oturunca 2–5 günde kendiliğinden berraklaşır.'}
 ],
 5:[
  {name:'Kireçli Kaya / pH & GH Yükselmesi',sev:'🟡 Orta',
   sym:'Su sertliğinin (GH/KH) ve pH’ın zamanla beklenmedik şekilde yükselmesi.',
   cause:'Akvaryuma salınım yapan kireçli/karbonatlı kayaların (ör. bazı Seiryu/kireçtaşları) konulması.',
   effect:'Yumuşak su seven türlerde (ör. Caridina karidesi, Neon Tetra, Diskus) stres ve kabuk/üreme sorunu yapar.',
   fix:'Şüphelendiğin kayaya birkaç damla sirke/tuz ruhu damlat; köpürüyorsa kireç salınımı yapar. Yumuşak su tanklarında lav kayası, dragon stone veya kireçsiz nehir taşı kullan.'}
 ]
};
pages.problems=()=>setPage('Hastalık ve Sorun Rehberi',contextPicker()+row('go:findings','Gördüğünü tarif et','Eye','Benzer oluşumları incele')+issues.map((t,i)=>thumb('issue:'+i,['beta','cat1','leaf','fungi_1','hab0','wood'][i],t,(diseaseCatalog[i]?.length||0)+' rehber · belirti, neden ve çözüm',true)).join(''),1);
pages.issueCatalog=(catIdx=0)=>{
 const idx=+catIdx||0,list=diseaseCatalog[idx]||[];
 const cards=list.map(d=>block(
  `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px"><b style="font-size:1rem">${esc(d.name)}</b><span class="badge" style="position:static;font-size:.72rem;white-space:nowrap">${esc(d.sev)}</span></div>`+
  `<div style="font-size:.86rem;line-height:1.45;display:grid;gap:6px">`+
  `<div><b>🔍 Belirtiler:</b> ${esc(d.sym)}</div>`+
  `<div><b>⚠️ Nedenler:</b> ${esc(d.cause)}</div>`+
  `<div><b>💥 Canlıya Etkisi / Sonuç:</b> ${esc(d.effect)}</div>`+
  `<div style="background:rgba(52,211,153,0.1);border-left:3px solid #34d399;padding:8px 10px;border-radius:8px"><b>✅ Çözüm:</b> ${esc(d.fix)}</div>`+
  `</div>`
 )).join('');
 setPage(issues[idx]||'Hastalık Rehberi',contextPicker()+note('Bu rehber bilgi ve ilk müdahale amaçlıdır; ağır veya belirsiz vakalarda egzotik veteriner desteği al.')+cards+action('logIssue:'+idx,'Bu kategoride gözlem kaydet','NotebookPen','secondary'),1);
};
const langNames={tr:'Türkçe',en:'English',de:'Deutsch'};
const _i18n={"en":{"Yaşam Alanlarım":"My Habitats","Ansiklopedi":"Encyclopedia","Araçlar":"Tools","Profil":"Profile","Geri":"Back","Ekle":"Add","Mevcut":"Active","Planlanan":"Planned","Kültürler":"Cultures","Yeni yaşam alanı":"New habitat","Yeni plan":"New plan","Yeni kültür":"New culture","Günlüklerim":"My Journals","Favorilerim":"Favorites","Hızlı işlemler":"Quick actions","Nazik bakım uyarıları":"Gentle care nudges","Hesap & Google Yedekleme":"Account & Google Backup","Tema / Görünüm":"Theme / Appearance","Dil / Language":"Language","Verilerim":"My Data","Yedek indir":"Download backup","Yedekten yükle":"Restore backup","Ayarlar":"Settings","3D Kurulum Simülasyonu":"3D Setup Simulator","Hesaplama araçları":"Calculators","Takvim ve hatırlatıcılar":"Calendar & Reminders","Tatil Modu":"Vacation Mode","İstatistikler":"Statistics","Hastalıklar ve sorunlar":"Diseases & Issues","Kurulum ve alan bakımı":"Setup & Habitat Care","Doğal malzemeler ve botanikler":"Natural Materials & Botanicals","Tatlı su":"Freshwater","Tuzlu su":"Saltwater","Acı su":"Brackish","Karasal":"Terrestrial","Tatlı su balıkları":"Freshwater Fish","Tuzlu su balıkları":"Saltwater Fish","Acı su balıkları":"Brackish Fish","Karasal omurgalılar":"Reptiles & Amphibians","Su bitkileri":"Aquatic Plants","Karasal bitkiler":"Terrestrial Plants","Balıklar":"Fish","Bitkiler":"Plants","Omurgasızlar":"Invertebrates","Amfibiler":"Amphibians","Sürüngenler":"Reptiles","Karıncalar":"Ants","Mantarlar":"Fungi","Algler":"Algae","Mikro yaşam":"Micro-life","Canlı veya bitki ekle":"Add species or plant","Listeyi temizle":"Clear list","Plan olarak kaydet":"Save as plan","Sol Üst 3D":"Top-Left 3D","Önden":"Front","Üstten":"Top","− Uzaklaştır":"− Zoom Out","+ Yakınlaştır":"+ Zoom In","Döndür":"Spin","Durdur":"Stop","Kapat":"Close","Kaydet":"Save","Sil":"Delete","Yerel profil":"Local profile","Yerel cihaz depolaması":"Local device storage","Google depolama bağlı":"Google storage connected","Açık · Kapatmak için dokun":"On · Tap to disable","Kapalı · Açmak için dokun":"Off · Tap to enable","Henüz yedek alınmadı":"No backup yet","Buraya henüz kayıt eklemedin.":"No entries added here yet.","Krem & Doğa (Varsayılan)":"Cream & Nature (Default)","Gece Ormanı (Karanlık)":"Night Forest (Dark)","Saf Karanlık (AMOLED Siyah)":"Pure Dark (AMOLED Black)","Okyanus & Kum (Mavi)":"Ocean & Sand (Blue)","Verilerin güvenle saklanır. Görseller temsilidir.":"Your data is stored safely. Images are illustrative.","Sürükleyerek döndür · İki parmakla veya +/− ile yakınlaştır.":"Drag to rotate · Pinch or use +/− to zoom.","Canlı ansiklopedisi":"Species Encyclopedia","Hastalık ve sorun rehberleri":"Disease & Issue Guides","Tema / Görünüm Seç":"Choose Theme / Appearance","Dil / Language Seç":"Choose Language","Profil bilgileri":"Profile info","Verilerimi indir":"Download my data","Boş kurulumla başla":"Start with empty setup","Mevcut alana ekle":"Add to active habitat","Canlı":"Species","Bitki":"Plant","Ekipman veya malzeme":"Equipment or material","Gider":"Expense","Gözlem":"Observation","Ölçüm":"Measurement","Bakım":"Maintenance","Hatırlatıcı":"Reminder","Özelleştir":"Customize","Canlılar ve bitkiler":"Species & Plants","Takipler":"Tracking","Bireysel sağlık, karantina ve üreme":"Individual health, quarantine & breeding","Hesaplayıcılar":"Calculators","Ekipman ve malzemeler":"Equipment & Materials","3D Akvaryum simülasyonu":"3D Aquarium Simulator","Sağlık ve sorunlar":"Health & Issues","Son ölçümler":"Recent Measurements","Ölçüm ekle":"Add measurement","Toplu ölçüm":"Batch measurement","Bakım kaydı":"Maintenance Log","İşlem ekle":"Add action","Planla":"Schedule","Bakım takvimi":"Care Calendar","Beslenme ve gübreleme":"Feeding & Fertilizing","Gün ekle":"Add entry","Düzenle":"Edit","Kaydı sil":"Delete entry","Yaşam alanı türü":"Habitat type","1. Yaşam alanı türü":"1. Habitat type","Form / Şekil (Köşeli veya Köşesiz)":"Shape (Box or Curved)","Ortam":"Environment","Taban malzemesi":"Substrate","Taban yüksekliği (cm)":"Substrate height (cm)","Su doluluğu (%)":"Water level (%)","Dekor / Hardscape":"Decor / Hardscape","Dal / Kök sayısı (0-6)":"Wood / Root count (0-6)","Kaya sayısı (0-8)":"Rock count (0-8)","En (cm)":"Width (cm)","Derinlik (cm)":"Depth (cm)","Yükseklik (cm)":"Height (cm)","Çap (cm)":"Diameter (cm)","Brüt hacim":"Gross volume","Simülasyondaki canlılar ve bitkiler":"Species & plants in simulation","Akvaryum":"Aquarium","Teraryum":"Terrarium","Vivaryum":"Vivarium","Paludaryum":"Paludarium","Jararyum":"Jararium","Formikaryum":"Formicarium","yaşam alanı":"habitats","kayıt":"logs","Bekleyen görevler":"Pending tasks","Son yedek":"Last backup","Görsel bekleniyor":"Image pending","Yapay zekâ · Temsili çizim":"AI-generated illustration","Yaşam alanı":"Habitat","Fotoğraf ekle":"Add photo","16 MB altında JPG, PNG veya WebP seç.":"Select a JPG, PNG, or WebP under 16 MB.","Kaydedilemedi.":"Could not be saved.","Kalıcı depolama kapalı. Sayfayı kapatmadan önce Profil’den yedek al.":"Persistent storage is off. Back up from Profile before closing this page.","Aktif":"Active","Dry Start":"Dry Start","Kurulum":"Setup","Karantina":"Quarantine","Plan":"Plan","Kışlama":"Brumation","Dinlenme":"Dormancy","Ekipman":"Equipment","Kayıtlar açılamadı. Veriler değiştirilmedi. Yedek için aynı tarayıcıyı kullan.":"Could not open records. Data was not modified. Use the same browser to back up.","Vivaryum · Nazik hatırlatma":"Exodex · Gentle reminder","Uzun zamandır su ekleme / değişim kaydı yok.":"No water top-off / change logged in a while.","gündür su ekleme / değişim kaydı girilmedi.":"days since last water top-off / change.","Uzun zamandır yemleme kaydı yok.":"No feeding logged in a while.","gündür yemleme kaydı girilmedi.":"days since last feeding.","gündür ölçüm kaydı yapılmadı.":"days since last measurement.","Görünüm değiştir":"Toggle view","Ad":"Name","Aşama":"Phase","Boyut ve hacim":"Dimensions & volume","Derinlik":"Depth","Yükseklik":"Height","Net su (L) · isteğe bağlı":"Net water (L) · optional","Düzen ve teknik":"Layout & tech","Teknoloji":"Technology","Stil":"Style","Vadi":"Valley","Orman":"Forest","Hollanda":"Dutch","Diğer":"Other","Biyotop / karma":"Biotope / community","Biyotop":"Biotope","Karma":"Community","Bölge":"Region","Notlar":"Notes","Kapak fotoğrafını kaldır":"Remove cover photo","Bir ad yaz.":"Enter a name.","Hacim için üç ölçüyü de girebilirsin.":"Enter all three dimensions to calculate volume.","Plan olarak kopyala":"Copy as plan","Mevcut alanlara taşı":"Move to active habitats","Yukarı":"Move up","Aşağı":"Move down","Yaşam alanını sil":"Delete habitat","Bu alandaki canlı kayıtları, günlükler, ölçümler ve görevler de silinecek.":"All species, journals, measurements, and tasks in this habitat will also be deleted.","Yaşam alanı oluştur":"Create habitat","Henüz kayıt yok. İlk gözlemini ekleyebilirsin.":"No entries yet. You can add your first observation.","Kaydı düzenle":"Edit entry","Keşfet":"Explore","Bu cihazda paylaşmaya ayırdığın kayıtlar. İnternette yayımlanmaz.":"Entries marked for sharing on this device. Not published online.","Genel":"Overview","Günlük":"Journal","Alan menüsü":"Habitat menu","L brüt":"L gross","L net":"L net","Bu alanda bekleyen görev · ":"Pending tasks in this habitat · ","Dry Start · Dikim planı":"Dry Start · Planting plan","Henüz su eklenmedi":"No water added yet","Kontrol Listesi":"Checklist","aşamasına geç →":"phase →","aşamasına geçti!":"phase!","Haftalık listeyi sıfırla":"Reset weekly checklist","Haftalık kontrol listesi sıfırlandı.":"Weekly checklist reset.","Henüz ölçüm yok. Bilmediğin değerleri boş bırakabilirsin.":"No measurements yet. Leave unknown values blank.","Uygulamalar ve sonraki hatırlatmalar":"Applications & next reminders","Bildiğin değerleri tek seferde kaydet":"Log known values all at once","Boyut, konum ve elektrik/ışık yerini belirle":"Determine size, placement, and power/light location","Ekipman ve taban malzemelerini listele":"List equipment and substrate materials","Canlı ve bitki uyumluluğunu kontrol et (Simülasyon)":"Check species & plant compatibility (Simulator)","Malzeme alışverişini tamamla":"Complete supply shopping","Test tüpü / nem haznesini hazırla":"Prepare test tube / hydration chamber","Outworld bariyerini sür":"Apply outworld escape barrier","Kraliçe / koloniyi karanlık ve titreşimsiz yere al":"Place queen / colony in a dark, vibration-free spot","Drenaj + ayırıcı tül + substrat katmanını kur":"Build drainage + barrier mesh + substrate layer","Kök, kaya ve bitkileri yerleştir":"Place wood, rocks, and plants","Isıtıcı / UVB ve zamanlayıcıyı test et":"Test heater / UVB and timer","Temizlik ekibini (Springtail / İzopod) ekle":"Add clean-up crew (Springtails / Isopods)","Sıcaklık ve nemi 48 saat doğrula":"Verify temperature & humidity for 48 hours","Taban + hardscape (kaya/kök) yerleşimini yap":"Arrange substrate + hardscape (rocks/wood)","Kloru giderilmiş suyu yavaşça doldur":"Slowly fill with dechlorinated water","Filtre, ısıtıcı ve aydınlatmayı çalıştır":"Start filter, heater, and lighting","Azot döngüsünü tamamla (Amonyak=0, Nitrit=0)":"Complete nitrogen cycle (Ammonia=0, Nitrite=0)","İlk canlıları damlatma ile alıştırarak ekle":"Drip-acclimate and add first livestock","Haftalık bakım ve gözlem":"Weekly care and observation","Su / nem ölçümü":"Water / humidity measurement","Ekipman kontrolü":"Equipment check","Tarih ve saat":"Date & time","Parametre":"Parameter","Ölçülen değer":"Measured value","Bilmiyorum · Gözlem ekle":"Don't know · Add observation","Başlık":"Title","Tutar (TL)":"Amount (TL)","Ayrıntılar":"Details","Fotoğrafı kaldır":"Remove photo","Ölçüm aralığını kontrol et.":"Check the measurement range.","Başlık yaz.":"Enter a title.","Kayıt eklendi · ":"Entry added · ","Ekipman veya malzeme ekle":"Add equipment or material","Teknik ekipman":"Technical equipment","Dekor ve taban malzemeleri":"Decor & substrate materials","Isıtıcı (W), ışık (W/lm/K), filtre (L/sa) veya kaya/kök (kireç ve pH etkisi) kayıtlarını buradan ekleyebilirsin.":"Log heaters (W), lights (W/lm/K), filters (L/h), or rocks/wood (lime & pH impact) here.","Taşlar ve kökler rehberi":"Rocks & wood guide","Oluştur":"Create","Kişisel not":"Personal note","Fotoğraf":"Photo","Gelişim kaydı":"Growth log","Yaşam alanı seç":"Select habitat","Metni cihazdan paylaş":"Share text from device","Bu kayıt ve ekli fotoğrafı kaldırılacak.":"This entry and its attached photo will be removed.","Önce bir yaşam alanı seç.":"Select a habitat first.","Ekipman ve malzeme":"Equipment & material","Tür / Kategori":"Type / Category","Isıtıcı":"Heater","Filtre":"Filter","Işık / Aydınlatma":"Light / Lighting","CO₂ / Hava":"CO₂ / Air","Kaya / Taş":"Rock / Stone","Kök / Ağaç":"Wood / Driftwood","Taban kumu / Toprak":"Substrate / Soil","Ad (ör. 50W Isıtıcı, Dragon Stone, Yati kökü)":"Name (e.g. 50W Heater, Dragon Stone, Spider Wood)","Durum":"Status","Var":"Owned","Planlandı":"Planned","Yedek":"Spare","Yok":"None","Güç (W)":"Power (W)","Debi (L/sa)":"Flow rate (L/h)","Işık gücü (lm)":"Luminous flux (lm)","Renk sıcaklığı (K)":"Color temperature (K)","Kireç / Su etkisi":"Lime / Water impact","Kireçsiz · Nötr":"Inert · Neutral","Hafif kireçli · GH/pH artırabilir":"Slightly calcareous · May raise GH/pH","Kireçli · Sert su":"Calcareous · Hard water","Tanen salar · pH düşürür":"Releases tannins · Lowers pH","Belirsiz":"Uncertain","Miktar / İşlem (ör. 4 kg · kaynatıldı)":"Amount / Prep (e.g. 4 kg · boiled)","Kayıt güncellendi":"Entry updated","Ekipman/malzeme eklendi":"Equipment/material added","Ekipmanı kaldır":"Remove equipment","Ekipman kaydı silinecek.":"This equipment entry will be deleted.","Planlanan canlılar":"Planned livestock","Uyumluluğu incele":"Check compatibility","Canlı ekle":"Add species","Sayım":"Count type","Kesin":"Exact","Tahmini":"Estimated","Bilmiyorum":"Don't know","Birey sayısı":"Individual count","Birey bilgileri · isteğe bağlı":"Individual details · optional","İsim veya grup":"Name or group","Cinsiyet":"Sex","Erkek":"Male","Dişi":"Female","Karışık":"Mixed","Bilinmiyor":"Unknown","Eklenme tarihi":"Date added","Bu kaydı kaldır":"Remove this entry","Sayıyı kontrol et.":"Check the number.","Kayıt güncellendi.":"Entry updated.","Önceki sayı":"Previous count","Yeni toplam":"New total","Kaydı kaldır":"Remove entry","Bu kayıt kaldırılacak. Geçmişi günlükte kalır.":"This entry will be removed. Its history stays in the journal.","Tür, grup veya bilimsel ad ara":"Search species, group, or scientific name","Dizin ve filtreler":"Index & filters","Tüm kartlar":"All cards","Yaşam döngüsü":"Life cycle","Gördüğünü tarif et":"Describe what you see","Su canlıları":"Aquatic life","Acı su ve geçiş balıkları":"Brackish & euryhaline fish","Yaşam evresi, tuzluluk ve grup önerileri":"Life stage, salinity, and group recommendations","Yayılış, resif ve komşu seçimi":"Distribution, reef safety, and tankmates","Resif ve hacim rehberi":"Reef & tank size guide","Deniz balıkları · mercan ve omurgasız riski":"Marine fish · coral & invertebrate risk","Resif ansiklopedisi":"Reef encyclopedia","Mercanlar, polipler ve diğer deniz canlıları":"Corals, polyps, and other marine life","Köken, üreme, su değerleri ve tank boyu":"Origin, breeding, water parameters, and tank size","Tatlı su omurgasızları":"Freshwater invertebrates","Karidesler, salyangozlar, kerevitler ve yengeçler":"Shrimp, snails, crayfish, and crabs","Tüm yaşam alanları":"All habitats","Bitki dizini":"Plant index","Yerleşim, ışık ve gelişim":"Placement, lighting, and growth","Sürüngenler ve amfibiler":"Reptiles & amphibians","Bakım kartları":"Care cards","Tür aralıkları ve grup rehberleri":"Species ranges & group guides","Bitki filtreleri ve seçkiler":"Plant filters & collections","Hobide bakılan canlılar":"Hobby species","Hayvanlar, bitkiler ve kültürler":"Animals, plants, and cultures","Gözlem rehberi":"Observation guide","Algler, mantarlar ve diğer bulgular":"Algae, fungi, and other findings","Balık profilleri":"Fish profiles","Tatlı, acı ve tuzlu su":"Fresh, brackish and salt water","Varyete rehberi":"Variety guide","Kuyruk biçimleri, renkler ve desenler":"Tail shapes, colors, and patterns","Tüm kayıtlarda ara":"Search all entries","Su tipleri, varyeteler ve özel seçkiler":"Water types, varieties, and curated lists","Omurgalılar ve omurgasızlar":"Vertebrates & invertebrates","Sucul, karasal ve yarı sucul":"Aquatic, terrestrial, and semi-aquatic","Şapkalı mantarlar, küfler, mayalar":"Mushrooms, molds, yeasts","Mikrofauna ve benzer gruplar":"Microfauna and similar groups","Diyatomlar ve diğer gruplar":"Diatoms and other groups","Kendi türünü ekle":"Add your own species","Hayvanlar":"Animals","Omurgalılar":"Vertebrates","Cinsler":"Genera","Türler":"Species","Tüm kayıtlar":"All entries","Filtrele":"Filter","Kartları süz":"Filter cards","Tüm deniz canlısı gruplarını incele":"Browse all marine groups","Su ve alan filtreleri":"Water & habitat filters","Su tipine göre filtrele":"Filter by water type","Benzer oluşumlar":"Similar formations","Diğer tuzlu su grupları · ":"Other saltwater groups · ","Tür ekle":"Add species","Grubu tanı":"About this group","sonuç":"results","Bu filtrelerle eşleşme yok. Grup kartlarına bakabilir veya bir tür ekleyebilirsin.":"No matches for these filters. Browse group cards or add a custom species.","Tümünü göster":"Show all","Daha fazla göster · ":"Show more · ","Yeni bakım kartları":"New care cards","Canlı ara":"Search species","Tür, familya veya bölge adıyla ara.":"Search by species, family, or region.","En az bir ölçüm için türe özgü aralık var.":"Has species-specific ranges for at least one parameter.","Bakım notları grup düzeyinde. Türe özel ölçüm hedefi yok.":"Care notes are at the group level. No species-specific parameter targets.","Karşılaştır":"Compare","Tümü":"All","Tür aralıkları":"Species ranges","Grup rehberi":"Group guide","Kategori":"Category","Sıralama":"Sort by","Varsayılan":"Default","Ad sırası":"Alphabetical","Önce favoriler":"Favorites first","Bilgi kapsamı":"Coverage","Bakım profilleri":"Care profiles","Çevrim dışı kaynaklı görsel":"Offline sourced image","Yalnızca favoriler":"Favorites only","Sadece seçili alanda kayıtlı olanlar":"Only in selected habitat","Grup başlıklarını gizle":"Hide group headers","Yalnızca kaynak bağlantısı olanlar":"Only with source links","Ortamı belirsiz grupları da göster":"Include groups with uncertain environment","Sıfırla":"Reset","Sonuçları göster":"Show results","Bakım aralıkları henüz doğrulanmadı.":"Care ranges are not yet verified.","Kaynak, bilimsel ad veya grup düzeyinde olabilir. Kişisel notları, ticari adları ve görseldeki türü doğrulamaz.":"Source may be at scientific name or group level. Does not verify personal notes, trade names, or depicted species.","Bu kayıt çalışma notu veya kategori başlığıdır. Doğrulanmış dış kaynak yok.":"This entry is a working note or category header. No verified external source.","Temsili grup görseli":"Illustrative group image","Temsili görsel":"Illustrative image","Uyumluluk":"Compatibility","Seçimi kaldır":"Deselect","Yaşam alanına ekle":"Add to habitat","İki kaydı karşılaştır":"Compare two entries","Neleri kaydedebilirim?":"What can I log?","Grup kartı · Bakım değerleri için tür seç.":"Group card · Select a species for care ranges.","Cinslere göz at":"Browse genera","Genel bilgiler":"General info","Ortam ve ölçümler":"Environment & parameters","Kayıtlı yaşam alanları":"Saved habitats","Henüz kayıt yok.":"No entries yet.","Davranış ve bakım":"Behavior & care","Uyumluluk kontrolü":"Compatibility check","Kaynaklar":"Sources","GBIF · Ad kaydı":"GBIF · Name record","Favorilerden çıkar":"Remove from favorites","Favorilere ekle":"Add to favorites","Tüm bilgileri göster":"Show all info","Yalnızca farkları göster":"Show differences only","Yayılış":"Distribution","Üreme":"Breeding","Kayıt kapsamı":"Record scope","Grup":"Group","Bilimsel ad":"Scientific name","Sıcaklık":"Temperature","Veri yok":"No data","Azami standart boy":"Max standard length","Önerilen taban":"Recommended footprint","Tür kimliği":"Species identity","Ayırt edici özellik":"Distinguishing feature","Sosyal yapı":"Social structure","Dişi–erkek ayrımı":"Sex differences","Görünüm":"Appearance","Kayıt yok":"Not logged","Seçimleri değiştir":"Change selection","Kişisel kayıt":"Custom entry","kayıt seçildi.":"entries selected.","İki kayıt seç":"Select two entries","Birinci":"First","İkinci":"Second","Farklı iki kayıt seç.":"Select two different entries.","ile uyum kontrolü":"compatibility check","İkinci canlıyı ara (ör. karides, anemon, neon)":"Search second species (e.g. shrimp, anemone, neon)","Eşleşen tür bulunamadı.":"No matching species found.","Bakım ve planlama":"Care & planning","Planlanmış görev yok":"No scheduled tasks","Hatırlatıcı oluştur":"Create reminder","Tatil modu":"Vacation mode","Kapalı":"Off","Hesaplama ve analiz":"Calculators & analytics","Simülasyon":"Simulator","Hacim & Kurulum":"Volume & Setup","Dozlama":"Dosing","Tuzluluk":"Salinity","RO Karışım":"RO Mix","CO₂ (pH–KH)":"CO₂ (pH–KH)","Elektrik":"Electricity","Hacim, taban, ısıtıcı ve filtre":"Volume, substrate, heater & filter","Taban kumu yüksekliği (cm)":"Substrate depth (cm)","Buharlaşma düşüşü (cm)":"Evaporation drop (cm)","Su değişimi (%)":"Water change (%)","Kum yoğunluğu ortalama 1,5 kg/L, cam+dekor dahil toplam ağırlık yaklaşık tahmindir. Varsa kayıtlı net hacim su değişiminde kullanılır.":"Assumes ~1.5 kg/L substrate density; total weight including glass & decor is an estimate. Saved net volume is used for water changes if set.","Ölçüleri ve yüzdeyi kontrol et.":"Check dimensions and percentage.","Tahmini net su":"Estimated net water","Su değişimi":"Water change","Buharlaşma telafisi":"Evaporation top-off","Taban kumu":"Substrate","Isıtıcı önerisi":"Recommended heater","Filtre debisi (5–10×)":"Filter flow (5–10×)","Tahmini dolu ağırlık":"Estimated filled weight","Gübre, ilaç veya su düzenleyici dozlama":"Fertilizer, medication, or conditioner dosing","Tank net hacmi (L)":"Tank net volume (L)","Etiket dozu (ml)":"Label dose (ml)","Kaç litre için? (L)":"Per how many liters? (L)","Haftalık uygulama sayısı":"Applications per week","Şişe boyutu (ml)":"Bottle size (ml)","1 ml sıvı yaklaşık 20 damladır. İlaç ve gübrede her zaman üretici etiketindeki üst sınırı kontrol et.":"1 ml of liquid is roughly 20 drops. Always check the maximum dose on the manufacturer label.","Hacim ve doz değerlerini gir.":"Enter volume and dose values.","Tek seferlik doz":"Single dose","Damla karşılığı":"Drop equivalent","damla":"drops","Haftalık toplam":"Weekly total","Şişe ömrü":"Bottle duration","Tuzluluk (SG ↔ PPT) ve tuz miktarı":"Salinity (SG ↔ PPT) & salt amount","Hazırlanacak su hacmi (L)":"Water volume to prepare (L)","Hedef özgül ağırlık (SG)":"Target specific gravity (SG)","Tuz oranı (g/L · 35 ppt için ~38 g)":"Salt ratio (g/L · ~38 g for 35 ppt)","Acı su genellikle 1.005–1.015 SG (7–20 ppt), deniz/resif akvaryumu 1.024–1.026 SG (32–35 ppt) aralığındadır. Son değeri mutlaka refraktometre ile doğrula.":"Brackish is typically 1.005–1.015 SG (7–20 ppt); marine/reef is 1.024–1.026 SG (32–35 ppt). Always verify with a refractometer.","Geçerli hacim ve 1.000–1.035 arası SG gir.":"Enter a valid volume and SG between 1.000 and 1.035.","Düşük tuzlu su":"Low-salinity marine","Deniz / Resif":"Marine / Reef","Gerekli deniz tuzu":"Marine salt needed","Tuzluluk karşılığı":"Salinity equivalent","Ortam sınıfı":"Water class","Litre başına tuz":"Salt per liter","RO (Ozmoz) + Musluk suyu karışımı":"RO + Tap water mix","Hazırlanacak toplam su (L)":"Total water to prepare (L)","Musluk suyu GH veya TDS":"Tap water GH or TDS","RO suyu GH veya TDS":"RO water GH or TDS","Hedef GH veya TDS":"Target GH or TDS","Aynı birimi kullandığın sürece (ikisi de °dGH veya ikisi de ppm TDS) karışım oranı birebir geçerlidir.":"As long as both use the same unit (°dGH or ppm TDS), the mix ratio is exact.","Hedef değer RO ile musluk suyu arasında olmalıdır.":"Target value must be between RO and tap water.","RO (ozmoz) suyu":"RO water","Musluk suyu":"Tap water","Karışım sonucu":"Mix result","pH ve KH ile çözünmüş CO₂ tahmini":"Dissolved CO₂ estimate from pH & KH","Ölçülen pH":"Measured pH","Ölçülen KH (°dKH)":"Measured KH (°dKH)","Bu hesaplama karbonat tamponlu tatlı su içindir. Aktif toprak, humus asitleri veya fosfat tamponları pH’ı düşürdüğü için sonucu gerçekte olduğundan yüksek gösterebilir; kesin kontrol için drop checker kullan.":"This calculation is for carbonate-buffered freshwater. Active soil, humic acids, or phosphate buffers lower pH and may inflate results; use a drop checker to verify.","Geçerli pH ve KH değeri gir.":"Enter valid pH and KH values.","Düşük · Bitkiler için yetersiz olabilir":"Low · May be insufficient for plants","İdeal · Bitkili akvaryum hedef aralığı":"Ideal · Planted tank target range","Yüksek · Balık solunumunu yakından izle":"High · Watch fish breathing closely","Tehlikeli · Balıklar için zehirlenme riski!":"Dangerous · Risk of fish suffocation!","Tahmini çözünmüş CO₂":"Estimated dissolved CO₂","Cihaza göre elektrik tüketimi ve maliyet":"Electricity usage & cost by device","Ürün / Cihaz türü":"Device type","Aydınlatma / Işık":"Lighting / Lamp","Filtre / Hava Motoru":"Filter / Air Pump","Güç (Watt)":"Power (Watts)","Elektrik birim fiyatı (TL/kWh)":"Electricity rate (TL/kWh)","Hedef su sıcaklığı (°C)":"Target water temp (°C)","Oda sıcaklığı (°C)":"Room temp (°C)","Günlük çalışma süresi (saat)":"Daily runtime (hours)","Isıtıcılar 24 saat sürekli yanmaz; oda sıcaklığı ile hedef sıcaklık arasındaki farka göre termostatın günde tahmini devrede kalma süresi hesaplanır.":"Heaters do not run 24/7; estimated daily thermostat duty cycle is calculated from the room-to-target temperature difference.","Cihazın Watt değerini gir.":"Enter the device wattage.","Tahmini aylık maliyet":"Estimated monthly cost","Cihaz":"Device","Günlük çalışma":"Daily runtime","Günlük tüketim":"Daily usage","Aylık tüketim":"Monthly usage","Yıllık maliyet":"Annual cost","Köşeli (Dikdörtgen / Küp)":"Rectangular / Cube","Silindir / Kavanoz (Köşesiz)":"Cylinder / Jar (Curved)","Küre / Fanus (Köşesiz)":"Sphere / Bowl (Curved)","Aktif toprak":"Active aquasoil","Silis kum":"Silica sand","Dere kumu":"River sand","Siyah bazalt":"Black basalt","Mercan kumu":"Coral sand","Torf / Toprak":"Peat / Soil","Hindistan cevizi torfu":"Coco coir","Orman tabanı":"Forest floor","Çöl kumu":"Desert sand","Alçı / Ytong":"Plaster / Ytong","Kaya + Kök / Dal":"Rocks + Wood / Branches","Sadece Dal / Kabuk":"Branches / Bark only","Sadece Kaya / Mağara":"Rocks / Cave only","Kaya + Kök":"Rocks + Wood","Sadece Kaya":"Rocks only","Sadece Kök":"Wood only","Simülasyona canlı veya bitki ekleyerek olası riskleri, avlanma tehlikelerini ve dikim kurallarını anında gör.":"Add species or plants to the simulator to instantly see potential risks, predation hazards, and planting rules.","Kurulum Simülasyon Raporu":"Setup Simulation Report","🔴 Bu kurulumda kritik riskler var":"🔴 Critical risks detected in this setup","🟡 Dikkat edilmesi gereken noktalar var":"🟡 Points requiring attention","🟢 Uyumlu kurulum görünüyor":"🟢 Setup looks compatible","Karşılaşabileceğin problemler":"Potential problems","Dikkat edilecekler":"Cautions","Faydalı noktalar":"Benefits","Mini Ansiklopedi":"Mini Encyclopedia","Karınca":"Ant","Omurgasız":"Invertebrate","Sürüngen/Amfibi":"Reptile/Amphibian","Balık":"Fish","Tür veya grup ara...":"Search species or group...","Bu yaşam alanı için eşleşen tür bulunamadı.":"No matching species found for this habitat.","Üç boyutu da kontrol et.":"Check all three dimensions.","Simülasyon otomatik olarak Planlara kaydedildi!":"Simulation saved to Plans!","Tarihe göre ölçümler":"Measurements over time","Sütun grafiği":"Bar chart","X-Y dağılım grafiği":"X-Y scatter plot","⚠ Hedef dışı":"⚠ Out of range","→ Değişim yok":"→ No change","Ölçüm sayısı":"Measurement count","Ortalama":"Average","En düşük":"Lowest","En yüksek":"Highest","Kişisel hedef":"Personal target","Bu parametre için kayıt yok.":"No entries for this parameter.","X–Y İlişki Grafiği":"X–Y Correlation Chart","hedef dışı":"out of range","✓ Tümü normal":"✓ All normal","Ölçüm yok":"No measurements","Canlı & bitki":"Species & plants","Bakım işlemi":"Maintenance logs","Henüz yok":"None yet","Son bakım bugün":"Last care today","Son 30 gün gider":"Last 30d expenses","Parametre sağlığı":"Parameter health","farklı ölçüm":"tracked parameters","Son ölçümler özeti":"Recent measurements summary","Aşağıdan parametre seçerek çizgi grafiğini inceleyebilirsin.":"Select a parameter below to view its line chart.","Çizgi grafiği parametresi":"Line chart parameter","Hedef aralığı":"Target range","Toplu ölçüm gir":"Batch log measurements","Görev":"Task","Tekrar":"Repeat","Bir kez":"Once","Her gün":"Daily","Her hafta":"Weekly","İki haftada bir":"Every 2 weeks","30 günde bir":"Every 30 days","Telefon bildirimlerini Takvim ekranından açabilirsin.":"You can enable phone notifications from the Calendar screen.","Anımsatıcı için kaydı takvimine aktarabilirsin.":"Export the entry to your calendar for reminders.","Bir gün ertele":"Snooze 1 day","Takvime aktar (.ics)":"Export to calendar (.ics)","Bir görev adı yaz.":"Enter a task name.","Bağlı kontrolü kendi yaşam alanında tut.":"Keep linked checks in their own habitat.","Takvim":"Calendar","Geri al":"Undo","Tamamla":"Complete","Takvime aktar":"Export to calendar","Önceki ay":"Previous month","Sonraki ay":"Next month","Hatırlatıcı ekle":"Add reminder","Bu güne ait görev yok.":"No tasks for this day.","Diğer bekleyenler":"Other pending tasks","Bugün":"Today","Bu aralığı yalnızca sen belirlersin. İki alanı boş bırakarak kaldırabilirsin.":"Only you set this range. Leave both fields blank to remove it.","Alt sınır":"Lower limit","Üst sınır":"Upper limit","İki sınırı da sırayla yaz.":"Enter both limits in order.","Tatil Modu & Hazırlık Planı":"Vacation Mode & Prep Plan","Gidiş tarihi":"Departure date","Dönüş tarihi":"Return date","Bakıcı / acil durum notları":"Sitter / emergency notes","Gidiş ve dönüş tarihini seçtiğinde, mevcut yaşam alanlarına göre tatilden en az zararla çıkma planı burada otomatik oluşur.":"Select departure and return dates to auto-generate a safe vacation plan tailored to your active habitats.","Dönüş tarihi gidiş tarihinden sonra olmalı.":"Return date must be after departure date.","Aktif yaşam alanın henüz yok. Genel kural: Zamanlayıcılı priz kullan, gitmeden 2 gün önce bakım yap ve yemleri porsiyonla.":"No active habitats yet. General rule: use timer plugs, do maintenance 2 days before leaving, and pre-portion food.","Acil durum için filtre/ısıtıcı fişlerini etiketle ve eve bakacak kişiye kısa bir fotoğraf/not bırak.":"Label filter/heater plugs for emergencies and leave a quick photo/note for your sitter.","Tatil planı kaydedildi!":"Vacation plan saved!","Planı kaydet":"Save plan","Görevi sil":"Delete task","Bu görev kaldırılacak.":"This task will be removed.","Doğal Malzemeler & Botanikler":"Natural Materials & Botanicals","Botanik & Yaprak":"Botanicals & Leaves","Taş & Kaya":"Stones & Rocks","Odun & Dal":"Wood & Branches","✨ Ne İşe Yarar:":"✨ Benefits:","💧 Su / Ortam Etkisi:":"💧 Water / Habitat Effect:","⚠️ Riskler:":"⚠️ Risks:","🛠️ Hazırlık:":"🛠️ Preparation:","Doğadan Malzeme Toplama & Test Rehberi":"Foraging & Testing Natural Materials Guide","Sirke testi, ağaç ayrımı ve güvenli sterilizasyon":"Vinegar test, wood ID, and safe sterilization","Pratik hobi kılavuzları":"Practical hobby guides","Azot döngüsü ve ilk kurulum":"Nitrogen cycle & initial setup","Bakteri kültürü, amonyak/nitrit takibi":"Beneficial bacteria, ammonia/nitrite tracking","Yeni canlı alıştırma (Damlatma)":"Acclimating new livestock (Drip)","Sıcaklık, pH ve tuzluluk uyumu":"Temperature, pH, and salinity matching","Karantina tankı kurulumu":"Quarantine tank setup","Tatlı ve tuzlu suda 2–4 hafta gözlem":"2–4 weeks observation for freshwater & marine","Bitkili tankta ışık, CO₂ ve gübre":"Planted tank light, CO₂ & fertilizer","Işık süresi, gübreleme ve alg dengesi":"Photoperiod, dosing, and algae balance","Biyoaktif teraryum kurulumu":"Bioactive terrarium setup","Drenaj, temizlik ekibi ve nem dengesi":"Drainage, clean-up crew, and humidity balance","Karınca tüp kurulumu ve diapoz":"Ant test-tube setup & diapause","Test tüpü, claustral dönem ve kış uykusu":"Test tube, claustral phase, and hibernation","Kurulum ve Bakım Kitapçığı (Makaleler)":"Setup & Care Booklet (Articles)","Diğer rehberler":"Other guides","Canlı yem kültürleri":"Live food cultures","Dekor malzemeleri":"Decor materials","rehberleri":"guides","Rutin bakım":"Routine care","Fotoğrafla kesin tanı konulamaz. Kahverengi tabaka, tankın canlı eklemeye hazır olduğunu kanıtlamaz.":"Photos cannot provide a definitive diagnosis. Brown film does not prove a tank is ready for livestock.","Hedefin su değerlerini korumaksa kireç içermeyen, suyu etkilemeyen kaya ve işlem görmemiş, akvaryuma uygun odun tercih et. Bazı kurulumlarda karbonatlı kaya bilinçli seçilebilir. Malzemenin adı tek başına güvenli olduğunu göstermez.":"If keeping water parameters stable is your goal, choose inert rocks and untreated aquarium-safe wood. Carbonate rocks may be chosen intentionally for hardwater setups. A material name alone does not guarantee safety.","Su değerlerini biliyor musun?":"Do you know your water parameters?","Amonyak ve nitrit bilinmiyorsa hazır olma durumu belirsiz kalır. Kurulum yaşı veya algin rengi ölçüm yerine geçmez.":"Without ammonia and nitrite readings, tank readiness remains uncertain. Tank age or algae color cannot replace testing.","Değerleri kaydet":"Log values","Benzer yüzeyleri incele":"Inspect similar surfaces","Kontrol listesi":"Checklist","Gözlem ekle":"Add observation","Takip planla":"Schedule follow-up","Ölçümler":"Measurements","Hayvan sağlığı":"Animal health","Bitki sağlığı":"Plant health","Algler ve tortular":"Algae & buildup","Küf ve mantarlar":"Mold & fungi","Su ve ortam":"Water & environment","Malzeme ve ekipman":"Materials & equipment","Hastalık ve Sorun Rehberi":"Disease & Issue Guide","Benzer oluşumları incele":"Inspect similar formations","rehber · belirti, neden ve çözüm":"guides · symptoms, causes & fixes","🔍 Belirtiler:":"🔍 Symptoms:","⚠️ Nedenler:":"⚠️ Causes:","💥 Canlıya Etkisi / Sonuç:":"💥 Impact / Outcome:","✅ Çözüm:":"✅ Solution:","Hastalık Rehberi":"Disease Guide","Bu rehber bilgi ve ilk müdahale amaçlıdır; ağır veya belirsiz vakalarda egzotik veteriner desteği al.":"This guide is for reference and first aid; seek an exotic veterinarian for severe or unclear cases.","Bu kategoride gözlem kaydet":"Log observation in this category","Davranış değişti":"Behavior changed","İştah değişti":"Appetite changed","Görünüm değişti":"Appearance changed","Kahverengi tabaka":"Brown film","Yapraklarda bozulma":"Leaf decay","Büyüme yavaşladı":"Growth slowed","Yüzeyde birikim":"Surface buildup","Camda izler":"Marks on glass","Tüylü tabaka":"Fuzzy layer","Renk değişimi":"Color change","Su rengi değişti":"Water color changed","Bulanıklık":"Cloudiness","Seviye değişti":"Level changed","Nerede?":"Where?","Yaprakta":"On leaves","Camda":"On glass","Zeminde":"On substrate","Canlı üzerinde":"On livestock","Kolayca siliniyor mu?":"Does it wipe off easily?","Evet":"Yes","Hayır":"No","Tanı konulmaz. Durum ağırsa veya kötüleşiyorsa veteriner desteği al.":"Not a diagnosis. Seek veterinary care if severe or worsening.","Bu seçenekler gözlem tutmaya yardımcı olur. Tanı oluşturmaz.":"These options help track observations and do not constitute a diagnosis.","En az bir gözlem seç.":"Select at least one observation.","Gözlemi kaydet":"Save observation","Exodex · Hoş Geldin":"Exodex · Welcome","İsim Soyisim":"Full Name","Örn. Kartal Yılmaz":"e.g. Alex Rivera","Kullanıcı adı (@)":"Username (@)","Örn. kartal_aqua":"e.g. alex_aqua","Google Yedekleme Bağlı ✓":"Google Backup Connected ✓","Google ile Yedekleme Bağla (isteğe bağlı)":"Connect Google Backup (optional)","Misafir olarak devam et":"Continue as guest","Google hesabı yalnızca verilerini güvenle depolamak için kullanılır; uygulama içindeki isim, kullanıcı adı ve profil fotoğrafını tamamen kendin seçersin.":"Your Google account is only used to store your data safely; you choose your display name, username, and profile photo freely.","Profili kaydet ve başla":"Save profile & start","Profili düzenle":"Edit profile","Google yedekleme bağlı · ":"Google backup connected · ","Sıcak krem, orman yeşili ve toprak kahve":"Warm cream, forest green, and earth brown","Göz yormayan koyu orman yeşili & zümrüt":"Easy-on-the-eyes dark forest green & emerald","Klasik sade siyah, yüksek kontrast & pil dostu":"Pure minimal black, high contrast & battery-friendly","Krem-kahve uyumunun deniz ve kum tonları":"Ocean blue and warm sand tones","Google veri depolama bağlandı! İsim ve profil fotoğrafını dilediğin gibi seçebilirsin.":"Google storage connected! You can customize your name and profile photo anytime.","Misafir olarak devam ediliyor.":"Continuing as guest.","Dil Seçimi / Language":"Language Selection","Türkiye · Varsayılan":"Türkiye · Default","Hatırlatma 7 günlüğüne geçildi":"Reminder snoozed for 7 days","Nazik bakım bildirimleri kapatıldı":"Gentle care notifications disabled","Nazik bakım bildirimleri açıldı":"Gentle care notifications enabled","Hesap / Giriş":"Account / Sign in","Yerel kayıtları sil":"Delete local records","Bu cihazdaki tüm kayıtlar silinecek. Önce JSON yedeği al.":"All records on this device will be deleted. Export a JSON backup first.","Tüm kayıtları sil":"Delete all records","Yedeği yüklemek bu cihazdaki kayıtların yerini alır. Önce mevcut kayıtlarını dışa aktar.":"Restoring a backup replaces all records on this device. Export your current data first.","Kayıtları değiştirmeyi onaylıyorum":"I confirm replacing my records","Onay kutusunu işaretle.":"Check the confirmation box.","Yedeği yükle":"Restore backup","Bakım planı paylaş":"Share care plan","● Aktif":"● Active","Bakım, köken ve üreme":"Care, origin and breeding","Tüm tatlı su balıkları":"All freshwater fish","Bakım ve habitat":"Care and habitat","Ayrıntılı kartlar":"Detailed profiles","Yeni bakım aralıkları":"New care ranges","Yeni balık görselleri":"New fish images","Özel gözlem notları":"Observation notes","Ağızda kuluçka":"Mouthbrooding","Köpük yuva":"Bubble nest","Kovuk veya kabuk":"Cave or shell","Canlı doğum":"Livebearing","Sınırlı üreme bilgisi":"Limited breeding information","Sıcaklık (°C)":"Temperature (°C)","Grup sayısı önerisi olanlar":"With recommended group size","Pigme çöpçü":"Pygmy cory","Sumatra barbı":"Tiger barb","Cüce vatoz":"Bristlenose pleco","Lepistes":"Guppy","Tatlı su melek balığı":"Freshwater angelfish","Kılıçkuyruk":"Swordtail","Astronot balığı":"Oscar","Panda çöpçü":"Panda cory","Etçil":"Carnivore","Beslenme":"Diet","Boy aralığı":"Size range","Azami boy":"Maximum size","Tropikal":"Tropical","Düşük akıntı":"Gentle flow","Bitkili kıyı":"Planted margins","Sakin kıyılar":"Calm margins","Tek birey":"Solitary","Alan uyumu":"Habitat suitability","Alana ekle":"Add to habitat","Başka türle uyumunu kontrol et":"Check compatibility with another species","Köken ve yaşam alanı":"Origin and habitat","Doğal dağılım":"Natural range","Sığ ve bitkili sular":"Shallow, vegetated waters","Yüzey ve akıntı":"Surface and flow","Davranış":"Behavior","Bölge savunması":"Territorial behavior","Diğer canlılar":"Other inhabitants","Özellik seç":"Select a trait","Kuyruk ve yüzgeç biçimi":"Tail and fin shape","Baskın renk":"Dominant color","Renk düzeni ve desen":"Color and pattern","Kırmızı":"Red","Sarı":"Yellow","Bakır":"Copper","İki renk":"Bicolor","Tek renk":"Solid color","Seçimle alana ekle":"Add to habitat with selected traits","Seçimleri temizle":"Clear selection","Yaşam süresi":"Lifespan","Yavru ve gençlik":"Fry and juveniles","Erişkinlik":"Adulthood","Yaşlılık":"Old age","Su değerleri":"Water parameters","Su sıcaklığı":"Water temperature","Genel sertlik":"General hardness","Karbonat sertliği":"Carbonate hardness","Çözünmüş oksijen":"Dissolved oxygen","Çözünmüş katılar":"Total dissolved solids","İletkenlik":"Conductivity","Kur ve köpük yuvası":"Courtship and bubble nest","Kuluçka ve ebeveynler":"Incubation and parental care","İlk besinler":"First foods","Sağlık":"Health","Yüzgeç ve deri":"Fins and skin","Görünümle ilişkili riskler":"Risks linked to physical traits","İlk adımlar":"First steps","Kaynakça":"References","Ana fotoğraf":"Main image","Görsel kaynağı":"Image source","Karma grupta dişi ağırlıklı":"More females in mixed groups","Kuyruk biçimi":"Tail shape","Üçgen / Delta":"Triangle / Delta","Çift kılıç":"Double sword","Üst kılıç":"Top sword","Alt kılıç":"Bottom sword","Mızrak / Spear":"Spear tail","İğne / Pin":"Pin tail","Yeşil":"Green","Zemin özelliği":"Base color trait","İnce batan yem":"Fine sinking food","Gözlem kaydet":"Record observation","Görseli büyüt":"Enlarge image","YZ · Temsili":"AI · Illustration","Exodex. Görseller temsilidir.":"Exodex. Images are illustrative."},"de":{"Yaşam Alanlarım":"Meine Habitate","Ansiklopedi":"Enzyklopädie","Araçlar":"Werkzeuge","Profil":"Profil","Geri":"Zurück","Ekle":"Neu","Mevcut":"Aktiv","Planlanan":"Geplant","Kültürler":"Kulturen","Yeni yaşam alanı":"Neues Habitat","Yeni plan":"Neuer Plan","Yeni kültür":"Neue Kultur","Günlüklerim":"Tagebücher","Favorilerim":"Favoriten","Hızlı işlemler":"Schnellaktionen","Nazik bakım uyarıları":"Sanfte Hinweise","Hesap & Google Yedekleme":"Konto & Google-Backup","Tema / Görünüm":"Design / Thema","Dil / Language":"Sprache","Verilerim":"Meine Daten","Yedek indir":"Backup herunterladen","Yedekten yükle":"Backup wiederherstellen","Ayarlar":"Einstellungen","3D Kurulum Simülasyonu":"3D-Setup-Simulator","Hesaplama araçları":"Rechner","Takvim ve hatırlatıcılar":"Kalender & Aufgaben","Tatil Modu":"Urlaubsmodus","İstatistikler":"Statistiken","Hastalıklar ve sorunlar":"Krankheiten & Probleme","Kurulum ve alan bakımı":"Einrichtung & Pflege","Doğal malzemeler ve botanikler":"Naturmaterialien & Botanik","Tatlı su":"Süßwasser","Tuzlu su":"Meerwasser","Acı su":"Brackwasser","Karasal":"Terrestrisch","Tatlı su balıkları":"Süßwasserfische","Tuzlu su balıkları":"Meerwasserfische","Acı su balıkları":"Brackwasserfische","Karasal omurgalılar":"Reptilien & Amphibien","Su bitkileri":"Wasserpflanzen","Karasal bitkiler":"Landpflanzen","Balıklar":"Fische","Bitkiler":"Pflanzen","Omurgasızlar":"Wirbellose","Amfibiler":"Amphibien","Sürüngenler":"Reptilien","Karıncalar":"Ameisen","Mantarlar":"Pilze","Algler":"Algen","Mikro yaşam":"Mikroleben","Canlı veya bitki ekle":"Art oder Pflanze hinzufügen","Listeyi temizle":"Liste leeren","Plan olarak kaydet":"Als Plan speichern","Sol Üst 3D":"3D Oben-Links","Önden":"Vorne","Üstten":"Oben","− Uzaklaştır":"− Heraus","+ Yakınlaştır":"+ Hinein","Döndür":"Drehen","Durdur":"Stopp","Kapat":"Schließen","Kaydet":"Speichern","Sil":"Löschen","Yerel profil":"Lokales Profil","Yerel cihaz depolaması":"Lokaler Gerätespeicher","Google depolama bağlı":"Google-Speicher verbunden","Açık · Kapatmak için dokun":"An · Zum Ausschalten tippen","Kapalı · Açmak için dokun":"Aus · Zum Einschalten tippen","Henüz yedek alınmadı":"Noch kein Backup","Buraya henüz kayıt eklemedin.":"Hier wurden noch keine Einträge hinzugefügt.","Krem & Doğa (Varsayılan)":"Creme & Natur (Standard)","Gece Ormanı (Karanlık)":"Nachtwald (Dunkel)","Saf Karanlık (AMOLED Siyah)":"Reines Schwarz (AMOLED)","Okyanus & Kum (Mavi)":"Ozean & Sand (Blau)","Verilerin güvenle saklanır. Görseller temsilidir.":"Deine Daten werden sicher gespeichert. Bilder sind symbolisch.","Sürükleyerek döndür · İki parmakla veya +/− ile yakınlaştır.":"Ziehen zum Drehen · Zoomen mit zwei Fingern oder +/−.","Canlı ansiklopedisi":"Arten-Enzyklopädie","Hastalık ve sorun rehberleri":"Krankheits- & Problemratgeber","Tema / Görünüm Seç":"Design / Thema wählen","Dil / Language Seç":"Sprache wählen","Profil bilgileri":"Profildaten","Verilerimi indir":"Daten herunterladen","Boş kurulumla başla":"Mit leerem Setup starten","Mevcut alana ekle":"Zum aktiven Habitat hinzufügen","Canlı":"Art","Bitki":"Pflanze","Ekipman veya malzeme":"Technik oder Material","Gider":"Ausgabe","Gözlem":"Beobachtung","Ölçüm":"Messung","Bakım":"Pflege","Hatırlatıcı":"Erinnerung","Özelleştir":"Anpassen","Canlılar ve bitkiler":"Arten & Pflanzen","Takipler":"Verlauf","Bireysel sağlık, karantina ve üreme":"Gesundheit, Quarantäne & Zucht","Hesaplayıcılar":"Rechner","Ekipman ve malzemeler":"Technik & Materialien","3D Akvaryum simülasyonu":"3D-Aquarium-Simulator","Sağlık ve sorunlar":"Gesundheit & Probleme","Son ölçümler":"Letzte Messungen","Ölçüm ekle":"Messung hinzufügen","Toplu ölçüm":"Sammelmessung","Bakım kaydı":"Pflegeprotokoll","İşlem ekle":"Aktion hinzufügen","Planla":"Planen","Bakım takvimi":"Pflegekalender","Beslenme ve gübreleme":"Fütterung & Düngung","Gün ekle":"Eintrag hinzufügen","Düzenle":"Bearbeiten","Kaydı sil":"Eintrag löschen","Yaşam alanı türü":"Habitat-Typ","1. Yaşam alanı türü":"1. Habitat-Typ","Form / Şekil (Köşeli veya Köşesiz)":"Form (Eckig oder Rund)","Ortam":"Umgebung","Taban malzemesi":"Bodengrund","Taban yüksekliği (cm)":"Bodenhöhe (cm)","Su doluluğu (%)":"Wasserstand (%)","Dekor / Hardscape":"Deko / Hardscape","Dal / Kök sayısı (0-6)":"Wurzeln / Äste (0-6)","Kaya sayısı (0-8)":"Steine (0-8)","En (cm)":"Breite (cm)","Derinlik (cm)":"Tiefe (cm)","Yükseklik (cm)":"Höhe (cm)","Çap (cm)":"Durchmesser (cm)","Brüt hacim":"Bruttovolumen","Simülasyondaki canlılar ve bitkiler":"Arten & Pflanzen in der Simulation","Akvaryum":"Aquarium","Teraryum":"Terrarium","Vivaryum":"Vivarium","Paludaryum":"Paludarium","Jararyum":"Jararium","Formikaryum":"Formicarium","yaşam alanı":"Habitate","kayıt":"Einträge","Bekleyen görevler":"Offene Aufgaben","Son yedek":"Letztes Backup","Görsel bekleniyor":"Bild wird geladen","Yapay zekâ · Temsili çizim":"KI-generierte Abbildung","Fotoğraf ekle":"Foto hinzufügen","Yaşam alanı":"Habitat","16 MB altında JPG, PNG veya WebP seç.":"Wähle JPG, PNG oder WebP unter 16 MB.","Kaydedilemedi.":"Speichern fehlgeschlagen.","Kalıcı depolama kapalı. Sayfayı kapatmadan önce Profil’den yedek al.":"Dauerhafter Speicher ist deaktiviert. Erstelle vor dem Schließen ein Backup im Profil.","Ekipman":"Technik","Aktif":"Aktiv","Dry Start":"Dry Start","Kurulum":"Einrichtung","Karantina":"Quarantäne","Plan":"Plan","Kışlama":"Winterruhe","Dinlenme":"Ruhephase","Vivaryum · Nazik hatırlatma":"Vivarium · Sanfte Erinnerung","Uzun zamandır su ekleme / değişim kaydı yok.":"Seit Langem kein Wasserwechsel- oder Nachfülleintrag.","gündür su ekleme / değişim kaydı girilmedi.":"Tage ohne Wasserwechsel- oder Nachfülleintrag.","Uzun zamandır yemleme kaydı yok.":"Seit Langem kein Fütterungseintrag.","gündür yemleme kaydı girilmedi.":"Tage ohne Fütterungseintrag.","gündür ölçüm kaydı yapılmadı.":"Tage ohne Messung.","Görünüm değiştir":"Ansicht wechseln","Bekleyen görevler ·":"Offene Aufgaben ·","Bu alanda bekleyen görev ·":"Offene Aufgaben in diesem Habitat ·","Ad":"Name","Aşama":"Phase","Boyut ve hacim":"Maße & Volumen","Derinlik":"Tiefe","Yükseklik":"Höhe","Net su (L) · isteğe bağlı":"Nettowasser (L) · optional","Düzen ve teknik":"Layout & Technik","Teknoloji":"Technik-Level","Low tech":"Low-Tech","High tech":"High-Tech","Stil":"Stil","Nature Aquarium":"Nature Aquarium","Vadi":"Tal","Iwagumi":"Iwagumi","Orman":"Wald","Hollanda":"Holländisch","Diğer":"Sonstiges","Biyotop / karma":"Biotop / Gesellschaft","Biyotop":"Biotop","Karma":"Gesellschaft","Bölge":"Region","Notlar":"Notizen","Kapak fotoğrafını kaldır":"Titelbild entfernen","Bir ad yaz.":"Bitte einen Namen eingeben.","Hacim için üç ölçüyü de girebilirsin.":"Für das Volumen alle drei Maße eingeben.","Plan olarak kopyala":"Als Plan kopieren","Mevcut alanlara taşı":"Zu aktiven Habitaten verschieben","Yukarı":"Nach oben","Aşağı":"Nach unten","Yaşam alanını sil":"Habitat löschen","Bu alandaki canlı kayıtları, günlükler, ölçümler ve görevler de silinecek.":"Alle Arten, Tagebücher, Messungen und Aufgaben dieses Habitats werden ebenfalls gelöscht.","Yaşam alanı oluştur":"Habitat erstellen","Henüz kayıt yok. İlk gözlemini ekleyebilirsin.":"Noch keine Einträge. Füge deine erste Beobachtung hinzu.","Kaydı düzenle":"Eintrag bearbeiten","Keşfet":"Entdecken","Bu cihazda paylaşmaya ayırdığın kayıtlar. İnternette yayımlanmaz.":"Einträge, die du auf diesem Gerät zum Teilen markiert hast. Werden nicht online veröffentlicht.","Dry Start · Dikim planı":"Dry Start · Pflanzplan","Henüz su eklenmedi":"Noch kein Wasser eingefüllt","Kontrol Listesi":"Checkliste","aşamasına geç →":"Phase wechseln →","aşamasına geçti!":"Phase erreicht!","Haftalık listeyi sıfırla":"Wochenliste zurücksetzen","Haftalık kontrol listesi sıfırlandı.":"Wöchentliche Checkliste zurückgesetzt.","Henüz ölçüm yok. Bilmediğin değerleri boş bırakabilirsin.":"Noch keine Messungen. Unbekannte Werte einfach leer lassen.","Uygulamalar ve sonraki hatırlatmalar":"Maßnahmen und nächste Erinnerungen","Bildiğin değerleri tek seferde kaydet":"Bekannte Werte auf einmal speichern","Alan menüsü":"Habitat-Menü","Genel":"Übersicht","Günlük":"Tagebuch","Boyut, konum ve elektrik/ışık yerini belirle":"Maße, Standort sowie Strom- und Lichtposition festlegen","Ekipman ve taban malzemelerini listele":"Technik und Bodengrund auflisten","Canlı ve bitki uyumluluğunu kontrol et (Simülasyon)":"Arten- und Pflanzenverträglichkeit prüfen (Simulation)","Malzeme alışverişini tamamla":"Materialeinkauf abschließen","Test tüpü / nem haznesini hazırla":"Reagenzglas / Feuchtigkeitskammer vorbereiten","Outworld bariyerini sür":"Ausbruchsschutz in der Arena auftragen","Kraliçe / koloniyi karanlık ve titreşimsiz yere al":"Königin / Kolonie dunkel und erschütterungsfrei lagern","Drenaj + ayırıcı tül + substrat katmanını kur":"Drainage + Trennvlies + Substratschicht anlegen","Kök, kaya ve bitkileri yerleştir":"Wurzeln, Steine und Pflanzen platzieren","Isıtıcı / UVB ve zamanlayıcıyı test et":"Heizung / UVB und Zeitschaltuhr testen","Temizlik ekibini (Springtail / İzopod) ekle":"Bodenpolizei (Springschwänze / Asseln) einsetzen","Sıcaklık ve nemi 48 saat doğrula":"Temperatur und Luftfeuchtigkeit 48 Stunden prüfen","Taban + hardscape (kaya/kök) yerleşimini yap":"Bodengrund und Hardscape (Steine/Wurzeln) anordnen","Kloru giderilmiş suyu yavaşça doldur":"Entchlortes Wasser langsam einfüllen","Filtre, ısıtıcı ve aydınlatmayı çalıştır":"Filter, Heizer und Beleuchtung in Betrieb nehmen","Azot döngüsünü tamamla (Amonyak=0, Nitrit=0)":"Stickstoffkreislauf einfahren (Ammoniak=0, Nitrit=0)","İlk canlıları damlatma ile alıştırarak ekle":"Erste Tiere per Tröpfchenmethode eingewöhnen","Haftalık bakım ve gözlem":"Wöchentliche Pflege und Beobachtung","Su / nem ölçümü":"Wasser- / Feuchtigkeitsmessung","Ekipman kontrolü":"Technikkontrolle","Hava sıcaklığı":"Lufttemperatur","Tarih ve saat":"Datum und Uhrzeit","Parametre":"Parameter","Ölçülen değer":"Messwert","Bilmiyorum · Gözlem ekle":"Weiß nicht · Beobachtung hinzufügen","Başlık":"Titel","Tutar (TL)":"Betrag (TL)","Ayrıntılar":"Details","Fotoğrafı kaldır":"Foto entfernen","Ölçüm aralığını kontrol et.":"Messbereich prüfen.","Başlık yaz.":"Bitte einen Titel eingeben.","Kayıt eklendi ·":"Eintrag hinzugefügt ·","Kaya / Taş":"Stein / Gestein","Kök / Ağaç":"Wurzel / Holz","Taban kumu / Toprak":"Bodengrund / Substrat","Ekipman veya malzeme ekle":"Technik oder Material hinzufügen","Teknik ekipman (":"Technische Ausstattung (","Dekor ve taban malzemeleri (":"Deko & Bodengrund (","Isıtıcı (W), ışık (W/lm/K), filtre (L/sa) veya kaya/kök (kireç ve pH etkisi) kayıtlarını buradan ekleyebilirsin.":"Hier kannst du Heizer (W), Licht (W/lm/K), Filter (L/h) oder Steine/Wurzeln (Kalk- & pH-Einfluss) erfassen.","Taşlar ve kökler rehberi":"Ratgeber: Steine & Wurzeln","Kişisel not":"Persönliche Notiz","Fotoğraf":"Foto","Gelişim kaydı":"Entwicklungseintrag","Oluştur":"Erstellen","Yaşam alanı seç":"Habitat wählen","Metni cihazdan paylaş":"Text teilen","Takip":"Verlauf","Bu kayıt ve ekli fotoğrafı kaldırılacak.":"Dieser Eintrag und das angehängte Foto werden gelöscht.","Önce bir yaşam alanı seç.":"Bitte zuerst ein Habitat auswählen.","Isıtıcı":"Heizer","Filtre":"Filter","Işık / Aydınlatma":"Licht / Beleuchtung","CO₂ / Hava":"CO₂ / Luft","Kireçsiz · Nötr":"Kalkfrei · Neutral","Hafif kireçli · GH/pH artırabilir":"Leicht kalkhaltig · Kann GH/pH erhöhen","Kireçli · Sert su":"Kalkhaltig · Hartes Wasser","Tanen salar · pH düşürür":"Gibt Tannine ab · Senkt pH","Belirsiz":"Unklar","Ekipman ve malzeme":"Technik & Material","Tür / Kategori":"Typ / Kategorie","Ad (ör. 50W Isıtıcı, Dragon Stone, Yati kökü)":"Name (z. B. 50W Heizer, Drachenstein, Spiderwood)","Durum":"Status","Var":"Vorhanden","Planlandı":"Geplant","Yedek":"Ersatz","Yok":"Nicht vorhanden","Güç (W)":"Leistung (W)","Debi (L/sa)":"Durchfluss (L/h)","Işık gücü (lm)":"Lichtstrom (lm)","Renk sıcaklığı (K)":"Farbtemperatur (K)","Kireç / Su etkisi":"Kalk- / Wassereinfluss","Miktar / İşlem (ör. 4 kg · kaynatıldı)":"Menge / Behandlung (z. B. 4 kg · abgekocht)","Kayıt güncellendi":"Eintrag aktualisiert","Kayıt güncellendi.":"Eintrag aktualisiert.","Ekipman/malzeme eklendi":"Technik/Material hinzugefügt","Ekipmanı kaldır":"Technik entfernen","Ekipman kaydı silinecek.":"Der Technikeintrag wird gelöscht.","Canlı ekle":"Art hinzufügen","Sayım":"Zählung","Kesin":"Genau","Tahmini":"Geschätzt","Bilmiyorum":"Unbekannt","Birey sayısı":"Anzahl Individuen","Birey bilgileri · isteğe bağlı":"Individuelle Angaben · optional","İsim veya grup":"Name oder Gruppe","Cinsiyet":"Geschlecht","Erkek":"Männchen","Dişi":"Weibchen","Karışık":"Gemischt","Bilinmiyor":"Unbekannt","Eklenme tarihi":"Hinzugefügt am","Bu kaydı kaldır":"Diesen Eintrag entfernen","Sayıyı kontrol et.":"Anzahl prüfen.","Kişisel kayıt":"Eigener Eintrag","Kişisel":"Persönlich","kayıt seçildi.":"Einträge ausgewählt.","İki kayıt seç":"Zwei Einträge wählen","Birinci":"Erster","İkinci":"Zweiter","Farklı iki kayıt seç.":"Bitte zwei verschiedene Einträge wählen.","Kaydı kaldır":"Eintrag entfernen","Bu kayıt kaldırılacak. Geçmişi günlükte kalır.":"Dieser Eintrag wird entfernt. Der Verlauf bleibt im Tagebuch erhalten.","Tür, grup veya bilimsel ad ara":"Art, Gruppe oder wissenschaftlichen Namen suchen","Canlı ansiklopedisi ·":"Arten-Enzyklopädie ·","Dizin ve filtreler":"Verzeichnis & Filter","Tüm kartlar":"Alle Karten","Yaşam döngüsü":"Lebenszyklus","Gördüğünü tarif et":"Beschreibe deine Beobachtung","Su canlıları":"Wassertiere","Acı su ve geçiş balıkları":"Brackwasser- & Übergangsfische","Yaşam evresi, tuzluluk ve grup önerileri":"Lebensphase, Salinität und Gruppenempfehlungen","Yayılış, resif ve komşu seçimi":"Verbreitung, Riff- & Beifischwahl","Resif ve hacim rehberi":"Riff- & Volumenratgeber","Deniz balıkları · mercan ve omurgasız riski":"Meerwasserfische · Korallen- & Wirbellosenrisiko","Resif ansiklopedisi":"Riff-Enzyklopädie","Mercanlar, polipler ve diğer deniz canlıları":"Korallen, Polypen und weitere Meerestiere","Tatlı su omurgasızları":"Süßwasser-Wirbellose","Karidesler, salyangozlar, kerevitler ve yengeçler":"Garnelen, Schnecken, Krebse und Krabben","Tüm yaşam alanları":"Alle Habitate","Bitki dizini":"Pflanzenverzeichnis","Yerleşim, ışık ve gelişim":"Platzierung, Licht und Wachstum","Sürüngenler ve amfibiler":"Reptilien & Amphibien","Bakım kartları":"Pflegekarten","kart · Tür aralıkları ve grup rehberleri":"Karten · Artenwerte und Gruppenratgeber","Bitki filtreleri ve seçkiler":"Pflanzenfilter & Sammlungen","48 bitki · 14 balık · 2 kabuklu":"48 Pflanzen · 14 Fische · 2 Krebstiere","Hobide bakılan canlılar":"Gepflegte Hobby-Arten","Hayvanlar, bitkiler ve kültürler":"Tiere, Pflanzen und Kulturen","Gözlem rehberi":"Beobachtungsratgeber","Algler, mantarlar ve diğer bulgular":"Algen, Pilze und weitere Funde","Balık profilleri":"Fischprofile","kayıt · Tatlı, acı ve tuzlu su":"Einträge · Süß-, Brack- und Meerwasser","Varyete rehberi":"Zuchtformen-Ratgeber","Kuyruk biçimleri, renkler ve desenler":"Flossenformen, Farben und Muster","Köken, üreme, su değerleri ve tank boyu":"Herkunft, Zucht, Wasserwerte und Beckengröße","Tüm kayıtlarda ara":"Alle Einträge durchsuchen","Su tipleri, varyeteler ve özel seçkiler":"Wassertypen, Zuchtformen und Spezialauswahl","Omurgalılar ve omurgasızlar":"Wirbeltiere und Wirbellose","Sucul, karasal ve yarı sucul":"Aquatisch, terrestrisch und semiaquatisch","Şapkalı mantarlar, küfler, mayalar":"Hutpilze, Schimmel und Hefen","Mikrofauna ve benzer gruplar":"Mikrofauna und ähnliche Gruppen","Diyatomlar ve diğer gruplar":"Kieselalgen und weitere Gruppen","Kendi türünü ekle":"Eigene Art hinzufügen","Hayvanlar":"Tiere","Omurgalılar":"Wirbeltiere","Cinsler":"Gattungen","Türler":"Arten","Tüm kayıtlar":"Alle Einträge","Filtrele":"Filtern","Kartları süz":"Karten filtern","Tüm deniz canlısı gruplarını incele":"Alle Meerestiergruppen ansehen","Su ve alan filtreleri":"Wasser- & Habitatfilter","Su tipine göre filtrele":"Nach Wassertyp filtern","Benzer oluşumlar":"Ähnliche Erscheinungen","Diğer tuzlu su grupları ·":"Weitere Meerwassergruppen ·","Tür ekle":"Art hinzufügen","Grup":"Gruppe","Ad sırası":"Alphabetisch","Önce favoriler":"Favoriten zuerst","Grubu tanı":"Gruppe kennenlernen","Bu filtrelerle eşleşme yok. Grup kartlarına bakabilir veya bir tür ekleyebilirsin.":"Keine Treffer für diese Filter. Sieh dir Gruppenkarten an oder füge eine Art hinzu.","Tümünü göster":"Alle anzeigen","Daha fazla göster ·":"Mehr anzeigen ·","Yeni bakım kartları":"Neue Pflegekarten","Canlı ara":"Art suchen","Tür, familya veya bölge adıyla ara.":"Nach Art, Familie oder Region suchen.","En az bir ölçüm için türe özgü aralık var.":"Mindestens ein artspezifischer Messbereich vorhanden.","Bakım notları grup düzeyinde. Türe özel ölçüm hedefi yok.":"Pflegehinweise auf Gruppenebene. Keine artspezifischen Zielwerte.","Karşılaştır (":"Vergleichen (","Karşılaştır":"Vergleichen","Tümü":"Alle","Tür aralıkları":"Artenwerte","Grup rehberi":"Gruppenratgeber","Kategori":"Kategorie","Sıralama":"Sortierung","Varsayılan":"Standard","Bilgi kapsamı":"Informationsumfang","Bakım profilleri":"Pflegeprofile","Çevrim dışı kaynaklı görsel":"Offline-Quellbild","Yalnızca favoriler":"Nur Favoriten","Sadece seçili alanda kayıtlı olanlar":"Nur im ausgewählten Habitat erfasste","Grup başlıklarını gizle":"Gruppenüberschriften ausblenden","Yalnızca kaynak bağlantısı olanlar":"Nur mit Quellenlink","Ortamı belirsiz grupları da göster":"Auch Gruppen mit unklarem Habitat anzeigen","Sıfırla":"Zurücksetzen","Sonuçları göster":"Ergebnisse anzeigen","Bakım aralıkları henüz doğrulanmadı.":"Pflegebereiche noch nicht verifiziert.","Kaynak, bilimsel ad veya grup düzeyinde olabilir. Kişisel notları, ticari adları ve görseldeki türü doğrulamaz.":"Die Quelle kann auf wissenschaftlicher oder Gruppenebene liegen. Sie verifiziert keine persönlichen Notizen, Handelsnamen oder das abgebildete Exemplar.","Bu kayıt çalışma notu veya kategori başlığıdır. Doğrulanmış dış kaynak yok.":"Dieser Eintrag ist eine Arbeitsnotiz oder Kategorieüberschrift. Keine verifizierte externe Quelle.","· Temsili grup görseli":"· Symbolisches Gruppenbild","· Temsili görsel":"· Symbolbild","Uyumluluk":"Verträglichkeit","Seçimi kaldır":"Auswahl aufheben","Yaşam alanına ekle":"Zum Habitat hinzufügen","İki kaydı karşılaştır":"Zwei Einträge vergleichen","Neleri kaydedebilirim?":"Was kann ich erfassen?","Grup kartı · Bakım değerleri için tür seç.":"Gruppenkarte · Art für Pflegewerte wählen.","Cinslere göz at":"Gattungen ansehen","Genel bilgiler":"Allgemeine Infos","Ortam ve ölçümler":"Umgebung & Werte","Kayıtlı yaşam alanları":"Gespeicherte Habitate","Henüz kayıt yok.":"Noch keine Einträge.","Davranış ve bakım":"Verhalten & Pflege","Uyumluluk kontrolü":"Verträglichkeitsprüfung","Kaynaklar":"Quellen","GBIF · Ad kaydı":"GBIF · Namenseintrag","Favorilerden çıkar":"Aus Favoriten entfernen","Favorilere ekle":"Zu Favoriten hinzufügen","Tüm bilgileri göster":"Alle Infos anzeigen","Yalnızca farkları göster":"Nur Unterschiede anzeigen","Yayılış":"Verbreitung","Üreme":"Fortpflanzung","Kayıt kapsamı":"Eintragsumfang","Bilimsel ad":"Wissenschaftlicher Name","Sıcaklık":"Temperatur","12–28 °C · tolerans":"12–28 °C · Toleranz","Veri yok":"Keine Daten","Azami standart boy":"Max. Standardlänge","Önerilen taban":"Empfohlener Bodengrund","Tür kimliği":"Artmerkmale","Ayırt edici özellik":"Unterscheidungsmerkmal","Sosyal yapı":"Sozialverhalten","Su sıcaklığı":"Wassertemperatur","Önerilen pH":"Empfohlener pH","Önerilen sıcaklık":"Empfohlene Temperatur","Dişi–erkek ayrımı":"Geschlechtsunterschiede","Görünüm":"Aussehen","Kayıt yok":"Kein Eintrag","Seçimleri değiştir":"Auswahl ändern","Planlanan canlılar":"Geplante Arten","Uyumluluğu incele":"Verträglichkeit prüfen","Eşleşen tür bulunamadı.":"Keine passende Art gefunden.","İkinci canlıyı ara (ör. karides, anemon, neon)":"Zweite Art suchen (z. B. Garnele, Anemone, Neon)","ile uyum kontrolü":"– Verträglichkeitsprüfung","Tatil modu ·":"Urlaubsmodus ·","Bakım ve planlama":"Pflege & Planung","Planlanmış görev yok":"Keine geplanten Aufgaben","Hatırlatıcı oluştur":"Erinnerung erstellen","Tatil modu":"Urlaubsmodus","Kapalı":"Aus","Hesaplama ve analiz":"Berechnung & Analyse","Simülasyon":"Simulation","Hacim & Kurulum":"Volumen & Setup","Dozlama":"Dosierung","Tuzluluk":"Salinität","RO Karışım":"Osmose-Mix","CO₂ (pH–KH)":"CO₂ (pH–KH)","Elektrik":"Strom","Hacim, taban, ısıtıcı ve filtre":"Volumen, Bodengrund, Heizer & Filter","Taban kumu yüksekliği (cm)":"Bodengrundhöhe (cm)","Buharlaşma düşüşü (cm)":"Verdunstungsverlust (cm)","Su değişimi (%)":"Wasserwechsel (%)","Kum yoğunluğu ortalama 1,5 kg/L, cam+dekor dahil toplam ağırlık yaklaşık tahmindir. Varsa kayıtlı net hacim su değişiminde kullanılır.":"Sanddichte ca. 1,5 kg/L; Gesamtgewicht inkl. Glas & Deko ist eine Schätzung. Ein gespeichertes Nettovolumen wird beim Wasserwechsel berücksichtigt.","Gübre, ilaç veya su düzenleyici dozlama":"Dünger-, Medikamenten- oder Wasseraufbereiter-Dosierung","Tank net hacmi (L)":"Becken-Nettovolumen (L)","Etiket dozu (ml)":"Herstellerdosis (ml)","Kaç litre için? (L)":"Für wie viele Liter? (L)","Haftalık uygulama sayısı":"Anwendungen pro Woche","Şişe boyutu (ml)":"Flaschengröße (ml)","1 ml sıvı yaklaşık 20 damladır. İlaç ve gübrede her zaman üretici etiketindeki üst sınırı kontrol et.":"1 ml Flüssigkeit entspricht ca. 20 Tropfen. Bei Medikamenten und Düngern immer die Herstellerangaben beachten.","Tuzluluk (SG ↔ PPT) ve tuz miktarı":"Salinität (Dichte ↔ PPT) & Salzmenge","Hazırlanacak su hacmi (L)":"Anzusetzendes Wasservolumen (L)","Hedef özgül ağırlık (SG)":"Ziel-Dichte (SG)","Tuz oranı (g/L · 35 ppt için ~38 g)":"Salzmenge (g/L · ca. 38 g für 35 ppt)","Acı su genellikle 1.005–1.015 SG (7–20 ppt), deniz/resif akvaryumu 1.024–1.026 SG (32–35 ppt) aralığındadır. Son değeri mutlaka refraktometre ile doğrula.":"Brackwasser liegt meist bei 1.005–1.015 SG (7–20 ppt), Meerwasser/Riff bei 1.024–1.026 SG (32–35 ppt). Endwert immer mit Refraktometer prüfen.","RO (Ozmoz) + Musluk suyu karışımı":"Osmosewasser (RO) + Leitungswasser","Hazırlanacak toplam su (L)":"Gesamtwassermenge (L)","Musluk suyu GH veya TDS":"Leitungswasser GH oder TDS","RO suyu GH veya TDS":"Osmosewasser GH oder TDS","Hedef GH veya TDS":"Ziel-GH oder TDS","Aynı birimi kullandığın sürece (ikisi de °dGH veya ikisi de ppm TDS) karışım oranı birebir geçerlidir.":"Solange dieselbe Einheit verwendet wird (beide °dGH oder beide ppm TDS), gilt das Mischungsverhältnis exakt.","pH ve KH ile çözünmüş CO₂ tahmini":"Gelöstes CO₂ aus pH und KH berechnen","Ölçülen pH":"Gemessener pH-Wert","Ölçülen KH (°dKH)":"Gemessene KH (°dKH)","Bu hesaplama karbonat tamponlu tatlı su içindir. Aktif toprak, humus asitleri veya fosfat tamponları pH’ı düşürdüğü için sonucu gerçekte olduğundan yüksek gösterebilir; kesin kontrol için drop checker kullan.":"Diese Berechnung gilt für karbonatgepuffertes Süßwasser. Aktiver Soil, Huminsäuren oder Phosphatpuffer senken den pH und können das Ergebnis verfälschen – zur genauen Kontrolle einen Dauertest nutzen.","Cihaza göre elektrik tüketimi ve maliyet":"Stromverbrauch & Kosten nach Gerät","Ürün / Cihaz türü":"Gerätetyp","Aydınlatma / Işık":"Beleuchtung / Licht","Filtre / Hava Motoru":"Filter / Luftpumpe","Güç (Watt)":"Leistung (Watt)","Elektrik birim fiyatı (TL/kWh)":"Strompreis (TL/kWh)","Hedef su sıcaklığı (°C)":"Ziel-Wassertemperatur (°C)","Oda sıcaklığı (°C)":"Raumtemperatur (°C)","Günlük çalışma süresi (saat)":"Tägliche Laufzeit (Stunden)","Isıtıcılar 24 saat sürekli yanmaz; oda sıcaklığı ile hedef sıcaklık arasındaki farka göre termostatın günde tahmini devrede kalma süresi hesaplanır.":"Heizer laufen nicht 24 Stunden durch; aus der Differenz zwischen Raum- und Zieltemperatur wird die geschätzte tägliche Heizdauer berechnet.","Ölçüleri ve yüzdeyi kontrol et.":"Maße und Prozentsatz prüfen.","Tahmini net su":"Geschätztes Nettowasser","Buharlaşma telafisi":"Verdunstungsausgleich","Isıtıcı önerisi":"Heizer-Empfehlung","Filtre debisi (5–10×)":"Filterdurchfluss (5–10×)","Tahmini dolu ağırlık":"Geschätztes Gesamtgewicht","Hacim ve doz değerlerini gir.":"Volumen und Dosierwerte eingeben.","Tek seferlik doz":"Einzeldosis","Damla karşılığı":"Entspricht Tropfen","Haftalık toplam":"Wochenmenge","Geçerli hacim ve 1.000–1.035 arası SG gir.":"Gültiges Volumen und Dichte zwischen 1.000–1.035 eingeben.","Düşük tuzlu su":"Leichtes Brackwasser","Deniz / Resif":"Meerwasser / Riff","Gerekli deniz tuzu":"Benötigtes Meersalz","Tuzluluk karşılığı":"Salinität","Ortam sınıfı":"Wasserklasse","Litre başına tuz":"Salz pro Liter","Hedef değer RO ile musluk suyu arasında olmalıdır.":"Der Zielwert muss zwischen Osmose- und Leitungswasser liegen.","RO (ozmoz) suyu":"Osmosewasser (RO)","Musluk suyu":"Leitungswasser","Karışım sonucu":"Mischergebnis","Geçerli pH ve KH değeri gir.":"Gültigen pH- und KH-Wert eingeben.","Düşük · Bitkiler için yetersiz olabilir":"Niedrig · Für Pflanzen evtl. zu wenig","İdeal · Bitkili akvaryum hedef aralığı":"Ideal · Optimaler Bereich für Pflanzenaquarien","Yüksek · Balık solunumunu yakından izle":"Hoch · Atmung der Fische genau beobachten","Tehlikeli · Balıklar için zehirlenme riski!":"Gefährlich · Vergiftungsgefahr für Fische!","Tahmini çözünmüş CO₂":"Geschätztes gelöstes CO₂","Cihazın Watt değerini gir.":"Wattzahl des Geräts eingeben.","Tahmini aylık maliyet":"Geschätzte monatliche Kosten","Cihaz":"Gerät","Günlük çalışma":"Tägliche Laufzeit","Günlük tüketim":"Tagesverbrauch","Aylık tüketim":"Monatsverbrauch","Yıllık maliyet":"Jährliche Kosten","Köşeli (Dikdörtgen / Küp)":"Eckig (Rechteck / Würfel)","Silindir / Kavanoz (Köşesiz)":"Zylinder / Glas (Rund)","Küre / Fanus (Köşesiz)":"Kugel / Glas (Rund)","Aktif toprak":"Aktiver Soil","Silis kum":"Quarzsand","Dere kumu":"Flusssand","Siyah bazalt":"Schwarzer Basalt","Mercan kumu":"Korallensand","Torf / Toprak":"Torf / Erde","Hindistan cevizi torfu":"Kokoshumus","Orman tabanı":"Waldboden","Çöl kumu":"Wüstensand","Alçı / Ytong":"Gips / Ytong","Kaya + Kök / Dal":"Steine + Wurzeln / Äste","Sadece Dal / Kabuk":"Nur Äste / Rinde","Sadece Kaya / Mağara":"Nur Steine / Höhlen","Kaya + Kök":"Steine + Wurzeln","Sadece Kaya":"Nur Steine","Sadece Kök":"Nur Wurzeln","Simülasyona canlı veya bitki ekleyerek olası riskleri, avlanma tehlikelerini ve dikim kurallarını anında gör.":"Füge der Simulation Arten oder Pflanzen hinzu, um Risiken, Fressfeinde und Pflanzregeln sofort zu sehen.","Epifitler":"Aufsitzerpflanzen","Eğreltiler":"Farne","Yosunlar":"Moose","Yüzenler":"Schwimmpflanzen","Diğer böcekler":"Weitere Insekten","Solucanlar":"Würmer","🔴 Riskli":"🔴 Riskant","Faydalı etkileşim":"Nützliche Wechselwirkung","Simbiyotik":"Symbiotisch","Biyoaktif":"Bioaktiv","Kurulum Simülasyon Raporu":"Setup-Simulationsbericht","🔴 Bu kurulumda kritik riskler var":"🔴 Kritische Risiken in diesem Setup","🟡 Dikkat edilmesi gereken noktalar var":"🟡 Wichtige Hinweise beachten","🟢 Uyumlu kurulum görünüyor":"🟢 Setup wirkt harmonisch","Karşılaşabileceğin problemler":"Mögliche Probleme","Dikkat edilecekler":"Zu beachten","Faydalı noktalar":"Vorteile","Karınca":"Ameise","Omurgasız":"Wirbellose","Sürüngen/Amfibi":"Reptil/Amphibie","Balık":"Fisch","Bu yaşam alanı için eşleşen tür bulunamadı.":"Keine passende Art für dieses Habitat gefunden.","Mini Ansiklopedi ·":"Mini-Enzyklopädie ·","Tür veya grup ara...":"Art oder Gruppe suchen...","Çap (cm) girerek 3B fanusu oluştur.":"Durchmesser (cm) eingeben für 3D-Kugel.","Çap ve Yükseklik (cm) girerek 3B kavanozu oluştur.":"Durchmesser und Höhe (cm) eingeben für 3D-Zylinder.","En, Derinlik ve Yükseklik (cm) girerek":"Breite, Tiefe und Höhe (cm) eingeben","3B yaşam alanını oluştur.":"um das 3D-Habitat zu erstellen.","Zemin":"Boden","Üç boyutu da kontrol et.":"Alle drei Maße prüfen.","Simülasyondan eklendi":"Aus Simulation hinzugefügt","Simülasyon otomatik olarak Planlara kaydedildi!":"Simulation automatisch unter Plänen gespeichert!","Tarihe göre ölçümler":"Messungen nach Datum","Sütun grafiği":"Balkendiagramm","X-Y dağılım grafiği":"X-Y-Streudiagramm","· ⚠ Hedef dışı":"· ⚠ Außerhalb des Ziels","· → Değişim yok":"· → Keine Änderung","Ölçüm sayısı":"Anzahl Messungen","Ortalama":"Durchschnitt","En düşük":"Minimum","En yüksek":"Maximum","Bu parametre için kayıt yok.":"Keine Einträge für diesen Parameter.","✓ Tümü normal":"✓ Alles normal","Ölçüm yok":"Keine Messungen","Canlı & bitki":"Arten & Pflanzen","Bakım işlemi":"Pflegemaßnahmen","Henüz yok":"Noch keine","Son bakım bugün":"Letzte Pflege heute","Son 30 gün gider":"Ausgaben (30 Tage)","Parametre sağlığı":"Parameter-Status","Son ölçümler özeti (":"Übersicht letzter Messungen (","Aşağıdan parametre seçerek çizgi grafiğini inceleyebilirsin.":"Wähle unten einen Parameter, um das Liniendiagramm anzuzeigen.","Çizgi grafiği parametresi":"Parameter für Liniendiagramm","Hedef aralığı":"Zielbereich","Toplu ölçüm gir":"Sammelmessung eingeben","Görev":"Aufgabe","Tekrar":"Wiederholung","Bir kez":"Einmalig","Her gün":"Täglich","Her hafta":"Wöchentlich","İki haftada bir":"Alle zwei Wochen","30 günde bir":"Alle 30 Tage","Telefon bildirimlerini Takvim ekranından açabilirsin.":"Benachrichtigungen kannst du im Kalender aktivieren.","Anımsatıcı için kaydı takvimine aktarabilirsin.":"Für Erinnerungen kannst du den Eintrag in deinen Kalender exportieren.","Bir gün ertele":"Um einen Tag verschieben","Takvime aktar (.ics)":"In Kalender exportieren (.ics)","Bir görev adı yaz.":"Bitte einen Aufgabennamen eingeben.","Bağlı kontrolü kendi yaşam alanında tut.":"Verknüpfte Prüfung im eigenen Habitat belassen.","Geri al":"Rückgängig","Tamamla":"Erledigen","Takvime aktar":"In Kalender exportieren","Takvim":"Kalender","Önceki ay":"Vorheriger Monat","Sonraki ay":"Nächster Monat","Hatırlatıcı ekle":"Erinnerung hinzufügen","Bu güne ait görev yok.":"Keine Aufgaben für diesen Tag.","Diğer bekleyenler":"Weitere offene Aufgaben","Bugün":"Heute","Kişisel hedef":"Persönliches Ziel","Bu aralığı yalnızca sen belirlersin. İki alanı boş bırakarak kaldırabilirsin.":"Diesen Bereich legst nur du fest. Beide Felder leer lassen zum Entfernen.","Alt sınır":"Untergrenze","Üst sınır":"Obergrenze","İki sınırı da sırayla yaz.":"Beide Grenzen der Reihe nach eingeben.","Gidiş ve dönüş tarihini seçtiğinde, mevcut yaşam alanlarına göre tatilden en az zararla çıkma planı burada otomatik oluşur.":"Wähle Abreise- und Rückkehrdatum, um automatisch einen sicheren Urlaubsplan für deine aktiven Habitate zu erstellen.","Dönüş tarihi gidiş tarihinden sonra olmalı.":"Das Rückkehrdatum muss nach dem Abreisedatum liegen.","Aktif yaşam alanın henüz yok. Genel kural: Zamanlayıcılı priz kullan, gitmeden 2 gün önce bakım yap ve yemleri porsiyonla.":"Noch kein aktives Habitat. Grundregel: Zeitschaltuhr nutzen, 2 Tage vorher pflegen und Futter portionieren.","Tatil Modu & Hazırlık Planı":"Urlaubsmodus & Vorbereitungsplan","Gidiş tarihi":"Abreisedatum","Dönüş tarihi":"Rückkehrdatum","Bakıcı / acil durum notları":"Betreuer- / Notfallhinweise","Tatil planı kaydedildi!":"Urlaubsplan gespeichert!","Planı kaydet":"Plan speichern","Görevi sil":"Aufgabe löschen","Bu görev kaldırılacak.":"Diese Aufgabe wird gelöscht.","Botanik & Yaprak":"Botanik & Laub","Taş & Kaya":"Steine & Felsen","Odun & Dal":"Holz & Äste","✨ Ne İşe Yarar:":"✨ Nutzen:","💧 Su / Ortam Etkisi:":"💧 Wasser- / Umwelteinfluss:","⚠️ Riskler:":"⚠️ Risiken:","🛠️ Hazırlık:":"🛠️ Vorbereitung:","Doğal Malzemeler & Botanikler":"Naturmaterialien & Botanik","Doğadan Malzeme Toplama & Test Rehberi":"Ratgeber: Sammeln & Testen aus der Natur","Sirke testi, ağaç ayrımı ve güvenli sterilizasyon":"Essigtest, Holzbestimmung und sichere Sterilisation","Pratik hobi kılavuzları":"Praktische Hobby-Ratgeber","Azot döngüsü ve ilk kurulum":"Stickstoffkreislauf & Ersteinrichtung","Bakteri kültürü, amonyak/nitrit takibi":"Bakterienkultur, Ammoniak-/Nitrit-Kontrolle","Yeni canlı alıştırma (Damlatma)":"Eingewöhnung neuer Tiere (Tröpfchenmethode)","Sıcaklık, pH ve tuzluluk uyumu":"Temperatur-, pH- und Salinitätsanpassung","Karantina tankı kurulumu":"Quarantänebecken einrichten","Tatlı ve tuzlu suda 2–4 hafta gözlem":"2–4 Wochen Beobachtung in Süß- & Meerwasser","Bitkili tankta ışık, CO₂ ve gübre":"Licht, CO₂ & Dünger im Pflanzenbecken","Işık süresi, gübreleme ve alg dengesi":"Beleuchtungsdauer, Düngung und Algengleichgewicht","Biyoaktif teraryum kurulumu":"Bioaktives Terrarium einrichten","Drenaj, temizlik ekibi ve nem dengesi":"Drainage, Bodenpolizei und Feuchtigkeitsbalance","Karınca tüp kurulumu ve diapoz":"Reagenzglas-Setup & Winterruhe bei Ameisen","Test tüpü, claustral dönem ve kış uykusu":"Reagenzglas, Gründungsphase und Winterruhe","Kurulum ve Bakım Kitapçığı (Makaleler)":"Einrichtungs- & Pflegehandbuch (Artikel)","Diğer rehberler":"Weitere Ratgeber","Canlı yem kültürleri":"Lebendfutterkulturen","Dekor malzemeleri":"Dekorationsmaterialien","Rutin bakım":"Routinepflege","Taşlar ve kökler":"Steine & Wurzeln","Kahverengi tabaka":"Brauner Belag","Su değerlerini biliyor musun?":"Kennst du deine Wasserwerte?","Değerleri kaydet":"Werte speichern","Benzer yüzeyleri incele":"Ähnliche Beläge ansehen","Kontrol listesi":"Checkliste","Gözlem ekle":"Beobachtung hinzufügen","Takip planla":"Nachkontrolle planen","Ölçümler":"Messungen","Hayvan sağlığı":"Tiergesundheit","Bitki sağlığı":"Pflanzengesundheit","Algler ve tortular":"Algen & Beläge","Küf ve mantarlar":"Schimmel & Pilze","Su ve ortam":"Wasser & Umgebung","Malzeme ve ekipman":"Material & Technik","Hastalık ve Sorun Rehberi":"Krankheits- & Problemratgeber","Benzer oluşumları incele":"Ähnliche Erscheinungen ansehen","rehber · belirti, neden ve çözüm":"Ratgeber · Symptome, Ursachen & Lösung","🔍 Belirtiler:":"🔍 Symptome:","⚠️ Nedenler:":"⚠️ Ursachen:","💥 Canlıya Etkisi / Sonuç:":"💥 Auswirkung / Folgen:","✅ Çözüm:":"✅ Lösung:","Hastalık Rehberi":"Krankheitsratgeber","Bu rehber bilgi ve ilk müdahale amaçlıdır; ağır veya belirsiz vakalarda egzotik veteriner desteği al.":"Dieser Ratgeber dient der Information und Ersten Hilfe; bei schweren oder unklaren Fällen einen reptilien-/fischkundigen Tierarzt hinzuziehen.","Bu kategoride gözlem kaydet":"Beobachtung in dieser Kategorie erfassen","Davranış değişti":"Verhalten verändert","İştah değişti":"Appetit verändert","Görünüm değişti":"Aussehen verändert","Yapraklarda bozulma":"Blattschäden","Büyüme yavaşladı":"Wachstum verlangsamt","Yüzeyde birikim":"Ablagerung auf Oberfläche","Camda izler":"Spuren an der Scheibe","Tüylü tabaka":"Flaumiger Belag","Renk değişimi":"Verfärbung","Su rengi değişti":"Wasserfarbe verändert","Bulanıklık":"Trübung","Seviye değişti":"Wasserstand verändert","Nerede?":"Wo?","Yaprakta":"Auf Blättern","Camda":"An der Scheibe","Zeminde":"Am Boden","Canlı üzerinde":"Am Tier","Kolayca siliniyor mu?":"Leicht abwischbar?","Evet":"Ja","Hayır":"Nein","Tanı konulmaz. Durum ağırsa veya kötüleşiyorsa veteriner desteği al.":"Keine Diagnose. Bei schwerem oder sich verschlechterndem Zustand tierärztliche Hilfe suchen.","Bu seçenekler gözlem tutmaya yardımcı olur. Tanı oluşturmaz.":"Diese Optionen helfen beim Dokumentieren und ersetzen keine Diagnose.","En az bir gözlem seç.":"Mindestens eine Beobachtung auswählen.","Siliniyor mu?":"Abwischbar?","Gözlemi kaydet":"Beobachtung speichern","Exodex · Hoş Geldin":"Exodex · Willkommen","Akvaryum · Teraryum · Vivaryum · Formikaryum":"Aquarium · Terrarium · Vivarium · Formicarium","İsim Soyisim":"Vor- und Nachname","Örn. Kartal Yılmaz":"z. B. Lukas Weber","Kullanıcı adı (@)":"Benutzername (@)","Örn. kartal_aqua":"z. B. lukas_aqua","Google Yedekleme Bağlı ✓":"Google-Backup verbunden ✓","Google ile Yedekleme Bağla (isteğe bağlı)":"Google-Backup verbinden (optional)","Misafir olarak devam et":"Als Gast fortfahren","Google hesabı yalnızca verilerini güvenle depolamak için kullanılır; uygulama içindeki isim, kullanıcı adı ve profil fotoğrafını tamamen kendin seçersin.":"Das Google-Konto dient ausschließlich zur sicheren Datenspeicherung; Name, Benutzername und Profilbild in der App wählst du frei.","Profili kaydet ve başla":"Profil speichern & starten","Profili düzenle":"Profil bearbeiten","Son yedek ·":"Letztes Backup ·","Dil:":"Sprache:","Tema:":"Design:","Sıcak krem, orman yeşili ve toprak kahve":"Warmes Creme, Waldgrün und Erdbraun","Göz yormayan koyu orman yeşili & zümrüt":"Augenschonendes dunkles Waldgrün & Smaragd","Klasik sade siyah, yüksek kontrast & pil dostu":"Klassisches Schwarz, hoher Kontrast & akkuschonend","Krem-kahve uyumunun deniz ve kum tonları":"Harmonische Meeres- und Sandtöne","Google veri depolama bağlandı! İsim ve profil fotoğrafını dilediğin gibi seçebilirsin.":"Google-Datenspeicher verbunden! Name und Profilbild kannst du frei wählen.","Misafir olarak devam ediliyor.":"Fortfahren als Gast.","Türkiye · Varsayılan":"Türkei · Standard","Dil Seçimi / Language":"Sprache wählen / Language","Hatırlatma 7 günlüğüne geçildi":"Erinnerung für 7 Tage pausiert","Nazik bakım bildirimleri kapatıldı":"Sanfte Pflegehinweise deaktiviert","Nazik bakım bildirimleri açıldı":"Sanfte Pflegehinweise aktiviert","Hesap / Giriş":"Konto / Anmeldung","Yerel kayıtları sil":"Lokale Daten löschen","Bu cihazdaki tüm kayıtlar silinecek. Önce JSON yedeği al.":"Alle Daten auf diesem Gerät werden gelöscht. Erstelle vorher ein JSON-Backup.","Tüm kayıtları sil":"Alle Daten löschen","Yedeği yüklemek bu cihazdaki kayıtların yerini alır. Önce mevcut kayıtlarını dışa aktar.":"Das Einspielen eines Backups ersetzt alle Daten auf diesem Gerät. Exportiere vorher deine aktuellen Daten.","Kayıtları değiştirmeyi onaylıyorum":"Ich bestätige das Überschreiben der Daten","Onay kutusunu işaretle.":"Bitte das Kontrollkästchen aktivieren.","Yedeği yükle":"Backup einspielen","Kayıtlar açılamadı. Veriler değiştirilmedi. Yedek için aynı tarayıcıyı kullan.":"Daten konnten nicht geladen werden. Nichts wurde verändert. Nutze denselben Browser für das Backup.","Bakım planı paylaş":"Pflegeplan teilen","● Aktif":"● Aktiv","Bakım, köken ve üreme":"Pflege, Herkunft und Zucht","Tüm tatlı su balıkları":"Alle Süßwasserfische","Bakım ve habitat":"Pflege und Lebensraum","Ayrıntılı kartlar":"Ausführliche Steckbriefe","Yeni bakım aralıkları":"Neue Haltungswerte","Yeni balık görselleri":"Neue Fischbilder","Özel gözlem notları":"Beobachtungsnotizen","Ağızda kuluçka":"Maulbrüten","Köpük yuva":"Schaumnest","Kovuk veya kabuk":"Höhle oder Schneckenhaus","Canlı doğum":"Lebendgebärend","Sınırlı üreme bilgisi":"Wenig Angaben zur Zucht","Sıcaklık (°C)":"Temperatur (°C)","Grup sayısı önerisi olanlar":"Mit Empfehlung zur Gruppengröße","Pigme çöpçü":"Zwergpanzerwels","Sumatra barbı":"Sumatrabarbe","Cüce vatoz":"Antennenwels","Lepistes":"Guppy","Tatlı su melek balığı":"Skalar","Kılıçkuyruk":"Schwertträger","Astronot balığı":"Pfauenaugenbuntbarsch","Panda çöpçü":"Panzerwels (Panda)","Etçil":"Fleischfresser","Beslenme":"Ernährung","Boy aralığı":"Größenbereich","Azami boy":"Maximale Größe","Tropikal":"Tropisch","Düşük akıntı":"Schwache Strömung","Bitkili kıyı":"Bewachsenes Ufer","Sakin kıyılar":"Ruhige Uferbereiche","Tek birey":"Einzelhaltung","Alan uyumu":"Eignung des Lebensraums","Alana ekle":"Zum Habitat hinzufügen","Başka türle uyumunu kontrol et":"Verträglichkeit mit einer anderen Art prüfen","Köken ve yaşam alanı":"Herkunft und Lebensraum","Doğal dağılım":"Natürliches Verbreitungsgebiet","Sığ ve bitkili sular":"Flache, pflanzenreiche Gewässer","Yüzey ve akıntı":"Oberfläche und Strömung","Davranış":"Verhalten","Bölge savunması":"Revierverhalten","Diğer canlılar":"Andere Bewohner","Özellik seç":"Merkmal auswählen","Kuyruk ve yüzgeç biçimi":"Schwanz- und Flossenform","Baskın renk":"Hauptfarbe","Renk düzeni ve desen":"Farbverteilung und Muster","Kırmızı":"Rot","Sarı":"Gelb","Bakır":"Kupfer","İki renk":"Zweifarbig","Tek renk":"Einfarbig","Seçimle alana ekle":"Mit Auswahl zum Habitat hinzufügen","Seçimleri temizle":"Auswahl aufheben","Yaşam süresi":"Lebenserwartung","Yavru ve gençlik":"Brut und Jungfische","Erişkinlik":"Erwachsenenalter","Yaşlılık":"Alter","Su değerleri":"Wasserwerte","Genel sertlik":"Gesamthärte","Karbonat sertliği":"Karbonathärte","Çözünmüş oksijen":"Gelöster Sauerstoff","Çözünmüş katılar":"Gelöste Feststoffe","İletkenlik":"Leitfähigkeit","Kur ve köpük yuvası":"Balz und Schaumnest","Kuluçka ve ebeveynler":"Entwicklung der Eier und Brutpflege","İlk besinler":"Erstfutter","Sağlık":"Gesundheit","Yüzgeç ve deri":"Flossen und Haut","Görünümle ilişkili riskler":"Risiken durch Körpermerkmale","İlk adımlar":"Erste Schritte","Kaynakça":"Quellen","Ana fotoğraf":"Hauptbild","Görsel kaynağı":"Bildquelle","Karma grupta dişi ağırlıklı":"Mehr Weibchen in gemischten Gruppen","Kuyruk biçimi":"Schwanzflossenform","Üçgen / Delta":"Dreieck / Delta","Çift kılıç":"Doppelschwert","Üst kılıç":"Obenschwert","Alt kılıç":"Unterschwert","Mızrak / Spear":"Speerschwanz","İğne / Pin":"Nadelschwanz","Yeşil":"Grün","Zemin özelliği":"Grundfarbmerkmal","İnce batan yem":"Feines Sinkfutter","Tatlı, acı ve tuzlu su":"Süß-, Brack- und Meerwasser","Gözlem kaydet":"Beobachtung speichern","Görseli büyüt":"Bild vergrößern","YZ · Temsili":"KI · Illustration","Exodex. Görseller temsilidir.":"Exodex. Die Bilder dienen der Veranschaulichung."}};
function trSegment(s,l,dict){
 const t=s.trim();if(!t)return s;
 if(Object.hasOwn(dict,t))return s.replace(t,()=>dict[t]);
 const m=t.match(/^([\d.,]+) (yaşam alanı|kayıt|tür|adet|kart|ölçüm|canlı|balık|bitki|kabuklu|sonuç)$/u);
 if(m){
  const words={"yaşam alanı":["habitat","habitats","Habitat","Habitate"],kayıt:["entry","entries","Eintrag","Einträge"],tür:["species","species","Art","Arten"],adet:["pc","pcs","Stk.","Stk."],kart:["profile","profiles","Steckbrief","Steckbriefe"],ölçüm:["measurement","measurements","Messung","Messungen"],canlı:["inhabitant","inhabitants","Bewohner","Bewohner"],balık:["fish","fish","Fisch","Fische"],bitki:["plant","plants","Pflanze","Pflanzen"],kabuklu:["crustacean","crustaceans","Krebstier","Krebstiere"],sonuç:["result","results","Ergebnis","Ergebnisse"]};
  return s.replace(t,m[1]+" "+words[m[2]][(l==="de"?2:0)+(m[1]==="1"?0:1)]);
 }
 if(/^Genişletilen \d+ kart$/.test(t))return t.split(" ")[1]+(l==="de"?" erweiterte Steckbriefe":" expanded profiles");
 if(/^\d+\.\d+\.\d+ görselleri$/.test(t))return t.split(" ")[0]+(l==="de"?" Bilder":" images");
 return s;
}
function trUI(s){
 const l=state?.lang||"tr";
 if(l==="tr"||!s||typeof s!=="string")return s;
 const dict=_i18n[l];if(!dict)return s;
 const t=s.trim();
 if(Object.hasOwn(dict,t))return s.replace(t,()=>dict[t]);
 if(s.includes(" · "))return s.split(" · ").map(p=>trSegment(p,l,dict)).join(" · ");
 return trSegment(s,l,dict);
}
function getNavLabels(){
 const l=state?.lang||"tr";
 return {tr:["Yaşam<br>Alanlarım","Ansiklopedi","","Araçlar","Profil"],en:["My<br>Habitats","Encyclopedia","","Tools","Profile"],de:["Meine<br>Habitate","Enzyklopädie","","Werkzeuge","Profil"]}[l]||["Yaşam<br>Alanlarım","Ansiklopedi","","Araçlar","Profil"];
}
let _translating=false;
function translateDOM(rootEl){
 const l=state?.lang||"tr";if(l==="tr"||!rootEl||_translating)return;
 const dict=_i18n[l];if(!dict)return;
 _translating=true;
 try{
  const w=document.createTreeWalker(rootEl,NodeFilter.SHOW_TEXT);
  let n;while((n=w.nextNode())){
   const v=n.nodeValue;if(!v||!v.trim())continue;
   const nv=v==='Karma'&&n.parentElement.closest('.facts')&&n.parentElement.parentElement.textContent.match(/^(Beslenme|Diet|Ernährung)/)?(l==='de'?'Allesfresser':'Omnivore'):trUI(v);
   if(nv!==v)n.nodeValue=nv;
  }
  [rootEl,...rootEl.querySelectorAll("[placeholder],[aria-label],[title]")].forEach(el=>{
   for(const attr of ["placeholder","aria-label","title"]){
    const av=el.getAttribute(attr);
    if(av){const nav=trUI(av);if(nav!==av)el.setAttribute(attr,nav);}
   }
  });
 }finally{_translating=false;}
}
if(!window._exoI18nObs&&typeof MutationObserver!=="undefined"){
 window._exoI18nObs=new MutationObserver(muts=>{
  if((state?.lang||"tr")==="tr"||_translating)return;
  const targets=new Set();
  for(const m of muts)for(const node of m.addedNodes){
   if(node.nodeType===1)targets.add(node);
   else if(node.nodeType===3&&node.parentElement)targets.add(node.parentElement);
  }
  for(const el of targets)if(el.isConnected)translateDOM(el);
 });
 if(typeof main!=="undefined"&&main)window._exoI18nObs.observe(main,{childList:true,subtree:true});
 if(typeof modal!=="undefined"&&modal)window._exoI18nObs.observe(modal,{childList:true,subtree:true});
}
const themeNames={light:'Krem & Doğa (Varsayılan)',dark:'Gece Ormanı (Karanlık)',oled:'Saf Karanlık (AMOLED Siyah)',blue:'Okyanus & Kum (Mavi)'};
function applyTheme(){
 const th=state.theme||'light';
 if(th==='light')document.documentElement.removeAttribute('data-theme');
 else document.documentElement.setAttribute('data-theme',th);
}
function applyLang(){
 applyTheme();
 document.documentElement.lang=state.lang||'tr';
}
function showAuthModal(){
 const l=state.lang||'tr';
 const langCards=[['tr','🇹🇷 Türkçe'],['en','🇬🇧 English'],['de','🇩🇪 Deutsch']].map(([k,lbl])=>
  button('setLang:'+k,lbl,l===k?'chip on':'chip')
 ).join('');
 dialog('Exodex · Hoş Geldin',
  `<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px"><img src="exodex-icon-192.png" alt="Exodex" style="width:56px;height:56px;border-radius:14px;object-fit:cover;box-shadow:0 6px 16px rgba(0,0,0,.35)"><div><b style="font-size:1.15rem">Exodex</b><div style="font-size:.82rem;opacity:.75">Akvaryum · Teraryum · Vivaryum · Formikaryum</div></div></div>`+
  `<div style="margin-bottom:10px"><div style="font-size:.8rem;opacity:.75;margin-bottom:6px">Dil / Language / Sprache</div><div class="chips">${langCards}</div></div>`+
  field('name','İsim Soyisim',state.profile||'','text','placeholder="Örn. Kartal Yılmaz" maxlength="65"')+
  field('username','Kullanıcı adı (@)',state.username||'','text','placeholder="Örn. kartal_aqua" maxlength="32"')+
  photoField+
  `<div style="margin:10px 0">${action('googleAuth',state.googleSync?'Google Yedekleme Bağlı ✓':'Google ile Yedekleme Bağla (isteğe bağlı)','Globe','secondary')}${action('guestAuth','Misafir olarak devam et','User','secondary')}</div>`+
  note('Google hesabı yalnızca verilerini güvenle depolamak için kullanılır; uygulama içindeki isim, kullanıcı adı ve profil fotoğrafını tamamen kendin seçersin.'),
  (v,image)=>{
   if(v.name?.trim())state.profile=v.name.trim();
   if(v.username?.trim())state.username=v.username.trim().replace(/^@+/,'');
   if(image)state.avatar=image;
   state.onboarded=true;applyLang();
  },'Profili kaydet ve başla');
}
pages.profile=()=>setPage('Profil',block(`<div class="hstack">${pic(state.avatar||'cube','round')}<span><b>${esc(state.profile||'Yerel profil')}</b>${state.username?`<div style="font-size:.82rem;color:var(--acc,#34d399)">@${esc(state.username)}</div>`:''}${desc((state.googleSync?'Google yedekleme bağlı · ':'')+state.spaces.length+' yaşam alanı · '+state.logs.length+' kayıt')}</span>${icon('editProfile','Pencil','Profili düzenle')}</div>`)+stack(row('authModal','Hesap & Google Yedekleme','User',state.googleSync?'Google depolama bağlı':'Yerel cihaz depolaması')+row('themePick','Tema / Görünüm','Sparkles',themeNames[state.theme||'light'])+row('langPick','Dil / Language','Globe',langNames[state.lang||'tr']||'Türkçe')+row('favorites','Favorilerim','Star')+row('go:diary','Günlüklerim','NotebookPen')+row('customQuick','Hızlı işlemler','Settings')+row('toggleNudges','Nazik bakım uyarıları','Bell',state.nudgesOff?'Kapalı · Açmak için dokun':'Açık · Kapatmak için dokun'))+
 title('Verilerim')+stack(row('backup','Yedek indir','Download',state.lastBackup?'Son yedek · '+timeString(state.lastBackup):'Henüz yedek alınmadı')+row('restore','Yedekten yükle','Upload'))+desc('1.75 · Exodex. Görseller temsilidir.'),4,icon('settings','Menu','Ayarlar'),'',true);
Object.assign(handlers,{
 zoomSex(k){
  if(!hasPic(k))return;
  const lbl=k.startsWith('sexm_')?'Erkek (♂)':k.startsWith('sexf_')?'Dişi (♀)':'Dişi–Erkek Ayrımı';
  dialog(lbl,rawPic(k,'uncut'),null);
  globalThis._ensurePic?.(k);setTimeout(()=>globalThis._hydrateImgs?.(),20);
 },
 authModal(){showAuthModal()},
 setLang(k){state.lang=k;persist();applyLang();toast('Dil: '+(langNames[k]||k));modal.close();render(true);},
 setTheme(k){state.theme=k;persist();applyTheme();toast('Tema: '+(themeNames[k]||k));modal.close();render(true);},
 themePick(){
  const cur=state.theme||'light';
  const opts=[
   ['light','Krem & Doğa (Varsayılan)','Sıcak krem, orman yeşili ve toprak kahve',['#f1debc','#216347','#563b2d']],
   ['dark','Gece Ormanı (Karanlık)','Göz yormayan koyu orman yeşili & zümrüt',['#0c1713','#34d399','#2c1f17']],
   ['oled','Saf Karanlık (AMOLED Siyah)','Klasik sade siyah, yüksek kontrast & pil dostu',['#09090b','#e4e4e7','#18181b']],
   ['blue','Okyanus & Kum (Mavi)','Krem-kahve uyumunun deniz ve kum tonları',['#e3edf3','#1a6585','#234457']]
  ];
  dialog('Tema / Görünüm Seç',
   `<div style="display:grid;gap:10px">`+opts.map(([k,t,d,sw])=>
    `<button type="button" data-do="setTheme:${k}" class="card" style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;margin:0;border:2px solid ${cur===k?'var(--acc)':'transparent'};text-align:left">`+
    `<div><b style="display:block">${t}</b><small style="margin-top:2px">${d}</small></div>`+
    `<div style="display:flex;gap:4px;flex:none">${sw.map(c=>`<span style="width:16px;height:16px;border-radius:50%;background:${c};border:1px solid rgba(128,128,128,.35)"></span>`).join('')}</div></button>`
   ).join('')+`</div>`,()=>modal.close(),'Kapat');
 },
 googleAuth(){
  state.googleSync=true;
  state.onboarded=true;persist();
  toast('Google veri depolama bağlandı! İsim ve profil fotoğrafını dilediğin gibi seçebilirsin.');
  showAuthModal();
 },
 guestAuth(){state.onboarded=true;persist();modal.close();applyLang();toast('Misafir olarak devam ediliyor.');render(true);},
 langPick(){
  const cur=state.lang||'tr';
  const cards=[['tr','🇹🇷','Türkçe','Türkiye · Varsayılan'],['en','🇬🇧','English','International'],['de','🇩🇪','Deutsch','Deutschland / Österreich']].map(([k,flag,name,sub])=>
   `<button type="button" data-do="setLang:${k}" class="card" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:12px 14px;margin-bottom:8px;text-align:left;cursor:pointer;border:1.5px solid ${cur===k?'#34d399':'rgba(255,255,255,0.1)'}">`+
   `<span style="display:flex;align-items:center;gap:10px"><span style="font-size:1.35rem">${flag}</span><span><b>${name}</b><div style="font-size:.78rem;opacity:.7">${sub}</div></span></span>`+
   `<span style="font-weight:700;color:#34d399">${cur===k?'✓':''}</span></button>`
  ).join('');
  dialog('Dil Seçimi / Language',cards);
 },
 compatPick(firstId){
  const first=item(firstId);
  const pool=species.filter(x=>x.type==='Kayıt'&&!x.hiddenDup&&x.id!==firstId);
  const renderList=(q='')=>{
   const nq=normal(q).trim();
   const hits=(nq?pool.filter(x=>normal(x.name+' '+(x.latin||'')+' '+x.group).includes(nq)):pool).slice(0,30);
   return hits.length?hits.map(x=>thumb('pair:'+firstId+':'+x.id,x.pic,x.name,[x.latin,x.group].filter(Boolean).join(' · '),true)).join(''):note('Eşleşen tür bulunamadı.');
  };
  dialog((first?.name||'Tür')+' ile uyum kontrolü','<label class="search">'+svg('Search')+'<input id="cpQuery" type="search" placeholder="İkinci canlıyı ara (ör. karides, anemon, neon)"></label><div id="cpList" style="margin-top:10px">'+renderList()+'</div>');
  const inp=$('#cpQuery');if(inp)inp.oninput=e=>{$('#cpList').innerHTML=renderList(e.target.value)};
 },
 dismissNudge(k){state.dismissedNudges=state.dismissedNudges||{};state.dismissedNudges[k]=new Date().toISOString();persist();toast('Hatırlatma 7 günlüğüne geçildi');render(true);},
 toggleNudges(){state.nudgesOff=!state.nudgesOff;persist();if(!state.nudgesOff&&typeof Notification!=='undefined'&&Notification.permission==='default'){try{Notification.requestPermission()}catch{}}toast(state.nudgesOff?'Nazik bakım bildirimleri kapatıldı':'Nazik bakım bildirimleri açıldı');render(true);},
 issue(i){go('issueCatalog',+i);},
 logIssue(i){
  if(+i===5)return go('guide','decor');
  const options=[['Davranış değişti','İştah değişti','Görünüm değişti'],['Kahverengi tabaka','Yapraklarda bozulma','Büyüme yavaşladı'],['Kahverengi tabaka','Yüzeyde birikim','Camda izler'],['Tüylü tabaka','Renk değişimi','Yüzeyde birikim'],['Su rengi değişti','Bulanıklık','Seviye değişti']][i];
  requireSpace(()=>dialog(issues[i],options.map((x,k)=>toggle('x'+k,x)).join('')+
  select('place','Nerede?',['Belirsiz','Yaprakta','Camda','Zeminde','Canlı üzerinde'])+
  (i==='2'?select('wipe','Kolayca siliniyor mu?',['Bilmiyorum','Evet','Hayır']):'')+
  note(i==='0'?'Tanı konulmaz. Durum ağırsa veya kötüleşiyorsa veteriner desteği al.':'Bu seçenekler gözlem tutmaya yardımcı olur. Tanı oluşturmaz.',true),
  f=>{
   const list=options.filter((_,k)=>f['x'+k]);if(!list.length)throw Error('En az bir gözlem seç.');
   state.logs.unshift({id:uid(),space:current().id,kind:'Gözlem',title:issues[i],note:[list.join(', '),f.place,f.wipe?'Siliniyor mu? '+f.wipe:''].filter(Boolean).join(' · '),date:now()});
   return ()=>list.includes('Kahverengi tabaka')?go('guide','brown'):go('diary');
  },'Gözlemi kaydet'));
 },
 editProfile(){dialog('Profili düzenle',field('name','İsim Soyisim',state.profile,'text','maxlength="65"')+field('username','Kullanıcı adı (@)',state.username||'','text','placeholder="Örn. kartal_aqua" maxlength="32"')+photoField,(v,image)=>{state.profile=v.name;state.username=(v.username||'').trim().replace(/^@+/,'');state.avatar=image||state.avatar||''})},
 settings(){dialog('Ayarlar',row('editProfile','Profil bilgileri','Pencil')+row('langPick','Dil / Language','Globe')+row('authModal','Hesap / Giriş','User')+row('customQuick','Hızlı işlemler','Plus')+row('backup','Verilerimi indir','Download')+row('restore','Yedekten yükle','Upload')+row('clean','Boş kurulumla başla','Trash2'))},
 clean(){confirmAct('Yerel kayıtları sil','Bu cihazdaki tüm kayıtlar silinecek. Önce JSON yedeği al.',()=>{state=initialData();state.spaces=[];focusId=null;tab=0;compare=[];filter={};return ()=>root(0)},'Tüm kayıtları sil')},
 backup(){download('vivaryum-'+dateKey()+'.json',JSON.stringify(state),'application/json')},
 restore(){dialog('Yedekten yükle',note('Yedeği yüklemek bu cihazdaki kayıtların yerini alır. Önce mevcut kayıtlarını dışa aktar.',true)+`<input name="file" type="file" accept=".json,application/json" required>`+toggle('agree','Kayıtları değiştirmeyi onaylıyorum'),async v=>{
  if(!v.agree)throw Error('Onay kutusunu işaretle.');
  const data=checkData(JSON.parse(await v.file.text()),catalog);
  if(!modal.open)return false;
  state=data;tab=0;filter={};compare=[];focusId=state.spaces[0]?.id;return ()=>root(0);
 },'Yedeği yükle')}
});
addModules();registerCards();registerAtlas();registerFieldGuide();installOceanPages();pages.shells=shellPage;pages.reader=readerPage;pages.findings=findingPage;
// Gemini marine artwork, supplied in 2x2 sheets. Preserve the original image bank.
const marineArt175 = {
 "morph24_clown_line_0": "p095",
 "morph24_clown_line_1": "p095",
 "morph24_clown_line_2": "p095",
 "morph24_clown_line_3": "p095",
 "morph24_clown_line_4": "p095",
 "sea175_ref_amphiprion_clarkii": "p095",
 "sea175_ref_premnas_biaculeatus": "p095",
 "sea175_ref_amphiprion_percula": "p095",
 "sea175_ref_amphiprion_perideraion": "p095",
 "sea175_ref_amphiprion_frenatus": "p095",
 "sea175_ref_amphiprion_polymnus": "p095",
 "sea175_ref_amphiprion_sebae": "p095",
 "sea175_ex_yellowtang": "p096",
 "sea175_ref_acanthurus_achilles": "p096",
 "sea175_ref_acanthurus_coeruleus": "p096",
 "sea175_ref_ctenochaetus_binotatus": "p096",
 "sea175_ref_acanthurus_nigroris": "p096",
 "sea175_ref_ctenochaetus_striatus": "p096",
 "sea175_ref_ctenochaetus_hawaiiensis": "p096",
 "sea175_ref_acanthurus_lineatus": "p096",
 "sea175_ref_acanthurus_triostegus": "p096",
 "sea175_ref_zebrasoma_desjardinii": "p096",
 "sea175_ref_acanthurus_chirurgus": "p096",
 "sea175_ref_acanthurus_tristis": "p096",
 "sea175_ref_acanthurus_nigricans": "p096",
 "sea175_ref_paracanthurus_hepatus": "p096",
 "sea175_ref_ctenochaetus_strigosus": "p096",
 "sea175_ref_acanthurus_nigrofuscus": "p096",
 "sea175_ref_naso_lopezi": "p097",
 "sea175_ref_acanthurus_pyroferus": "p097",
 "sea175_ref_naso_lituratus": "p097",
 "sea175_ref_acanthurus_olivaceus": "p097",
 "sea175_ref_acanthurus_leucosternon": "p097",
 "sea175_ref_acanthurus_japonicus": "p097",
 "sea175_ref_zebrasoma_xanthurum": "p097",
 "sea175_ref_zebrasoma_veliferum": "p097",
 "sea175_ref_zebrasoma_scopas": "p097",
 "sea175_ref_acanthurus_sohal": "p097",
 "sea175_ref_acanthurus_tennenti": "p097",
 "sea175_ref_acanthurus_thompsoni": "p097",
 "sea175_ref_ctenocheatus_tominiensis": "p097",
 "sea175_ref_naso_unicornis": "p097",
 "sea175_ref_naso_vlamingii": "p097",
 "sea175_ref_acanthurus_maculiceps": "p097",
 "sea175_ref_acanthurus_xanthopterus": "p097",
 "sea175_ex_watchman": "p098",
 "sea175_ref_priolepis_nocturna": "p098",
 "sea175_ref_gobiodon_acicularis": "p098",
 "sea175_ref_cryptocentrus_pavoninoides": "p098",
 "sea175_ref_lythrypnus_dalli": "p098",
 "sea175_ref_coryphopterus_glaucofraenum": "p098",
 "sea175_ref_gobiodon_citrinus": "p098",
 "sea175_ref_amblygobius_rainfordi": "p098",
 "sea175_ref_amblyeleotris_diagonalis": "p098",
 "sea175_ref_valenciennea_puellaris": "p098",
 "sea175_ref_stonogobiops_dracula": "p098",
 "sea175_ref_eviota_pellucida": "p098",
 "sea175_ref_elacatinus_multifasciatus": "p098",
 "sea175_ref_gobiodon_atrangulatus": "p098",
 "sea175_ref_amblygobius_hectori": "p098",
 "sea175_ref_stonogobiops_nematodes": "p099",
 "sea175_ref_elacatinus_oceanops": "p099",
 "sea175_ref_amblygobius_decussatus": "p099",
 "sea175_ref_amblyeleotris_guttata": "p099",
 "sea175_ref_amblyeleotris_randalli": "p099",
 "sea175_ref_gobius_melanopus": "p099",
 "sea175_ref_cryptocentrus_aurora": "p099",
 "sea175_ref_elacatinus_puncticulatus": "p099",
 "sea175_ref_trimma_cana": "p099",
 "sea175_ref_amblygobius_phalaena": "p099",
 "sea175_ref_valenciennea_sexguttata": "p099",
 "sea175_ref_valenciennea_strigata": "p099",
 "sea175_ref_valenciennea_helsdingenii": "p099",
 "sea175_ref_valenciennea_longipinnis": "p099",
 "sea175_ref_amblyeleotris_steinitzi": "p099",
 "sea175_ref_ctenogobiops_tangaroai": "p099",
 "sea175_ref_valenciennea_wardii": "p099",
 "sea175_ref_signigobius_biocellatus": "p099",
 "sea175_ref_amblyeleotris_wheeleri": "p099",
 "sea175_ref_stonogobiops_yasha": "p099",
 "sea175_ref_gobiodon_okinawae": "p100",
 "sea175_ref_priolepis_aureoviridis": "p100",
 "sea175_ref_diademichthys_lineatus": "p100",
 "sea175_ref_discordipinna_griessingeri": "p100",
 "sea175_ex_lawn": "p100",
 "sea175_ref_acanthemblemaria_spinosa": "p100",
 "sea175_ref_ecsenius_bicolor": "p100",
 "sea175_ref_ecsenius_namiyei": "p100",
 "sea175_ref_meiacanthus_nigrolineatus": "p100",
 "sea175_ref_atrosalarias_fuscus": "p100",
 "sea175_ref_enchelyurus_flavipes": "p100",
 "sea175_ref_meiacanthus_bundoon": "p100",
 "sea175_ref_meiacanthus_oualanensis": "p100",
 "sea175_ref_malacoctenus_boehlkei": "p100",
 "sea175_ref_cirripectes_stigmaticus": "p100",
 "sea175_ref_meiacanthus_mossambicus": "p100",
 "sea175_ref_ecsenius_lineatus": "p100",
 "sea175_ref_ecsenius_midas": "p100",
 "sea175_ref_scartella_cristata": "p100",
 "sea175_ref_crossosalarias_macrospilus": "p100",
 "sea175_ref_ophioblennius_atlanticus": "p101",
 "sea175_ref_ecsenius_gravieri": "p101",
 "sea175_ref_emblemaria_pandionis": "p101",
 "sea175_ref_salarias_segmentatus": "p101",
 "sea175_ref_salarias_ramosus": "p101",
 "sea175_ref_meiacanthus_grammistes": "p101",
 "sea175_ref_ecsenius_stigmatura": "p101",
 "sea175_ref_ecsenius_bimaculatus": "p101",
 "sea175_ref_pholidichthys_leucotaenia": "p101",
 "sea175_ex_flame": "p101",
 "sea175_ref_pomacanthus_annularis": "p101",
 "sea175_ref_pomacanthus_asfur": "p101",
 "sea175_ref_genicanthus_bellus": "p101",
 "sea175_ref_holacanthus_bermudensis": "p101",
 "sea175_ref_chaetodontoplus_caeruleopunctatus": "p101",
 "sea175_ref_pomacanthus_xanthometopon": "p101",
 "sea175_ref_pomacanthus_imperator": "p101",
 "sea175_ref_pomacanthus_paru": "p101",
 "sea175_ref_apolemichthys_griffisi": "p101",
 "sea175_ref_pomacanthus_semicirculatus": "p101",
 "sea175_ref_pomacanthus_navarchus": "p102",
 "sea175_ref_holacanthus_passer": "p102",
 "sea175_ref_chaetodontoplus_meridithii": "p102",
 "sea175_ref_holacanthus_ciliaris": "p102",
 "sea175_ref_holacanthus_tricolor": "p102",
 "sea175_ref_pygoplites_diacanthus": "p102",
 "sea175_ref_chaetodontoplus_duboulayi": "p102",
 "sea175_ref_genicanthus_semifasciatus": "p102",
 "sea175_ref_apolemichthys_xanthurus": "p102",
 "sea175_ref_centropyge_multifasciata": "p102",
 "sea175_ref_centropyge_bicolor": "p102",
 "sea175_ref_centropyge_deborae": "p102",
 "sea175_ref_centropyge_aurantonotus": "p102",
 "sea175_ref_centropyge_bispinosa": "p102",
 "sea175_ref_centropyge_argi": "p102",
 "sea175_ref_centropyge_eibli": "p102",
 "sea175_ref_centropyge_loricula": "p102",
 "sea175_ref_centropyge_vroliki": "p102",
 "sea175_ref_centropyge_heraldi": "p102",
 "sea175_ref_centropyge_tibicen": "p102",
 "sea175_ref_centropyge_flavissima": "p103",
 "sea175_ref_centropyge_multicolor": "p103",
 "sea175_ref_centropyge_acanthops": "p103",
 "sea175_ref_centropyge_flavicauda": "p103",
 "sea175_ref_centropyge_potteri": "p103",
 "sea175_ref_centropyge_ferrugata": "p103",
 "sea175_ref_centropyge_venustus": "p103",
 "sea175_ex_copper": "p103",
 "sea175_ref_heniochus_diphreutes": "p103",
 "sea175_ref_forcipiger_flavissimus": "p103",
 "sea175_ref_chaetodon_lunula": "p103",
 "sea175_ref_chaetodon_paucifasciatus": "p103",
 "sea175_ref_chaetodon_mertensii": "p103",
 "sea175_ref_chaetodon_unimaculatus": "p103",
 "sea175_ref_chaetodon_rafflesii": "p103",
 "sea175_ref_chaetodon_ulietensis": "p103",
 "sea175_ref_chaetodon_falcula": "p103",
 "sea175_ref_chaetodon_auriga": "p103",
 "sea175_ref_chaetodon_tinkeri": "p103",
 "sea175_ref_chaetodon_semilarvatus": "p103",
 "sea175_ref_chaetodon_sedentarius": "p104",
 "sea175_ref_chaetodon_capistratus": "p104",
 "sea175_ref_chaetodon_striatus": "p104",
 "sea175_ref_chaetodon_ephippium": "p104",
 "sea175_ex_banggai": "p104",
 "sea175_ref_apogon_fragilis": "p104",
 "sea175_ref_apogon_nigrofasciatus": "p104",
 "sea175_ref_apogon_flores": "p104",
 "sea175_ref_apogon_leptacanthus": "p104",
 "sea175_ref_apogon_maculatus": "p104",
 "sea175_ref_apogon_hoeveni": "p104",
 "sea175_ref_apogon_gilberti": "p104",
 "sea175_ref_archamia_zosterophora": "p104",
 "sea175_ref_ostorhinchus_cyanosoma": "p104",
 "sea175_ref_sphaeramia_orbicularis": "p104",
 "sea175_ref_sphaeramia_nematoptera": "p104",
 "sea175_ref_ostorhinchus_compressus": "p104",
 "sea175_ref_ostorhinchus_aureus": "p104",
 "sea175_ex_lion": "p104",
 "sea175_ref_pterois_antennata": "p104",
 "sea175_ref_parapterois_heterura": "p105",
 "sea175_ref_pterois_mombasae": "p105",
 "sea175_ref_dendrochirus_biocellatus": "p105",
 "sea175_ref_dendrochirus_brachypterus": "p105",
 "sea175_ref_dendrochirus_barberi": "p105",
 "sea175_ref_pterois_radiata": "p105",
 "sea175_ref_pterois_russelii": "p105",
 "sea175_ref_dendrochirus_zebra": "p105",
 "sea175_ex_sixline": "p105",
 "sea175_ref_thalassoma_lutescens": "p105",
 "sea175_ref_labroides_bicolor": "p105",
 "sea175_ref_gomphosus_varius": "p105",
 "sea175_ref_thalassoma_bifasciatum": "p105",
 "sea175_ref_labroides_dimidiatus": "p105",
 "sea175_ref_paracheilinus_carpenteri": "p105",
 "sea175_ref_cheilinus_diagrammus": "p105",
 "sea175_ref_thalassoma_trilobatum": "p105",
 "sea175_ref_thalassoma_lucasanum": "p105",
 "sea175_ref_novaculichthys_taeniourus": "p105",
 "sea175_ref_pseudocheilinus_octotaenia": "p105",
 "sea175_ref_cirrhilabrus_exquisitus": "p106",
 "sea175_ref_cirrhilabrus_punctatus": "p106",
 "sea175_ref_cirrhilabrus_jordani": "p106",
 "sea175_ref_pseudocheilinus_tetrataenia": "p106",
 "sea175_ref_thalassoma_hebraicum": "p106",
 "sea175_ref_cirrhilabrus_scottorum": "p106",
 "sea175_ref_choerodon_fasciatus": "p106",
 "sea175_ref_labroides_phthirophagus": "p106",
 "sea175_ref_halichoeres_melanurus": "p106",
 "sea175_ref_thalassoma_jansenii": "p106",
 "sea175_ref_cirrhilabrus_laboutei": "p106",
 "sea175_ref_macropharyngodon_meleagris": "p106",
 "sea175_ref_cirrhilabrus_lineatus": "p106",
 "sea175_ref_cirrhilabrus_rubriventralis": "p106",
 "sea175_ref_thalassoma_lunare": "p106",
 "sea175_ref_halichoeres_hortulanus": "p106",
 "sea175_ref_paracheilinus_mccoskeri": "p106",
 "sea175_ref_cirrhilabrus_lubbocki": "p106",
 "sea175_ref_cirrhilabrus_cyanopleura": "p106",
 "sea175_ref_pseudocheilinus_ocellatus": "p106"
};
if(globalThis.PIC_INDEX){
 Object.assign(globalThis.PIC_INDEX,marineArt175);
 for(const fish of species){
  const key='sea175_'+fish.id;
  if(!Object.hasOwn(marineArt175,key))continue;
  fish.pic=key;
  fish.aiArt=true;
  fish.photoInfo='Yapay zekâ · Temsili çizim';
  delete fish.credit;
  delete fish.illustrates;
  fullPics.add(key);
 }
}
async function start(){
 const original=await load();
 state=original?checkData(original,catalog):initialData();
 focusId=state.spaces[0]?.id;applyLang();render();window.appReady();
 if(!state.onboarded)setTimeout(showAuthModal,350);
}
start().catch(()=>{main.innerHTML=note('Kayıtlar açılamadı. Veriler değiştirilmedi. Yedek için aynı tarayıcıyı kullan.',true)});
