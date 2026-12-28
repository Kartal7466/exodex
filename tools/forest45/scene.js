import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js';
import packed from './river.bin';
let seed=21942;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),R=(a,b)=>a+rand()*(b-a),{sin,cos,PI,exp,abs,pow}=Math;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),V=(x,y,z)=>new T.Vector3(x,y,z),color=x=>new T.Color(x),attr=(a,n)=>new T.Float32BufferAttribute(a,n),$=id=>document.getElementById(id);
const canvas=$('tank'), renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.08,58),tmp=new T.Object3D();
const add=x=>{scene.add(x);return x};
scene.fog=new T.FogExp2(0x126163,.071);
const sun=add(new T.DirectionalLight(0xfff6ce,3.4)), sky=add(new T.HemisphereLight(0xc2fff3,0x437273,1.2));
sun.position.set(-3.9,8,2);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-7,right:7,top:6,bottom:-6,near:.2,far:22});
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00045;sun.shadow.normalBias=.015;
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
// Continue the sand apron outside the planted area for portrait and wide lenses.
{
 const {position:p,uv}=meshes[0].attributes;
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),z=p.getZ(j);
  if(z>3.58){p.setZ(j,10);uv.setY(j,-6.4/7.2)}
  if(abs(x)>5.98){p.setX(j,x*2);uv.setX(j,x>0?1.5:-.5)}
 }
}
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
const shared='uniform float t,flow,day,gi,beam;varying vec3 surface; varying vec2 tex; varying vec3 indirect;\n';
function shade(mat,key,vert='',frag='',bake=false){
 mat.customProgramCacheKey=()=>key;
 mat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,U);
 s.vertexShader=shared+(bake?'attribute vec3 bounce;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntex=uv;indirect='+(bake?'bounce;':'vec3(.0);')+vert).replace('#include <project_vertex>',`
 vec4 wp=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wp=instanceMatrix*wp;
 #endif
 surface=(modelMatrix*wp).xyz;
 #include <project_vertex>`);
 s.fragmentShader=shared+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 ${frag}
 vec2 p=surface.xz+surface.y*vec2(.42,-.24);
 float c=sin(4.9*p.x+sin(4.*p.y+t*.42)+t*.46)+sin(5.2*p.y+sin(3.1*p.x-t*.5)-t*.34)+.4*sin(7.*p.x+4.*p.y+t*.18);
 float sparkle=pow(max(0.,1.-abs(c*.56)),4.);
 float mask=smoothstep(-3.4,1.,surface.z)*(.5+.5*sin(1.75*p.x+.64*p.y+sin(p.y*2.)+t*.53));
 diffuseColor.rgb*=1.+beam*mask*(.23+sparkle*1.08);
 `).replace('#include <opaque_fragment>',`outgoingLight+=gi*indirect*diffuseColor.rgb*day*2.4;
 #include <opaque_fragment>`)
 };return mat
}
const textured=[];
for(let i=0;i<3;i++){
 const [map,normalMap]=texture(i);
 const m=shade(new T.MeshStandardMaterial({map,normalMap,roughness:[.95,.72,.82][i],normalScale:new T.Vector2(.79,.79),side:T.DoubleSide}),'terrain'+i,'',i===1?'diffuseColor.rgb*=mix(vec3(.48,.58,.60),vec3(.72,.95,.38),smoothstep(.42,.91,normalize(vNormal * mat3(viewMatrix)).y));':'',true);
 textured.push(m);let ob=add(new T.Mesh(meshes[i],m));ob.receiveShadow=ob.castShadow=true
}
function ground(x,z){return .08+.015*sin(x*2+z*3)+.023*cos(z*1.8-x)+.2*Math.max(0,-z/3)+1.15*exp(-((x+3.6)**2)/4-((z+.65)/2.3)**2)+.8*exp(-(((x-3.65)/1.9)**2)-((z+.6)/2.6)**2)}
function batch(geom,mat,list,shadow=true){
 let o=add(new T.InstancedMesh(geom,mat,list.length));
 for(let i=0;i<list.length;i++){
  const [x,y,z,w,h,d,rx,ry,rz,col]=list[i];tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();o.setMatrixAt(i,tmp.matrix);if(col)o.setColorAt(i,col)
 }
 o.receiveShadow=true;o.castShadow=shadow;return o
}
let gravel=[];
for(let i=0;i<3200;i++){
 let x=R(-5.6,5.6),z=R(-3.5,3.55),k=abs(x)-.35*cos(z*2),r=R(.013,.044)+(k>1.2?pow(rand(),4)*.125:0);
 gravel.push([x,ground(x,z)-r*.01,z,r,r*R(.33,.71),r*R(.7,1.3),R(-.3,.3),rand()*6,.2,color(rand()>.5?0x736856:0xbfa680).multiplyScalar(R(.25,1.24))])
}
batch(new T.IcosahedronGeometry(1,0),shade(new T.MeshStandardMaterial({roughness:.96}),'gravel'),gravel,false);
function leafGeo(mode){
 let pos=[],uv=[],idx=[],n=mode===0?8:5;
 for(let j=0;j<=n;j++)for(let i=0;i<3;i++){
  let t=j/n,x=i-1,w=mode===0?pow(Math.max(.001,sin(PI*pow(t,.78))),.66):mode===1?pow(1-t,.59):pow(Math.max(.002,sin(PI*t)),.56);
  pos.push(x*w+.15*sin(6*t),t-.22*t*t*t,t*t*(mode===2?.95:.52)+.04*abs(x)*w+.035*sin(t*5));uv.push(i/2,t);
  if(j<n&&i<2){let a=j*3+i;idx.push(a,a+1,a+3,a+1,a+4,a+3)}
 }
 let g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',attr(pos,3));g.setAttribute('uv',attr(uv,2));g.computeVertexNormals();return g
}
const plants=[[],[],[]];
function shoot(x,y,z,L,mode,angle,w,rx,palette){
 let base=color(palette).multiplyScalar(R(.65,1.29));plants[mode].push([x,y,z,w,L,L,rx,angle,R(-.28,.28),base])
}
function bush(x,y,z,L,n,mode,palette){
 for(let i=0;i<n;i++){let a=i*2.4,k=rand(),s=L*R(.59,1.17)*(1-k*.2);
 shoot(x+sin(a)*.16*L*k,y,z+cos(a)*.16*L*k,s,mode,a,s*(mode===1?.043:mode===2?.124:.24),mode===1?R(-.72,.13):k*1.36-.5,palette)}
}
for(let j=0;j<110;j++){
 let x=R(-6,6),z=R(-3.5,-1.72);
 let h=R(1.6,4.8)*(abs(x)<1.2?.49:1);
 bush(x,ground(x,z),z,h,7,1,rand()>.41?0x469037:0x86ac3c);
}
for(let j=0;j<240;j++){
 let x=R(-5.7,5.7),z=R(-2.7,3.44);
 if(abs(x)<1.35+.53*cos(z*1.6)+z*.3)continue;
 const mode=j%3;
 bush(x,ground(x,z)-.021,z,R(.3,1.23)*(z>1.9?.58:1),mode===0?10:13,mode,[0x37822f,0x91b93e,0x52ae48][mode])
}
for(const [x,y,z,l] of [[-2.6,2,.87,1.12],[-3.49,2.58,.21,1.05],[-2,1.48,1,.8],[-1.57,1.05,1.02,.56],[2.56,1.46,.41,.81],[3.6,1.92,.22,1],[3.01,1.11,1.3,.74],[1.97,.72,.98,.64],[-3.41,1.12,1.98,.86],[-1.1,.59,-1.43,.65],[4.5,1.38,1,.85]]){
 bush(x,y,z,l,15,0,0x579733);bush(x+.17,y-.06,z+.1,l*.73,13,2,0x97bc48)
}
for(let i=0;i<340;i++){
 const x=R(-5.4,5.4),z=R(-2.25,3.3);
 if(abs(x)<1.06+z*.3+.47*cos(z*1.6))continue;
 bush(x,ground(x,z)-.008,z,R(.095,.32),10,1,0x8eba39)
}
const stems=[];for(let j=0;j<45;j++){
 let x=R(-5.6,5.6),z=R(-3.4,-1.1);
 if(abs(x)<1.9)continue;
 let h=R(1.9,4.7),c=rand()<.45?0xd16b32:0x98bc3d;
 for(let i=0;i<24;i++){
  let y=i/24;stems.push([x+.3*sin((y+1/48)*2),ground(x,z)+h*(y+1/48),z,.012,h/24*1.06,.012,0,0,-.6*cos(y*2)/h,color(0x779538)]);
  for(let k=0;k<3;k++)shoot(x+.3*sin(y*2),ground(x,z)+h*y,z,.31*(1-.5*y),2,i*1.04+k*2.1,.061,.61-y*.56,c)
 }
}
batch(new T.CylinderGeometry(.9,1,1,5),new T.MeshStandardMaterial({roughness:.74}),stems,false);
const foliage=shade(new T.MeshStandardMaterial({roughness:.56,side:T.DoubleSide}),'leaves',`
 vec3 origin=instanceMatrix[3].xyz;
 transformed.x+=sin(t*.94+origin.x*2.+origin.z*3.)*flow*uv.y*uv.y*.42;
 transformed.z+=sin(t*.8+origin.x*2.4)*flow*uv.y*uv.y*.05;
 `,`
 float mid=abs(tex.x-.5);
 float veins=pow(max(0.,cos(79.*tex.y-17.*mid)),9.);
 diffuseColor.rgb*=.47+tex.y*.73+veins*.17+.32*(1.-smoothstep(.0,.022,mid));
 diffuseColor.rgb*=mix(vec3(.36,.59,.53),vec3(1.22,1.1,.78),tex.y);
 totalEmissiveRadiance+=diffuseColor.rgb*day*.22;
 `);
plants.forEach((a,i)=>batch(leafGeo(i),foliage,a));
// One tail wave per fish, anchored at the head. Coordinates are Blender model units.
const swim=`
 float u=clamp((.15-position.x)*1.55,0.,1.);
 float phase=instanceMatrix[3].x*2.8+instanceMatrix[3].y*1.6+t*(6.2+2.1*flow);
 transformed.z+=sin(phase+position.x*7.)*u*u*.12;
 transformed.y+=cos(phase+position.x*5.)*.012*u;
`;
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
const body=shade(new T.MeshStandardMaterial({roughness:.27,metalness:.21,side:T.DoubleSide}),'rasbora',swim,fishPaint);
const fins=shade(new T.MeshStandardMaterial({color:0xff892b,side:T.DoubleSide,roughness:.41,transparent:true,opacity:.64,depthWrite:false}),'fins',swim,`
 float rays=pow(max(0.,sin(atan(tex.y,tex.x+.31)*31.)),5.);
 diffuseColor.rgb+=vec3(.2,.4,.18)*rays;
 totalEmissiveRadiance+=day*diffuseColor.rgb*.45;
 diffuseColor.a*=.63+.37*rays;
`);
function eyes(){
 let geos=[];
 for(let s of [-1,1])for(let [x,y,d,r,c] of [[.224,.023,.06,.041,0x171812],[.225,.024,.066,.036,0xffcd64],[.229,.025,.076,.026,0x030507],[.238,.036,.084,.007,0xffffff]]){
  let g=new T.SphereGeometry(r,10,7);g.scale(1,1,.38);g.translate(x,y,s*d);let colors=[];const cl=color(c);
  for(let i=0;i<g.attributes.position.count;i++)colors.push(cl.r,cl.g,cl.b)
  g.setAttribute('color',attr(colors,3));geos.push(g)
 }
 return mergeGeometries(geos)
}
const school=[[meshes[3],body],[meshes[4],fins],[eyes(),new T.MeshStandardMaterial({vertexColors:true,roughness:.26})]].map(([geo,mat])=>{let o=add(new T.InstancedMesh(geo,mat,24));o.frustumCulled=false;return o});
const paths=Array.from({length:24},(_,i)=>[R(.91,1.17),R(0,6.28),R(0,6.28)]);
const start=[[-2.12,3.14],[-1.29,2.51],[-1.62,1.8],[-.61,2.99],[-.37,1.89],[.17,2.4],[.57,3.24],[1.43,2.86],[.97,1.88],[1.94,2.29],[1.81,3.52],[-.32,3.76],...Array.from({length:12},()=>[R(-2.4,2.4),R(1.53,3.72)])];
let clock=0,swimClock=0,count=12;
const centers=Array.from({length:24},()=>V(0,0,0)),gap=V(0,0,0);
function animateFish(t){
 school.forEach(o=>o.count=count);
 for(let i=0;i<count;i++){
  const [size,a,b]=paths[i],[ix,iy]=start[i],rev=i%5===1||i===9,
   phase=Math.asin(ix/2.75),p=t*(.245+.024*cos(a))+(rev?PI-phase:phase),s=sin(p),c=cos(p),
   x=2.75*s+.105*(sin(a+t*.33)-sin(a)),y=iy+.16*(sin(a+t*.62)-sin(a))+.112*sin(t*.67)+.045*sin(t*2.45+a),z=2.04+.36*c+.38*sin(a)+.105*sin(b+t*.6);
  tmp.position.set(x,y+.35*Math.max(0,abs(x)-1.8)*Math.max(0,2.9-y),z);tmp.scale.setScalar(size*.73);
  tmp.rotation.set(.06*sin(a+t),Math.atan2(.36*s-.21*cos(b+t*.6),2.75*c+.14*cos(a+t*.33)),.074*sin(b+t*1.7)+.032,'YXZ');
  // Leave a little clearance between neighbours at passing points.
  for(let j=0;j<i;j++){
    gap.subVectors(tmp.position,centers[j]);const d2=gap.x*gap.x+gap.y*gap.y*3.4+gap.z*gap.z*4;
    if(d2<.37){
     const f=1.-d2/.37;
     tmp.position.y+=.2*f*Math.tanh(gap.y*16+.01);
     tmp.position.z+=.17*f*Math.tanh(gap.z*15+.01)
    }
  }
  centers[i].copy(tmp.position);
  tmp.updateMatrix();school.forEach(o=>o.setMatrixAt(i,tmp.matrix))
 }
 school.forEach(o=>o.instanceMatrix.needsUpdate=true)
}
const background=add(new T.Mesh(new T.SphereGeometry(32,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:`
 varying vec3 w;
 void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec3 w;uniform float t,day,warm;uniform vec3 tint;
 void main(){
 vec3 v=normalize(w-cameraPosition);
 float k=clamp(.62+v.y*1.18,.0,1.);
 float hot=exp(-distance(v.xy,vec2(-.15,.36))*4.);
 float shafts=.65+.35*sin(64.*v.x+13.*v.y+sin(t*.76+v.x*23.)*1.5);
 vec3 col=mix(vec3(.003,.018,.023),vec3(.035,.212,.25),k*k)+hot*vec3(.23,.53,.46)*shafts;
 gl_FragColor=vec4(col*tint*(.17+day*.76),1.);
 }`})));background.renderOrder=-3;
const water=add(new T.Mesh(new T.PlaneGeometry(32,22),new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:U,transparent:true,depthWrite:false,
 vertexShader:'varying vec3 p; void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}',
 fragmentShader:`varying vec3 p;uniform float t,day;uniform vec3 tint;
 void main(){vec2 v=p.xz; float a=sin(v.x*4.2+cos(v.y*2.5+t)+t*.74)+sin(v.y*9.2+v.x*1.6+t*1.2+sin(v.x*5.-t*.62))+.38*cos(v.x*7.+v.y*18.-t*2.);
 float lum=pow(max(0.,a*.46),4.);float b=exp(-length(v+vec2(1.8,.0))*.28);
 gl_FragColor=vec4(tint*(.085+b*(.48+lum*3.))*day,.63*(1.-smoothstep(3.,10.,abs(p.z))));}
 `})));
water.rotation.x=Math.PI/2;water.position.y=5.53;water.renderOrder=1;
const columns=new T.BufferGeometry(),rpos=[],ruv=[],rc=[];
for(let i=0;i<29;i++){
 const x=R(-4.4,1.5),z=R(-2,1.4),wid=R(.08,.81),strength=R(.025,.13),lean=1.7+x*.18;
 for(const [u,v] of [[0,1],[0,0],[1,1],[1,1],[0,0],[1,0]]){
  rpos.push(x+(u-.5)*wid*(2.-v)+lean*(1-v),.12+5.4*v,z+(1-v)*.42);ruv.push(u,v);rc.push(strength)
 }
}
columns.setAttribute('position',attr(rpos,3));columns.setAttribute('uv',attr(ruv,2));columns.setAttribute('power',attr(rc,1));
const rays=add(new T.Mesh(columns,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,forceSinglePass:true,vertexShader:`
 attribute float power;varying float amp;varying vec2 v;uniform float t;
 void main(){v=uv;amp=power;vec3 p=position;p.x+=.18*sin(amp*50.+t*.48);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying float amp;varying vec2 v;uniform float t,day,beam;uniform vec3 tint;
 void main(){float f=sin(v.x*3.14159);float a=amp*f*f*(.6+.4*sin(amp*192.+t*.65))*smoothstep(.03,.88,v.y)*beam;
 gl_FragColor=vec4(tint*day,a);}`})));rays.renderOrder=2;
const dust=new T.BufferGeometry(),specks=[],sizes=[];
for(let i=0;i<820;i++){specks.push(R(-5.8,5.8),R(0,5.4),R(-2.9,3.5));sizes.push(rand())}
dust.setAttribute('position',attr(specks,3));dust.setAttribute('size',attr(sizes,1));
const particles=add(new T.Points(dust,new T.ShaderMaterial({uniforms:U,blending:T.AdditiveBlending,transparent:true,depthWrite:false,vertexShader:`
 attribute float size;uniform float t,flow,current;varying float a;
 void main(){vec3 v=position;v.y=mod(v.y+current*(.022+.09*size),5.4);
 v.x+=.22*sin(current*.41+v.y*2.)+.09*cos(current*size+v.z);vec4 p=modelViewMatrix*vec4(v,1.);
 gl_Position=projectionMatrix*p;gl_PointSize=clamp((7.+size*21.)/max(1.,-p.z),1.,8.);
 a=(.18+.67*size)*smoothstep(.0,.9,v.y)*(.73+.27*sin(t+v.x*31.));}`,fragmentShader:`
 varying float a; uniform float day;uniform vec3 tint;
 void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(tint*(day+.16),a*(1.-smoothstep(.05,.5,r)));}`})));particles.renderOrder=3;
// HDR bright-pass, separable Gaussian blur, then linear-light composite and film rolloff.
const full=renderer.extensions.has('EXT_color_buffer_float'),mkRT=(depthBuffer=false)=>new T.WebGLRenderTarget(2,2,{type:full?T.HalfFloatType:T.UnsignedByteType,depthBuffer});
const frame=mkRT(true),low=mkRT(),blur=mkRT(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;
const fx={...U,source:{value:frame.texture},bloomTex:{value:low.texture},stepSize:{value:new T.Vector2(1,1)}};
const pass=fragmentShader=>new T.ShaderMaterial({uniforms:fx,depthWrite:false,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D source;uniform vec2 stepSize;\n'+fragmentShader});
const bright=pass(`void main(){vec3 c=texture2D(source,v).rgb;gl_FragColor=vec4(c*smoothstep(.46,1.34,max(max(c.r,c.g),c.b)),1.);}`);
const gaussian=pass(`void main(){vec2 a=stepSize*1.384615,b=stepSize*3.230769;
 gl_FragColor=texture2D(source,v)*.227027+(texture2D(source,v+a)+texture2D(source,v-a))*.316216+(texture2D(source,v+b)+texture2D(source,v-b))*.07027;}`);
const composite=pass(`uniform sampler2D bloomTex;uniform float glow;
 void main(){vec3 rgb=texture2D(source,v).rgb+glow*texture2D(bloomTex,v).rgb;
 float edge=dot(v-.5,v-.5);
 rgb*=1.24-1.12*edge;rgb=max(vec3(0.),rgb-vec3(.009,.012,.011));
 rgb=rgb*(2.51*rgb+.03)/(rgb*(2.43*rgb+.59)+.14);
 float l=dot(rgb,vec3(.2,.72,.08));rgb=mix(vec3(l),rgb,1.12);
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
 }`);
function drawPass(shader,texture,target){fx.source.value=texture;quad.material=shader;renderer.setRenderTarget(target);renderer.render(quad,screenCam)}
function render(){
 renderer.setRenderTarget(frame);renderer.render(scene,cam);
 if(U.glow.value>.001){
  drawPass(bright,frame.texture,low);fx.stepSize.value.set(1.35/low.width,0);drawPass(gaussian,low.texture,blur);
  fx.stepSize.value.set(0,1.35/low.height);drawPass(gaussian,blur.texture,low)
 }
 drawPass(composite,frame.texture,null)
}
const modes={
 dawn:[0xffbc73,2.95,0xffda9a,0x502e22,.87,0x566056,0xffcf86,.82],
 day:[0xfff7ce,3.65,0xd6fff5,0x486758,1.15,0x105057,0xaffff2,1],
 night:[0x79baff,.82,0x6999d0,0x204567,.64,0x061b3c,0x4788ff,.22]
};
let mode='day',paused=matchMedia('(prefers-reduced-motion: reduce)').matches,quality=1,speed=1,dirty=true;
function light(k){
 mode=k;
 const [a,b,c,d,e,f,g,h]=modes[k],l=+$('power').value/100;
 sun.color.setHex(a);sun.intensity=b*l;sky.color.setHex(c);sky.groundColor.setHex(d);sky.intensity=e*(.3+l*.7);scene.fog.color.setHex(f).multiplyScalar(.4+.6*l);U.day.value=h*l;U.tint.value.setHex(g);
 document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===k));
 dirty=true
}
let zoom=1,yaw=0,pitch=.01,drag=new Map(),pinch=0;
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(1.85,devicePixelRatio*1.32,Math.sqrt(1770000/(w*h)))*quality;
 const W=Math.floor(w*ratio),H=Math.floor(h*ratio);
 renderer.setSize(W,H,false);frame.setSize(W,H);low.setSize(Math.ceil(W/4),Math.ceil(H/4));blur.setSize(Math.ceil(W/4),Math.ceil(H/4));
 cam.aspect=w/h;cam.fov=cam.aspect<1?49:37;cam.updateProjectionMatrix();dirty=true
}
function pose(){
 const w=cam.aspect,dist=(w<1?9.9: w>1.9?8.6:9.3)/zoom;
 cam.position.set(sin(yaw)*dist*cos(pitch),2.57+dist*sin(pitch),dist*cos(yaw)*cos(pitch));
 cam.lookAt(0,2.54,0)
}
function scale(mult){zoom=clamp(zoom*mult,.96,1.85);dirty=true}
function distance(){const [a,b]=[...drag.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag.set(e.pointerId,{x:e.clientX,y:e.clientY});if(drag.size===2)pinch=distance()};
canvas.onpointermove=e=>{
 const a=drag.get(e.pointerId);if(!a)return;
 drag.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(drag.size===2){const d=distance();if(d&&pinch)scale(d/pinch);pinch=d}
 else {yaw=clamp(yaw-(e.clientX-a.x)*.004,-.67,.67);pitch=clamp(pitch+(e.clientY-a.y)*.0035,-.145,.21)}
 dirty=true
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>drag.delete(e.pointerId);
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))};
function reset(){yaw=0;pitch=.01;zoom=1;dirty=true}
$('reset').onclick=reset;$('plus').onclick=()=>scale(1.16);$('minus').onclick=()=>scale(1/1.16);
function pauseLabel(){$('pause').innerHTML=paused?icon('play'):icon('pause');$('pause').title=translations?translations[paused?20:21]:paused?'Devam et':'Duraklat';$('pause').setAttribute('aria-label',$('pause').title)}
$('pause').onclick=()=>{paused=!paused;pauseLabel();dirty=true};
$('capture').onclick=()=>{pose();render();let a=document.createElement('a');a.href=canvas.toDataURL('image/jpeg',.94);a.download='Exodex-45P.jpg';a.click()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
if(!document.fullscreenEnabled)$('full').hidden=true;
document.onfullscreenchange=()=>{$('full').innerHTML=icon(document.fullscreenElement?'shrink':'expand')};
$('settings').onclick=()=>{const p=$('panel');p.hidden=!p.hidden;$('settings').setAttribute('aria-expanded',!p.hidden)};
$('close').onclick=()=>$('settings').click();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('panel').hidden)$('close').click();if(e.target.tagName==='INPUT')return;if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('pause').click()}if(e.key==='0')reset()});
document.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>light(el.dataset.mode));
const opts=new URLSearchParams(location.search+location.hash.replace('#','&'));
if(opts.get('n')&&Number.isFinite(+opts.get('n')))$('fish').value=clamp(+opts.get('n'),0,24);
function controls(){
 document.querySelectorAll('[type=range]').forEach(i=>{i.style.setProperty('--v',100*(i.value-i.min)/(i.max-i.min)+'%');$(i.id+'Val').textContent=i.value+(i.id==='fish'?'':'%')});
 U.gi.value=+$('indirect').checked;U.flow.value=+$('flow').value/100;U.beam.value=+$('beams').checked;U.glow.value=+$('bloom').value/100;
 count=+$('fish').value;particles.visible=$('dust').checked;
 if(first||sun.castShadow!==$('shadow').checked){sun.castShadow=$('shadow').checked;renderer.shadowMap.needsUpdate=true}
 for(let m of textured)m.normalScale.setScalar($('normal').checked?.79:0);
 const q=$('eco').checked?.7:1;if(first||q!==quality){quality=q;resize()}light(mode);animateFish(swimClock);
 $('stat').innerText=count+' '+(translations?.[19]||'Hengeli rasbora');
}
$('panel').oninput=controls;
window.addEventListener('resize',resize);
let last=0,first=true;
function loop(now){
 requestAnimationFrame(loop);
 if(document.hidden||(!dirty&&paused)||(!dirty&&now-last<(quality<1?40:22)))return;
 let dt=Math.min((now-last)/1000,.075);last=now;
 if(!paused){clock+=dt;swimClock+=dt*speed;U.t.value=clock;U.current.value+=dt*U.flow.value}
 animateFish(swimClock);pose();render();dirty=false;
 if(first){first=false;document.body.classList.add('ready')}
}
controls();pauseLabel();requestAnimationFrame(loop);
