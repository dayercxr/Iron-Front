                                                                                      
                                                                                        
   
from pathlib import Path
exec(compile(Path(__file__).with_name('render_v12_bases.py').read_text().split('\nonly=sys.argv')[0],str(Path(__file__).with_name('render_v12_bases.py')),'exec'))
OUT=os.path.join(ROOT,'rendered-assets','v13-source');os.makedirs(OUT,exist_ok=True)
S.cycles.samples=64;S.cycles.adaptive_threshold=.025;S.cycles.adaptive_min_samples=8;S.cycles.use_denoising=False
S.cycles.max_bounces=3;S.cycles.diffuse_bounces=2;S.render.filter_size=.65
sun.data.angle=.12;sun.data.energy=2.8
S.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.80,.82,.81,1)
S.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.40
CHALK=mat('V13 cast ballistic concrete',(.36,.37,.34),.06,.85,125,.009)
GUNMETAL=mat('V13 graphite protective steel',(.095,.12,.12),.48,.60,145,.003)
BLUESTEEL=mat('V13 matte slate armor',(.18,.22,.22),.34,.69,145,.004)
TITANIUM=mat('V13 brushed fittings',(.32,.35,.34),.58,.48,150,.002)
SLATE=mat('V13 weathered concrete apron',(.29,.30,.27),.02,.94,165,.006)
HESCO=mat('V13 weathered field revetment',(.34,.32,.25),.02,.96,100,.012)
TECHGLASS=mat('V13 recessed coated sensor glass',(.035,.095,.10),.45,.22,0)
SEAM=mat('V13 expansion joints',(.055,.065,.061),.05,.95,0)
BAND=mat('V13 restrained recognition strip',(.10,.23,.28),.18,.70,0)
_raw_architecture=architecture
                                                                         
_old_cube=cube
def cube(name,loc,scale,m,bevel=.025):
 ob=_old_cube(name,loc,scale,m,min(bevel,.045))
 return ob

def building(x,y,w,d,h,roof=GUNMETAL):
                                                                       
 cube('Integrated concrete footing',(x,y,.23),(w+.25,d+.25,.26),CHALK,.035)
 cube('Chamfered military service block',(x,y,.28+h/2),(w,d,h),CHALK,.045)
 cube('Drip-edge roof coping',(x,y,h+.36),(w+.16,d+.16,.16),roof,.025)
 for sy in [-1,1]:
  for j in range(1,max(2,int(w/.95))):
   xx=x-w/2+j*w/max(2,int(w/.95));cube('Vertical facade construction joint',(xx,y+sy*(d/2+.006),.35+h/2),(.018,.012,h*.89),SEAM,.002)
 for sx in [-1,1]:
  cube('Corner pier',(x+sx*(w/2-.12),y,.29+h/2),(.18,d+.025,h*.97),BLUESTEEL,.018)
 return h+.45

def armor_door(x,y,w=1.7,h=1.15,z=.28):
 cube('Recessed service bay opening',(x,y,z+h/2),(w+.14,.14,h+.13),BLACK,.025)
 cube('Armored segmented sliding door',(x,y-.08,z+h*.48),(w,.035,h*.93),BLUESTEEL,.008)
 for j in range(7):cube('Door lamination seam',(x,y-.104,z+.1+j*h*.12),(w*.94,.012,.018),SEAM,.002)
 for sx in [-1,1]:cube('Protected door track',(x+sx*(w/2+.10),y-.08,z+h/2),(.11,.13,h+.17),TITANIUM,.012)
 cube('Recessed header lamp',(x,y-.15,z+h+.10),(w*.40,.025,.04),WHITE,.003)

def command_room(x,y,w,d,h,lv):
 z=building(x,y,w,d,h)
 if lv>=2:
  for sy in [-1,1]:
   cube('Recessed continuous observation band',(x,y+sy*(d/2+.015),h*.72),(w*.80,.045,.30),TECHGLASS,.008)
   for j in [-1,0,1]:cube('Ballistic glazing mullion',(x+j*w*.23,y+sy*(d/2+.05),h*.72),(.045,.035,.34),BLUESTEEL,.003)
  cube('Armored brow above observation band',(x,y-d/2-.06,h*.72+.23),(w*.92,.21,.10),BLUESTEEL,.018)
 return z

def roof_plant(x,y,z,lv,w=2.2):
 if lv<1:
  for sx in [-1,1]:
   cube('Low roof service enclosure',(x+sx*w*.26,y,z+.13),(w*.40,.66,.26),BLUESTEEL,.022)
   cyl('Recessed roof fan well',(x+sx*w*.26,y,z+.28),.23,.025,BLACK,40)
   for k in [-.15,0,.15]:rod('Roof fan protective grille',(x+sx*w*.26-.18,y+k,z+.30),(x+sx*w*.26+.18,y+k,z+.30),.013,TITANIUM)
  return
 cube('Protected air-handling plant',(x,y,z+.18),(w,.75,.36),BLUESTEEL,.028)
 for sx in [-1,1]:
  cyl('Shielded axial fan inlet',(x+sx*w*.27,y,z+.375),.25,.028,BLACK,40)
  for k in [-.16,0,.16]:rod('Axial fan safety grille',(x+sx*w*.27-.20,y+k,z+.40),(x+sx*w*.27+.20,y+k,z+.40),.012,TITANIUM)
 for j in range(7):cube('Recessed cooling grille',(x-w*.40+j*w*.13,y-.39,z+.18),(.07,.018,.23),BLACK,.002)
 if lv>=2:
  for sx in [-1,1]:cube('Segmented electronics enclosure',(x+sx*w*.30,y+.62,z+.22),(w*.43,.53,.43),TITANIUM,.025)
 if lv>=3:
                                                             
  rod('Short protected sensor pedestal',(x,y,z+.30),(x,y,z+.93),.09,GUNMETAL)
  cube('Enclosed phased-array radar',(x,y,z+1.13),(1.22,.42,.70),BLUESTEEL,.04)
  cube('Recessed radar aperture',(x,y-.22,z+1.13),(1.02,.025,.48),TECHGLASS,.009)
  for j in [-.32,0,.32]:cube('Radar face structural rib',(x+j,y-.25,z+1.13),(.025,.025,.49),TITANIUM,.002)
 if lv>=4:
  for sx in [-1,1]:
   o=cube('Armored photovoltaic communications panel',(x+sx*w*.38,y+.15,z+.46),(w*.28,.76,.09),TECHGLASS,.012);o.rotation_euler.x=.20
   for j in range(3):cube('Photovoltaic module divider',(x+sx*w*.38-w*.10+j*w*.10,y+.15,z+.52),(.015,.70,.012),TITANIUM,.002)
 if lv>=5:
  cyl('Protected sensor-radome seat',(x,y+.73,z+.24),.46,.28,BLUESTEEL,48)
  ellipsoid('Low multispectral radome',(x,y+.73,z+.58),(.44,.44,.40),CHALK)
  for sx in [-1,1]:cube('Composite plant blast cover',(x+sx*(w/2+.10),y,z+.31),(.13,1.2,.62),BLUESTEEL,.018)

def site_apron(kind,variant):
 if kind=='air':
  cyl('Flush recessed circular air station',(0,0,.035),5.27,.07,CHALK,128)
  cyl('Inset concrete flight court',(0,0,.078),5.13,.025,SLATE,128)
 else:
  polygon_slab('Inset low compound foundation',6.0 if kind=='missile' else 5.25,.038,.076,3 if kind=='missile' else 6,pi/2 if kind=='missile' else 0,CHALK)
  polygon_slab('Flush weathered service court',5.81 if kind=='missile' else 5.10,.087,.02,3 if kind=='missile' else 6,pi/2 if kind=='missile' else 0,SLATE)
                                                                      
 for x in [-2.6,0,2.6]:painted_line(x,0,.025,7.3,SEAM,.106)
 for y in [-2.3,.3,2.8]:painted_line(0,y,8.0,.025,SEAM,.106)
 for x in [-.65,0,.65]:
  cube('Inset drainage channel',(x,-3.4,.115),(.54,.16,.025),BLACK,.004)
  for j in range(6):cube('Steel drain grating',(x-.22+j*.087,-3.4,.134),(.025,.15,.018),STEEL,.002)
 for x in [-1.55,1.55]:
  cyl('Low entrance bollard',(x,-3.9,.32),.065,.43,BLUESTEEL,20)
  cube('Subdued safety reflector',(x,-3.965,.42),(.07,.013,.05),WHITE,.002)
 for x,y in [(-3.25,-2.13),(3.25,-2.13)]:
  if kind=='missile' and x>0:x=3.55
  cyl('Flush weapon socket',(x,y,.14),.52,.04,GUNMETAL,48)
  cyl('Closed socket cover',(x,y,.17),.42,.025,TITANIUM,40)

def arc_barrier(lv):
                                                                 
 outer=5.25;inner=5.05 if lv==0 else 4.84;h=[.17,.57,.94,1.20,1.39,1.53][lv]
 N=64;vs=[];faces=[];front_vs=[];front_faces=[]
 for j in range(N):
  a=j*2*pi/N;b=(j+1)*2*pi/N
  if sin((a+b)/2)<-.965:continue
  target_vs,target_faces=(front_vs,front_faces) if sin((a+b)/2)<-.55 else (vs,faces)
  base=len(target_vs)
  for z,r in [(.09,outer),(.09,inner),(.09+h,outer-.10),(.09+h,inner+.06)]:
   target_vs.extend([(cos(a)*r,sin(a)*r,z),(cos(b)*r,sin(b)*r,z)])
  target_faces.extend([tuple(base+i for i in f) for f in [(0,1,5,4),(2,6,7,3),(4,5,7,6),(0,4,6,2),(1,3,7,5)]])
 mesh('Rear circular blast revetment',vs,faces,CHALK if lv!=1 else HESCO)
 front=mesh('Front circular blast revetment',[(x,y+3,z)for x,y,z in front_vs],front_faces,CHALK if lv!=1 else HESCO);front.location.y=-3
 for j in range(20):
  a=(j+.5)*2*pi/20
  if sin(a)<-.96:continue
  x,y=cos(a)*5.18,sin(a)*5.18
  if lv>=2:
   o=cube('Perimeter laminate joint',(x,y,h*.62),(.028,.16,h*.83),BLUESTEEL,.003);o.rotation_euler.z=a
  if lv>=3:
   o=cube('Recessed perimeter recognition band',(x,y,h*.66),(.80,.045,.10),BAND,.008);o.rotation_euler.z=a+pi/2

def fortification(kind,variant,lv):
 start=len(parts)
 if kind=='air':arc_barrier(lv)
 else:_v11_fortification(kind,variant,min(lv,2))
                                                                             
 if lv>=3:
  for sx in [-1,1]:
   x=sx*(3.95 if kind!='missile' else 2.8);y=-1.65
   cube('Sloped composite perimeter buttress',(x,y,.64),(1.05,.92,1.08),BLUESTEEL,.04)
   for z in [.33,.63,.93]:cube('Layered external armor course',(x,y-.48,z),(.91,.055,.14),TITANIUM,.012)
   if lv>=4:
    cube('Integrated protected perimeter electronics',(x,y,1.29),(.85,.72,.23),GUNMETAL,.025)
    cube('Perimeter electro-optic aperture',(x,y-.38,1.29),(.48,.025,.13),TECHGLASS,.005)
   if lv>=5:
    cyl('Flush autonomous defense hardpoint',(x,y,1.56),.32,.24,BLUESTEEL,40)
    cube('Hardpoint protected sensor face',(x,y-.30,1.57),(.25,.03,.11),TECHGLASS,.004)
 if lv>=4:
  for sx in [-1,1]:
   x=sx*3.95;y=1.65
   cube('Reinforced services plinth',(x,y,.37),(.90,1.20,.49),CHALK,.035)
   cube('Armored distributed power pod',(x,y,.82),(.72,1.03,.45),BLUESTEEL,.03)
   for j in range(5):cube('Power pod ventilation louver',(x-.24+j*.12,y-.53,.82),(.05,.025,.28),BLACK,.002)
 mark_foreground(parts[start:])

def rotate_architecture(objects,angle,pivot=(0,1.6,0)):
 from mathutils import Matrix
 transform=Matrix.Translation(pivot) @ Matrix.Rotation(angle,4,'Z') @ Matrix.Translation(tuple(-v for v in pivot))
 for ob in objects:ob.matrix_world=transform @ ob.matrix_world

def helipad(x=0,y=-1.3):
 cyl('Flush inset aircraft landing deck',(x,y,.13),2.45,.024,ASPHALT,128)
 for xx in [-.52,.52]:painted_line(x+xx,y,.17,1.70,WHITE,.15)
 painted_line(x,y,1.18,.17,WHITE,.15)
 for j in range(28):
  a=j*pi/14;o=painted_line(x+cos(a)*2.12,y+sin(a)*2.12,.23,.045,WHITE,.15);o.rotation_euler.z=a+pi/2
  if j%7==0:cyl('Flush approach beacon',(x+cos(a)*2.31,y+sin(a)*2.31,.15),.035,.02,GREENLIGHT,16)

def air_station(variant,lv):
 site_apron('air',variant);architecture_start=len(parts)
 if variant==0:
                                                            
  h=1.18+lv*.085
  z=command_room(.25,2.40,4.95,2.24,h,lv)
  armor_door(.15,1.24,2.3,1.0)
  if lv>=2:
   core=command_room(.85,2.5,2.75,1.55,2.4+lv*.43,lv);roof_plant(.85,2.5,core,lv,1.9)
   roof_plant(-1.55,2.35,z,1,1.05)
  else:roof_plant(.25,2.4,z,lv,2.1)
  building(-3.47,1.05,1.32,2.0,.81)
  rotate_architecture(parts[architecture_start:],.23)
  helipad(0,-1.3)
 elif variant==1:
                                                                    
  z=building(-.6,2.7,4.6,1.85,1.12+.12*lv)
  for x in [-1.75,.55]:armor_door(x,1.74,1.72,1.03)
  h=1.45+lv*.45;tz=command_room(-3.40,.75,1.20,1.47,h,lv)
  if lv>=2:roof_plant(-3.40,.75,tz,lv,1.06)
  roof_plant(-.6,2.7,z,min(lv,1),1.8)
  rotate_architecture(parts[architecture_start:],.23)
  helipad(.70,-1.3)
 else:
  z=building(0,2.53,6.0,1.80,1.10+.12*lv)
  for x in [-1.95,0,1.95]:armor_door(x,1.59,1.56,1.05)
  architectural_parts=list(parts[architecture_start:])
  for x in [-1.60,1.60]:
   cyl('Flush twin landing spot',(x,-1.14,.13),1.46,.025,ASPHALT,96)
   for xx in [-.31,.31]:painted_line(x+xx,-1.14,.11,1.0,WHITE,.15)
   painted_line(x,-1.14,.70,.11,WHITE,.15)
   ring_wall('Inset landing spot rim',x,-1.14,1.30,1.27,.15,.012,WHITE)
  upper_start=len(parts)
  if lv>=2:
   tz=command_room(0,2.53,2.22,1.26,1.9+lv*.48,lv)
   roof_plant(0,2.53,tz,lv,1.5)
  else:roof_plant(0,2.53,z,lv,2.1)
  rotate_architecture(architectural_parts+parts[upper_start:],.23)
                                                                                       
 for x in [2.5,3.0]:
  cyl('Bunded aviation utility cylinder',(x,1.15,.48),.17,.61,TITANIUM,32)
 cube('Protected fire equipment cabinet',(-3.35,-.75,.46),(.40,.50,.65),BLUESTEEL,.02)
 for j in range(2):ring('Coiled ground-service hose',(-3.04,-1.03,.15+j*.035),.21,.02,BLACK)
 fortification('air',variant,lv)
 return finish('V13 integrated air station '+str(variant)+' fort '+str(lv))

def armor_station(variant,lv):
 site_apron('armor',variant);architecture_start=len(parts)
 h=1.15+lv*.16
 if variant==0:
  z=building(-.75,2.15,5.8,2.55,h)
  for x in [-2.32,-.55,1.22]:armor_door(x,.80,1.40,1.04)
  command_room(3.0,1.0,1.20,1.80,1.0+lv*.16,lv)
  if lv>=2:
   core=command_room(.8,2.22,2.35,1.52,2.0+lv*.42,lv);roof_plant(.8,2.22,core,lv,1.8)
   roof_plant(-2.15,2.15,z,1,1.2)
  else:roof_plant(-.70,2.15,z,lv,2.5)
 elif variant==1:
  z=building(.15,1.93,6.0,3.05,1.32+lv*.17)
  for x in [-1.88,.15,2.18]:armor_door(x,.32,1.68,1.22)
  if lv>=2:
   core=command_room(.15,2.2,2.70,1.60,2.1+lv*.48,lv);roof_plant(.15,2.2,core,lv,2.0)
   for x in [-2.1,2.35]:roof_plant(x,2.0,z,1,1.1)
  else:roof_plant(.15,1.93,z,lv,2.6)
  for sx in [-1,1]:
   cube('Angled entrance blast return',(sx*3.22,.30,.77),(.52,1.88,1.30),CHALK,.04)
 elif variant==2:
  z=building(-2.95,1.11,1.60,4.25,h)
  armor_door(-2.95,-1.10,1.16,.98)
  rz=building(.85,2.66,4.50,1.32,1.20+lv*.16)
  for x in [-.5,1.05,2.6]:armor_door(x,1.93,1.18,.98)
  roof_plant(.7,2.66,rz,min(1,lv),2.25)
  if lv>=2:
   core=command_room(-2.95,1.8,1.65,1.94,2.0+lv*.46,lv);roof_plant(-2.95,1.8,core,lv,1.2)
  for x in [.25,1.45,2.65]:cube('Armored replacement engine crate',(x,.35,.42),(.83,.85,.59),BLUESTEEL,.025)
 rotate_architecture(parts[architecture_start:],.16,pivot=(0,1.6,0))
 for x in [-1.35,1.25]:painted_line(x,-1.9,.045,2.0,WHITE,.12)
 for x in [-3.30,3.30]:
  cube('Inset service access plate',(x,-1.25,.14),(.62,.92,.035),GUNMETAL,.008)
  for j in range(4):cube('Service access plate fastener',(x-.23+j*.15,-1.65,.17),(.025,.025,.025),TITANIUM,.003)
 fortification('armor',variant,lv)
 return finish('V13 armored vehicle depot '+str(variant)+' fort '+str(lv))

                                                                                  
                                                                                  
_base_finish=_raw_finish
def finish(name):
 if CURRENT_KIND not in ['armor','air']:
  for ob in list(parts):
   if CURRENT_LEVEL<2 and any(w in ob.name.lower() for w in ['radar','dish feed','tracking dish','aesa','radome']):parts.remove(ob);bpy.data.objects.remove(ob,do_unlink=True)
  roofs=[o for o in parts if 'roof' in o.name.lower() and o.dimensions.x>1.5 and o.dimensions.y>.7 and o.location.z>1]
  if roofs and CURRENT_LEVEL>=1:
   roof=max(roofs,key=lambda o:o.dimensions.x*o.dimensions.y);roof_plant(roof.location.x,roof.location.y,roof.location.z+roof.dimensions.z/2,CURRENT_LEVEL,min(2.6,roof.dimensions.x*.66))
 return _base_finish(name)

def model(kind,variant,lv):
 global CURRENT_KIND,CURRENT_VARIANT,CURRENT_LEVEL
 CURRENT_KIND=kind;CURRENT_VARIANT=variant;CURRENT_LEVEL=lv
 return armor_station(variant,lv) if kind=='armor' else air_station(variant,lv) if kind=='air' else _raw_architecture(kind,variant,lv)

only=sys.argv[sys.argv.index('--kind')+1] if '--kind' in sys.argv else 'air'
variant=int(sys.argv[sys.argv.index('--variant')+1]) if '--variant' in sys.argv else 0
layer=S.view_layers[0];aov=layer.aovs.add();aov.name='FortFront';aov.type='VALUE'
S.use_nodes=True;nt=S.node_tree;nt.nodes.clear();rl=nt.nodes.new('CompositorNodeRLayers');comp=nt.nodes.new('CompositorNodeComposite');nt.links.new(rl.outputs['Image'],comp.inputs['Image'])
alpha=nt.nodes.new('CompositorNodeSetAlpha');nt.links.new(rl.outputs['Image'],alpha.inputs['Image']);nt.links.new(rl.outputs['FortFront'],alpha.inputs['Alpha'])
out=nt.nodes.new('CompositorNodeOutputFile');out.base_path=OUT;out.format.file_format='PNG';out.format.color_mode='RGBA';out.format.color_depth='8';name=('probe-' if '--probe' in sys.argv else 'base-')+only+'-'+str(variant);out.file_slots[0].path=name+'-front';nt.links.new(alpha.outputs['Image'],out.inputs[0])
batch(name,[model(only,variant,lv) for lv in ([0,2,5] if '--probe' in sys.argv else range(6))],1,1536,17.5,3)
front=Path(OUT,name+'-front0001.png')
if front.exists():front.replace(Path(OUT,name+'-front.png'))
Path(OUT,name+'-front.json').write_text(Path(OUT,name+'.json').read_text())
print('V13_BASE_READY',only,variant,flush=True)
