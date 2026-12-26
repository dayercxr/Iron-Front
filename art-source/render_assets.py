                                                                               
                                                                       
   
import bpy, math, random, os, sys
from mathutils import Vector
from math import sin,cos,pi
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'rendered-assets');os.makedirs(OUT,exist_ok=True)
random.seed(77213)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
S=bpy.context.scene
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=32
S.cycles.use_denoising=False;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.09
S.render.film_transparent=True;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
S.render.resolution_percentage=100
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.25
S.world.color=(.45,.45,.45)
S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.72,.79,.85,1);S.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.65
bpy.ops.object.light_add(type='SUN',location=(-10,-12,20));sun=bpy.context.object;sun.rotation_euler=(.40,-.52,-.4);sun.data.energy=2.8;sun.data.angle=.055
bpy.ops.object.camera_add(location=(0,-20,34));camera=bpy.context.object;camera.data.type='ORTHO';S.camera=camera
ELEV=math.radians(60);ROW=15;CELL=224;COLS=8
def mat(name,rgb,metal=0,rough=.7,grain=95,bump=.045):
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
 p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if grain:
  t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=grain;t.inputs['Detail'].default_value=2.5;t.inputs['Roughness'].default_value=.75
  ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.17;ramp.color_ramp.elements[0].color=(*(c*.57 for c in rgb),1);ramp.color_ramp.elements[1].position=.82;ramp.color_ramp.elements[1].color=(*(min(1,c*1.15) for c in rgb),1)
  l.new(t.outputs['Fac'],ramp.inputs['Fac']);l.new(ramp.outputs['Color'],p.inputs['Base Color'])
  b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.28;b.inputs['Distance'].default_value=bump;l.new(t.outputs['Fac'],b.inputs['Height']);l.new(b.outputs['Normal'],p.inputs['Normal'])
 return m
PAINT=mat('Desert CARC paint',(.43,.39,.27),.32,.62,90,.025)
GREEN=mat('Olive CARC paint',(.205,.255,.17),.3,.64,90,.025)
ARMOR=mat('Armor edges',(.29,.29,.22),.5,.58,140,.012)
TRACK=mat('Manganese steel tracks',(.055,.065,.055),.55,.73,160,.03)
RUBBER=mat('Rubber and tire blocks',(.028,.036,.03),.08,.89,110,.015)
STEEL=mat('Unpainted steel',(.22,.25,.23),.8,.42,160,.012)
BLACK=mat('Deep cavities',(.018,.026,.024),.2,.75,0)
GLASS=mat('Optical glass',(.045,.12,.13),.65,.17,0)
CANVAS=mat('Canvas stowage',(.29,.28,.18),0,.95,125,.04)
WHITE=mat('Dusty white markings',(.72,.72,.61),0,.8,0)
LEAF=mat('Palm leaf',(.14,.21,.075),0,.83,95,.025)
PINE=mat('Evergreen needles',(.075,.125,.085),0,.94,120,.03)
SNOW=mat('Frost on branches',(.64,.69,.63),0,.94,80,.055)
TRUNK=mat('Palm bark',(.30,.22,.115),0,.9,70,.06)
STONE=mat('Fractured sedimentary rock',(.22,.205,.17),0,.92,58,.15)
CONCRETE=mat('Weathered concrete',(.40,.39,.32),0,.9,58,.065)
BLUE=mat('Coalition blue paint',(.105,.31,.49),.12,.75,95,.016)
RED=mat('Opposition red paint',(.48,.15,.10),.12,.75,95,.016)
NEUTRAL=mat('Unoccupied steel',(.34,.35,.31),.2,.8,80,.015)
ASPHALT=mat('Helipad asphalt',(.09,.105,.095),0,.94,130,.035)
parts=[]
def remember(o,m):
 if m:o.data.materials.append(m)
 parts.append(o);return o
def cube(name,loc,scale,m,bevel=.04):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  q=o.modifiers.new('Machined edges','BEVEL');q.width=bevel;q.segments=2
  bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=q.name)
  q=o.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL')
 return remember(o,m)
def cyl(name,loc,r,depth,m,verts=16,axis='Z'):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth,location=loc);o=bpy.context.object;o.name=name
 if axis=='Y':o.rotation_euler.x=pi/2
 elif axis=='X':o.rotation_euler.y=pi/2
 q=o.modifiers.new('Edge wear','BEVEL');q.width=.025;q.segments=2;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=q.name)
 for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 return remember(o,m)
def mesh(name,verts,faces,m):
 data=bpy.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update();o=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(o);return remember(o,m)
def wedge(name,x0,x1,w0,w1,z0,z1,h,m):
 vs=[(x0,-w0,z0),(x0,w0,z0),(x1,w1,z1),(x1,-w1,z1),(x0,-w0,z0+h),(x0,w0,z0+h),(x1,w1,z1+h),(x1,-w1,z1+h)]
 o=mesh(name,vs,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(3,7,6,2),(0,4,7,3),(1,2,6,5)],m)
 q=o.modifiers.new('Rolled edges','BEVEL');q.width=.06;q.segments=2;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=q.name);return o
def rod(name,a,b,r,m):
 d=Vector(b)-Vector(a);o=cyl(name,(Vector(a)+Vector(b))/2,r,d.length,m,8);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def finish(name):
 global parts
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.convert(target='MESH');bpy.ops.object.join();o=bpy.context.object;o.name=name;bpy.context.scene.cursor.location=(0,0,0);bpy.ops.object.origin_set(type='ORIGIN_CURSOR');parts=[];o.hide_render=True;return o
def tank(model=0):
 cube('Hull belly',(-.3,0,.82),(6.8,2.84,.8),ARMOR,.13)
 wedge('Abrams glacis',-3.6,3.7,1.68,1.55,.88,1.28,.46,PAINT)
                                                     
 cube('Engine deck',(-2.35,0,1.5),(2.25,2.82,.18),PAINT)
 for i in range(15):cube('Engine louvers',(-3.2+i*.115,0,1.61),(.045,2.3,.06),ARMOR,.006)
 cube('Rear turbine exhaust',(-3.72,0,1.12),(.16,2.65,.60),BLACK)
 for i in range(12):cube('Exhaust grating',(-3.81,-1.20+i*.22,1.12),(.04,.065,.57),STEEL,.005)
 for sy in [-1,1]:
  y=sy*1.64
  cube('Track run',(0,y,.62),(7.1,.63,1.02),TRACK,.25)
  for j in range(7):
   x=-2.8+j*.92;cyl('Road wheel',(x,y+sy*.31,.61),.39,.075,RUBBER,20,'Y');cyl('Road wheel hub',(x,y+sy*.36,.61),.22,.08,PAINT,14,'Y');cyl('Wheel bolt',(x,y+sy*.405,.61),.065,.035,ARMOR,10,'Y')
  for j in range(29):
   x=-3.25+j*.23;cube('Tread top',(x,y,1.18),(.13,.68,.075),STEEL,.009);cube('Tread pad',(x,y,.075),(.12,.61,.055),RUBBER,.006)
  for j in range(6):cube('Side skirt panel',(-2.8+j*1.08,sy*1.99,1.22),(1.03,.12,.7),PAINT,.025)
  for j in [-2.8,2.8]:cube('Fender mudguards',(j,sy*1.72,1.45),(.8,.72,.12),PAINT)
                                                                        
 cyl('Turret bearing',(-.05,0,1.66),1.21,.2,ARMOR,32)
 wedge('Turret bustle',-2.0,.0,1.25,1.31,1.86,1.93,.62,PAINT)
 wedge('Right turret cheek',-.1,1.70,.0,.98,1.95,1.93,.58,PAINT)
 wedge('Left turret cheek',-.1,1.70,1.23,.95,1.95,1.93,.58,PAINT)
 cube('Flat turret roof',(-.1,0,2.48),(2.65,2.25,.13),PAINT)
 cube('Gun mantlet',(1.44,0,2.12),(.72,.67,.58),ARMOR,.11)
 cyl('120mm smoothbore',(3.43,0,2.22),.105,3.85,PAINT,16,'X');cyl('Bore evacuator',(3.02,0,2.22),.165,.60,PAINT,16,'X');cyl('Muzzle',(5.37,0,2.22),.12,.12,STEEL,16,'X');cyl('Dark bore',(5.439,0,2.22),.083,.005,BLACK,16,'X')
 for y in [-.78,.72]:
  cyl('Crew hatch',(-.36,y,2.60),.40,.11,ARMOR,24);cyl('Hatch top',(-.36,y,2.68),.34,.06,PAINT,24)
 cube('Commander periscope',(.15,-.77,2.78),(.32,.22,.22),ARMOR);cube('Vision block',(.33,-.77,2.79),(.025,.18,.11),GLASS,.004)
 rod('M2 pintle',(-.58,-.77,2.72),(-.58,-.77,3.06),.055,STEEL);cube('M2 receiver',(-.28,-.77,3.11),(.62,.15,.14),STEEL,.015);cyl('M2 barrel',(.25,-.77,3.11),.028,.55,STEEL,8,'X')
 for i in range(2):rod('Whip antenna',(-1.45,(-1 if i else 1)*1.1,2.48),(-1.65,(-1 if i else 1)*1.14,4.17),.012,BLACK)
 for y in [-1.37,1.37]:
  for i in range(4):cyl('Smoke grenade launcher',(.5+i*.15,y,2.20),.065,.19,BLACK,8,'Y')
 cube('Bustle stowage rack',(-2.10,0,2.35),(.32,2.58,.53),ARMOR,.025)
 for i in range(4):cube('Stowage bags',(-2.29,-.95+i*.59,2.39),(.37,.49,.40),CANVAS,.10)
 for sy in [-1,1]:
  cube('Headlight surround',(3.17,sy*1.37,1.79),(.38,.29,.18),ARMOR);cube('Headlight lens',(3.37,sy*1.37,1.79),(.025,.22,.1),WHITE,.009)
  cube('Recognition panel',(-.55,sy*1.42,2.31),(.72,.04,.24),WHITE,.006)
 if model>0:
  cyl('CITV turret',(.64,.74,2.75),.23,.38,ARMOR,16);cube('CITV optics',(.86,.74,2.80),(.03,.29,.19),GLASS,.006)
  for sy in [-1,1]:
   for i in range(5):cube('Reactive armor module',(-2.15+i*.92,sy*2.10,1.31),(.83,.22,.55),PAINT,.04)
 if model>1:
  for sy in [-1,1]:
   cube('Active protection sensor',(-.1,sy*1.43,2.48),(.6,.19,.25),ARMOR);cube('APS radar',(-.1,sy*1.54,2.48),(.45,.035,.14),GLASS,.005)
  cube('Roof armor package',(.2,0,2.64),(1.1,.84,.12),PAINT)
 return finish('Abrams model '+str(model))
def heli(attack=0):
                                                                                  
 def ellipsoid(name,loc,scale,m):
  bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=loc);o=bpy.context.object;o.name=name;o.scale=scale
  for p in o.data.polygons:p.use_smooth=True
  return remember(o,m)
 ellipsoid('Fuselage',(0,0,1.55),(2.45,.66,.71),PAINT)
 ellipsoid('Nose glazing',(1.05,0,1.92),(1.25,.59,.45),GLASS)
 rod('Cockpit divider',(.8,-.59,1.83),(.8,.59,1.83),.06,PAINT)
 cube('Canopy roof',(.45,0,2.27),(1.26,.80,.12),PAINT)
 for sy in [-1,1]:
  ellipsoid('Turboshaft engine',(-1.1,sy*.60,1.98),(1.12,.36,.37),ARMOR);cyl('Engine intake',(-.1,sy*.60,2.01),.23,.08,BLACK,16,'X');cyl('IR exhaust',(-2.05,sy*.60,1.98),.25,.37,STEEL,16,'X')
  wedge('Stub wing',-.95,.33,.63,2.03,1.30,1.30,.13,PAINT)
  for yy in [1.32,1.82]:
   y=sy*yy;cyl('Rocket pod',(.3,y,1.15),.20,1.28,ARMOR,12,'X');cyl('Rocket pod front',(.97,y,1.15),.18,.025,BLACK,12,'X')
   if attack:cyl('Hellfire missile',(.1,y,1.51),.065,1.25,STEEL,10,'X')
  rod('Landing strut',(.0,sy*.38,1.19),(-.2,sy*.9,.45),.065,STEEL);cyl('Main landing tire',(-.2,sy*.93,.36),.25,.18,RUBBER,16,'Y')
 wedge('Tail boom',-6.1,-1.5,.10,.33,1.44,1.6,.25,PAINT)
 mesh('Vertical stabilizer',[(-6.0,-.08,1.5),(-6.0,-.08,3.45),(-5.26,-.08,3.15),(-5.15,-.08,1.5)],[(0,1,2,3)],PAINT)
 cube('Horizontal stabilizer',(-4.8,0,1.65),(.64,2.12,.09),PAINT)
 cyl('Tail rotor mast',(-5.78,-.23,2.62),.075,.37,STEEL,12,'Y')
 for a in [0,pi/2]:
  o=cube('Tail rotor',(-5.78,-.44,2.62),(.06,.04,1.28),BLACK,.005);o.rotation_euler.y=a
 rod('Main rotor mast',(-.65,0,2.1),(-.65,0,3.03),.095,STEEL);cyl('Rotor hub',(-.65,0,3.04),.25,.13,ARMOR,16)
 cyl('Chin cannon',(2.1,0,1.11),.055,.78,STEEL,10,'X');ellipsoid('TADS sensor',(2.28,0,1.54),(.33,.4,.30),BLACK)
 cyl('Tail wheel',(-4.8,0,.68),.17,.13,RUBBER,12,'Y');rod('Tail wheel strut',(-4.8,0,.75),(-4.5,0,1.5),.04,STEEL)
 return finish('Gunship '+str(attack))
def bunker(kind,owner):
 color=[NEUTRAL,BLUE,RED][owner]
 cyl('Earthwork footing',(0,0,.05),4.65,.16,CONCRETE,6)
 cyl('Concrete hex bunker',(0,0,.48),4.23,.85,CONCRETE,6)
 cyl('Armored sloping top',(0,0,.98),3.89,.28,color,6)
 cyl('Inset roof',(0,0,1.14),3.46,.10,CONCRETE,6)
 for a in [i*pi/3 for i in range(6)]:
  x=cos(a)*3.87;y=sin(a)*3.87;o=cube('Firing slit',(x,y,.67),(.95,.07,.16),BLACK,.01);o.rotation_euler.z=a+pi/2
                                                      
  o=cube('Parapet panel',(cos(a)*3.67,sin(a)*3.67,1.29),(2.85,.28,.32),color,.035);o.rotation_euler.z=a+pi/2
 if kind=='air':
  cyl('Helipad',(0,0,1.26),2.95,.09,ASPHALT,48)
  for x in [-.65,.65]:cube('H marking',(x,0,1.32),(.25,2.15,.012),WHITE,.0)
  cube('H crossbar',(0,0,1.32),(1.3,.24,.012),WHITE,.0)
  for a in [i*pi/8 for i in range(16)]:o=cube('Landing ring',(cos(a)*2.6,sin(a)*2.6,1.32),(.65,.1,.012),WHITE,0);o.rotation_euler.z=a+pi/2
 elif kind=='relay':
  cube('Radio shelter',(0,0,1.70),(2.6,2.5,1.1),ARMOR,.1)
  for x,y in [(-.6,-.6),(.6,-.6),(.6,.6),(-.6,.6)]:rod('Mast truss',(x,y,2.2),(x*.1,y*.1,6.0),.055,STEEL)
  for z in [2.6,3.4,4.2,5.0]:rod('Mast brace',(-.6*(1-(z-2.2)/4),-.4,z),(.6*(1-(z-2.2)/4),.4,z+.45),.04,STEEL)
  cyl('Radar dish',(0,0,5.1),.90,.13,WHITE,24,'Y');rod('Antenna',(0,0,5.1),(0,0,6.9),.025,STEEL)
 elif kind=='fort':
  cyl('Heavy pillbox',(0,0,1.73),2.6,1.15,ARMOR,6);cyl('Pillbox armored roof',(0,0,2.35),2.8,.2,CONCRETE,6)
  cyl('Gun turret',(0,0,2.66),.85,.45,color,12);cyl('Twin cannon',(1.25,-.22,2.79),.075,2.0,STEEL,12,'X');cyl('Twin cannon',(1.25,.22,2.79),.075,2.0,STEEL,12,'X')
 else:
  cube('Armored hangar',(0,.2,1.88),(4.8,3.0,1.42),color,.10)
  cube('Corrugated roof',(0,.2,2.62),(5.05,3.22,.15),CONCRETE)
  for x in [i*.3-2.25 for i in range(16)]:cube('Roof ribs',(x,.2,2.72),(.045,3.12,.06),ARMOR,.008)
  cube('Garage door',(0,-1.33,1.75),(3.0,.04,1.07),BLACK,.01)
  for i in range(8):cube('Door ribs',(0,-1.37,1.34+i*.12),(2.9,.03,.035),ARMOR,.004)
  if kind=='hq':
   cube('Command tower',(-1.3,.5,3.10),(1.4,1.45,1.1),color)
   cube('Command glazing',(-1.3,-.25,3.2),(1.24,.025,.34),GLASS,.01)
   cyl('Satellite dish',(-1.3,.5,3.9),.53,.09,WHITE,20);rod('Dish support',(-1.3,.5,3.5),(-1.3,.5,4.15),.045,STEEL)
 for x,y in [(-2.5,-2.5),(2.4,1.6),(2.7,-2.3)]:cube('Supply crate',(x,y,1.40),(.55,.65,.5),CANVAS,.04)
 return finish('Classic '+kind+' '+str(owner))
def rock(variant):
 r=random.Random(17+variant)
 for i in range(5+variant%3):
  x=r.uniform(-2.8,2.8);y=r.uniform(-1.8,1.8);sz=r.uniform(.65,2.65)
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1,location=(x,y,sz*.29));o=bpy.context.object;o.scale=(sz,sz*r.uniform(.55,1.15),sz*r.uniform(.5,1.0))
                                                                                  
  planes=[]
  for j in range(9):
   a=r.random()*2*pi;z=r.uniform(-.9,.9);rr=math.sqrt(1-z*z);planes.append((Vector((cos(a)*rr,sin(a)*rr,z)),r.uniform(.61,.94)))
  for v in o.data.vertices:
   v.co*=r.uniform(.95,1.05)
   for normal,distance in planes:
    excess=v.co.dot(normal)-distance
    if excess>0:v.co-=normal*excess
   v.co.z=max(-.55,v.co.z);v.co.x+=v.co.z*.18
  for p in o.data.polygons:p.use_smooth=False
  q=o.modifiers.new('Eroded fracture edges','BEVEL');q.width=.025;q.segments=2;q.limit_method='ANGLE';q.angle_limit=.4
  remember(o,STONE)
 return finish('Rock cluster '+str(variant))
def palm(variant):
 r=random.Random(900+variant);h=r.uniform(5,7)
 rod('Palm trunk',(-.4,0,0),(0,.1,h),.16,TRUNK)
 for z in [i*.19 for i in range(int(h/.19))]:cyl('Bark ring',(-.4*(1-z/h),.1*z/h,z),.17,.045,TRUNK,8)
 for j in range(11):
  a=j*2*pi/11+r.uniform(-.1,.1);length=r.uniform(2.9,4.2)
  pts=[]
  for k in range(9):
   t=k/8;rr=length*t;z=h+sin(t*pi)*.6-t*t*1.8;pts.append((cos(a)*rr,sin(a)*rr+.1,z))
  for k in range(8):
   t=(k+1)/9;p=Vector(pts[k]);q=Vector(pts[k+1]);width=.45*sin(t*pi)**.6
   perp=Vector((-sin(a),cos(a),-.40));vs=[p,q,q+perp*width,p+perp*width*.8,q-perp*width,p-perp*width*.8]
   mesh('Palm frond',vs,[(0,1,2,3),(0,5,4,1)],LEAF)
   rod('Frond rib',p,q,.018,TRUNK)
 return finish('Palm '+str(variant))
def building(variant):
 r=random.Random(33+variant)
 for i in range(2+variant%3):
  x=r.uniform(-2.7,2.3);y=r.uniform(-2.3,2.3);w=r.uniform(1.5,2.7);d=r.uniform(1.8,2.8);h=r.uniform(1.4,2.5)
  cube('Village building',(x,y,h/2),(w,d,h),CONCRETE,.055);cube('Flat roof',(x,y,h+.1),(w+.15,d+.15,.2),STONE,.02)
  cube('Doorway',(x,y-d/2-.015,.55),(.42,.04,1.1),BLACK,.01)
  for xx in [-.4,.4]:cube('Window',(x+xx,y-d/2-.025,h*.72),(.3,.04,.4),BLACK,.01)
 return finish('Village '+str(variant))
def pine(variant):
 r=random.Random(130+variant);h=6.1+r.random()
 rod('Fir trunk',(0,0,0),(0,0,h),.13,TRUNK)
 green_v=[];green_f=[];snow_v=[];snow_f=[]
 for layer in range(11):
  z=.8+layer*(h-.9)/11;reach=(1-z/h)*2.75
  for branch in range(10):
   a=branch*2*pi/10+layer*.73+r.uniform(-.13,.13);length=reach*r.uniform(.82,1.13);side=Vector((-sin(a),cos(a),0))
   for k in range(3):
    t=k/3;root=Vector((cos(a)*length*t,sin(a)*length*t,z-t*.25));tip=Vector((cos(a)*length*(t+.44),sin(a)*length*(t+.44),z-(t+.44)*.4));width=.40*(1-t)*reach
    pts=[root,root+side*width+Vector((0,0,-.10)),tip,root-side*width+Vector((0,0,-.10)),root+Vector((0,0,.07))]
    n=len(green_v);green_v.extend(pts);green_f.extend([(n,n+1,n+2),(n,n+2,n+3),(n+1,n+4,n+2),(n+2,n+4,n+3)])
    if r.random()<.77:
     pts=[root+Vector((0,0,.02)),root+side*width*.72+Vector((0,0,-.045)),root.lerp(tip,.91)+Vector((0,0,.04)),root-side*width*.69+Vector((0,0,-.045)),root+Vector((0,0,.09))]
     n=len(snow_v);snow_v.extend(pts);snow_f.extend([(n,n+1,n+2),(n,n+2,n+3),(n+1,n+4,n+2),(n+2,n+4,n+3)])
 mesh('Fir branches',green_v,green_f,PINE);mesh('Snow on fir',snow_v,snow_f,SNOW)
 return finish('Winter fir '+str(variant))
def render_atlas(name,models,angles,colors=None):
 entries=[(m,a,owner) for owner in (range(2) if colors else [0]) for m in models for a in range(angles)]
 cols=COLS;rows=math.ceil(len(entries)/cols);span=ROW
 copies=[]
 for i,(model,a,owner) in enumerate(entries):
  col=i%cols;row=i//cols;x=(col-(cols-1)/2)*span;y=((rows-1)/2-row)*span/sin(ELEV)
  o=bpy.data.objects.new(model.name+str(i),model.data);bpy.context.collection.objects.link(o);o.location=(x,y,0);ang=a*2*pi/angles;o.rotation_euler.z=-math.atan2(sin(ang)/sin(ELEV),cos(ang)) if angles>1 else 0
  if colors and owner:
   for slot in o.material_slots:
    if slot.material==PAINT:slot.link='OBJECT';slot.material=GREEN
  copies.append(o)
                                                              
 bpy.ops.mesh.primitive_plane_add(size=max(cols,rows)*span*3,location=(0,0,-.04));ground=bpy.context.object;ground.is_shadow_catcher=True;ground.data.materials.append(CONCRETE)
 camera.location=(0,-100*cos(ELEV),100*sin(ELEV));direction=Vector((0,0,0))-camera.location;camera.rotation_euler=direction.to_track_quat('-Z','Y').to_euler();camera.data.ortho_scale=max(cols,rows)*span
 S.render.resolution_x=cols*CELL;S.render.resolution_y=rows*CELL;S.render.filepath=os.path.join(OUT,name+'.png')
 bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'asset-scene.blend')) if name=='tanks' else None
 bpy.ops.render.render(write_still=True)
 for o in copies+[ground]:bpy.data.objects.remove(o,do_unlink=True)
 print('ATLAS_READY',name,len(entries),cols,rows,flush=True)
only=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else 'all'
if only in ['all','tanks']:
 tanks=[tank(i) for i in range(3)];render_atlas('tanks',tanks,16,True)
if only in ['all','helicopters']:
 helis=[heli(i) for i in range(2)];render_atlas('helicopters',helis,16,True)
if only in ['all','bases']:
 bases=[bunker(kind,owner) for owner in range(3) for kind in ['hq','armor','air','relay','fort']];render_atlas('bases',bases,1)
if only in ['all','props']:
 props=[rock(i) for i in range(5)]+[palm(i) for i in range(3)]+[building(i) for i in range(4)]+[pine(i) for i in range(2)];render_atlas('props',props,1)
print('ALL_ORIGINAL_ASSETS_RENDERED',flush=True)
