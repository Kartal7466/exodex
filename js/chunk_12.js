
'use strict';
const $=s=>document.querySelector(s);
const main=$('#main'), head=$('#head'), nav=$('#nav'), modal=$('dialog');
const esc=t=>String(t??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const svg=(key,cl='')=>`<svg class="${cl}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]||icons.Leaf}</svg>`;
const pic=(k,cl='')=>display23.has(k)?(display23.get(k)?rawPic(display23.get(k),cl):'<span class="noFish23" aria-label="Görsel bekleniyor">'+svg('Fish')+'</span>'):rawPic(k,cl);
const rawPic=(k,cl='')=>`<img loading="lazy" alt="" class="${cl}" src="${esc(String(k).startsWith('data:image/jpeg;base64,')?k:globalThis.pictures?.[k]||'assets/'+k+(String(k).endsWith('.jpg')?'':'.webp'))}">`;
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
   }catch(e){form.querySelector('[role=alert]').textContent=e.message||'Kaydedilemedi.'}
   finally{btn.disabled=false}
 };
}
function confirmAct(title,msg,fn,ok='Sil'){dialog(title,note(msg,true),()=>fn(),ok)}
function setPage(t,body,active=0,tools='',extra='',root=false){
 head.innerHTML=`<header>${root?'':icon('back','ArrowLeft','Geri')}<h1>${esc(t)}</h1>${tools}</header>`+extra;
 main.innerHTML=(!db?note('Kalıcı depolama kapalı. Sayfayı kapatmadan önce Profil’den yedek al.',true):'')+body;
 nav.innerHTML=['House','BookOpen','Plus','CalendarDays','User'].map((ic,i)=>button('root:'+i,`<span>${svg(ic)}</span>${['Yaşam<br>Alanlarım','Ansiklopedi','','Araçlar','Profil'][i]}`,i===2?'add':active===i?'active':'',['Yaşam Alanlarım','Ansiklopedi','Ekle','Araçlar','Profil'][i])).join('');
 document.title=t+' · Vivaryum';
}
function go(name,...args){modal.close();stackNav.push({...scene,scroll:main.scrollTop});scene={name,args};render()}
function root(i){modal.close(); stackNav=[];scene={name:['home','books','add','tools','profile'][+i],args:[]};render()}
function back(){if(modal.open){modal.close();return true}if(!stackNav.length){if(scene.name==='home')return false;root(0);return true}scene=stackNav.pop();render();main.scrollTop=scene.scroll||0;return true}
window.vivaryumBack=back;
const tabTitles=['Mevcut','Planlanan','Kültürler'];
const quickTypes=['Gözlem','Ölçüm','Bakım','Hatırlatıcı','Canlı','Ekipman','Gider'];
const phases=['Aktif','Dry Start','Kurulum','Karantina','Plan','Kışlama','Dinlenme'];
const pages={};
const handlers={go,back,root,close:()=>modal.close()};
function render(keep=false){
 const scroll=main.scrollTop;
 pages[scene.name](...scene.args);
 main.scrollTop=keep?scroll:0;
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
 0,button('go:discover',svg('Compass')+'Keşfet','discover')+icon('grid',state.grid?'Rows2':'LayoutGrid','Görünüm değiştir'),tabs(tabTitles,tab,'homeTab'),true);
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
 return dates.map((day,j)=>`<details ${j?'':'open'}><summary>${esc(new Date(day+'T12:00').toLocaleDateString('tr-TR',{dateStyle:'long'}))} · ${records.filter(x=>x.date.startsWith(day)).length}</summary>`+records.filter(x=>x.date.startsWith(day)).map(x=>`<hr><div class="hstack"><b>${esc(fmtLog(x))}</b>${icon('logMenu:'+x.id,'Ellipsis','Kaydı düzenle')}</div>${desc(`${x.date.slice(-5)} · ${x.kind} · ${state.spaces.find(s=>s.id===x.space)?.name}`)}${x.note?`<p class="clip">${esc(x.note)}</p>`:''}${x.photo?pic(x.photo,'hero'):''}${x.share?desc('Paylaşıma hazır · Yalnızca bu cihazda'):''}`).join('')+'</details>').join('');
}
pages.diary=()=>setPage('Günlüklerim',action('record:Gözlem','Gün ekle','Plus')+dayList([...state.logs].sort((a,b)=>b.date.localeCompare(a.date))));
pages.discover=()=>setPage('Keşfet',note('Bu cihazda paylaşmaya ayırdığın kayıtlar. İnternette yayımlanmaz.')+dayList(state.logs.filter(x=>x.share).sort((a,b)=>b.date.localeCompare(a.date))));
pages.detail=()=>{
 const t=current(),logs=ordered(),measures=logs.filter(x=>x.metric);
 let html=tankPic(t,'hero')+desc(dimensions(t)+' · '+t.phase);
 if(view===0){
 const keys=[...new Set(measures.map(x=>x.metric))].slice(0,3);
 html+=`<div class="chips">${volume(t)?`<span class="pill">${decimalTR(volume(t))} L brüt</span>`:''}${t.net!==''&&t.net!=null?`<span class="pill">${esc(t.net)} L net</span>`:''}${[t.tech,t.style,t.biome,t.region].filter(Boolean).map(x=>`<span class="pill">${esc(x)}</span>`).join('')}</div>`;
 const dueHere=state.tasks.filter(x=>!x.done&&x.space===t.id&&x.date<=now());
 if(dueHere.length)html+=row('go:calendar','Bu alanda bekleyen görev · '+dueHere.length,'Bell',dueHere[0].title);
 if(t.phase==='Dry Start')html+=row('go:guide:dry','Dry Start · Dikim planı','Leaf','Henüz su eklenmedi');
 if(t.notes)html+=block(`<p class="clip">${esc(t.notes)}</p>`);
 html+=duo(title('Son ölçümler'),action('record:Ölçüm','Ölçüm ekle','Plus','compact'))+(keys.length?stack(keys.map(k=>row('go:stats:'+k,fmtLog(measures.find(x=>x.metric===k)),'ChartLine')).join('')):note('Henüz ölçüm yok. Bilmediğin değerleri boş bırakabilirsin.'))+
 stack(row('go:stock','Canlılar ve bitkiler','Fish',t.stock.length+' kayıt')+row('go:tracks','Takipler','NotebookPen','Bireysel sağlık, karantina ve üreme')+row('go:calc','Hesaplayıcılar','Calculator')+row('go:equipment','Ekipman ve malzemeler','Settings')+row('go:stats','İstatistikler','ChartLine')+row('go:sim','3D Akvaryum simülasyonu','Waves')+row('go:problems','Sağlık ve sorunlar','TriangleAlert'));
 }else if(view===1)html+=action('record:Gözlem','Gün ekle','Plus')+dayList(logs.filter(x=>!['Bakım','Ölçüm','Gider'].includes(x.kind)));
 else html+=title('Bakım kaydı')+duo(action('record:Bakım','İşlem ekle','Plus'),action('task','Planla','CalendarPlus','secondary'))+`<div class="chips">${routines[t.type].map(k=>button('routine:'+k,esc(k))).join('')}</div>`+row('go:care','Beslenme ve gübreleme','Leaf','Uygulamalar ve sonraki hatırlatmalar')+row('record:Ölçüm','Ölçüm ekle','Thermometer')+row('multi','Toplu ölçüm','ChartLine','Bildiğin değerleri tek seferde kaydet')+row('go:calendar','Bakım takvimi','CalendarDays')+dayList(logs.filter(x=>['Bakım','Ölçüm','Gider'].includes(x.kind)));
 setPage(t.name,html,0,icon('menu','Ellipsis','Alan menüsü'),tabs(['Genel','Günlük','Bakım'],view,'detailTab'));
};
function record(kind='Gözlem',prefill='',old=null){
 const t=current(),m=kind==='Ölçüm',cost=kind==='Gider';
 const metrics=Object.keys(metricNames);
 if([1,2,6].includes(t.type))metrics.unshift(...metrics.splice(metrics.indexOf('Hava sıcaklığı')));
 let body=spaceSelect(old?.space)+field('date','Tarih ve saat',old?.date||now(),'datetime-local','required')+
 (m?select('metric','Parametre',metrics.map(k=>[k,k+(metricNames[k]?' ('+metricNames[k]+')':'')]),old?.metric||prefill)+decimal('value','Ölçülen değer',old?.value,'required')+(old?'':row('unknown','Bilmiyorum · Gözlem ekle','NotebookPen')):
 field('title','Başlık',old?.title||prefill||kind,'text','required maxlength="100"')+(cost?decimal('value','Tutar (TL)',old?.value,'min="0" required'):''));
 body+=memo('note','Ayrıntılar',old?.note)+photoField+(old?.photo?toggle('remove','Fotoğrafı kaldır'):'')+toggle('share','Keşfet için ayır · bu cihazda',old?.share);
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
 tile('go:habitatGuides','hab0','Kurulum ve alan bakımı','Waves'),1,favTool(),'',true);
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
 row('need:stats','İstatistikler','ChartLine')+row('need:sim','Simülasyon','Waves')+row('need:equipment','Ekipman ve malzemeler','Settings')),3,'','',true);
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
  habType:0,shape:0,water:0,w:'',d:'',h:'',
  waterLvl:0,sub:'Yok',subH:'',
  decor:'Yok',autoSpin:false,
  species:[],
  yaw:-0.58,pitch:0.36
 });
 if(simState.shape===undefined)simState.shape=0;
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

 setPage('3D Kurulum Simülasyonu',contextPicker()+
  `<div class="card" style="padding:10px;margin-bottom:12px"><canvas id="sim3d" width="480" height="300" style="width:100%;height:auto;border-radius:12px;background:radial-gradient(circle at 30% 15%,#163228,#07110d);touch-action:none;cursor:grab"></canvas>`+
  `<div class="chips" style="margin-top:8px">${[['iso','Sol Üst 3D'],['front','Önden'],['top','Üstten'],['auto',simState.autoSpin?'Durdur':'Otomatik döndür']].map(([k,l])=>button('simCam:'+k,l,k==='auto'&&simState.autoSpin?'chip on':'chip')).join('')}</div>`+
  `${desc('Parmağınla/fareyle sürükleyerek 3D alanı döndür.')}</div>`+
  block(`<form id="sim">
   ${duo(select('habType','1. Yaşam alanı türü',habitats.slice(0,6),simState.habType,true),waterSelectHtml)}
   ${select('shape','Form / Şekil (Köşeli veya Köşesiz)',shapeOpts,simState.shape,true)}
   ${dimHtml}
   ${select('sub','Taban malzemesi',Object.keys(activeSubs),simState.sub)}
   ${isLandHab?decimal('subH','Taban yüksekliği (cm)',simState.subH,'min="0" max="25"'):duo(decimal('subH','Taban yüksekliği (cm)',simState.subH,'min="0" max="25"'),decimal('waterPct','Su doluluğu (%)',Math.round(simState.waterLvl*100),'min="0" max="100"'))}
   ${select('decor','Dekor / Hardscape',decorOpts,simState.decor)}
  </form><div id="answer"></div>`)+
  `<h2 class="sec" id="simCount">Simülasyondaki canlılar ve bitkiler</h2>`+
  action('simPickSpecies','Canlı veya bitki ekle','Plus')+
  `<div id="simChips" style="margin:8px 0"></div>`+
  `<div id="simVerdict"></div>`+
  duo(action('simClear','Listeyi temizle','RotateCcw','secondary'),action('newSim','Plan olarak kaydet','Copy')),3);

 handlers.simCam=k=>{
  if(k==='front'){simState.yaw=0;simState.pitch=0.14;simState.autoSpin=false;}
  else if(k==='iso'){simState.yaw=-0.58;simState.pitch=0.36;simState.autoSpin=false;}
  else if(k==='top'){simState.yaw=-0.02;simState.pitch=0.92;simState.autoSpin=false;}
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
  simState.w=v.width===''?'':Math.max(0,number(v.width)||0);
  simState.d=simState.shape===0?(v.depth===''?'':Math.max(0,number(v.depth)||0)):simState.w;
  simState.h=simState.shape===2?simState.w:(v.height===''?'':Math.max(0,number(v.height)||0));
  simState.sub=v.sub||'Yok';
  simState.subH=v.subH===''?'':Math.max(0,number(v.subH)||0);
  simState.decor=v.decor||'Yok';
  if(!isLandHab&&v.waterPct!==undefined)simState.waterLvl=simState.water===3?0:Math.max(0,Math.min(1,(number(v.waterPct)||0)/100));
  const gross=calcSimVol();
  $('#answer').innerHTML=gross?facts([['Brüt hacim',decimalTR(gross)+' L'],['Taban malzemesi',decimalTR((gross*(number(simState.subH)||0)/Math.max(1,number(simState.h)||1))*1.5)+' kg']]):'';
  renderSpeciesSection();
 }
 $('#sim').oninput=update;update();

 // Akıcı 60fps 3D Perspektif Motoru (Üstten bakış garantili, köşeli/silindir/küre desteği, sakin doğal hareket)
 if(window._simRaf){cancelAnimationFrame(window._simRaf);window._simRaf=0;}
 const cvs=$('#sim3d');
 const ctx=cvs&&cvs.getContext?cvs.getContext('2d'):null;
 if(ctx){
  let drag=false,lx=0,ly=0,frame=0;
  let curSub=number(simState.subH)||0,curWtr=simState.waterLvl||0;
  const bubbles=Array.from({length:10},(_,i)=>({x:(Math.sin(i*7.3)*0.36),z:(Math.cos(i*4.1)*0.36),y:Math.random(),r:1.2+(i%3)*0.5,spd:0.002+(i%3)*0.0008}));
  const aquaLight=ctx.createRadialGradient(160,24,10,240,120,230);
  aquaLight.addColorStop(0,'rgba(140,235,255,0.22)');aquaLight.addColorStop(1,'rgba(0,0,0,0)');
  const landLight=ctx.createRadialGradient(160,24,10,240,120,230);
  landLight.addColorStop(0,'rgba(255,214,130,0.24)');landLight.addColorStop(1,'rgba(0,0,0,0)');

  const down=e=>{drag=true;simState.autoSpin=false;const p=e.touches?e.touches[0]:e;lx=p.clientX;ly=p.clientY;};
  const move=e=>{if(!drag)return;const p=e.touches?e.touches[0]:e;simState.yaw+=(p.clientX-lx)*0.009;simState.pitch=Math.max(0.14,Math.min(0.92,simState.pitch+(p.clientY-ly)*0.007));lx=p.clientX;ly=p.clientY;};
  const up=()=>{drag=false;};
  cvs.onmousedown=down;cvs.ontouchstart=down;cvs.onmousemove=move;cvs.ontouchmove=move;cvs.onmouseup=up;cvs.ontouchend=up;

  function proj(x,y,z){
   const cy=Math.cos(simState.yaw),sy=Math.sin(simState.yaw),cp=Math.cos(simState.pitch),sp=Math.sin(simState.pitch);
   const x1=x*cy-z*sy,z1=x*sy+z*cy;
   const y2=y*cp+z1*sp,z2=-y*sp+z1*cp;
   const fov=410/(4.1+z2);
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

   const dec=simState.decor||'Kaya + Kök';
   const drawables=[];
   if(dec.includes('Kaya')){
    const [rx,ry,rz,rs]=proj(-W*0.22,floorY+0.08,-D*0.12);
    drawables.push({z:rz,fn:()=>{
     ctx.fillStyle='#59626a';ctx.beginPath();ctx.moveTo(rx-22*rs,ry+8*rs);ctx.lineTo(rx-13*rs,ry-14*rs);ctx.lineTo(rx+6*rs,ry-19*rs);ctx.lineTo(rx+23*rs,ry-2*rs);ctx.lineTo(rx+18*rs,ry+10*rs);ctx.closePath();ctx.fill();
     ctx.fillStyle='rgba(255,255,255,0.14)';ctx.beginPath();ctx.moveTo(rx-13*rs,ry-14*rs);ctx.lineTo(rx+6*rs,ry-19*rs);ctx.lineTo(rx+2*rs,ry-2*rs);ctx.closePath();ctx.fill();
    }});
   }
   if(dec.includes('Kök')||dec.includes('Dal')){
    const p0=proj(W*0.20,floorY,D*0.10),p1=proj(W*0.02,floorY+H*0.36,-D*0.06),p2=proj(-W*0.08,floorY+H*0.50,-D*0.14),p3=proj(W*0.14,floorY+H*0.44,D*0.04);
    drawables.push({z:p1[2],fn:()=>{
     ctx.strokeStyle='#6b4423';ctx.lineCap='round';
     ctx.lineWidth=6*p0[3];ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.quadraticCurveTo(p1[0]+8,p1[1]+4,p2[0],p2[1]);ctx.stroke();
     ctx.lineWidth=3.5*p1[3];ctx.beginPath();ctx.moveTo(p1[0],p1[1]);ctx.lineTo(p3[0],p3[1]);ctx.stroke();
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

   // Sakin, doğal hızda gerçekçi gölgeli canlı ve bitki çizimleri
   let gIdx=0;
   getChosen().forEach(({sp,qty})=>{
    const n=Math.min(8,Math.max(1,qty));
    for(let c=0;c<n;c++){
     const idx=gIdx++;
     const ang=idx*2.35,rad=0.22+((idx%3)*0.08);
     if(sp.section==='plants'){
      const bx=Math.cos(ang)*rad*W,bz=Math.sin(ang)*rad*D,sway=Math.sin(frame*0.022+idx)*0.03;
      if(sp.group==='Yüzenler'&&curWtr>0.1){
       const [px,py,pz,ps]=proj(bx+sway,waterTop,bz);
       drawables.push({z:pz,fn:()=>{
        ctx.strokeStyle='rgba(175,215,155,0.5)';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(px-3*ps,py);ctx.quadraticCurveTo(px-1*ps,py+10*ps,px-4*ps,py+16*ps);ctx.moveTo(px+3*ps,py);ctx.quadraticCurveTo(px+5*ps,py+9*ps,px+2*ps,py+15*ps);ctx.stroke();
        ctx.fillStyle='#4bc455';ctx.beginPath();ctx.ellipse(px,py,11*ps,4.8*ps,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#7de882';ctx.beginPath();ctx.ellipse(px-4*ps,py-1*ps,5.5*ps,2.6*ps,0.2,0,Math.PI*2);ctx.fill();
       }});
      }else if(['Epifitler','Eğreltiler','Yosunlar'].includes(sp.group)){
       const [px,py,pz,ps]=proj(bx,floorY+0.04,bz);
       drawables.push({z:pz,fn:()=>{
        ctx.fillStyle='#444c52';ctx.beginPath();ctx.ellipse(px,py+3*ps,9*ps,4.5*ps,0,0,Math.PI*2);ctx.fill();
        for(let k=-2;k<=2;k++){
         const a=-Math.PI/2+k*0.36+Math.sin(frame*0.02+idx+k)*0.03;
         ctx.fillStyle=k%2?'#22753b':'#349e54';
         ctx.beginPath();ctx.ellipse(px+Math.cos(a)*9*ps,py+Math.sin(a)*9*ps,7.5*ps,3.2*ps,a,0,Math.PI*2);ctx.fill();
        }
       }});
      }else{
       const p0=proj(bx,floorY,bz),p1=proj(bx+sway*0.5,floorY+H*0.24,bz),p2=proj(bx+sway,floorY+H*0.46,bz);
       drawables.push({z:p1[2],fn:()=>{
        const ps=p1[3];
        ctx.strokeStyle='#2a823c';ctx.lineWidth=2.4*ps;ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.quadraticCurveTo(p1[0]+3*ps,p1[1],p2[0],p2[1]);ctx.stroke();
        for(let step=1;step<=4;step++){
         const t=step/4,lx=p0[0]*(1-t)+p2[0]*t,ly=p0[1]*(1-t)+p2[1]*t;
         ctx.fillStyle=step%2?'#44ba5a':'#62d974';
         ctx.beginPath();ctx.ellipse(lx-5.5*ps,ly,6*ps,2.5*ps,-0.45,0,Math.PI*2);ctx.fill();
         ctx.beginPath();ctx.ellipse(lx+5.5*ps,ly,6*ps,2.5*ps,0.45,0,Math.PI*2);ctx.fill();
        }
       }});
      }
     }else if(sp.section?.startsWith('fish')){
      // Sakin, doğal yüzme hızı (0.006)
      const t0=frame*0.0065+idx*1.65,fx=Math.sin(t0)*0.34*W,fz=Math.cos(t0*0.85+idx)*0.34*D;
      const dir=Math.cos(t0)>=0?1:-1;
      const fy=floorY+H*(0.16+(idx%4)*0.15)*Math.max(0.25,curWtr-subFrac);
      const [px,py,pz,ps]=proj(fx,fy,fz);
      const wag=Math.sin(frame*0.10+idx)*3.2*ps;
      const col=['#f2742c','#38b6ff','#f7ca3e','#e84855','#a966ff','#2dd4bf'][idx%6];
      drawables.push({z:pz,fn:()=>{
       ctx.fillStyle=col;ctx.beginPath();
       ctx.moveTo(px+dir*12*ps,py);
       ctx.quadraticCurveTo(px+dir*4*ps,py-7*ps,px-dir*8*ps,py-2*ps);
       ctx.lineTo(px-dir*16*ps,py-6*ps+wag);
       ctx.quadraticCurveTo(px-dir*12.5*ps,py+wag*0.4,px-dir*16*ps,py+6*ps+wag);
       ctx.lineTo(px-dir*8*ps,py+2*ps);
       ctx.quadraticCurveTo(px+dir*4*ps,py+7*ps,px+dir*12*ps,py);
       ctx.closePath();ctx.fill();
       // Yarı saydam sırt & alt yüzgeç, solungaç ve göz
       ctx.fillStyle='rgba(255,255,255,0.28)';
       ctx.beginPath();ctx.moveTo(px+dir*3*ps,py-4.8*ps);ctx.quadraticCurveTo(px-dir*3*ps,py-9.5*ps,px-dir*6.5*ps,py-3*ps);ctx.closePath();ctx.fill();
       ctx.beginPath();ctx.moveTo(px+dir*1*ps,py+4.2*ps);ctx.lineTo(px-dir*3*ps,py+8*ps);ctx.lineTo(px-dir*4*ps,py+3.5*ps);ctx.closePath();ctx.fill();
       ctx.beginPath();ctx.ellipse(px+dir*1*ps,py-0.8*ps,7*ps,1.5*ps,0,0,Math.PI*2);ctx.fill();
       ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px+dir*7*ps,py-1.2*ps,2*ps,0,Math.PI*2);ctx.fill();
       ctx.fillStyle='#111';ctx.beginPath();ctx.arc(px+dir*7.5*ps,py-1.2*ps,1.1*ps,0,Math.PI*2);ctx.fill();
      }});
     }else if(sp.section==='verte'){
      // Sakin sürüngen/amfibi hareketi
      const isSnake=/yılan|boa|piton|snake|python/i.test(sp.name+' '+sp.latin);
      const isFrog=/kurbağa|semender|aksolotl|frog|toad|newt/i.test(sp.name+' '+sp.latin);
      const fx=Math.sin(frame*0.0035+idx*2.1)*0.24*W,fz=Math.cos(frame*0.0035+idx)*0.24*D;
      const hop=isFrog?Math.max(0,Math.sin(frame*0.035+idx)*0.06):0;
      const [px,py,pz,ps]=proj(fx,floorY+0.05+hop,fz);
      drawables.push({z:pz,fn:()=>{
       if(isSnake){
        ctx.strokeStyle='#c97e38';ctx.lineWidth=4.8*ps;ctx.lineCap='round';ctx.lineJoin='round';
        ctx.beginPath();
        for(let s=0;s<=8;s++){const sx=px+(s-4)*3.6*ps,sy=py+Math.sin(frame*0.05+s*0.8)*3.5*ps;s?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy);}
        ctx.stroke();
        ctx.fillStyle='#111';ctx.beginPath();ctx.arc(px+14*ps,py+Math.sin(frame*0.05+6.4)*3.5*ps-1*ps,1.1*ps,0,Math.PI*2);ctx.fill();
       }else if(isFrog){
        ctx.fillStyle='#3ea842';ctx.beginPath();ctx.ellipse(px,py,9*ps,5.8*ps,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#ffe14d';ctx.beginPath();ctx.arc(px+4.5*ps,py-4.5*ps,2.4*ps,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#111';ctx.beginPath();ctx.arc(px+5*ps,py-4.5*ps,1.1*ps,0,Math.PI*2);ctx.fill();
       }else{
        // Geko / Kertenkele (kuyruk + 4 bacak + benekli gövde + iri gözlü kafa)
        ctx.fillStyle='#d9913b';ctx.strokeStyle='#b87324';ctx.lineCap='round';
        ctx.lineWidth=3*ps;ctx.beginPath();ctx.moveTo(px-7*ps,py);ctx.quadraticCurveTo(px-16*ps,py-3*ps+Math.sin(frame*0.03)*2.5,px-22*ps,py+2*ps);ctx.stroke();
        ctx.lineWidth=2*ps;ctx.beginPath();ctx.moveTo(px-3*ps,py+3*ps);ctx.lineTo(px-6*ps,py+7*ps);ctx.moveTo(px+4*ps,py+3*ps);ctx.lineTo(px+7*ps,py+7*ps);ctx.stroke();
        ctx.beginPath();ctx.ellipse(px,py,10.5*ps,4.5*ps,0,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.ellipse(px+10.5*ps,py-1*ps,5.5*ps,3.8*ps,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(px+12*ps,py-2*ps,1.8*ps,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#111';ctx.beginPath();ctx.arc(px+12.3*ps,py-2*ps,0.9*ps,0,Math.PI*2);ctx.fill();
       }
      }});
     }else{
      // Sakin karides / salyangoz / karınca
      const isAnt=sp.section==='ants',isSnail=/salyangoz|nerit|ramshorn|elma|tavşan/i.test(sp.name);
      const isShrimp=/karides|shrimp|neocaridina|caridina|amano|kerevit/i.test(sp.name+' '+sp.latin);
      const spd=isAnt?0.015:isSnail?0.0022:0.0055;
      const fx=Math.sin(frame*spd+idx*2.4)*0.34*W,fz=Math.cos(frame*spd*1.15+idx)*0.34*D;
      const [px,py,pz,ps]=proj(fx,floorY+0.03,fz);
      drawables.push({z:pz,fn:()=>{
       if(isAnt){
        ctx.fillStyle='#8c2d19';
        ctx.beginPath();ctx.arc(px-3.5*ps,py,2*ps,0,Math.PI*2);ctx.arc(px,py,1.6*ps,0,Math.PI*2);ctx.arc(px+3.2*ps,py,1.8*ps,0,Math.PI*2);ctx.fill();
       }else if(isSnail){
        ctx.fillStyle='#c99b52';ctx.beginPath();ctx.ellipse(px,py+2*ps,6.8*ps,2.4*ps,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#8c5a2b';ctx.beginPath();ctx.arc(px-1*ps,py-2*ps,5*ps,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle='#e3c088';ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(px-1*ps,py-2*ps,2.4*ps,0,Math.PI*1.5);ctx.stroke();
       }else if(isShrimp){
        ctx.strokeStyle='#ef4444';ctx.lineWidth=3.8*ps;ctx.lineCap='round';ctx.beginPath();ctx.arc(px,py+2*ps,6.5*ps,Math.PI*1.15,Math.PI*1.9);ctx.stroke();
        ctx.strokeStyle='rgba(255,215,215,0.75)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px+5*ps,py-1*ps);ctx.lineTo(px+13*ps,py-4.5*ps+Math.sin(frame*0.08)*1.5);ctx.stroke();
       }else{
        ctx.fillStyle='#c47d3b';ctx.beginPath();ctx.ellipse(px,py,5.5*ps,3*ps,0,0,Math.PI*2);ctx.fill();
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
   pic:'hab'+(s.habType??0),photo:'',notes:`Taban: ${s.sub} (${s.subH} cm)`,
   stock:(s.species||[]).map(e=>({uid:uid(),id:e.id,count:e.qty||1,mode:'Kesin',notes:'Simülasyondan eklendi'})),
   equipment:[],targets:{}
  };
  state.spaces.push(newPlan);persist();toast('Simülasyon otomatik olarak Planlara kaydedildi!');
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
pages.problems=()=>setPage('Sorun rehberleri',contextPicker()+row('go:findings','Gördüğünü tarif et','Eye','Benzer oluşumları incele')+issues.map((t,i)=>thumb('issue:'+i,['beta','cat1','leaf','fungi_1','hab0','wood'][i],t,'',true)).join(''),1);
const langNames={tr:'Türkçe',en:'English',de:'Deutsch'};
function applyLang(){
 const l=state.lang||'tr';
 const navLabels={tr:['Alanlarım','Ansiklopedi','Ekle','Araçlar','Profil'],en:['Habitats','Encyclopedia','Add','Tools','Profile'],de:['Habitate','Enzyklopädie','Neu','Werkzeuge','Profil']}[l]||['Alanlarım','Ansiklopedi','Ekle','Araçlar','Profil'];
 document.querySelectorAll('nav.bottom button span, .tabbar button span').forEach((el,i)=>{if(navLabels[i])el.textContent=navLabels[i];});
}
function showAuthModal(){
 const l=state.lang||'tr';
 dialog('Exodex · Hoş Geldin',
  `<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px"><img src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAQDAwQDAwQEBAQFBQQFBwsHBwYGBw4KCggLEA4RERAOEA8SFBoWEhMYEw8QFh8XGBsbHR0dERYgIh8cIhocHRz/2wBDAQUFBQcGBw0HBw0cEhASHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBz/wAARCACgAKADASIAAhEBAxEB/8QAHAAAAgMBAQEBAAAAAAAAAAAABQYDBAcCCAEA/8QAPxAAAgEDAwIEBAQEBQMCBwAAAQIDBAURABIhBjETIkFRFGFxgQcVMpEjQqGxFjNSYsEk0eFy8AgXNENTkvH/xAAaAQADAQEBAQAAAAAAAAAAAAACAwQFAQYA/8QAMREAAQQABAMFCAMBAQAAAAAAAQACAxEEEiExQVHwEyJhcZEFMoGhscHR4RQj8UIz/9oADAMBAAIRAxEAPwDFRWEvtYFgT3B50RiaGaVQah4z7uDx/wDrqFVtEsKpJSTtU5wGR/1as0dsD71iWogjcbGSTzBh9V9jzz7ay5gNSiimy0jFvhknYKlTFB6754ywcA44zyB39dWbqUh2rFIgywxKh8q899p9PlqBOnJp3acSBxFuYk/qIHY4HuOcaLUVDTNO3xkhidVGMrjze2Me399Z7qu7W63EOGHILCeN+HXJdWy7SV91poZa6R3VgW8KiVQy+uWwAvHy/fTxWUdpjqviIIZxEwJUxScn7soOQc9xjQeltxkpIawyzNT0lXH4kOMLLESCSF9wQR9xozUz2GZ4qG3VW2ohRtzHOGzISpOfZf7DUsgDdStT2fJNKz+ht/H/ADUUVTsluoKmslimuVU1IxywqKcKQ+e3D4P1/ppnFhjomL2y7SzQofMiwrERzwc850Ahijt22Svp5RFNzDHLGCXXP6iDzj9s6vUd2jaRoLbCyGNWkYR4HA5JwPlrrmOcNQoX44ic2S7538r8vBNkVwnpoArsjzoQCWgDq3Pc4PH2Gitr6tqIH8R6OlkeTyhFeSNe3+rIH20sW2/VNGnitDTzNJzmUeYD/wB/LTj00IbhV/GzeHURrgGKWMld3sB7dtGyENFlZ+JxXbO7ooJws1ak3/UJTUUO9cPGawvz785A9dMFMUqNyjaGxx4b5A++lO6VFLDBJiBacyYJCHYAPTGQdfbTFT01NNNG8wXaSCHzz9xo3Pa3YJIbpaK3K2VXhyVSU+KtDlZJqrxFQD/YB7eg1kd1qKq41DrU0ldXuSVxRxiHOPYgdvqNPLV0tdDtSWaSViQDjJP9NIVyS9VFWscNRPA7H/XsywPfg/30ps0bO+6glyNJFFRXCkpmoIkj6dqqKtJ2kVlS7GQfXtoFVWs2+ld0NxbI3FWiAjz757kfYa0yjtnxtOr3e+pK4QjwZEdnUjuM9v276R71ZI453l8KSSljJDGNmMqp64GRlfvqeTGM1zGx1zKdCRHuLSRI89XJNUSUvjIACzCMoAOwyQefp89K9/s0UyxTmd6MtwY0GBnPsf8AvrWqmwUIpY5qW4xiPACptCEAjjCLye5J9frjSfdbVbQ6m3V9RWuN3iJNBxnvwC39+edKGMBNjQJb3OzF4WaGGaLeEmJRT3dsFvpxqNPjPGx4VPHEfUjzH98HThUU8AhK/EJJWsPNBHEQY8e+TwPTPGg1XZ4186Dc/ZghJ5+vbWlhcUzNZKnma55LqS2lBHLTtU+KBtDcKRy3p+41ZSlE1a8VHI0ksa5AizjCrkkn07E6hjtc0s0rRIYEc4KDkH2OPnzolY6eSeohityRqJJcCKZstVMBkqV9vQD/AJ1YcQS7e1pnBNbCO7TufXVoql0q6a1mIMjM1OCj+Ju4znORyOc8/XU1vuhlpUlmVZFVlMkhbLSN3OPv3I1bXoOrdTJIsKyKAQ6y4CBuQCO45JX6j11UsldDbo/gDUCRp8U8bSRIUIBwvBBI7cZxnPfUL3h/eYFpsjliiERPdPXX0THdamXqFHW1RzNXpTmriicAyYQZOD/MAB3P0OlixSR3e/SXG3ULfFXF9kUYUrHCNoGM9gc7vLngY1149XbKOujuFMaiphAit8y+WankZtvmUdwc4PuONFLc14hSlqgIKK2UY/hLNS+JIoByGOMYbgngnS2yEA8+fWq04B2eWJhofncDz3rzWhRW+vgWPfEPF2oHkWRmMhYeu48e2qtz6i/wnUSipt8CSU1GWZzknYHGGdfQ48p9wfQjkNH1QLPapautMlVA7+JJNT5U+GSOcEkNkc5GMao9UVk/U1XSotEauqeIM/hFcmBhgLIc485HOfRc+ugjLnXnSBg2Qzl4Fg/XrQ3wJ4p0tdbB1JbY3hpwszRKZNiCNI1HIO8nnnv9O+n+14ttNT0quCSBuYMTx66zzoi0uiJU3DLyIPEUrLvC89iCPL68Lp5pnd3eYrmQNt2v7EZ7aYHtaNDusn2gx0s5a1tVwG3wpWbnVwZjhkiLmd/0nOQNMYrIaW0DcGAbA750hVE5mvMWSxCKSWPrqS6dWUbVL2iJneqp0y+5dkSnGdpc8ZxzjSiS5wDQowx1HTbdG6asppqZ9skjKrfpZQP6DS9eaeGqDrAuyZV3Au+1W+QOMZ+WdUae7vGiCGimeOSTBbcMIB65yCfsPUaH9Q1FXKJkpJVWRf0l8lF574Hy7aOWF1CwEppBdlvdNVjulY6KJCxeBCjhwDuXHPz7aUbjeHNZUUTxESwLtMpQoJA3oG7OSpGhFDd4nnhiWaeKUEI8ic7mwewPA+mfXUd+qsUkVO1RUSxFiHeYg59c8Ad8eny0p+Ea0DtNfAafNCJNS0C0Qq7q9TC7fC1CrSRs3lIYFcfp7k5GMj+mk6irIrnWQpSVLJUMCRFGNyjPOWb0JDDOeMkjU8Fxjt1PJChmmEreIXGFCd8AHj+udAIkqrjUVFHbcRuspZQnk8mBjJx5uPn3z340TMPFdj01+6CszjXerl/mwXV6gqKAKIasRKE21Em5WlYDkAZPYnAH76VmvcqpFNGZELLtlMf6VXPAJ9+CdXeoel0hrIZFqH8Uq4IddzMuO4X69gT3xpQSQyRpE0gj3Nwj5AbHA+/f9tXHDMFENpDM10dC7tfZKgi5wtS1i/CSBi8CynAIx6YyB8vTGmPpSuBqJa9zTjGfASSEMXXON4HyOMYx276ThNG7GRInlZXCjxhhsNkbW9xnHOiNxnmuVTBVoTCFiyTGBI2ACMADsc/99FJy2XqmZpGai6660TFcurrhUXp6itq2gq4BkpyVkA/Qy+p7kebONTTw3P8AL5Kj4CCmgopWZppHULKWAJDEnL+wC9vT1yoOXDCpjRRLTqGLhVEm31JU/qGM4PfU63yKCHwCyQVKgSLLPEZUjwuAEUY8zY5Yg6WGA6NVbpmu1ft5JqFwqrotHGJw1WiNMJ2lU7VXhdzsQMDd/Mc8aOdMX+sQ3GCsrlqi0eUpZG3RgjgneMFe/AB51kLXJ6iVZZ2hifcpeROYlyT5uM4+YPY6OVTClqIvjZ7ckBwxlpZ1eTgDzE5yRxwPfPbS3Qf8lD/IYD4dfjhS0SsvRsVwLRzEU5TelD4JdFk4ChN2Tli/6eR5sjkaJdPGQVC2+rW4UTtKZJqlV8JY5CvlBI8yoBhRkcADjSBHdqiE0QqKkOkbmrRx/l7z5QEX1I5PHYgafLDUi6NFWpKhEZCvTuQJATnZIcAFssMHuRxxzqaW2hPJa8aj0268PNafDNNR22OA1MPiPxuRRhiO+WAAJ+frob8XPLcY3Ep8MMsrKvIQ8jaT7ZGftqjd6T8mtgd546qCV1MKQuWbcVBZlx8yB9froRRVNQJpaaGKaaePBmQrt5JAwT8sgaBpDtVCS+Mkt366/wBTtTVaSV8tQk28ucHcpUL9zolcq5Xi2jYz5xkY7/XSdZqWGhgleMSr4x3uJmLOw9st2+o1KzUc2KqCOBmQMviBtwPuuR8wP208RsJGuvgvNzuJe4t1HPq1LU1FXV00kdDVRU9SWGJZ13AD1x88ds6rV9Q8VGDPOGZQqyPGP80/QcD6aE0EngVM8iKiCVh4oZssxPYYzn11zBUrRPU/mJjmeVwVEEQjWPHY55LcarY3L5nml52lhAIoeGp+u3iaQtamKScwVNTLTRRs0glYg+bny7e5/wCNG7ncJ9sKinjkhqQU3xqPIuBksXIUDH30FrK2IzCpgpiVQkNIVHL+hyR3wMjsff5yW2tjrbfOlU7NAuXjQ5IK55Lent2J1xwzEBxs/b6K3Bgxf3ZdB8z5XfpSrX2itdFSypFXRTSRq2HBIy3AAII5xxxx66Uqiapnr44rU8xVkWNgpZPMuc7z2555+nbTFRWqCtqJmEUxpNwxKxChsDseM9/7aipLzUdNxNSQW+OenciSSSplYNjnGAexPy76ZQzU0UOaA4Mj+wOt3LY78detvFI1RBWXCrkkdZ5jH5mZ2yQoznzfbVW4UFMI6epgkyjBfLnAABOR76sXnqismr33xxrHJFtkgZCFAzkd+e/m/bQh6hVCplG8MbgS36gf/OnZdi1PIDg7tWWa0QKjvZpKxJo96TQtvRiQwwOcMDkEfbW1W+1UP4kdMfm9HTQWq90KkyxQyrHHPGGHn25wGwTgdwe/BB1m0vRFtuEE8tN1PStXxbSwqHWJZOOwHc9vTOpvw9vDdGXxoLnLELdUAq3mDqOPKwIyOeB+2pMU2488Orhw5+CldirBMBII15afhEOr/wAPwbzSSUNTWVJqnEIEwAKr2ySCfKPfTdbLZ0r0TbxNf4ILtcYVPw8cylxIfREVvtkkdu+O2v186loqO1w1EtRHmJ3jDRsCzR+h+hwP2Osu/Nx1tfknunko6ZD4UNLGzliTkAnvknGW547DSMI6XGtBILQN1LHi55m1I7ujUkaEqequd46zkqKqSjmYRqPGioaNRHTq3+2NRxnGM86prNDTWY+GKxz8TmLfhUQH9e4FQzZKj1wMa178Her6m336nioVRvjYpY5qGmRUUIiFgMMe5Yd85JP7N916HsnXlSlRdaRY5pcuphkMFS4JJ2MvI3D047Z1rmIMbSsjxlktDFhFEzwwSXJYZqaQ4ZZtjcJk4kBxkAkHkHHzzxp4mvFRT7ZK16CpuMsYQVlCQnj57eIBj+IuOWwD6nOuuuejqLoieiuFnr7jV2sUoiSWqUeLRzbhtjY5G+JhkDAwCSCDpMtFyEZNfWUtPPSg7DFVTFFAB5AI5yTwPpqGaPWqWrhcbmaDeo6tadYr3U0VEsNddrrSxVGRHLDSl1mIPPnLgKM9wPbRCe93OyW1ZMiSqjUqjgB/EBZTsO3JyfQZ4PGsxh6ijjqrhFb3qUtlQ/iQxswK8Y2o6g4yOQSPlps6aq4b0VRq+GnkORGaiTYuSO7N39gPTByflE+GjVKsz2e1Ivw8lo1HcIrrZIXqHqZKycECGWIRqAeOeT37AcaGT1E1ppfCjg8GnA2hAuFBIznA9dVqq+76JYYahC8ThGiMIyM8eViMjBHGOCAdD3rJZbfIroKmdQWLPG5259fb767CXR+7osnGxtfmc40buuCrC4O1RuBGJWBIAGM/L219udSJGWZzNsjYMRG+zd98caq0LRJM0VVTuVbaMg7GjPv9Pr30Ra3GSnqKdmQ+GVkeYclYs4yPl202fENYaesaF+V4ddL7V374yinqFolChSAAcjt3+o9ftjS1DWzV0c6IGIp1CNGG9OACB7+59dMtX05K0sfwtPO9vjVS7Zxk/UnGP6AaqUFpklq55LWaQXGQFEgpm3iEEHsc9/qfXSne0I3CgVrxSYZoFb/f5pf/AMSXOzvU01LNS/CxsVaNFBLsOD2wTjOc6XDcq+71FTG7NJLKCrCQYjCD+YgdiPl6knT/AHyw2Xpcm5dZVFNCkCkwWuKUneex3nuckHIX17kazr/HUt5t35d09R/lUU8u+rupO2RlJ/Qu0DbEPRR7DPrm5jnuFt2CrEkbSQG24+vXioqe23gPP8LHJIYNpEqNl1BHGG74I4H7a+19pNvuEcNbGWqoywmiDDybSRuLdiOD+2rMt0r7LTuIK+lmjSUPTz0r7miI52N2IHOcYxzoRVVRqJJRWeNV3FgpCxNtijjUd2OCWJPPoPno2h51OirMEYZm3+yAq9PUToKyaGmpXBVmlB3MO+BjnGfX+upZaVWttRDBUx1aFlMOxTuU5zj35x2Oh1YIGRFqphEGkAD87UB9cAE/tpy6e/Cm+1qRXG03GjqLdVR74qqKZlLc8Y3L5SCMc+2jcY42guNdc14p0oOgOg22/wBVWpeC2WiyTVNN47SI0yB8hWYPtUH5Dzfvpj/Db8VbnSXacLQ26SnQqiq8KrJEoJ3MGAzxjscj++l3rW3X+hulKL1Q1FPJC6sR4BaEktnykeXaSd3B7tjQawVnTisPzyonp4pZisjBN7MM8lmXDAHntnRQQRuYXyAuJ5Jb9D3dVp1XdLLN1Ddep0WVIq3mCopk/giYAk7ouCwLdyD3yRnRGvu91pqWO43OmaP4vbPDVREurAbWSbdgcAkK2ecNpLq7NFeK82Gy1UtR04U+NZ0Q74YeNwGeeWGPfBOnv8OrkOo+m6rpK61D7KWXw6fxVLKEcYChvRsqcD58Z7aP+JG8NkA12+G2qsw8ropGyMNEajzV6+3lerLNDNcbdU0yMngTpjG0kgq6EnDKDgg6TZegUt0EU0i011t7qSJKGZoqndkk7o2OCy88AEf3092e20strbpWtMxFNK0LTj/NgT+U49fkp41d6Xr5KDpyTpurjaW6UM8jpIiBfiIeEJznLcds+YYXQOjN2XaAUqhiw2cyxsAaf+dx+fxzWKS2kQVsbxzmekJG7jY6fIqexPbjI576ZqapWKRonpZKd9pjmQjJK8EDDcqc9yO40Q6t6fovzSKrgkKU9SiRuD3jk5G9x7H++dcVYmmhpKCr3G40brF4gB88Rxhc+vpg/PUEsjWuonrmqhjYz7goct6RSeJRSDwYZJJZI1eJpG2SeGAQxC9iuQwyPb664obhKORUmlZDl0UtvUe//gnVuKjtMaMXl8NqlCjwuxQIm7gb8k7j3IAHbGidjqLFbq1q1pYpqWhImiUHPiuBkNJnnAyAq9yfTSTiI5O4B8lE9zpnZW9dear9V1d4pYIJ6lJth4Bq5B4uMHP8MEn7d8DSLJ1LT2m+lTbqmuocAy/EyGnH3Vc4Uc9xnOqnUN5p+m6y5Xquqamv6juwkkKzHaaKJvRcE4OMAduD6eud0F8luVFeo6OKoarrWRIUKF3cEksePoM9/TTmezmEE1Y59ckqeAN9068t1p/UHUF5rEa4UN3D2iSUI8YkCyRDsispHY9hxg6AydY2OzRGZa1jVsf4kdvTw55Mj+Z8+Ud+39NJ9DYKx5loauWWhlmAQu7BtjA8Z5wO3rpwn6ao7eI0rXjroEUbJP07cEDz45wcZ7+/GmtghiI+w3/K7hYpCcwG3FK986ptfXV2ohVU8Nnp6VNkcsUe4sM9pHOWcnnk9s8aYornaElCUFLU3Ftu1XidoYVPbny5P0H76Kiht9fKlPQw0ZlLqqGFASwI42FgCct5e2gt6guHTN0iWvhlsk+CzLPA+CueyDux7djjTu0bJTQKrYFbTIuwdZkHe5ftT10FPBb3WupEXxpRKjAMfCbaT69yVyMZ9s6FVVykNB4cKtt3jfKxP8VscDHyHp+2iRrqi9eVJiKsASU8NRGQamTOCFzxnA9fbUXWHTr9OUtBJcZma4VR3FIiCkeO+SB5jltGw7BydiMRGx2Rp3Gn7WeW2Ke6EQBw0JyxDN/l416V/wDhzvLQUt5tEitWW22t4xMR3GmDfqOO5TOc4BwcnXny3x00t2kVKtYAzArjADr7fUaLs6dD9SWi42Wuniq1y7SI2Rs3fLuCM5GixLe2Bi2J1HmvHlwcNV6+6qpOnuoU8C6QR1NLLtVDG45D+XCsD+k8fcawG8fg9ZLP1VcbdS1tRXUcaAA1ChXiYjIAZeGGPXA7EEepY664Gijhramgq6JapfFSeDz01Qp5yB/L75HGu7ddIDbLtVVUBeWmi+KWRDlo9rYH1BUnPyOseCd+HeGjY6KZshs0s4uFmvPSl4pIoKuWUTsrUs6uQxAx/DbHovqOxBzrYaLohLjZ47pJVfD1dXKIWhipwpaXG4ZbPOAc444+us/fqGQ1FR46FVqqZvhcp5nlzg8+nA7D357aZbTdqqWhkM3jilVzUPUB0jiRsYJDseODjtk608TipAAAa8kZxBdoFsVgs/StBTNQNTwVNYwAmqJ5AJJPUsSCMAE8AaGfiPU9H2Rqa3w2jx7uB4kfwrmEqG53M2Du7dsZPvrL+o+tUo7ZGbRfBJPIMOweTMKgZ7lVAY9uNZqeuapZZ7nc5jXTpg4eVnLH03Mc59sakj7QnOSfK6VEJcB3tFonUNxqJ6GNo4HE07rHHLKdqspOfMx4AydL6Xq7U11mp4aKnu9bQQNJG9FIZvBABB8TBweCee44PppNv3VU91aKOouawySlRJbqTOxB7n0BAzxqW7dXVEE9uq+lFmtyUTNDDOFCvUPjzFscYPsfTXzMPI4gvGpvnQ68F1x1pGq/qOnuIUV92hhXb4Uk8VMXM7k5ZcEenb7cat0VTaLVQ1RFyqo6aXgVsgO5pD/IVPPufkPXWb0FdJBKiXa1SV8RJyzSHO4+i+2i946WpryYWstVXTOV2yUksTM8RIGVUrkEDkZ7nnTv4zGENsgeFV156KnCZgbCVJqV71f5I6arFerYCsqlQBnnOewH31rPTk1D09QwGhgb4mVAJd0Sklsny5J5GOc8d+2kO09PXvpKqqJ5KKRqedPDEgGCCDngH+v/AI070NbQ1cbkvBCu0MVqk2gsPTce2qMTID3QbCNgeZw1xrXc7fFEauspaiGcupiqUYGN40DANkYBXuR6H19NfLX0le+qK1KdVkpaQsGeVoyoz/tQnn+3vov01TQU9SlatlrBKASngzpJChI/WpPmP3OtLtF2C0MtTda14vEjMoEilEhjX+VU7575zySTpcYB1AWjinSwa2CDxBB+m3xAWD3nperts1bFT1cVY48RZl25VkVvMAxyMnGcr7aY+m+rn6ks0vT98hgfw4xEiMMHYBgOC3ZgABkcng6tN+JV1ts8pNLus8odqFBAIW2A8EgDj07++ki7dYxXzFXDt8WNsv8A/bcA+h9/b112aCSTuuZXIg39ljTYp7m07fmjlBbhQXeOWpq0qjCjLAFRUnG5t38THLcevuT7aBdeXL/Ed/VFffFRqIYljG7e2MuRjvzxn5aaKrrPpytt4mit9HAZ4CJ5B55C44EeWyVHPbuT8saXrJ1Bbej08sYqbscpIyEhVPHlz349h++kQSPeS4tOYUPz14pcczjJnOpT5VdCW6enNN8PFGjjCyQkMqHHG5COx5GR21jnVHTFP07cYlHxStTud6TuHA3eoI7qfQ+nrp8b8ZqaeWNGtMk1C5xJhwGx8v8AsdWOquqOiaygCQTVVZNKhUUqU5G0n3ZwMfbVDXzMeC5pIUIzAUCkTpLr+To6uqY7lHLUWSYbZKWOXDoP/wAkecgN/Rv66frr1HYoukqits9TPV/m0LU8AaLY8ak4dpBnjjjjIJ1j3UNBbo6Knq6CvqZDUKRFTyxA5CnzbmzxjPbGrNpSqk6ctU9IWRKZ6yB8njlFdc/cEjXZ8JDM5s22vldA/cJ4aHDxTXV31rDaaSWppI6l40kaMSOxWMOcc47Zx7/tpQa+3y+xVNVM5qaanILRKcRxA/6UHHYd+TopLW11tr3qXt9TPAY1ggkdz4cvvyAcknPH9Naf0qbZcaGmPhSWxpyAu+liDAgcPuABC84GedObExnfI1Py8uXwVMUAABWP0guVxtU1VTrNUIjbZUQ5KKOxx3YfP0xriPpW7XCknqiPCEDBTAykOR3JVQOSOM622o6YqLjJXtaaiiW5wyLKYzSPE8iDuGLLgk84YHj551E3UsFITF1DLV2uopv8sRSmqTjtt4JHf0b09NdY5v8Azunl0TTlJWV0zUNrtk8W0SVtQoRZWGAnOcIoPJ+ueSdDp7tTUMD0k77kikaZYwpZpHZQMD/SAe+ceuNMf4hV1rqKb8worgGuckuA4pXiaSH/ANTdyOMnj21lck4OFjjUue7nOD+/J12KHNqU57o6toTjeLv8fYKWtjxHJTHwJwncKRlee/PIyBoRQdWXS3pHHT74accjY5U/XGqNnEaVXh1NR4cE/lkY8gjPt9uCdemej+mOnK2y05tIippWBD/G7fEm4HnR8bT9CfcaKVvYsNNzKdsjm+6Vlc/4vVV/oKWhueJVjbcxwvJ+SnAz7986uteZakAbUNIJRG0lQPEaQ4ztCr2BAPOf21qc/wCEdmvwaWeigkhcjwZPDYCRV/zG3r/Y+3B0jnou2VFZcaaCmaG0IRFD8OGXbuBDyBj68YOsyObCze4KI3HJE9z56buSpKaroaWtoDbIZqegqIhJC7oAysAcqVBIIz88jPcjTDcOpiKap+PsNY8ZQPHjcg255YDnI47jI50h3roW8UkVOKG4VElJRxkUwqDsKjdnG4DB5PqNEemvxhuViKWa+J4axZRPFjyGB74xxz7jGi7JzbkiN+CqGF7Ku2BHwVysoK3qIRVVTUSRGKPYoByxj7gbfTGTkn5an656otVBR0tvtVpoX2ARr8WowyD2UYJPuWI+mv116rtd6po6evoEUeJtiqIWZBNg5CsQeVX/APmlCq6YpjR1ddQXWnlidygSQtmE55DggngZA9/TRCUSuDprbWw4eo+6z5WEHQ2ENpLd49NPWLDH4byANGvADjJ/4GppqaK1GCtrYWeWTeCJuEDHk4AGSec/c6omsit7rTUlTOXhbImB2GSTHZfYfvx9camrbnc7/CkFxmaUQnxEDIqlzjGMr7/PVOuYEnT5qcNN91J7vPSyBoWGT3UjIP21PDfYzURLWQ7SxH8RThV59vbUI+JUllWONmJEanzOf+M66pLXNNMEnTxpGOSWGUQ++Rq2g7dcLMv/AKK50/ST1k0lFVusReVmppGGVWY5G059D7/TTl0rco7Z0h1BNUcyRTnbvUZaQhkLEfdv6aAT2GsL09LvRKiA7o5Fyyynuo3DjIxjnHBGr9XcaaKljae3l6itAlNM2QjSZJJPyzyRrNxVvpo4kbeB19QmNkbwX7pjqw2S3RSzRTQW6MHxWedleoc87Y1UjK+uTx99avHfYJbLS3S4Ulc9pq0zTmnr3nMi85yu7IIIxtP9tYXWTUlbU/F3Oqkqqgj9EZ2qvsM+gHsO2h9ZdKuiRDb1kpkgcMstO5G0+4IOST7n9tVAPeQR+k0l1aGrXoSwXW3XGeUfll6pk3KNlczGJnH8qqq9z3x3PGmOWopb1E8dZQmtttMceSViIuOSYo8Opz7g/bSF0J+McU9FUWbq6kPjybJGqVPhZAxiVSBgvwDxjONOnUfUPRV6u6Tx3+ipLiuD8RFIyhn4wcgAYI7qT9NQHtGP/sb6Wpy5zn/2C1HR9P8ARHV1E9ru9EUVJttO9PWFWUn/AEEjAPPIPHbOvP8A+Iv4fVPQ3UctGEqvy+Xc9LLUoFd0BwQccEj5cHg+utXuvV9Sl9hpL7Y1amDqI6+iq3UyD+VsgYYEHsdF+sOpv8V9JvYTHinVRseU5eN1XynB/S2eMjgg401mIEDw8G2nqwie9jaDfRYfZobUlDKtfDNJUT53suAFBxjH09/npsp6a82yzUa0NzY0UkmBC0u5G+TAgAc+3rnS3XWJ7RFVwVaqswVVikDllDcFgGHBwDz7c6K0DXS2UU9NIIzSw8qyEMJyT2UDJ5HOTgcasdi2EZgf35eq+7RgWydN9dQUPTUFvlaZPAqd09NKNwUEgEgg5I7jHbDH6adA1jr4IlqkMaKxaNoJV2KP5Rk8kYPY6842qeWop5qujpw8iKscztnhfQ+uSOT9OfTRqK61ZkSGlf4maRQQI180fz4PGMcE4z315vH4UzTZ4LaePn167omYhzHB0Zo8FovU1DZq14YnmrKiOHBIjlIkqEyMpgdm54+h0r9RdKV9XJJVVyUdttqcxmfZJPNIf0qFTPmzgcj99R0LmmmqLj1NO8MbAyCKaYpJVH2XAJ+pOAM6jeZb7fJaHpWOoaAgTRJNMWZBjnJH8y4I4Azwcc6vwuFdE4MmeXO+Q/aqLZZWmV7rQGj6brLfez09fYPDhudN49IxPfIwyjPqGHb/AL6pDpdenqGGqkuTVldO5hqre0TKQwbHf17Agj35GrnVtl6wt0a1VzgMtFZ5RKtRGWUwk/6d/mOeCR++mPpL8Srf1XXolwpIrNd5QAlSufAqZB3BB/S5GMEZ+fprRliLL0tv3TG1LGG3qPouehenLPdGngvPTcK1NSgYPOjCoP8A6Bnge5U+3ppX686FhtN6nisAlFNEAJaeSQsytt5OSc/b0I1qHUHWtclDLYLPDCldJ/8AU1QQvUbQCWyTwp+gHHrrMbFW1EVbBUmTx0Deb/chHI/fkaogj7tkqVzcpqkodFWqnu/xM1Y9RPMrCGGCHG5s8nn9h9jzp6boVKZY2jpxFUNIqKgk34Ldssf/AGdKVnqxaoqnwXUVE8vJTy7RjnHt20803V0FvsULVjGMJMJGIG55Np3KFB7nOO/pqaSQG9TqoJg50hCilah6YFRBepNiwzorbFJZgRlRx3OdZUK6sra+YR0yVDfxHjily7KpY5CrkZIx2+Wj/Vl5qfxCrmng8KlR8mOKWQKXdRgsze+08Ae50V6W6Yt9bZL/AFVVE4lOVo6iQTKkEuVIZGUEM7HgK2MHv3yFWzDtJdqb9OCdDFkFlUKGzD8sSnqraplEZmiaRQGYEDB4PIz2OoKqpprQVelh2yoB+kgZHsfn9dUa2suFsrnSmE0RwzNFPlWRhyy4PY8k4HvofJd55YHa6xSzKH2rMpGQe4B9+NOZnJvcIpYwXW0/BO3T1Vb+rfGpaqlijMSjarjcCGPcFcMOfbI7caJXPpZ08JKqid4W2rHNAxYL5seg7jGMt6E6Renrl+U10lVTHkx5TcOQSQQcEcjjTpTfiDXG4pJDXRQjaGdUJIlkA8x+RPtqeeSRryA2x6I2TANyuCdLR0hXUtqoD8ZFJQy/xaWldGLJESchXPfGOe454zrrrawzyUE9ZRU02+miLTEEOY+MnO3BwR64xoDN1+axllNRPSSqihpKFtpYYOWweB3GQO/fjGivTlbXSPHXWi/U8swUt8NVMF3jGfOGJX05zjWS2PEZjJmArWiPqfL5oGsbI7Q0mFrFTvcYqerpVpkeEyGpnp2ljiwox5gGILdvbJ+mg3/ytlEgMTyomFWJVjaod489kQgEEEnJGOScZGtktVwqrxbKeokp5Z6tlZ6iBKhHWoA4UqoGUAUcHOePXQS819wsN0hprl8EtYdrRulR40ngFcFchsmQf6Pf341hNxU7HFjdxvrY69UD42gklY1eugmtEUcluMUPxCiPwmcOzkcNh8ADzDlcZHvp36J6gtfRVjit0tfbYQsZllaohdp3kY5JOz39Mg+mrNT0u95u808LmnoZXWONoym+YZ7SjABLDjyDIxkjHcGlqg6a+KNBSR71leI1zslQro5/mYcMFwu1gAVySdbmB9qMYwiTvOPW/wDpTo2tYLG6Z/xB6asnVv5cZ7jV/DhPEWOCLYZCy8sWyNo7DP8AQnVbpWx1XRTzfltktYp54h41dNUvNMvPOHZl2+/C6G0VRWUN/FPUXeK7TTuWNLLHjCbRgrIucnOQRqeqvMd/iSm6lpKiisctR4dOKGQhYjEMv4qgF39PMQAD21rx4sHDh+YHy3rwBon78E8OA1Ks3vqePryZ+lhU2yitscg3CR90tTIO43kDHII8oHHfvrJbjZo+kr5WWi5hGsN1T4iHDg7QM4YHJKN6c4I40zS1UE13is/TngwytIZJa2sAUOgBJUEgkgjjdjXN6mivNvntV0j/ACutqpii1EikrL4fbemCyZBxvHlOBnGdNfjBG9rWjukA0dx410UovN2ULstw+EnK1Mcz1G4/9Wy7lrFI/UWz+oKMEHvqK6UcENU4oKbHn/jSKcBpMZ2gf7RxkeudUOnrYtNNXfFgU9taZTFAFJWHDckf6cYHr66caeLELVC+HHQykrJJEV3OATkgHn3+50iT2gIXU0dfrXTmmSvLxfFYvK8qKalYgIuytxnPvjVMtXV9VG0jSTyD+UjdtB9Mf8DTHPZZ4BKHhL08ZyvhjcDnvkdxrkRmz00popZoxPgy+LEp2YOQUbuD35HI1T2o2G6QQeCI9LUaLvgmhkeWQPFBIkJGX/0biMbueR6e+n+qWprFhttc7pTOE8UIPBh8QADfgDGT7gcY+uke11z1NrrqaFZajcQ6uZSpEoIIOPX3z3zpisnVVwqqNbbcGaqmaRCJ5Y2Zo9pHBKkDHudvOsjFxve4vbw9fNcOjcwKaE6Ks1zmJqrnJWiSnkp4I1YU4EwfHMj8MoIwT641mRsFtoa2ZJLdPNTU0jszy1IKvgkNwFzjaPQ49c6cnkkNyhgo7pJKiSD/AKV5VNNTxHO9/N3J9OPU666Uv9tgNxvNzaFpKIu0dNUbGjKuCmIwACSoOcE4OR2wDqWB80bHEEu8Nvx6/VK1LrpLQ/D+vppYKyaiWV56dahKOqDqtPEThQzn5cjGQQNd2/oWK4XWukBomQxSQRokxLR7F3CQehBGPnwT76dq3qSihkWnp4IqqwvJHG94qYXjWWNVJACLnGCSDwfbtqTqGst8PwNGvwVRS1MSzJ8MiqsKBCib27e45GSCPbXDjMTmDXAiwev1vzXxBOyQ7jZqlukKa4mgmmt8Xh0sd28ZEWFiTmF4weQR2LYxkYyNPvRPQXTl8prXCXq7fc6eF4aqOiq/EkrJEBdCFCnblQeCCDj076UqpIenqmC4zCmutoqZIv4DKvCqMlWCkEncThiO37asUn4h3NLxRU01SLfaqd/EpXhJRqIEk8tEMscHbj2Omy9rLHUWnH9Vz5+o1QZddlqIuEfTUdBJ1XQzRXOrSOpeUKzTMoUgSmRjjnGCoPfOmPxbDXLFeZ7PTPbrcuYZWhEM53ZG7ZuAJ7eZjxnnI1ig68gtk15iSom2zsskc7gypIMZbyNyCzE4ycKPfU9o/EWsWAKauqprc53I0YzJuBHGTwMD5YOsuX2fM49pRHxOvw+SY1rictJ7uF3utwiirKKQRQiR4/EjoXSabamTkAZbAwAQcAZ1c6ettvuaNcVusdVUzyCSSfCU9TvVDiMQ5KyRBh+rg8e/Os2/xtWXST4wzVdLXRvLHBUwNwY2GMNkH35/vq9T10Qo6ephkppKlFKqJJPFYKGOWwOFc4GCR66+/hmNlEUfh11quA2Qmm50tsraRLrTSfEXdolzFCBI9Q5PHhgYMSjdyzYHpnjQ25VNwub0dPWGuSlWOSqnlqoPEmllUBAok/VgcYVsgd/bSdZOqIpuopKiGja2M4YK1E/hxyKPMFkzkHB7YwM+mrFy6mquoo6alr2q1iod9dEsrqoqNzEcLt5bgcE9h886pGFfGQOA4nhpw8k7O4+8msmhgtX5ZBYpNoyXuVQyyxQhzkFXUbsj1Ge45z21+rUpqe20lrvGyeOKNwGSo8VYyB/LtUlgVwNuSeScDST/AIsnktstAJKn4eUhBC0mIox3Lbcct7E9sautdaajo6SKWomqUhDKoaIAIewbg53AeoB0X8Z4Nm7vx9bXD4LqquMKzCornnaljjCLb4D4aIhXhfN2IOD65B5ydAam8OhiSjKRszlXjjC4Xtnzeo/86q1s0dxuwhjm8aPw+7IW4B/0n1/51DasVl3MGAYF8uwccD0/fV8UABzO669V1gINgr//2Q==" alt="Exodex" style="width:56px;height:56px;border-radius:14px;object-fit:cover;box-shadow:0 6px 16px rgba(0,0,0,.35)"><div><b style="font-size:1.15rem">Exodex</b><div style="font-size:.82rem;opacity:.75">Akvaryum · Teraryum · Vivaryum · Formikaryum</div></div></div>`+
  select('lang','Dil / Language / Sprache',['Türkçe','English','Deutsch'],langNames[l]||'Türkçe')+
  field('name','Adın veya kullanıcı adın',state.profile||'','text','placeholder="Örn. Kartal" maxlength="65"')+
  field('email','E-posta (isteğe bağlı)',state.email||'','email','placeholder="ornek@gmail.com"')+
  `<div style="margin:10px 0">${action('googleAuth','Google ile devam et','Globe')}${action('guestAuth','Misafir olarak devam et','User','secondary')}</div>`+
  note('Çevrimdışı sürümde hesabın bu cihazda saklanır. Gerçek Google bulut senkronizasyonu ve girişi canlı yayında (Firebase Auth) aktif edilir.'),
  v=>{
   state.lang={'Türkçe':'tr','English':'en','Deutsch':'de'}[v.lang]||'tr';
   if(v.name?.trim())state.profile=v.name.trim();
   if(v.email?.trim())state.email=v.email.trim();
   state.onboarded=true;applyLang();
  },'Kaydol ve başla');
}
pages.profile=()=>setPage('Profil',block(`<div class="hstack">${pic(state.avatar||'cube','round')}<span><b>${esc(state.profile||'Yerel profil')}</b>${desc((state.email?state.email+' · ':'')+state.spaces.length+' yaşam alanı · '+state.logs.length+' kayıt')}</span>${icon('editProfile','Pencil','Profili düzenle')}</div>`)+stack(row('authModal','Hesap / Giriş (Google · E-posta)','User',state.email||'Yerel hesap')+row('langPick','Dil / Language','Globe',langNames[state.lang||'tr']||'Türkçe')+row('favorites','Favorilerim','Star')+row('go:discover','Paylaşıma ayırdıklarım','Eye')+row('go:diary','Günlüklerim','NotebookPen')+row('customQuick','Hızlı işlemler','Settings')+row('toggleNudges','Nazik bakım uyarıları','Bell',state.nudgesOff?'Kapalı · Açmak için dokun':'Açık · Kapatmak için dokun'))+
 title('Verilerim')+stack(row('backup','Yedek indir','Download',state.lastBackup?'Son yedek · '+timeString(state.lastBackup):'Henüz yedek alınmadı')+row('restore','Yedekten yükle','Upload'))+desc('0.50.0 · Çevrim dışı deneme. Verilerin bu cihazda saklanır. Uygulamayı silmeden veya güncellemeden önce yedek al. Görseller temsilidir.'),4,icon('settings','Menu','Ayarlar'),'',true);
Object.assign(handlers,{
 authModal(){showAuthModal()},
 googleAuth(){
  state.profile=state.profile||'Google Kullanıcısı';
  state.email=state.email||'google-hesabi@gmail.com';
  state.onboarded=true;persist();modal.close();applyLang();
  toast('Google profili (yerel önizleme) ile giriş yapıldı!');render();
 },
 guestAuth(){state.onboarded=true;persist();modal.close();applyLang();toast('Misafir olarak devam ediliyor.');render();},
 langPick(){
  dialog('Dil Seçimi / Language',select('lang','Uygulama dili',['Türkçe','English','Deutsch'],langNames[state.lang||'tr']||'Türkçe'),v=>{
   state.lang={'Türkçe':'tr','English':'en','Deutsch':'de'}[v.lang]||'tr';
   applyLang();toast('Dil güncellendi: '+v.lang);
  },'Uygula');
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
 dismissNudge(k){state.dismissedNudges=state.dismissedNudges||{};state.dismissedNudges[k]=new Date().toISOString();persist();toast('Hatırlatma 7 günlüğüne geçildi');render();},
 toggleNudges(){state.nudgesOff=!state.nudgesOff;persist();if(!state.nudgesOff&&typeof Notification!=='undefined'&&Notification.permission==='default'){try{Notification.requestPermission()}catch{}}toast(state.nudgesOff?'Nazik bakım bildirimleri kapatıldı':'Nazik bakım bildirimleri açıldı');render();},
 issue(i){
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
 editProfile(){dialog('Profili düzenle',field('name','Görünen ad',state.profile,'text','maxlength="65"')+photoField,(v,image)=>{state.profile=v.name;state.avatar=image||state.avatar||''})},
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
async function start(){
 const original=await load();
 state=original?checkData(original,catalog):initialData();
 focusId=state.spaces[0]?.id;render();applyLang();window.appReady();go('fresh23');
 if(!state.onboarded)setTimeout(showAuthModal,350);
}
start().catch(()=>{main.innerHTML=note('Kayıtlar açılamadı. Veriler değiştirilmedi. Yedek için aynı tarayıcıyı kullan.',true)});
