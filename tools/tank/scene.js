import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js';
import packed from './river.bin';
let seed=21942;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),R=(a,b)=>a+rand()*(b-a),{sin,cos,PI,exp,abs,pow}=Math;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),V=(x,y,z)=>new T.Vector3(x,y,z),color=x=>new T.Color(x),attr=(a,n)=>new T.Float32BufferAttribute(a,n),$=id=>document.getElementById(id);
const U={current:{value:0},t:{value:0},gi:{value:1},beam:{value:1},flow:{value:1},day:{value:1},glow:{value:.41},warm:{value:0},tint:{value:color(0x94ffe4)}};
function parse(){
 const raw=gunzipSync(packed),data=new DataView(raw.buffer,raw.byteOffset,raw.byteLength),groups=[[],[],[],[],[]];let i=0;
 function read(){let v=data.getUint16(i,true);i+=2;return v}
 while(i<data.byteLength){
  const k=data.getUint8(i++),N=read(),M=read(),p=[],u=[],n=[],b=[],idx=[];
  for(let j=0;j<N;j++){
   for(let x=0;x<3;x++){p.push(data.getInt16(i,true)*12/32767);i+=2}
   for(let x=0;x<2;x++){u.push(data.getInt16(i,true)*16/32767);i+=2}
   for(let x=0;x<3;x++)n.push(data.getInt8(i++)/127);
   for(let x=0;x<3;x++)b.push((data.getUint8(i++)/255)**2)
  }
  for(let j=0;j<M*3;j++)idx.push(read());
  let geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',attr(p,3));geo.setAttribute('normal',attr(n,3));geo.setAttribute('uv',attr(u,2));geo.setAttribute('bounce',attr(b,3));
  groups[k].push(geo)
 }
 return groups.map(gs=>mergeGeometries(gs))
}
const meshes=parse();
function texture(type){
 const N=256,heights=new Float32Array(N*N),rgba=new Uint8Array(N*N*4),nm=new Uint8Array(N*N*4);
 for(let octave=0;octave<7;octave++){
  const f=4<<octave,fx=f,fy=type===2?Math.max(f/4,1):f,G=Float32Array.from({length:fx*fy},()=>rand()-.5);
  const at=(x,y)=>G[(x%fx)+(y%fy)*fx];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const a=i*fx/N,b=j*fy/N,x=Math.floor(a),y=Math.floor(b),f=a-x,g=b-y,k=f*f*(3-2*f),h=g*g*(3-2*g);
   heights[j*N+i]+=((at(x,y)*(1-k)+at(x+1,y)*k)*(1-h)+(at(x,y+1)*(1-k)+at(x+1,y+1)*k)*h)*pow(.71,octave)
  }
 }
 const at=(x,y)=>heights[(x&255)+((y&255)<<8)];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const q=j*N+i,v=heights[q],s=type===2?sin(PI*2*(i/256*19+v*1.1)):sin(PI*2*(j/256*5+v*.46));
  const a=type===0?R(.42,1.02)+v*.23:type===1?.53+v*.62+s*.071+pow(abs(s),30)*.13:.42+v*.41+s*.07;
  const rgb=type===0?[.99,.89,.69]:type===1?[.76,.83,.75]:[.87,.57,.32];
  rgba.set([...rgb.map(c=>clamp(c*a*255,5,255)),255],q*4);heights[q]+=type===0?R(-.25,.25):s*(type===1?.05:.056)
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const v=V(at(i-1,j)-at(i+1,j),at(i,j-1)-at(i,j+1),.4).normalize();
  nm.set([127+v.x*127,127+v.y*127,127+v.z*127,255],4*(j*N+i))
 }
 return [rgba,nm].map((a,i)=>{let tx=new T.DataTexture(a,N,N);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;tx.repeat.setScalar([8,1.15,1][type]);if(!i)tx.colorSpace=T.SRGBColorSpace;tx.needsUpdate=true;return tx})
}
function leafGeo(mode){
 let pos=[],uv=[],idx=[],n=mode===0?8:5;
 for(let j=0;j<=n;j++)for(let i=0;i<3;i++){
  let t=j/n,x=i-1,w=mode===0?pow(Math.max(.001,sin(PI*pow(t,.78))),.66):mode===1?pow(1-t,.59):pow(Math.max(.002,sin(PI*t)),.56);
  pos.push(x*w+.15*sin(6*t),t-.22*t*t*t,t*t*(mode===2?.95:.52)+.04*abs(x)*w+.035*sin(t*5));uv.push(i/2,t);
  if(j<n&&i<2){let a=j*3+i;idx.push(a,a+1,a+3,a+1,a+4,a+3)}
 }
 let g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',attr(pos,3));g.setAttribute('uv',attr(uv,2));g.computeVertexNormals();return g
}
const fishPaint=`
 float x=tex.x,y=tex.y;
 vec3 silver=mix(vec3(.93,.515,.235),vec3(.088,.159,.128),smoothstep(-.04,.09,y));
 silver=mix(silver,vec3(.53,.78,.88),1.-smoothstep(-.11,.0,y));
 vec2 scaleUV=vec2(x*43.,y*57.);scaleUV.y+=step(1.,mod(floor(scaleUV.x),2.))*.5;
 float scaleTint=smoothstep(.25,.55,length(fract(scaleUV)-.5));
 silver*=.87+.16*scaleTint;
 float edge=.018+y*0.+.112*(x+.36);
 float band=1.-smoothstep(.013,.024,abs(y-edge));
 silver=mix(silver,vec3(.99,.073,.003),band*smoothstep(-.37,-.31,x)*(1.-smoothstep(.05,.18,x)));
 float area=smoothstep(-.36,-.32,x)*(1.-smoothstep(-.051,-.042,x))*(1.-smoothstep(.0,.005,y-edge+.014))*smoothstep(-.008,.0,y+.004+.17*(x+.34)+.016*sin(x*14.));
 silver=mix(silver,vec3(.009,.015,.019),area);
 float gill=abs(x-.151+.046*(1.-pow(abs(y)/.115,2.)));
 silver*=1.-.37*(1.-smoothstep(.0,.006,gill));
 if(x>.263&&abs(y+.022+.15*(x-.31))<.004)silver*=.12;
 float stripe=exp(-pow(abs(y-edge-.031)*96.,2.))*(1.-smoothstep(.08,.2,x));
 diffuseColor.rgb=silver+vec3(.85,.28,.08)*stripe;
 totalEmissiveRadiance+=day*(silver*.285+vec3(1.,.13,.005)*band*.65+vec3(.72,.30,.07)*stripe);
`;
function eyes(){
 let geos=[];
 for(let s of [-1,1])for(let [x,y,d,r,c] of [[.224,.023,.06,.041,0x171812],[.225,.024,.066,.036,0xffcd64],[.229,.025,.076,.026,0x030507],[.238,.036,.084,.007,0xffffff]]){
  let g=new T.SphereGeometry(r,10,7);g.scale(1,1,.38);g.translate(x,y,s*d);let colors=[];const cl=color(c);
  for(let i=0;i<g.attributes.position.count;i++)colors.push(cl.r,cl.g,cl.b)
  g.setAttribute('color',attr(colors,3));geos.push(g)
 }
 return mergeGeometries(geos)
}
// Dimensions use centimetres. X runs along the front, Y points up, Z towards the viewer.
const params=new URLSearchParams(location.search), embedded=params.has('embed')&&parent!==window;
const lang=params.get('lang')||'tr', L=(a,b,c)=>lang==='en'?b:lang==='de'?c:a;
document.documentElement.lang=L('tr','en','de');
document.documentElement.classList.toggle('embedded',embedded);
const words={
 title:L('Tank Atölyesi','Tank Studio','Beckenwerkstatt'),tank:L('Tank','Tank','Becken'),obj:L('Nesneler','Objects','Objekte'),
 info:L('Su seviyesi dipten ölçülür. Tahminde taban çıkarılır. Cam, dekor ve kum aralarındaki su hesaba katılmaz.','Water excludes the substrate layer. Glass, decor and pore spaces are ignored.','Wasser ohne Bodenschicht. Glas, Einrichtung und Poren bleiben unberücksichtigt.'),
 iso:'3D',front:L('Ön','Front','Vorn'),right:L('Yan','Side','Seite'),top:L('Üst','Top','Oben'),fit:L('Sığdır','Fit view','Einpassen'),
 undo:L('Geri al','Undo','Rückgängig'),redo:L('Yinele','Redo','Wiederholen'),open:L('Tasarım aç','Open design','Entwurf öffnen'),save:L('Kaydet','Save','Speichern'),shot:L('Görünümü indir','Capture view','Ansicht speichern'),
 less:L('Uzaklaştır','Zoom out','Verkleinern'),more:L('Yakınlaştır','Zoom in','Vergrößern'),
 rock:L('Kaya','Rock','Stein'),wood:L('Kök','Wood','Holz'),plant:L('Bitki','Plant','Pflanze'),
 rulers:L('Ölçüler','Dimensions','Maße'),grid:L('Izgara','Grid','Raster'),fish:L('Temsili balıklar','Fish for scale','Beispielfische'),
 size:L('Hazır ölçü','Preset','Vorlage'),custom:L('Özel ölçü','Custom','Eigene Maße'),w:L('En','Width','Breite'),d:L('Derinlik','Depth','Tiefe'),h:L('Yükseklik','Height','Höhe'),
 fill:L('Su seviyesi','Water level','Wasserstand'),layer:L('Taban','Substrate','Bodengrund'),soil:L('Malzeme','Material','Material'),
 total:L('Brüt hacim','Capacity','Volumen'),water:L('Tahmini su','Est. water','Wasser ca.'),depth:L('Su derinliği','Water depth','Wassertiefe'),bed:L('Taban hacmi','Substrate','Bodenvol.'),
 clear:L('Boş tank','Empty tank','Leeres Becken'),reset:L('İlk tasarıma dön','Reset design','Entwurf zurücksetzen'),empty:L('Tanka kaya, kök veya bitki ekleyebilirsin.','Add a rock, wood or a plant.','Stein, Holz oder Pflanze hinzufügen.'),
 left:L('Soldan','From left','Von links'),back:L('Arkadan','From back','Von hinten'),angle:L('Döndür','Rotate','Drehung'),scale:L('Boyut','Size','Größe'),copy:L('Çoğalt','Duplicate','Kopieren'),remove:L('Sil','Delete','Löschen'),
 hint:L('Nesneyi sürükle veya konumunu santimetreyle gir. Ölçüler nesnenin merkezini gösterir.','Drag an object or position its centre in centimetres.','Objekt ziehen oder den Mittelpunkt in cm eingeben.'),
 drag:L('Boşluğu sürükleyerek döndür','Drag the background to orbit','Hintergrund ziehen zum Drehen'),
 status:L('Tasarıma geri dön','Back to design','Zurück zum Entwurf')
};
document.title='Exodex • '+words.title;
for(const e of document.querySelectorAll('[data-t]'))e.textContent=words[e.dataset.t];
if(embedded){$('name').textContent=words.title;words.save=L('İndir','Export','Export')}
const glyph={
 iso:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5m-9 5v10',
 front:'M4 5h16v14H4z',right:'M6 4h12v16H6zM10 4v16',top:'M3 5h18v14H3z M3 9h18',
 less:'M5 12h14',more:'M5 12h14M12 5v14',fit:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6 M8 8h8v8H8z',
 grid:'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18',rulers:'M3 15 15 3l6 6L9 21zM7 11l2 2m2-6 2 2m1-5 2 2',
 fish:'M2 6l4 6-4 6c8 0 15 1 20-6C17 5 10 6 2 6zM17 11v1M6 12l4-5M6 12l4 5',
 undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',redo:'M15 5l6 6-6 6m5-6H10q-7 0-7 8',
 open:'M2 18V5h7l3 3h8v3M2 19l3-8h17l-3 8z',save:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',shot:'M3 7h5l1-3h6l1 3h5v13H3zM16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
 rock:'M2 17l4-8 8-5 6 5 2 8-5 3H6zM2 17l9-3 3-10m-3 10 6 6M11 14l9-5',
 wood:'M4 20l9-10 2-7m-5 10-5-1m3 4 9 2 4-4M7 20l6-7 4-1 4-6M5 8l2 4',
 plant:'M12 21C12 13 8 11 2 10q0 9 10 9M12 17Q10 5 22 3q1 12-10 14M12 13l5-5',
 copy:'M9 9h12v12H9zM15 6V3H3v12h3',remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 clear:'M3 6h18v13H3z M7 4h10',reset:'M3 10a9 9 0 1 1 1 7M3 3v7h7'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyph[k]+'"/></svg>';
const btn=(k,txt=false,cl='')=>'<button id="b'+k+'" class="'+(txt?'':'compact ')+cl+'" title="'+words[k]+'" aria-label="'+words[k]+'">'+icon(k)+(txt?'<span>'+words[k]+'</span>':'')+'</button>';
const rule='<i class="rule"></i>';
$('file').innerHTML=btn('undo')+btn('redo')+rule+btn('open')+btn('shot')+btn('save',true,'accent');
const views=['iso','front','right','top'];
$('views').innerHTML=views.map(k=>btn(k,true).replace('id=', 'data-view="'+k+'" id=')).join('');
$('camera').innerHTML=btn('less')+btn('more')+rule+btn('fit');
const kinds=['rock','wood','plant'];
$('add').innerHTML=kinds.map(k=>btn(k,true)).join('');
$('display').innerHTML=['rulers','grid','fish'].map(k=>btn(k)).join('');
$('status').textContent=words.drag;
const presets=[[30,30,30],[45,27,30],[60,30,36],[90,45,45],[120,45,45]];
const soils=['Silis kum','Dere kumu','Siyah bazalt','Aktif toprak','Mercan kumu','Yok'];
const soilnames=L(soils,['Silica sand','River sand','Black basalt','Aquasoil','Coral sand','None'],['Quarzsand','Flusssand','Basalt','Soil','Korallensand','Kein Boden']);
const fmt=n=>Number(n).toLocaleString(L('tr-TR','en-US','de-DE'),{maximumFractionDigits:2});
const number=(k,min,max,unit='cm')=>'<span class="field"><input id="'+k+'" aria-label="'+words[k]+'" type="number" step="0.1" min="'+min+'" max="'+max+'"><small>'+unit+'</small></span>';
const slide=(k,min,max,step,unit,cl='')=>'<div class="'+cl+'"><label class="row" for="'+k+'">'+words[k]+number(k,min,max,unit)+'</label><input type="range" id="'+k+'Range" aria-label="'+words[k]+'" min="'+min+'" max="'+max+'" step="'+step+'"></div>';
const sel=(k,options)=>'<select id="'+k+'" aria-label="'+words[k]+'">'+options.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select>';
$('tankSet').innerHTML='<div class="span"><label for="size">'+words.size+'</label>'+sel('size',[words.custom,...presets.map((a,i)=>['30C','45P','60P','90P','120P'][i]+' · '+a.join(' × '))])+'</div><div class="cols">'+['w','d','h'].map(k=>'<label>'+words[k]+number(k,5,k==='w'?300:k==='h'?150:200)+'</label>').join('')+'</div><hr>'+slide('fill',0,100,1,'%')+slide('layer',0,25,.5,'cm')+'<div class="span" id="soilWrap"><label for="soil">'+words.soil+'</label>'+sel('soil',soilnames)+'</div><div class="span row"><div id="saved"></div>'+btn('clear',true)+btn('reset')+'</div>';
if(embedded){
 const row=$('saved').parentElement;
 document.querySelector('.tabs').append($('saved'),$('bclear'),$('breset'));
 row.remove()
}
$('items').innerHTML='<p class="span" id="empty">'+words.empty+'</p><div class="span itemActions">'+sel('obj',[])+'</div><div class="cols two">'+['left','back'].map(k=>'<label>'+words[k]+number(k,0,300)+'</label>').join('')+'</div>'+slide('angle',-180,180,1,'°')+slide('scale',15,220,1,'%')+'<div class="btns">'+btn('copy',true)+btn('remove',true,'danger')+'</div><p class="span" id="objectInfo">'+words.hint+'</p>';
$('measure').innerHTML=['total','water','depth','bed'].map(k=>'<div class="metric">'+words[k]+'<strong id="'+k+'"></strong></div>').join('');
const send=(op,data)=>{if(embedded)parent.postMessage({channel:'exodex-tank',op,data},'*')};
let timer;function tell(msg){$('tip').textContent=msg;$('tip').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('tip').hidden=true,2500)}
const rounded=n=>Math.round(n*10)/10;
const defaultItems=[
 [0,.24,.51,115,14],[0,.39,.64,68,-19],[0,.75,.45,78,4],[0,.65,.69,42,-47],
 [1,.36,.41,107,8],[2,.13,.27,113,10],[2,.45,.24,67,-40],[2,.81,.29,101,35],[2,.22,.73,42,32],[2,.71,.74,52,20]
].map(([kind,x,z,scale,angle])=>({kind,x,z,scale,angle}));
const defaults=()=>({w:45,d:27,h:30,fill:85,layer:4,soil:1,fish:6,items:structuredClone(defaultItems)});
let tank=defaults(),selected=-1,view='iso',yaw=.59,pitch=.37,zoom=1,pan={x:0,y:0},gridOn=true,dimsOn=true,fishOn=params.get('fish')!=='off';
const undo=[],redo=[],snap=()=>JSON.stringify(tank);
function validate(raw){
 if(!raw||!Array.isArray(raw.items)||raw.items.length>38)throw Error();
 const val=(n,min,max)=>{if(!Number.isFinite(n))throw Error();return clamp(n,min,max)};
 const o={w:val(raw.w,5,300),d:val(raw.d,5,200),h:val(raw.h,5,150),layer:val(raw.layer,0,25),fill:val(raw.fill,0,100),fish:Math.round(val(raw.fish??6,0,24)),soil:Math.round(val(raw.soil,0,5)),items:raw.items.map(a=>({kind:Math.round(val(a.kind,0,2)),x:val(a.x,0,1),z:val(a.z,0,1),angle:val(a.angle,-180,180),scale:val(a.scale,15,220)}))};
 for(let k=0;k<3;k++)if(o.items.filter(a=>a.kind===k).length>[8,6,24][k])throw Error();
 return o
}
try{if(embedded&&location.hash.length>1)tank=validate({...defaults(),...JSON.parse(decodeURIComponent(location.hash.slice(1)))})}catch{}
let initial=snap();
// Reuse the Blender shapes in a fixed orthographic technical view.
const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-32,32,32,-32,.1,3000);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const add=(object,group=scene)=>{group.add(object);return object};
const sun=add(new T.DirectionalLight(0xfff4dc,2.7));sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0005;sun.shadow.normalBias=.035;
add(new T.HemisphereLight(0xe5faff,0x9dafa9,1.86));add(new T.DirectionalLight(0xd4fdff,1.16)).position.set(5,6,-8);
const box=new T.BoxGeometry(),edgeGeo=new T.EdgesGeometry(box),plane=new T.PlaneGeometry(1,1);
const solid=(props)=>new T.MeshStandardMaterial(props),basic=(c,a)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:a,depthWrite:false,side:T.DoubleSide});
function mesh(geo,mat,parent=scene,shadow=false){
 const o=add(new T.Mesh(geo,mat),parent);o.castShadow=shadow;o.receiveShadow=shadow;return o
}
const edge=(c,a)=>add(new T.LineSegments(edgeGeo,new T.LineBasicMaterial({color:c,transparent:true,opacity:a,depthWrite:false})));
const [sandTex,sandNorm]=texture(0),[rockTex,rockNorm]=texture(1),[woodTex,woodNorm]=texture(2);
const sand=mesh(box,solid({map:sandTex,normalMap:sandNorm,roughness:.94}),scene,true);
const rim=edge(0x215569,.73),glass=mesh(box,basic(0xa6dfec,.066)),surface=mesh(plane,basic(0x46d3de,.22)),water=mesh(box,basic(0x20b6d8,.125)),waterline=edge(0x0095ad,.48);
const bottom=mesh(box,solid({color:0x56808a,roughness:.37,metalness:.25})),rails=[];
for(let i=0;i<8;i++)rails.push(mesh(box,basic(0x83bec4,.68)));
surface.rotation.x=-PI/2;surface.renderOrder=5;rim.renderOrder=8;waterline.renderOrder=6;glass.renderOrder=7;water.renderOrder=4;
const floor=mesh(plane,new T.ShadowMaterial({opacity:.13,color:0x123c4a}));floor.rotation.x=-PI/2;floor.position.y=-.44;floor.receiveShadow=true;
const shadowTex=(()=>{
 let data=new Uint8Array(128*128*4);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const q=4*(y*128+x);data[q+3]=255*exp(-2.2*((x/64-1)**8+(y/64-1)**8));}
 let t=new T.DataTexture(data,128,128);t.needsUpdate=true;t.magFilter=T.LinearFilter;return t
})();
const shadow=mesh(plane,new T.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:.21,depthWrite:false}));shadow.rotation.x=-PI/2;shadow.position.y=-.39;
const grid=new T.GridHelper(200,40,0x758e9a,0x758e9a);grid.material.transparent=true;grid.material.opacity=.155;grid.position.y=-.46;grid.material.depthWrite=false;grid.renderOrder=-2;scene.add(grid);
function floorGeometry(g){
 g.computeBoundingBox();const b=g.boundingBox,center=b.getCenter(V());g.translate(-center.x,-b.min.y,-center.z);return g
}
function rocky(){
 let g=new T.IcosahedronGeometry(1,3),pos=g.attributes.position;
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  const k=1+.14*sin(x*4.1+y*2.6-z*3)+.076*sin(z*8.2-y*6+x)+.051*cos(x*12+y*5);
  pos.setXYZ(i,(x*k+.24*y)*6,Math.max(-.46,y*k)*6,z*k*4.6)
 }
 g.computeVertexNormals();return floorGeometry(g)
}
const rocks=rocky(),rockMat=solid({color:0x839193,map:rockTex,normalMap:rockNorm,roughness:.83,flatShading:true,side:T.DoubleSide});
const woodMat=solid({color:0xd1ae83,map:woodTex,normalMap:woodNorm,roughness:.77,side:T.DoubleSide});
const wood=floorGeometry(meshes[2].clone().scale(3.2,3.3,3.6));
const leafMat=solid({roughness:.65,vertexColors:true,side:T.DoubleSide});
function plantShape(broad){
 const geos=[];
 for(let i=0;i<54;i++){
  const g=leafGeo(broad?0:1),s=i/54,m=R(12,18)*(1-.49*s),wide=(broad?.086:.034)*m,cols=[];
  g.scale(wide,m,m*.58);g.rotateX(-.38+s*.97+R(-.1,.1));g.rotateZ(R(-.18,.18));g.rotateY(i*2.4);
  g.translate(R(-1.65,1.65),0,R(-1.45,1.45));
  const c=color([0x61b340,0x287c3b,0x447e2b,0x8ebe3b,0x266b38][i%5]);
  for(let j=0;j<g.attributes.position.count;j++){
   const f=.33+.76*g.attributes.uv.getY(j)+.09*(j%3===1);
   cols.push(c.r*f,c.g*f,c.b*f)
  }
  g.setAttribute('color',attr(cols,3));geos.push(g)
 }
 return floorGeometry(mergeGeometries(geos))
}
const grass=[plantShape(false),plantShape(true)],decs=add(new T.Group()),pool=[];
const fishGroup=add(new T.Group()),fishMat=solid({roughness:.47,side:T.DoubleSide});
fishMat.onBeforeCompile=s=>{
 s.vertexShader='varying vec2 tex;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntex=uv;');
 s.fragmentShader='varying vec2 tex;const float day=0.43;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+fishPaint)
};
const eyeGeo=eyes(),eyeMat=solid({vertexColors:true}),finMat=solid({color:0xf18c2d,side:T.DoubleSide,transparent:true,opacity:.74});
const schools=Array.from({length:24},(_,i)=>{
 const g=add(new T.Group(),fishGroup);
 for(let [geom,mat] of [[meshes[3],fishMat],[meshes[4],finMat],[eyeGeo,eyeMat]])mesh(geom,mat,g);
 g.rotation.y=(i%4===2?PI:0)+R(-.3,.3);return g
});
let activeBounds=null;
function updateGeometry(){
 const {w,d,h,layer,fill,items,soil,fish}=tank,level=Math.max(layer,h*fill/100);
 const length=Math.max(w,d,h);
 sun.position.set(-.6*length,1.65*length,.8*length);
 Object.assign(sun.shadow.camera,{left:-length,right:length,top:length*1.2,bottom:-length,near:.1,far:length*4});sun.shadow.camera.updateProjectionMatrix();
 floor.scale.set(length*4,length*4,1);grid.scale.setScalar(Math.max(.5,Math.ceil(length/54)));grid.visible=gridOn;
 shadow.scale.set(w*1.32,d*1.39,1);bottom.scale.set(w+.13,.3,d+.13);bottom.position.y=-.16;
 for(let o of [rim,glass]){o.scale.set(w,h,d);o.position.y=h/2}
 for(let j=0;j<4;j++){
  const z=j%2?1:-1,x=j>=2?1:-1;
  rails[j].position.set(x*w/2,h/2,z*d/2);rails[j].scale.set(.15,h,.15);
  rails[j+4].position.set(j>=2?x*w/2:0,h,j>=2?0:z*d/2);rails[j+4].scale.set(j>=2?.19:w,.19,j>=2?d:.19)
 }
 sand.visible=layer>0;sand.scale.set(w,Math.max(.01,layer),d);sand.position.y=layer/2;
 sand.material.color.setHex([0xfff9e8,0xe3cfaf,0x404a57,0x674331,0xfffbdf,0xcccccc][soil]);
 for(const m of [sandTex,sandNorm])m.repeat.set(w/8,d/6);
 water.visible=waterline.visible=surface.visible=level>layer+.0001;
 water.scale.set(w,Math.max(.0001,level-layer),d);water.position.y=(level+layer)/2;
 waterline.position.y=surface.position.y=level;surface.scale.set(w,d,1);waterline.scale.set(w,.012,d);
 activeBounds=null;decs.clear();
 for(const [i,o] of items.entries()){
  const k=o.kind;const geom=k===0?rocks:k===1?wood:grass[i%2];
  let m=pool[i];
  if(!m||m.geometry!==geom)m=pool[i]=mesh(geom,[rockMat,woodMat,leafMat][k],decs,true);
  decs.add(m);m.userData.index=i;m.rotation.y=o.angle*PI/180;
  if(!geom.boundingBox)geom.computeBoundingBox();
  const size=geom.boundingBox.getSize(V()),co=abs(cos(m.rotation.y)),si=abs(sin(m.rotation.y));
  const width=size.x*co+size.z*si,depth=size.z*co+size.x*si;
  const factor=Math.min(o.scale/100,w/width*.995,d/depth*.995,(h-layer)/size.y*.995);
  m.scale.setScalar(factor);m.userData.factor=factor;
  const bx=width*factor/2,bz=depth*factor/2;
  o.x=clamp(o.x,bx/w,1-bx/w);o.z=clamp(o.z,bz/d,1-bz/d);
  m.position.set((o.x-.5)*w,layer,(o.z-.5)*d);
  if(i===selected)activeBounds=new T.Box3().setFromObject(m);
 }
 fishGroup.visible=fishOn&&level-layer>=3;
 schools.forEach((g,i)=>{
  g.visible=i<fish;
  const pos=[[.23,.64,.73],[.38,.73,.76],[.58,.56,.77],[.69,.68,.6],[.48,.45,.67],[.79,.4,.65]][i]||[.15+.68*((i*.382)%1),.23+((i*.311)%1)*.58,.32+(i%5)*.14];
  g.position.set((pos[0]-.5)*w,layer+(level-layer)*pos[1],(pos[2]-.5)*d);g.scale.setScalar(Math.min(3.65,w*.23,(level-layer)*1.25))
 });
}
let width,height,ratio;
const rot={iso:[.59,.37],front:[0,0],right:[PI/2,0],top:[0,PI/2-.00001]};
function pose(){
 const {w,d,h}=tank,sx=abs(cos(yaw))*w+abs(sin(yaw))*d,sy=h*cos(pitch)+sin(pitch)*(abs(cos(yaw))*d+abs(sin(yaw))*w);
 const target=V(0,h/2,0);
 ratio=Math.max(.001,Math.min((width-(width<450?72:132))/sx,(height-(height<300?62:85))/sy)*zoom);
 const rx=width/ratio/2,ry=height/ratio/2;
 Object.assign(cam,{left:-rx-pan.x/ratio,right:rx-pan.x/ratio,top:ry+(pan.y-6)/ratio,bottom:-ry+(pan.y-6)/ratio});
 cam.position.copy(target).add(V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(850));
 cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function xy(v){const p=v.clone().project(cam);return [(p.x+1)*width/2,(1-p.y)*height/2]}
function annotate(){
 const {w,d,h}=tank,X=w/2,Z=d/2,g=$('dims'),size=width<430?10.3:12,offset=width<430?19:27;
 let out='';
 const path=(p,c='#577887',k=1,dash='')=>'<path d="'+p+'" fill="none" stroke="'+c+'" stroke-width="'+k+'" stroke-dasharray="'+dash+'"/>';
 const label=(x,y,t,c='#244b60',a=0)=>'<text x="0" y="0" transform="translate('+x+' '+y+')rotate('+a+')" font-family="M,sans-serif" font-size="'+size+'" font-weight="760" text-anchor="middle" dominant-baseline="central" stroke="#f5f9fc" stroke-width="5" paint-order="stroke" fill="'+c+'">'+t+'</text>';
 if(dimsOn){
 function dim(a,b,val){
  let [x,y]=xy(V(...a)),[u,v]=xy(V(...b));let len=Math.hypot(x-u,y-v);
  if(len<35)return;
  let dx=(u-x)/len,dy=(v-y)/len,nx=-dy,ny=dx;
  if(nx*((x+u)/2-width/2-pan.x)+ny*((y+v)/2-height/2-pan.y+6)<0){nx=-nx;ny=-ny}
  for(const [r,s] of [[x,y],[u,v]])out+=path('M'+(r+nx*4)+' '+(s+ny*4)+'l'+nx*(offset+1)+' '+ny*(offset+1),'#92a6b2');
  x+=nx*offset;y+=ny*offset;u+=nx*offset;v+=ny*offset;
  out+=path('M'+x+' '+y+'L'+u+' '+v);
  for(const [r,s,k] of [[x,y,1],[u,v,-1]])out+=path('M'+(r+dx*k*5+nx*2)+' '+(s+dy*k*5+ny*2)+'L'+r+' '+s+'l'+(dx*k*5-nx*2)+' '+(dy*k*5-ny*2));
  let a2=Math.atan2(dy,dx)*180/PI;if(a2>90)a2-=180;if(a2< -90)a2+=180;
  out+=label((x+u)/2,(y+v)/2,fmt(val)+' cm','#234963',a2)
 }
 const front=cos(yaw)>=0?Z:-Z,right=sin(yaw)>=0?X:-X;
 dim([-X,0,front],[X,0,front],w);dim([right,0,-Z],[right,0,Z],d);
 const corner=[-right,front];dim([corner[0],0,corner[1]],[corner[0],h,corner[1]],h)
 }
 if(activeBounds){
  const {min:a,max:b}=activeBounds;
  let pts=[];for(const x of [a.x,b.x])for(const y of [a.y,b.y])for(const z of [a.z,b.z])pts.push(xy(V(x,y,z)));
  for(let i=0;i<8;i++)for(let j of [1,2,4])if(!(i&j))out+=path('M'+pts[i]+'L'+pts[i+j],'#d3730d',1.6,'4 2')
 }
 const origin=V(0,0,0),cx=width<410?29:39,cy=height-34,[a,b]=xy(origin);
 for(const [vec,c,name] of [[V(1,0,0),'#ce5044','X'],[V(0,1,0),'#197b5a','Y'],[V(0,0,1),'#226fc1','Z']]){
  let [x,y]=xy(vec),u=(x-a)/ratio*17,v=(y-b)/ratio*17;
  if(Math.hypot(u,v)<3)continue;
  out+=path('M'+cx+' '+cy+'l'+u+' '+v,c,1.8)+label(cx+u*1.46,cy+v*1.46,name,c)
 }
 g.innerHTML=out;g.setAttribute('viewBox','0 0 '+width+' '+height)
}
function draw(){
 width=canvas.clientWidth;height=canvas.clientHeight;if(!width||!height)return;
 const pixel=Math.min(2,Math.max(1.5,window.devicePixelRatio));
 if(canvas.width!==Math.round(width*pixel)||canvas.height!==Math.round(height*pixel))renderer.setSize(Math.round(width*pixel),Math.round(height*pixel),false);
 pose();renderer.render(scene,cam);annotate();
 for(const k of views)$('b'+k).setAttribute('aria-pressed',view===k);
 for(const [k,b] of [['rulers',dimsOn],['grid',gridOn],['fish',fishOn&&tank.fish>0]])$('b'+k).setAttribute('aria-pressed',b)
}
function refresh(){
 tank.layer=clamp(tank.layer,0,Math.min(25,tank.h-.5));if(tank.soil===5)tank.layer=0;
 selected=Math.min(selected,tank.items.length-1);
 updateGeometry();draw();
 const {w,d,h,layer,fill,items}=tank,depth=Math.max(0,h*fill/100-layer);
 const unit=w*d*.001;
 for(const [k,n] of Object.entries({depth,water:unit*depth,total:unit*h,bed:unit*layer}))$(k).textContent=fmt(n)+(k==='depth'?' cm':' L');
 $('measure').title=words.info;
 $('size').value=presets.findIndex(a=>w===a[0]&&d===a[1]&&h===a[2])+1;$('soil').value=tank.soil;
 $('badge').textContent=items.length;
 const counts=[0,0,0],names=items.map(o=>words[kinds[o.kind]]+' '+(++counts[o.kind]));
 const namesHTML=names.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('');
 if($('obj').innerHTML!==namesHTML)$('obj').innerHTML=namesHTML;
 $('obj').value=selected;
 $('layer').max=$('layerRange').max=Math.min(25,h-.5);
 for(const [i,k] of kinds.entries())$('b'+k).disabled=counts[i]>=[8,6,24][i];
 const o=items[selected];
 $('bcopy').disabled=!!o&&$('b'+kinds[o.kind]).disabled;
 const values={w,d,h,layer,fill};
 if(o){
  Object.assign(values,{left:rounded(o.x*w),back:rounded(o.z*d),scale:o.scale,angle:o.angle});$('left').max=w;$('back').max=d;
  const size=activeBounds.getSize(V());
  $('objectInfo').textContent=[size.x,size.z,size.y].map(fmt).join(' × ')+' cm · '+words.hint
 }
 for(const [k,v] of Object.entries(values)){
  if(document.activeElement!==$(k))$(k).value=v;
  if($(k+'Range'))$(k+'Range').value=v
 }
 for(const el of $('items').children)el.hidden=el.id==='empty'?!!o:!o;
 $('bundo').disabled=!undo.length;$('bredo').disabled=!redo.length;
 $('saved').textContent=fmt(h*fill/100)+' cm · '+fmt(fill)+'%';
}
function tab(obj){
 if(!obj)selected=-1;
 else if(selected<0&&tank.items.length)selected=0;
 $('tankTab').setAttribute('aria-pressed',!obj);$('objTab').setAttribute('aria-pressed',obj);
 $('tankSet').hidden=obj;$('items').hidden=!obj;refresh();sizeParent()
}
function record(before){
 if(before!==snap()){
  undo.push(before);if(undo.length>60)undo.shift();redo.length=0;send('change',tank)
 }
 $('bundo').disabled=!undo.length;$('bredo').disabled=!redo.length
}
function change(fn){const prev=snap();fn();refresh();record(prev)}
function historyStep(from,to){if(!from.length)return;to.push(snap());tank=JSON.parse(from.pop());tab(!$('items').hidden);send('change',tank)}
$('bundo').onclick=()=>historyStep(undo,redo);$('bredo').onclick=()=>historyStep(redo,undo);
$('bclear').onclick=()=>change(()=>{tank.items=[];tank.fish=0;tank.layer=0;tank.fill=0;tank.soil=5;tab(false);setView('iso')});
$('breset').onclick=()=>change(()=>{tank=JSON.parse(initial);tab(false);setView('iso')});
$('tankTab').onclick=()=>tab(false);$('objTab').onclick=()=>tab(true);
$('obj').onchange=e=>{selected=+e.target.value;refresh()};
$('size').onchange=e=>{const a=presets[+e.target.value-1];if(a)change(()=>{[tank.w,tank.d,tank.h]=a;fit()})};
$('soil').onchange=e=>change(()=>{tank.soil=+e.target.value;if(!tank.layer&&tank.soil!==5)tank.layer=3});
function modify(k,n){
 const o=tank.items[selected];
 if(k==='left'&&o)o.x=n/tank.w;
 else if(k==='back'&&o)o.z=n/tank.d;
 else if(['angle','scale'].includes(k)&&o)o[k]=n;
 else if(['w','d','h','fill','layer'].includes(k)){
  tank[k]=n;
  if(k==='layer'&&n>0&&tank.soil===5)tank.soil=1;

 }
}
for(const el of document.querySelectorAll('input[type=number],input[type=range]')){
 const k=el.id.replace('Range','');let prev=null;
 el.oninput=()=>{
  if(prev===null)prev=snap();
  const n=el.valueAsNumber;
  if(!Number.isFinite(n)||n<+el.min||n>+el.max)return;
  if(['w','d','h','layer','scale','angle'].includes(k))tank=JSON.parse(prev);
  modify(k,rounded(n));refresh()
 };
 function commit(){
  if(prev!==null){
   const n=el.valueAsNumber;
   if(['w','d','h','layer','scale','angle'].includes(k))tank=JSON.parse(prev);
   if(Number.isFinite(n))modify(k,rounded(clamp(n,+el.min,+el.max)));
   refresh();record(prev);prev=null
  }
  if(el.type==='number'){
   const o=tank.items[selected];if(!o&&['left','back'].includes(k))return;el.value=(k==='left'?rounded(o?.x*tank.w):k==='back'?rounded(o?.z*tank.d):o?.[k]??tank[k])??0
  }
 }
 el.onchange=commit;el.onblur=commit;
 el.onkeydown=e=>{if(e.key==='Enter')el.blur()}
}
function insert(i,copy=false){
 if($('b'+kinds[i]).disabled)return;
 const o=copy?{...tank.items[selected]}:{kind:i,x:.5,z:.5,angle:0,scale:[71,78,82][i]};
 let score=-1,best;
 for(let x of [.5,.31,.68,.15,.85])for(let z of [.5,.25,.75]){
  const min=Math.min(1,...tank.items.map(a=>Math.hypot(a.x-x,a.z-z)));
  if(min>score){score=min;best=[x,z]}
 }
 [o.x,o.z]=best;
 change(()=>{tank.items.push(o);selected=tank.items.length-1;tab(true)})
}
kinds.forEach((k,i)=>$('b'+k).onclick=()=>insert(i));
$('bcopy').onclick=()=>insert(tank.items[selected].kind,true);
$('bremove').onclick=()=>{if(selected>=0)change(()=>{tank.items.splice(selected,1);selected=Math.min(selected,tank.items.length-1);tab(true)})};
function fit(){zoom=1;pan={x:0,y:0};draw()}
function setView(k){view=k;[yaw,pitch]=rot[k];fit()}
views.forEach(k=>$('b'+k).onclick=()=>setView(k));
function scaleView(delta){zoom=clamp(zoom*delta,.47,3.5);draw()}
$('bfit').onclick=fit;$('bless').onclick=()=>scaleView(1/1.18);$('bmore').onclick=()=>scaleView(1.18);
$('bgrid').onclick=()=>{gridOn=!gridOn;refresh()};$('brulers').onclick=()=>{dimsOn=!dimsOn;draw()};$('bfish').onclick=()=>{if(!tank.fish){fishOn=true;change(()=>tank.fish=6)}else{fishOn=!fishOn;refresh()}};
const ray=new T.Raycaster(),touches=new Map();let drag=null,span=0;
function dist(){const [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
function pointRay(e){
 const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/width*2-1,y:1-(e.clientY-r.top)/height*2},cam);
 return ray
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size>1){if(drag?.action==='move')record(drag.prev);span=dist();drag=null;return}
 const hit=pointRay(e).intersectObjects(decs.children,false)[0];
 const action=e.shiftKey||e.button===2||e.button===1?'pan':hit?'move':'orbit';
 drag={action,x:e.clientX,y:e.clientY,yaw,pitch,pan:{...pan},prev:snap(),moved:false};
 if(action==='move'){
  selected=hit.object.userData.index;const o=tank.items[selected];drag.px=o.x;drag.pz=o.z;tab(true)
 }
};
canvas.onpointermove=e=>{
 if(!touches.has(e.pointerId))return;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size>1){let d=dist();if(d&&span)scaleView(d/span);span=d;return}
 if(!drag)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)<3&&!drag.moved)return;drag.moved=true;
 if(drag.action==='move'){
  const o=tank.items[selected];if(!o)return;
  const z=sin(pitch)>.15?dy/sin(pitch):0;
  o.x=drag.px+(dx*cos(yaw)+z*sin(yaw))/ratio/tank.w;
  o.z=drag.pz+(-dx*sin(yaw)+z*cos(yaw))/ratio/tank.d;
  refresh()
 }else{
  if(drag.action==='pan'){pan.x=drag.pan.x+dx;pan.y=drag.pan.y+dy}
  else{view='';yaw=drag.yaw-dx*.009;pitch=clamp(drag.pitch+dy*.006,0,PI/2-.00001)}
  draw()
 }
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 touches.delete(e.pointerId);
 if(drag?.action==='move')record(drag.prev);
 else if(drag&&!drag.moved&&drag.action==='orbit')tab(false);
 drag=null
};
canvas.onwheel=e=>{e.preventDefault();scaleView(exp(-e.deltaY*.001))};canvas.oncontextmenu=e=>e.preventDefault();
document.onkeydown=e=>{
 if(/INPUT|SELECT/.test(e.target.tagName))return;
 if(e.key==='Escape')tab(false);
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
  e.preventDefault();$(e.shiftKey||e.key.toLowerCase()==='y'?'bredo':'bundo').click()
 }
 if(e.key==='Delete'&&selected>=0)$('bremove').click()
};
function download(url,ext){
 const a=document.createElement('a');a.download='Exodex-'+[tank.w,tank.d,tank.h].join('x')+'.'+ext;
 a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
$('bsave').onclick=()=>download(URL.createObjectURL(new Blob([JSON.stringify({format:'ExodexTank1',tank},null,2)],{type:'application/json'})),'json');
$('bopen').onclick=()=>$('load').click();
$('load').onchange=async e=>{
 try{const f=e.target.files[0];if(!f||f.size>160000)return;const data=JSON.parse(await f.text());
 if(data.format!=='ExodexTank1')throw Error();
 const val=validate(data.tank);change(()=>{tank=val;tab(false);setView('iso')})
 }catch{tell(L('Tasarım dosyası açılamadı.','Invalid design file.','Datei ungültig.'))}finally{e.target.value=''}
};
$('bshot').onclick=async()=>{
 const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;
 const ctx=c.getContext('2d');ctx.fillStyle='#f8fbfc';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(canvas,0,0);
 const data='<svg xmlns="http://www.w3.org/2000/svg" width="'+c.width+'" height="'+c.height+'" viewBox="0 0 '+width+' '+height+'">'+$('dims').innerHTML+'</svg>';
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(data);await img.decode();ctx.drawImage(img,0,0);
 c.toBlob(b=>download(URL.createObjectURL(b),'png'))
};
function sizeParent(){send('height',$('desk').offsetHeight)}
window.addEventListener('message',e=>{
 if(!embedded||e.source!==parent||e.data?.channel!=='exodex-tank')return;
 if(e.data.op==='showFish'){fishOn=!!e.data.data;refresh()}
 if(e.data.op==='update'){try{tank=validate(e.data.data);tab(false);undo.length=redo.length=0;refresh()}catch{}}
});
new ResizeObserver(()=>{draw();sizeParent()}).observe($('port'));
new ResizeObserver(sizeParent).observe($('desk'));
tab(false);document.body.classList.add('ready');send('ready',tank)
