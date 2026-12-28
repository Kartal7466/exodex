import bpy,math,random,json,struct,gzip,os
from mathutils import Vector,noise
from math import pi,sin,cos,sqrt,exp
os.chdir(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=6;sc.cycles.max_bounces=3;sc.cycles.diffuse_bounces=3
sc.world=bpy.data.worlds.new('River sky')
sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.42,.72,.76,1)
sc.world.node_tree.nodes['Background'].inputs[1].default_value=.75
random.seed(451)
R=random.uniform
def V(x,y,z):return Vector((x,-z,y))
def xyz(v):return (v.x,v.z,-v.y)
def mat(n,color,rough):
 m=bpy.data.materials.new(n);m.use_nodes=True
 b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough
 return m
mats=[mat('Sand',(.57,.42,.24),.8),mat('Slate',(.17,.18,.13),.84),mat('Wood',(.2,.083,.028),.9),mat('Hengeli',(.84,.25,.05),.33),mat('Fins',(.95,.24,.05),.41)]
parts=[]
def make(name,p,f,k,uv):
 me=bpy.data.meshes.new(name);me.from_pydata(p,[],f);me.update()
 ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob)
 me.materials.append(mats[k])
 for q in me.polygons:q.use_smooth=True
 u=me.uv_layers.new()
 for l in me.loops:u.data[l.index].uv=uv[l.vertex_index]
 a=me.color_attributes.new(name='Indirect',type='FLOAT_COLOR',domain='POINT')
 me.color_attributes.active_color=a;me.color_attributes.render_color_index=0
 parts.append((ob,k,uv))
 return ob
def grid(n,m):return [(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(m) for i in range(n)]
def g(x,z):
 return .08+.015*sin(x*2+z*3)+.023*cos(z*1.8-x)+.2*max(0,-z/3)+1.15*exp(-((x+3.6)/2.0)**2-((z+.65)/2.3)**2)+.8*exp(-((x-3.65)/1.9)**2-((z+.6)/2.6)**2)
n,m=80,48
p=[];uv=[]
for j in range(m+1):
 for i in range(n+1):
  x=(i/n-.5)*12;z=(.5-j/m)*7.2
  p.append(V(x,g(x,z),z));uv.append((i/n,j/m))
make('River sand',p,grid(n,m),0,uv)
rocks=[(-3.5,.05,1.72,1.42,1.39),(-2.18,.65,.96,.88,.8),(-1.45,.78,.54,.41,.45),(-4.72,1.45,1.4,.9,1.1),(-2.95,1.65,.88,.55,.73),(3.7,-.15,1.62,1.19,1.36),(2.47,.38,1.12,.76,1),(1.92,1.22,.49,.46,.64),(3.05,1.38,.76,.61,.75),(4.63,1.78,1.1,.79,1.03),(-.92,-1.57,.58,.39,.53),(.91,-2,.52,.44,.66)]
for a in range(25):
 z=R(-1.6,2.7);x=random.choice([-1,1])*R(1.12,4.7);s=R(.11,.47)
 rocks.append((x,z,s,s*R(.38,.9),s*.9))
for l,(x,z,w,h,d) in enumerate(rocks):
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4 if w>.8 else 3,radius=1)
 tmp=bpy.context.object
 p=[];uv=[]
 tilt=R(-.5,.55)
 for v in tmp.data.vertices:
  a,c,b=v.co; t=1+.24*noise.noise(Vector((a*1.5,c*1.5,b*1.5+l)),noise_basis='PERLIN_ORIGINAL')+.12*sin(a*5+c*3+b*2+l)+.044*sin(a*8+b*22)
  u=x+(a+tilt*b)*w*t;y=g(x,z)+h*(b*t+.07);v=z-c*d*t
  p.append(V(u,y,v));uv.append((u+v*.63,y+.37*v-.19*u))
 f=[tuple(q.vertices) for q in tmp.data.polygons];bpy.data.objects.remove(tmp,do_unlink=True);make('Basalt',p,f,1,uv)
def limb(coords,r,stage=0):
 pts=[V(*x) for x in coords];p=[];uv=[];n=10 if r>.13 else 6
 vls=[];lens=0
 for i in range(len(pts)-1):
  a,b,c,d=pts[max(i-1,0)],pts[i],pts[i+1],pts[min(len(pts)-1,i+2)]
  for j in range(5):
   t=j/5
   vls.append((2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)*.5)
 vls.append(pts[-1])
 axis=Vector((0,1,0))
 for i,v in enumerate(vls):
  t=i/(len(vls)-1);u=(vls[min(len(vls)-1,i+1)]-vls[max(i-1,0)]).normalized()
  a=u.cross(axis).normalized();axis=a.cross(u).normalized()
  if i:lens+=(v-vls[i-1]).length
  for j in range(n+1):
   theta=2*pi*j/n
   k=r*(.025+(1-t)**1.16)*(.94+.12*sin(theta*3+t*8)+.11*cos(theta*5-t*2)+.1*sin(t*17))
   p.append(v+(a*cos(theta)-axis*sin(theta))*k);uv.append((j/n,lens*.18))
 make('Mopani',p,grid(n,len(vls)-1),2,uv)
 if stage:
  for i in range(2,len(pts)-1):
   start=pts[i];delta=(pts[i+1]-pts[i-1])*.44
   dv=V(R(-.5,.5),R(-.32,.64),R(-.27,.27))
   a=start+delta*.52+dv*.45;b=a+delta*.61+dv*.9
   limb([xyz(start),xyz(a),xyz(b),xyz(b+delta*.6+dv*.35+V(.1,.12,-.1))],r*.29*(1-i/len(pts)),stage-1)
limb([(-4.5,.65,.5),(-3.5,1.9,.7),(-2.94,2.49,.24),(-2.36,2.83,-.04),(-1.76,3.7,-.34),(-.82,4.21,-.36),(.16,4.8,-.65)],.55,1)
limb([(-4,1.6,.75),(-3.15,2.13,.93),(-2.65,2.55,.68),(-1.65,2.74,.75),(-.9,3.07,.52),(-.24,3.22,.44),(.55,3.73,.5)],.34,1)
limb([(-3.35,1.73,.28),(-3.15,2.7,.2),(-3.5,3.54,.3),(-3.23,4.34,.54),(-3.46,5.49,.69)],.28,1)
limb([(-3,2.42,.55),(-2.8,1.9,1.19),(-2.41,1.54,1.36),(-2,1.2,1.6),(-1.7,.7,1.62),(-.95,.23,1.99)],.26,1)
limb([(4.9,.7,.48),(4,1.68,.31),(3.46,1.93,.59),(2.91,2.42,.38),(2.2,2.77,.3),(1.6,3.51,.04)],.44,1)
limb([(4.2,1.43,.52),(3.65,2.14,.62),(3.55,2.8,.12),(3.71,3.55,.04),(3.33,4.19,-.3)],.26,1)
limb([(3.6,2,.6),(3.08,1.54,1.03),(2.57,1.36,1.12),(2.21,.78,1.37),(1.57,.38,1.52),(.8,.1,1.48)],.25,1)
bpy.ops.object.light_add(type='AREA',location=V(-2.4,6,1))
l=bpy.context.object;l.data.energy=690;l.data.shape='DISK';l.data.size=4
bpy.ops.object.select_all(action='DESELECT')
for ob,k,uv in parts:ob.select_set(True)
bpy.context.view_layer.objects.active=parts[0][0]
sc.render.bake.target='VERTEX_COLORS'
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'INDIRECT'},target='VERTEX_COLORS')
print('GI',list(parts[0][0].data.color_attributes['Indirect'].data[1850].color))
# Body and fins face local +X. UV.x drives the lateral body wave.
p=[];uv=[];n=18
profile=[(-.36,.038,.019,.009),(-.31,.043,.026,.013),(-.24,.066,.036,.015),(-.163,.099,.053,.014),(-.06,.131,.069,.011),(.045,.143,.077,.009),(.15,.134,.073,.005),(.23,.107,.061,.003),(.28,.066,.046,-.012),(.336,.016,.009,-.022)]
for x,h,d,up in profile:
 for j in range(n+1):
  a=j*pi*2/n
  p.append(V(x,up+cos(a)*h,sin(a)*d));uv.append((x,up+cos(a)*h))
fish=make('Trigonostigma hengeli',p,grid(n,len(profile)-1),3,uv)
def fin(points):
 p=[V(*v) for v in points]
 return make('Rays',p,[(0,i,i+1) for i in range(1,len(p)-1)],4,[(x,y) for x,y,z in points])
fin([(-.30,.012,0),(-.36,.046,0),(-.60,.155,0),(-.563,.073,0),(-.48,.009,0),(-.56,-.064,0),(-.605,-.134,0),(-.36,-.024,0)])
fin([(-.02,.121,0),(-.039,.198,0),(-.125,.251,0),(-.123,.19,0),(-.177,.094,0)])
fin([(-.105,-.084,0),(-.209,-.132,0),(-.216,-.056,0)])
for s in [-1,1]:
 fin([(.15,-.018,.066*s),(.057,-.06,.141*s),(.014,-.106,.136*s),(.116,-.066,.055*s)])
 fin([(.04,-.107,.02*s),(-.078,-.186,.052*s),(-.046,-.095,.02*s)])
def i16(t):return max(-32767,min(32767,round(t*32767)))
buf=bytearray()
for ob,k,uv in parts:
 m=ob.data;m.calc_loop_triangles();a=m.color_attributes['Indirect']
 buf.extend(struct.pack('<BHH',k,len(m.vertices),len(m.loop_triangles)))
 for v in m.vertices:
  rgb=a.data[v.index].color[:3];u,w=uv[v.index]
  buf.extend(struct.pack('<5h3b3B',*[i16(x/12) for x in xyz(v.co)],i16(u/16),i16(w/16),*[round(t*127) for t in xyz(v.normal)],*[min(255,round(255*max(0,t)**.5)) for t in rgb]))
 for t in m.loop_triangles:buf.extend(struct.pack('<3H',*t.vertices))
 if k>2:ob.location=V(0,2.3,1)
open('river.bin','wb').write(gzip.compress(buf))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('River.blend'),compress=True)
