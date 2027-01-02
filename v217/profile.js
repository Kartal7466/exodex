'use strict';
// Wide banners are separate from the original plates used for species identification.
function cover217(k,cl=''){
 return '<img loading="lazy" decoding="async" class="'+esc(cl)+'" alt="" src="./v217/'+esc(k)+'.webp">';
}
function art217(key,cl=''){
 const k=display23.get(key)||key, r=reefKeys202.get(k);
 const small=state?.economy217&&['pic24','wholeFish','bpic24','bubble217','square217'].includes(cl);
 if(!small&&r?.tile!=null){
  const scale=r.single209?100:200;
  return '<span class="crop217 '+cl+'"><img loading="lazy" decoding="async" alt="" data-sheet217="'+esc(k)+'" src="'+esc(sheet202(r))+'" style="width:'+scale+'%!important;height:'+scale+'%!important;left:'+(scale===100?0:-100*(r.tile%2))+'%;top:'+(scale===100?0:-100*((r.tile>>1)%2))+'%"></span>'
 }
 if(!small&&(r||Number.isInteger(art203[k])))return '<img loading="lazy" decoding="async" class="'+cl+'" alt="" data-hd203="'+esc(k)+'" src="'+esc(exMedia203.preview(k))+'">';
 if(k==='bee15')return rawPic(k,'').replace('class=""','class="'+cl+'"');
 if(pictures[k]||PIC_INDEX[k])return '<img loading="lazy" decoding="async" class="'+cl+'" alt="" data-pk="'+esc(k)+'" src="'+esc(exMedia203.preview(k))+'">';
 return rawPic(k,'').replace('class=""','class="'+cl+'"')
}
function group217(b){return art217(b.members?.[0]?.x.pic||b.pic,'bubble217')}
function guide217(k){
 const id={leaf:'ex_brown',bloody:'bloody',anubias:'anubias',messor:'messor',crest:'crest'}[k];
 if(id&&item(id))return art217(item(id).pic,'hero guide217');
 if(k==='step')return pic('dry','hero');
 if(k==='stone')k='wood';
 if(k==='clown')return cover217('clown','hero');
 return pic(k,'hero')
}
function installProfile217(){
 const T=(...a)=>say28(...a);
 const themes=['light','dark','oled','blue'];
 const covers=['hab3','fish','treefrog','hab0','leopard','shrimp'];
 const address='https://kartal7466.github.io/exodex/dene.html';
 const jpeg=s=>typeof s==='string'&&s.startsWith('data:image/jpeg;base64,')&&s.length<2300000;
 const name=()=>state.profile||T('Misafir','Guest','Gast');
 const profilePhoto=()=>jpeg(state.avatar)?pic(state.avatar):'<img src="./v216/frog-192.png" alt="">';
 const banner=()=>jpeg(state.coverPhoto217)?pic(state.coverPhoto217):cover217(covers.includes(state.cover217)?state.cover217:covers[0]);
 let selected=0,shown=18;
 const galleryTabs=()=>[T('Alanlar','Habitats','Habitate'),T('Canlılar','Species','Arten'),T('Favoriler','Favorites','Favoriten'),T('Günlük','Journal','Tagebuch')];
 const settingsBtn=()=>icon('settings','Settings',T('Ayarlar','Settings','Einstellungen'));
 document.addEventListener('error',ev=>{
  const im=ev.target,k=im?.dataset?.sheet217;
  if(!k||!im.parentElement?.classList.contains('crop217'))return;
  const box=im.parentElement;
  im.removeAttribute('data-sheet217');im.removeAttribute('style');
  im.className=box.className.replace('crop217','').trim();box.replaceWith(im);
  exMedia203.bind(im,k,false)
 },true);
 function preferences(){
  document.documentElement.classList.toggle('still217',!!state?.still217)
 }
 const prevLang=applyLang;
 applyLang=function(){prevLang();preferences()};
 function empty(iconName,msg,op,cta){
  return '<div class="empty217">'+svg(iconName)+'<p>'+esc(msg)+'</p>'+action(op,cta,'','secondary')+'</div>'
 }
 function gallery(data){
  if(!data.length)return [
   ()=>empty('Tank24',T('İlk yaşam alanını oluştur.','Create your first habitat.','Erstelle dein erstes Habitat.'),'root:2',T('Alan ekle','Add habitat','Habitat anlegen')),
   ()=>empty('Fish',T('Yaşam alanlarına eklediğin türler burada görünür.','Species added to habitats appear here.','Hier erscheinen die Arten deiner Habitate.'),'root:0',T('Yaşam alanlarım','My habitats','Meine Habitate')),
   ()=>empty('Bookmark',T('Ansiklopedide kaydettiğin türleri burada bulabilirsin.','Find your saved species here.','Hier findest du deine gespeicherten Arten.'),'root:1',T('Ansiklopediye git','Open encyclopedia','Zum Lexikon')),
   ()=>empty('NotebookPen',T('İlk gözlemini fotoğrafla veya kısa bir notla kaydet.','Add a photo or note about your first observation.','Halte deine erste Beobachtung mit Foto oder Notiz fest.'),state.spaces.length?'record:Gözlem':'root:2',state.spaces.length?T('Gözlem ekle','New observation','Beobachtung'):T('Alan ekle','Add habitat','Habitat anlegen'))
  ][selected]();
  const content=data.slice(0,shown).map(x=>{
   if(selected===0)return button('space:'+x.id,aliasPic24(x)+'<span><strong translate="no">'+esc(x.name)+'</strong>'+esc([trUI(habitats[x.type]||''),dimensions(x)].filter(Boolean).join(' · '))+'</span>'+svg('ChevronRight'),'habitat217',x.name);
   if(selected===3)return button('entry217:'+x.id,(x.photo?pic(x.photo):svg('NotebookPen'))+'<span><b translate="no">'+esc(x.title)+'</b>'+desc((state.spaces.find(t=>t.id===x.space)?.name||'')+' · '+timeString(x.date))+'</span>','journal217');
   return button('card:'+x.id,art217(x.pic,'square217')+'<span class="caption217">'+esc(trName28(x))+'</span>','spec217',x.name)
  }).join('');
  return '<div class="gallery217 g'+selected+'">'+content+'</div>'+(data.length>shown?action('more217',T('Daha fazla göster','Load more','Mehr laden'),'ChevronDown','secondary'):'')
 }
 pages.profile=()=>{
  const ids=[...new Set(state.spaces.flatMap(t=>t.stock.filter(s=>s.count!==0).map(s=>alias24(s.id))))];
  const lists=[state.spaces,ids.map(item).filter(Boolean),state.favorites.map(item).filter(Boolean),[...state.logs].sort((a,b)=>b.date.localeCompare(a.date))];
  const labels=galleryTabs();
  const count=labels.slice(0,3).map((l,i)=>button('tab217:'+i,'<b>'+lists[i].length+'</b>'+esc(l),'count217')).join('');
  const bar=labels.map((l,i)=>'<button type="button" data-do="tab217:'+i+'" aria-pressed="'+(selected===i)+'">'+svg(['Tank24','Fish','Bookmark','NotebookPen'][i])+'<span>'+esc(l)+'</span></button>').join('');
  const bio=typeof state.bio217==='string'?state.bio217.slice(0,160):'';
  const user=state.username?'@'+String(state.username).slice(0,32):'';
  const local=T('Bu cihazda','On this device','Auf diesem Gerät');
  const body='<div class="profile217">'+button('cover217',banner()+'<span>'+svg('Camera')+'</span>','banner217',T('Kapağı değiştir','Change cover','Titelbild ändern'))+
   '<div class="stats217">'+button('editProfile',profilePhoto()+'<span>'+svg('Pencil')+'</span>','avatar217',T('Profili düzenle','Edit profile','Profil bearbeiten'))+count+'</div>'+
   '<div class="bio217"><b translate="no">'+esc(name())+'</b><div>'+(user?'<span translate="no">'+esc(user)+'</span> · ':'')+svg('Lock')+esc(local)+'</div>'+(bio?'<p translate="no">'+esc(bio)+'</p>':'')+'</div>'+
   '<div class="buttons217">'+action('editProfile',T('Profili düzenle','Edit profile','Profil bearbeiten'),'Pencil','primary')+action('record:Gözlem',T('Yeni gözlem','Observation','Beobachtung'),'Plus','secondary')+'</div>'+
   '<div class="tabs217">'+bar+'</div>'+gallery(lists[selected])+
   '<div class="foot217">'+button('showIntro216','Exodex 2.17 · '+esc(T('Açılış ekranını göster','Show launch screen','Startbildschirm anzeigen')))+'</div></div>';
  setPage(T('Profil','Profile','Profil'),body,4,icon('invite217','Share2',T('Test bağlantısı','Test link','Testlink'))+settingsBtn(),'',true)
 };
 handlers.tab217=i=>{selected=+i;shown=18;render(true)};
 handlers.more217=()=>{shown+=18;render(true)};
 handlers.entry217=id=>{
  const x=state.logs.find(v=>v.id===id);if(!x)return;
  dialog(x.title,(x.photo?pic(x.photo,'hero'):'')+desc(timeString(x.date))+'<p class="note217" translate="no">'+esc(x.note||'')+'</p>'+row('logMenu:'+id,T('Kayıt işlemleri','Entry options','Eintrag verwalten'),'Ellipsis'))
 };
 handlers.editProfile=handlers.authModal=()=>{
  dialog(T('Profili düzenle','Edit profile','Profil bearbeiten'),'<div class="edit217">'+profilePhoto()+desc(T('Profilin yalnızca bu tarayıcıda saklanır.','Your profile stays in this browser.','Dein Profil bleibt in diesem Browser.'))+'</div>'+
  field('name',T('Görünen ad','Display name','Anzeigename'),state.profile,'text','maxlength="65" autocomplete="off"')+
  field('username',T('Kullanıcı adı','Username','Benutzername'),state.username||'','text','maxlength="32" autocapitalize="off" autocomplete="off" placeholder="@akvaryum"')+
  '<label>'+T('Hakkımda','About me','Über mich')+'<textarea rows="3" name="bio" maxlength="160">'+esc(state.bio217||'')+'</textarea></label>'+
  photoField.replace('Fotoğraf ekle',T('Profil fotoğrafı','Profile photo','Profilbild'))+(state.avatar?toggle('remove',T('Varsayılan simgeyi kullan','Use default icon','Standardsymbol verwenden')):''),
  (v,image)=>{
   const handle=v.username.trim().replace(/^@+/,'');
   if(handle&&!/^[\p{L}\p{N}._-]{1,32}$/u.test(handle))throw Error(T('Yalnızca harf, rakam, nokta, tire ve alt çizgi kullan.','Use letters, digits, dots, hyphens and underscores.','Nur Buchstaben, Zahlen, Punkte und Striche verwenden.'));
   if(image&&!jpeg(image))throw Error(T('Daha küçük bir fotoğraf seç.','Choose a smaller photo.','Wähle ein kleineres Foto.'));
   state.profile=v.name.trim();state.username=handle;state.bio217=v.bio.trim();state.avatar=v.remove?'':image||state.avatar||'';
  })
 };
 handlers.cover217=()=>{
  const labels=[T('Paludaryum','Paludarium','Paludarium'),T('Rasboralar','Rasboras','Bärblinge'),T('Kurbağa','Frog','Frosch'),T('Akvaryum','Aquarium','Aquarium'),T('Geko','Gecko','Gecko'),T('Karides','Shrimp','Garnele')];
  dialog(T('Kapak görseli','Cover image','Titelbild'),'<div class="covers217">'+[...(jpeg(state.coverPhoto217)?['current']:[]),...covers].map((key,i)=>'<label><input type="radio" name="pick" value="'+key+'" aria-label="'+esc(key==='current'?T('Mevcut','Current','Aktuell'):labels[covers.indexOf(key)])+'" '+((state.coverPhoto217?'current':state.cover217||covers[0])===key?'checked':'')+'>'+(key==='current'?banner():cover217(key))+'</label>').join('')+'</div>'+photoField.replace('Fotoğraf ekle',T('Kendi kapağını yükle','Upload your own','Eigenes Foto hochladen')),
   (v,img)=>{
    if(img&&!jpeg(img))throw Error(T('Daha küçük bir fotoğraf seç.','Choose a smaller photo.','Wähle ein kleineres Foto.'));
    if(!img&&v.pick==='current')return;
    state.coverPhoto217=img||'';state.cover217=covers.includes(v.pick)?v.pick:covers[0]
   })
 };
 handlers.invite217=()=>{
  dialog(T('Exodex’i dene','Try Exodex','Exodex testen'),note(T('Bu bağlantı uygulamayı açar. Profilin, fotoğrafların ve kayıtların paylaşılmaz.','This link opens the app. Your profile, photos and records stay private.','Der Link öffnet die App. Dein Profil, deine Fotos und Einträge bleiben privat.'))+'<input readonly id="url217" aria-label="URL" value="'+address+'">'+action('copy217',T('Bağlantıyı kopyala','Copy link','Link kopieren'),'Copy'))
 };
 handlers.copy217=async()=>{
  const box=$('#url217');
  try{await navigator.clipboard.writeText(address);if(box.isConnected)box.nextElementSibling.textContent=T('Kopyalandı','Copied','Kopiert')}
  catch{if(box.isConnected){box.focus();box.select();box.nextElementSibling.textContent=T('Seçili adresi kopyala','Copy selected text','Markierten Text kopieren')}}
 };
 handlers.settings=()=>go('preferences217');
 handlers.pref217=k=>{
  if(!['still217','economy217','grid'].includes(k))return;
  state[k]=!state[k];preferences();persist();render(true)
 };
 handlers.theme217=k=>{if(themes.includes(k))handlers.setTheme(k)};
 pages.preferences217=()=>{
  const sw=(op,label,ic,on)=>'<button type="button" data-do="'+op+'" class="row toggle217" role="switch" aria-checked="'+!!on+'">'+svg(ic)+'<span>'+esc(label)+'</span><i></i></button>';
  const tone=[T('Krem','Cream','Creme'),T('Orman','Forest','Wald'),T('Siyah','Black','Schwarz'),T('Okyanus','Ocean','Ozean')];
  const palette=themes.map((k,i)=>'<button type="button" aria-pressed="'+(k===(state.theme||'light'))+'" data-do="theme217:'+k+'"><i class="color217 '+k+'">'+svg('Check')+'</i>'+esc(tone[i])+'</button>').join('');
  setPage(T('Ayarlar','Settings','Einstellungen'),
   '<div class="prefs217">'+button('editProfile',profilePhoto()+'<span><b translate="no">'+esc(name())+'</b>'+desc(T('Profili düzenle','Edit profile','Profil bearbeiten'))+'</span>'+svg('ChevronRight'),'row account217')+
   title(T('Görünüm','Appearance','Darstellung'))+'<div class="palette217">'+palette+'</div>'+
   stack(row('langPick',T('Dil','Language','Sprache'),'Globe',langNames[state.lang||'tr'])+
   sw('pref217:grid',T('Alanları ızgarada göster','Habitat grid','Habitate als Raster'),'LayoutGrid',state.grid)+
   sw('pref217:still217',T('Hareketi azalt','Reduce motion','Bewegung reduzieren'),'Sparkles',state.still217)+
   sw('pref217:economy217',T('Listelerde veri tasarrufu','Use smaller previews in lists','Kleine Vorschaubilder in Listen'),'Image',state.economy217))+
   title(T('Günlük kullanım','Daily use','Im Alltag'))+
   stack(sw('toggleNudges',T('Bakım uyarıları','Care reminders','Pflegehinweise'),'Bell',!state.nudgesOff)+row('customQuick','Hızlı işlemler','Plus')+row('short24','Telefon kısayolları','Info')+row('go:diary','Günlüklerim','NotebookPen'))+
   title(T('Veriler ve gizlilik','Data and privacy','Daten und Datenschutz'))+
   '<p>'+T('Kayıtlar bu tarayıcıda tutulur. Cihaz değiştirmeden veya site verilerini temizlemeden önce yedek al.','Records stay in this browser. Back up before switching devices or clearing site data.','Daten bleiben in diesem Browser. Vor einem Gerätewechsel oder dem Löschen der Websitedaten bitte sichern.')+'</p>'+
   stack(row('backup',T('Yedek indir','Download backup','Sicherung herunterladen'),'Download','JSON')+row('restore','Yedekten yükle','Upload'))+
   stack(row('invite217',T('Test bağlantısını kopyala','Get test link','Testlink kopieren'),'Share2')+row('showIntro216','Exodex 2.17','Play',T('Açılış ekranını göster','Show launch screen','Startbildschirm anzeigen')))+
   '<p>'+T('Tür çizimleri ve yapay zekâ ile oluşturulan kapaklar temsilidir.','Species artwork and AI-generated covers are illustrative.','Artbilder und KI-generierte Titelbilder dienen der Illustration.')+'</p>'+
   '<div class="erase217">'+row('clean',T('Yerel kayıtları sil','Delete local data','Lokale Daten löschen'),'Trash2')+'</div></div>',4)
 };
}
