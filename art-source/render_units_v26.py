                                                                           
                                                                               
                                                                         
                                                             
   
import bpy, math, json, sys
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/(sys.argv[sys.argv.index('--out')+1] if '--out' in sys.argv else 'rendered-assets/units-v26');OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.use_denoising=True;S.cycles.adaptive_threshold=.035
S.render.threads_mode='FIXED';S.render.threads=8;S.cycles.max_bounces=4
S.render.resolution_x=S.render.resolution_y=1280;S.render.resolution_percentage=100
S.render.film_transparent=True;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.filter_size=.75
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.15
S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.72,.79,.85,1);S.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.36
bpy.ops.object.camera_add(location=(0,-18,31.1769145));cam=bpy.context.object;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=17;S.camera=cam
bpy.ops.object.light_add(type='SUN',location=(-10,-12,20));light=bpy.context.object;light.data.energy=2.35;light.data.angle=.075;light.rotation_euler=(.40,-.52,-.4)
def material(name,color,metal=.35,rough=.52):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough;return m
paint=material('Temasek gray green',(.205,.255,.17),.30,.64);edge=material('Raised armor edges',(.25,.29,.21),.45,.58);dark=material('Recessed steel',(.025,.038,.032),.4,.72);rubber=material('Track rubber',(.028,.036,.03),.08,.89);metal=material('Machined steel',(.22,.25,.23),.8,.42);glass=material('Blue black optical glass',(.018,.065,.077),.72,.14);lens=material('Coated sensor glass',(.025,.16,.20),.72,.13);mark=material('Small service stencils',(.68,.69,.56),.1);helo=material('Russian gray olive',(.18,.22,.17),.32,.64);parts=[]
                                                                                 
                                                                         
for m in [paint,edge,helo,metal]:
 n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');rgb=m.diffuse_color[:3]
 noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=6;noise.inputs['Detail'].default_value=2
 ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].color=(*(c*.83 for c in rgb),1);ramp.color_ramp.elements[1].color=(*(c*1.09 for c in rgb),1);l.new(noise.outputs['Fac'],ramp.inputs['Fac'])
 ao=n.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.60;ao.samples=4;ao.only_local=True
 mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.46;l.new(ramp.outputs['Color'],mix.inputs[1]);l.new(ao.outputs['Color'],mix.inputs[2]);l.new(mix.outputs[0],p.inputs['Base Color'])
 fine=n.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=65;fine.inputs['Detail'].default_value=2
 bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.12;bump.inputs['Distance'].default_value=.008;l.new(fine.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
def keep(o,m):o.data.materials.append(m);parts.append(o);return o
def box(name,p,size,m=paint,b=.025):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.name=name;o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if b:mod=o.modifiers.new('Edge chamfers','BEVEL');mod.width=b;mod.segments=2;o.modifiers.new('Face normals','WEIGHTED_NORMAL')
 return keep(o,m)
def cyl(name,p,r,depth,m=metal,axis='Z',vertices=24):
 bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=depth,location=p);o=bpy.context.object;o.name=name
 if axis=='X':o.rotation_euler.y=math.pi/2
 if axis=='Y':o.rotation_euler.x=math.pi/2
 for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
 mod=o.modifiers.new('Rim chamfer','BEVEL');mod.width=min(.012,r*.12);mod.segments=2;o.modifiers.new('Face normals','WEIGHTED_NORMAL');return keep(o,m)
def rod(name,a,b,r=.025,m=metal):
 d=Vector(b)-Vector(a);o=cyl(name,(Vector(a)+Vector(b))/2,r,d.length,m);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def ell(name,p,size,m=paint):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=p);o=bpy.context.object;o.name=name;o.scale=size
 for f in o.data.polygons:f.use_smooth=True
 return keep(o,m)
def mesh(name,verts,faces,m=paint):
 data=bpy.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update();o=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(o);return keep(o,m)
def hullshape(name,x0,x1,y,z0,z1,topx0,topx1,topy,m=paint):
 v=[(x0,-y,z0),(x1,-y,z0),(x1,y,z0),(x0,y,z0),(topx0,-topy,z1),(topx1,-topy,z1),(topx1,topy,z1),(topx0,topy,z1)]
 return mesh(name,v,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
def bolts(x0,x1,y,z,n=8):
 for i in range(n):cyl('Recessed armor fastener',(x0+(x1-x0)*i/max(1,n-1),y,z),.025,.018,metal,vertices=8)
def running_gear(hunter=False):
 n=6 if hunter else 7;length=6.45 if hunter else 7.05;yc=1.48 if hunter else 1.64;z=.62
 for sy in [-1,1]:
  box('Continuous track belt',(-.22,sy*yc,z),(length,.61,1.03),rubber,.24)
  for i in range(n):
   x=-length*.37+i*(length*.74/(n-1));cyl('Rubber tired road wheel',(x,sy*(yc+.315),z),.415,.09,rubber,'Y');cyl('Cast road wheel',(x,sy*(yc+.365),z),.325,.035,paint,'Y');cyl('Drive hub',(x,sy*(yc+.391),z),.115,.035,metal,'Y')
   for k in range(6):
    a=k*math.tau/6;cyl('Wheel fastener',(x+.20*math.cos(a),sy*(yc+.411),z+.20*math.sin(a)),.025,.012,dark,'Y',8)
  for x in [-length*.46,length*.43]:cyl('Sprocket',(x,sy*(yc+.34),z+.05),.38,.12,metal,'Y');cyl('Sprocket hub',(x,sy*(yc+.41),z+.05),.15,.05,paint,'Y')
  for i in range(35):
   x=-length/2+.09+i*(length-.18)/34
   for zz in [.13,1.10]:box('Individual track shoe',(x,sy*yc,zz),(.12,.64,.055),metal,.008);box('Rubber track pad',(x,sy*yc,zz+.025),(.095,.34,.03),rubber,.004)
  box('Supported fender',(-.2,sy*yc,1.20),(length+.12,.77,.13),edge)
  panels=6 if hunter else 7
  for i in range(panels):
   x=-length*.40+(i+.5)*length*.80/panels;box('Separate side armor module',(x,sy*(yc+.39),1.19),(.80 if hunter else .83,.12,.64 if hunter else .56),paint,.035)
   box('Skirt hinge',(x,sy*(yc+.46),1.51),(.22,.025,.055),metal,.005)
  box('Front flexible mudguard',(length*.46,sy*yc,.94),(.16,.68,.74),rubber,.035)
def tank_hull(hunter=False):
 running_gear(hunter);z=1.80 if hunter else 1.48;y=1.38 if hunter else 1.55
 hullshape('Welded armored hull',-3.35,3.25,y,.68,z,-3.05,2.47,y*.9)
                                                                                   
 box('Rear transmission casing',(-3.23,0,1.20),(.22,y*1.9,.72),paint)
 for j in range(15):box('Engine deck cooling slat',(-2.90+j*.075,0,z+.032),(.034,y*1.62,.045),dark,.004)
 for sy in [-1,1]:
  box('Recessed rear exhaust',(-3.365,sy*.85,1.32),(.04,.80,.35),dark,.005)
  for j in range(5):box('Exhaust grille vane',(-3.39,sy*.85,1.18+j*.06),(.04,.78,.018),metal,.003)
  box('Headlamp armored housing',(2.78,sy*1.20,1.52),(.26,.29,.21),paint);box('Recessed headlamp',(2.928,sy*1.20,1.53),(.012,.18,.11),mark,.006)
  rod('Tow shackle',(3.20,sy*1.03,.89),(3.30,sy*1.03,1.13),.065,metal)
  rod('Rear tow cable',(-2.95,sy*1.30,z+.08),(-1.50,sy*1.30,z+.08),.035,dark)
  bolts(-2.9,2.1,sy*y*.86,z+.02,12)
  box('Rear stowage bin',(-2.80,sy*.96,z+.16),(.50,.46,.25),paint)
 cyl('Driver hatch',(1.55,-.65,z+.055),.34,.075,edge)
 for j in range(3):box('Driver periscope',(1.88,-.91+j*.22,z+.13),(.12,.13,.09),dark,.009);box('Periscope glass',(1.947,-.91+j*.22,z+.14),(.014,.10,.04),lens,.003)
 if hunter:
  box('Front situational camera',(2.48,0,z-.13),(.18,.23,.18),dark);box('Camera window',(2.58,0,z-.13),(.015,.13,.10),lens)
  box('Rear troop ramp',(-3.38,0,1.03),(.06,1.35,1.0),edge)
  for yy in [-.56,.56]:rod('Ramp hinge',(-3.44,yy,.64),(-3.44,yy,1.30),.035,metal)
 cyl('Protected turret race',(0,0,z+.05),1.05 if hunter else 1.16,.17,dark)
def turret(hunter=False):
 z=1.97 if hunter else 1.62
 if hunter:
  hullshape('Hunter compact remote turret',-1.16,1.17,.99,z,z+.67,-1.01,.83,.78)
  hullshape('Faceted applique cheeks',.20,1.20,.99,z+.18,z+.65,.2,.86,.79,edge)
  box('Autocannon mantlet',(.99,0,z+.44),(.43,.50,.36),dark,.08)
  cyl('30 mm stabilized cannon',(2.03,0,z+.47),.059,2.27,metal,'X');cyl('Muzzle sleeve',(3.18,0,z+.47),.076,.20,dark,'X')
  box('Coaxial housing',(.90,.37,z+.37),(.63,.15,.20),paint);cyl('Coaxial barrel',(1.38,.37,z+.37),.025,.49,dark,'X')
  box('Panoramic sight mount',(-.31,-.35,z+.80),(.38,.38,.29),paint);ell('Command optical head',(-.31,-.35,z+1.03),(.21,.21,.18),metal);box('Thermal optic',(-.08,-.35,z+1.03),(.023,.19,.12),lens)
  box('Gunner sight',(.41,-.52,z+.79),(.34,.30,.23),paint);box('Gunner thermal window',(.593,-.52,z+.81),(.016,.20,.13),lens)
 else:
  hullshape('Leopard 2SG box turret',-2.10,1.60,1.43,z,z+1.04,-1.93,1.28,1.23)
  for sy in [-1,1]:
   hullshape('Modular frontal cheek',.35,1.74,.61,z+.12,z+.97,.35,1.41,.55,edge).location.y=sy*.79
   for i in range(4):box('Turret side applique',(-1.66+i*.48,sy*1.43,z+.54),(.43,.16,.66),paint)
  box('Armored cannon mantlet',(1.54,0,z+.51),(.62,.79,.62),paint,.10)
  cyl('120 mm L44 barrel',(3.23,0,z+.54),.099,3.62,paint,'X');cyl('Thermal sleeve',(2.46,0,z+.54),.131,1.63,edge,'X');cyl('Fume extractor',(3.45,0,z+.54),.171,.50,paint,'X');cyl('Muzzle rim',(5.06,0,z+.54),.114,.13,metal,'X');cyl('Dark bore',(5.132,0,z+.54),.080,.008,dark,'X')
  for xx in [-1.53,-.97,-.41]:box('Bustle roof blow-out panel',(xx,.12,z+1.067),(.48,1.54,.045),edge,.014)
  for yy in [-.65,.66]:cyl('Crew hatch',(-.04,yy,z+1.10),.36,.09,paint);cyl('Hatch rim',(-.04,yy,z+1.15),.28,.025,edge)
  for i in range(5):box('Commander vision block',(.19, .29+i*.15,z+1.18),(.13,.09,.065),lens,.006)
  box('Primary sight',(.95,-.74,z+.94),(.42,.42,.29),paint);box('Sight glass',(1.178,-.74,z+.99),(.018,.27,.14),lens)
  box('Independent panoramic sight',(-.45,.72,z+1.31),(.30,.26,.32),paint);box('Panoramic lens',(-.28,.72,z+1.35),(.018,.18,.13),lens)
  for sy in [-1,1]:
   rod('Bustle basket rail',(-2.29,sy*1.39,z+.30),(-2.29,sy*1.39,z+.95),.025,metal)
   rod('Basket top rail',(-2.29,sy*1.39,z+.95),(-1.78,sy*1.39,z+.95),.025,metal)
  for i in range(8):rod('Rear stowage slat',(-2.28,-1.35+i*.385,z+.30),(-2.28,-1.35+i*.385,z+.94),.017,metal)
  rod('Supported MG pintle',(-.20,.61,z+1.16),(-.20,.61,z+1.46),.04,metal);box('MG receiver',(.07,.61,z+1.50),(.51,.12,.13),dark,.013);cyl('Machine gun barrel',(.67,.61,z+1.50),.025,.70,metal,'X')
 for sy in [-1,1]:
  for i in range(4):
   xx=-.65+i*.19;yy=sy*(1.02 if hunter else 1.55);rod('Smoke grenade discharger',(xx,yy,z+.45),(xx+.13,yy+sy*.14,z+.72),.055,dark)
  rod('Radio aerial',(-.78 if hunter else -1.68,sy*.72,z+.70),(-.95 if hunter else -1.85,sy*.74,z+2.03),.009,dark)
  bolts(-.8,.5,sy*(.71 if hunter else 1.13),z+(.69 if hunter else 1.06),8)
 box('Small recognition panel',(-.4,0,z+(.69 if hunter else 1.07)),(.26,.38,.014),mark,.003)
def ka52():
                                                                               
                                                                              
 ell('Armored lower fuselage',(-.35,0,1.23),(2.43,.92,.68),helo)
 hullshape('Cabin armor shell',.30,2.65,.86,1.06,2.13,.20,1.67,.73,helo)
                                                                             
 for sy in [-1,1]:
  A=(2.43,sy*.055,1.51);B=(2.27,sy*.79,1.51);C=(1.44,sy*.73,2.18);D=(1.55,sy*.055,2.25)
  E=(.43,sy*.73,2.09);F=(.40,sy*.88,1.48);G=(1.56,sy*.88,1.48)
  mesh('Separate pilot windscreen',[A,B,C,D],[(0,1,2,3)],glass)
  mesh('Pilot side glazing',[B,C,E,F,G],[(0,1,2,3,4)],glass)
  mesh('Upper cockpit glazing',[D,C,E,(.46,sy*.055,2.18)],[(0,1,2,3)],glass)
  for a,b in [(A,B),(B,C),(C,D),(C,E),(E,F),(F,G),(G,B),(D,(.46,sy*.055,2.18))]:rod('Armored canopy frame',a,b,.034,helo)
  box('Door lower armor',(.94,sy*.865,1.27),(1.13,.10,.34),helo,.05);rod('Door handle',(.69,sy*.932,1.44),(.92,sy*.932,1.44),.02,metal)
  box('Crew seat back',(.57,sy*.39,1.84),(.18,.39,.43),dark,.07);box('Instrument coaming',(1.77,sy*.39,1.52),(.42,.53,.12),dark)
  ell('Turboshaft cowling',(-1.04,sy*.64,2.19),(1.32,.46,.42),helo)
  cyl('Engine intake',(.12,sy*.63,2.21),.31,.20,dark,'X');cyl('Intake rim',(.235,sy*.63,2.21),.33,.035,metal,'X')
  for j in range(6):rod('Intake grille',(.26,sy*.63-.21+j*.084,2.0),(.26,sy*.63-.21+j*.084,2.42),.009,metal)
  cyl('Exhaust outlet',(-2.28,sy*.65,2.12),.29,.44,metal,'X');cyl('Exhaust recess',(-2.51,sy*.65,2.12),.23,.014,dark,'X')
                                                                             
  mesh('Stub wing',[(-.82,sy*.72,1.22),(.08,sy*.74,1.22),(-.29,sy*2.31,1.08),(-1.03,sy*2.35,1.08),(-.82,sy*.72,1.13),(.08,sy*.74,1.13),(-.29,sy*2.31,.99),(-1.03,sy*2.35,.99)],[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],helo)
  for yy in [1.39,2.02]:
   box('Weapon pylon',(-.60,sy*yy,.91),(.42,.17,.30),metal)
   cyl('Rocket pod',(-.42,sy*yy,.65),.24,1.48,helo,'X');cyl('Launcher front plate',(.33,sy*yy,.65),.23,.02,metal,'X')
   for k in range(7):
    a=k*math.tau/7;cyl('Rocket tube',(.349,sy*yy+.15*math.cos(a),.65+.15*math.sin(a)),.045,.012,dark,'X',12)
  rod('Main gear strut',(-1.55,sy*.60,.89),(-1.77,sy*1.11,.30),.065,metal);cyl('Main landing tire',(-1.77,sy*1.14,.30),.29,.20,rubber,'Y');cyl('Wheel hub',(-1.77,sy*1.25,.30),.13,.025,metal,'Y')
  for j in range(5):box('Engine service panel',(-1.8+j*.32,sy*.92,1.79),(.23,.025,.19),helo,.015)
  rod('Boarding hand rail',(.3,sy*.89,1.10),(1.15,sy*.89,1.10),.022,metal)
 ell('Chin electro-optic ball',(2.26,0,.89),(.37,.36,.35),metal);ell('Optical window',(2.56,-.07,.91),(.05,.16,.15),lens)
 box('Starboard cannon cradle',(.58,.94,1.02),(1.04,.26,.25),helo);cyl('30 mm side cannon',(1.81,1.03,1.03),.047,1.57,metal,'X');cyl('Cannon muzzle',(2.62,1.03,1.03),.065,.17,dark,'X')
 hullshape('Tapered tail boom',-5.58,-1.80,.24,1.21,1.71,-5.52,-1.86,.33,helo)
 mesh('Supported vertical tail',[(-5.53,0,1.38),(-5.80,0,3.03),(-5.17,0,2.87),(-4.77,0,1.45)],[(0,1,2,3)],helo)
 box('Tailplane',(-4.72,0,1.54),(.65,2.30,.10),helo)
 rod('Nose gear',(1.78,0,.94),(1.79,0,.25),.055,metal)
 for sy in [-1,1]:cyl('Nose landing wheel',(1.79,sy*.10,.25),.22,.12,rubber,'Y')
 cyl('Rotor gearbox',(-.60,0,2.55),.37,.53,helo);cyl('Coaxial rotor mast',(-.60,0,2.97),.10,.74,metal)
 for zz in [2.99,3.30]:
  cyl('Coaxial hub',(-.60,0,zz),.22,.12,metal)
  for k in range(3):
   a=k*math.tau/3;rod('Rotor blade root',(-.60,0,zz),(-.60+.37*math.cos(a),.37*math.sin(a),zz),.055,metal)
 rod('Nose pitot',(2.53,-.60,1.14),(3.13,-.60,1.13),.013,metal)
 for sy in [-1,1]:box('Laser warning receiver',(1.11,sy*.89,1.11),(.16,.08,.13),dark)
def render(key,fn):
 global parts
 for o in list(parts):bpy.data.objects.remove(o,do_unlink=True)
 parts=[];fn();objects=list(parts)
 pivot=bpy.data.objects.new(key,None);bpy.context.collection.objects.link(pivot)
 for o in objects:o.parent=pivot
 angles=[2] if '--preview' in sys.argv else range(16)
 for i in angles:
  path=OUT/f'{key}-{i:02}.png'
  if path.exists() and '--force' not in sys.argv:continue
  a=i*math.tau/16;pivot.rotation_euler.z=-math.atan2(math.sin(a)/math.sqrt(.75),math.cos(a));bpy.context.view_layer.update()
  projected=[world_to_camera_view(S,cam,o.matrix_world@Vector(c)) for o in objects for c in o.bound_box]
                                                                               
                                                                             
  S.render.use_border=True;S.render.use_crop_to_border=False
  S.render.border_min_x=max(0,min(p.x for p in projected)-.025);S.render.border_max_x=min(1,max(p.x for p in projected)+.025)
  S.render.border_min_y=max(0,min(p.y for p in projected)-.025);S.render.border_max_y=min(1,max(p.y for p in projected)+.025)
  S.render.filepath=str(path);bpy.ops.render.render(write_still=True);print('FRAME_READY',key,i,flush=True)
 for o in objects:bpy.data.objects.remove(o,do_unlink=True)
 bpy.data.objects.remove(pivot,do_unlink=True);parts=[]
jobs={'hulls-11':lambda:tank_hull(False),'turrets-11':lambda:turret(False),'hulls-12':lambda:tank_hull(True),'turrets-12':lambda:turret(True),'airframes-13':ka52}
chosen=sys.argv[sys.argv.index('--key')+1] if '--key' in sys.argv else None
for key,fn in jobs.items():
 if not chosen or key==chosen:render(key,fn)
(OUT/'render-settings.json').write_text(json.dumps({'version':26,'cell':1280,'angles':16,'span':17,'cameraElevation':60,'samples':40,'denoising':True,'renderer':bpy.app.version_string,'originalGeometry':True},indent=2)+'\n')
