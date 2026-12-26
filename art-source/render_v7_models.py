                                                                                       
                                                                                                    
   
from pathlib import Path
exec(compile(Path(__file__).with_name('render_hd.py').read_text().split('\nonly=sys.argv')[0],str(Path(__file__).with_name('render_hd.py')),'exec'))
S.cycles.samples=36
CERAMIC=mat('Ceramic composite',(.43,.46,.40),.35,.58,105,.008)
COIL=mat('Conductive copper winding',(.22,.15,.075),.78,.34,100,.005)
OPTIC=mat('Pale active optics',(.10,.35,.38),.62,.18,0)

def future_hull(model):
 color=[PAINT,DARK,CERAMIC][model];length=[7.4,8.0,7.6][model];width=[1.52,1.84,1.70][model]
 wedge('Low faceted armored hull',-length/2,length/2,width,width*.86,.65,1.02,.72,color)
 for sy in [-1,1]:
  for pod in ([-2.05,2.05] if model==0 else [0]):
   plen=3.7 if model==0 else length+.2
   cube('Segmented armored track pod',(pod,sy*(width+.14),.64),(plen,.72,1.04),TRACK,.18)
   for j in range(4 if model==0 else 7):
    x=pod-plen*.39+j*(plen*.78/(3 if model==0 else 6));cyl('Suspension wheel',(x,sy*(width+.52),.63),.39,.08,RUBBER,24,'Y');cyl('Bolted wheel hub',(x,sy*(width+.57),.63),.20,.06,ARMOR,16,'Y')
   for j in range(16 if model==0 else 31):cube('Track shoe',(pod-plen*.45+j*plen*.9/(15 if model==0 else 30),sy*(width+.12),1.17),(.11,.73,.065),STEEL,.005)
   cube('Track composite fender',(pod,sy*(width+.12),1.29),(plen,.79,.17),color,.05)
  for j in range(6):
   x=-2.9+j*1.05;o=cube('Layered side armor',(x,sy*(width+.46),1.23),(.92,.16,.46),color,.04);o.rotation_euler.x=sy*.16
   bolts([(x,sy*(width+.56),1.27)],.038,'Y')
  for x in [-2.5,1.9]:cube('Side optical sensor',(x,sy*(width+.35),1.55),(.32,.12,.14),OPTIC,.01)
  rod('Rear tow fitting',(-3.7,sy*.8,.75),(-3.7,sy*.8,1.10),.06,STEEL)
 for j in range(16):cube('Powertrain exhaust louver',(-3.27+j*.08,0,1.53),(.035,2.4,.08),BLACK,.005)
 for sy in [-1,1]:
  cyl('Electric drivetrain cooling fan',(-2.12,sy*.62,1.53),.41,.08,ARMOR,32);cyl('Cooling fan recess',(-2.12,sy*.62,1.58),.31,.03,BLACK,24)
  for j in range(6):
   a=j*pi/3;o=cube('Cooling fan blade',(-2.12+cos(a)*.12,sy*.62+sin(a)*.12,1.61),(.31,.06,.02),STEEL,.002);o.rotation_euler.z=a
  cube('Forward running light',(3.35,sy*1.15,1.16),(.07,.33,.20),WHITE,.01)
 if model==2:
  for sy in [-1,1]:rod('Shielded power conduit',(-1.3,sy*1.3,1.55),(2.4,sy*1.3,1.48),.07,ARMOR)
 cyl('Turret slewing bearing',(0,0,1.62),1.18,.16,ARMOR,48)
 stencil(['AEGIS','BASTION','OBSIDIAN'][model],(-2.6,0,1.66),.21,material=WHITE)
 return finish('Future tank hull '+str(model))

def future_turret(model):
 color=[PAINT,DARK,CERAMIC][model];cyl('Unmanned turret bearing',(0,0,1.70),1.17,.20,ARMOR,40)
 wedge('Faceted unmanned turret',-1.9,1.7,1.25,.72,1.82,1.90,.65,color)
 for sy in [-1,1]:
  for j in range(3):cube('Active protection module',(-1.25+j*.60,sy*1.18,2.17),(.48,.22,.32),ARMOR,.035)
  cube('Multi-spectral sight',(.28,sy*.85,2.61),(.56,.30,.22),ARMOR,.03);cube('Sight window',(.58,sy*.85,2.63),(.035,.23,.14),OPTIC,.004)
  cyl('Smoke launcher',(-1.24,sy*1.38,2.34),.08,.31,BLACK,16,'Y')
 if model==0:
  for sy in [-1,1]:
   cube('Separated electromagnetic rail',(3.45,sy*.21,2.18),(4.2,.14,.28),STEEL,.025)
   cube('Rail ceramic insulator',(3.40,sy*.36,2.18),(3.9,.10,.40),CERAMIC,.025)
   for j in range(10):cube('Rail conductor clamp',(1.70+j*.37,sy*.30,2.18),(.07,.43,.53),ARMOR,.01)
  cube('Slotted rail muzzle',(5.59,0,2.18),(.25,.84,.66),ARMOR,.055);cube('Muzzle aperture',(5.73,0,2.18),(.025,.31,.27),BLACK,.002)
  for sy in [-1,1]:cube('Capacitor bustle',(-1.8,sy*.68,2.36),(.80,.70,.60),COIL,.055)
 elif model==1:
  cyl('Coil cannon armored mantlet',(1.65,0,2.22),.64,.6,ARMOR,12,'X')
  for j in range(3):
   a=j*2*pi/3;yy=cos(a)*.30;zz=2.22+sin(a)*.30;cyl('Coil accelerator tube',(3.30,yy,zz),.12,3.35,STEEL,24,'X')
   for x in [2.0,2.55,3.1,3.65,4.2]:cyl('Coil winding',(x,yy,zz),.185,.13,COIL,24,'X')
   cyl('Coil muzzle',(5.0,yy,zz),.15,.16,ARMOR,20,'X')
 else:
  cyl('Plasma containment housing',(2.70,0,2.22),.43,2.65,ARMOR,12,'X')
  for x in [1.7,2.1,2.5,2.9,3.3,3.7]:
   cyl('Containment coil',(x,0,2.22),.55,.12,STEEL,12,'X');cyl('Insulated coil collar',(x+.075,0,2.22),.50,.045,CERAMIC,12,'X')
  cyl('Ceramic emitter collar',(4.15,0,2.22),.61,.50,CERAMIC,12,'X');cyl('Recessed emitter',(4.42,0,2.22),.39,.035,BLACK,24,'X');cyl('Emitter lens',(4.45,0,2.22),.24,.02,OPTIC,24,'X')
  for sy in [-1,1]:cube('Thermal radiator',(-1.1,sy*1.24,2.44),(1.22,.18,.74),STEEL,.03)
 cyl('Panoramic sensor mast',(-.70,0,2.73),.19,.38,ARMOR,24);ellipsoid('Sensor head',(-.70,0,2.98),(.35,.30,.17),LENS)
 for j in range(5):cube('Turret service hatch',(-1.40+j*.38,.1,2.57),(.28,.74,.035),color,.008)
 return finish('Future tank turret '+str(model))

def future_aircraft(model):
 color=[PAINT,DARK,CERAMIC][model]
 if model==0:
  ellipsoid('Tiltrotor armored cabin',(.20,0,1.52),(2.75,.77,.85),color);ellipsoid('Tandem flight glazing',(1.70,0,1.80),(1.24,.70,.58),LENS)
  cube('Composite wing',(-.50,0,1.95),(1.18,6.0,.17),color,.055)
  for sy in [-1,1]:
   ellipsoid('Tilting engine nacelle',(-.48,sy*2.72,2.08),(.84,.44,.48),ARMOR);cyl('Proprotor shaft',(-.48,sy*2.72,2.66),.09,.60,STEEL,20)
   cube('Wing missile pylon',(.5,sy*1.28,1.32),(.55,.80,.18),ARMOR,.04)
   for y in [sy*1.1,sy*1.5]:cyl('Wing missile',(.82,y,1.15),.12,1.8,CERAMIC,20,'X')
  wedge('Tiltrotor tail boom',-5.0,-1.6,.23,.55,1.40,1.45,.25,color)
  for sy in [-1,1]:
   mesh('V-tail',[(-4.6,sy*.1,1.65),(-5.1,sy*1.3,2.58),(-4.0,sy*1.0,2.35),(-3.8,sy*.1,1.65)],[(0,1,2,3)],color)
 elif model==1:
  wedge('Armored coaxial fuselage',-3.1,2.7,.75,.33,1.0,1.3,1.02,color);ellipsoid('Low tandem canopy',(1.10,0,2.15),(1.32,.54,.46),LENS)
  for sy in [-1,1]:
   ellipsoid('Shielded turboshaft',(-1.15,sy*.64,2.12),(1.21,.35,.37),ARMOR);cyl('Exhaust iris',(-2.20,sy*.64,2.15),.24,.20,BLACK,24,'X')
   cube('Weapon stub wing',(-.4,sy*1.30,1.36),(1.6,1.75,.16),color,.04)
   for j in range(3):cyl('Smart rocket tube',(.1,sy*(1.05+j*.35),1.10),.13,1.6,ARMOR,20,'X')
  wedge('Coaxial tail',-5.3,-1.9,.13,.48,1.2,1.34,.28,color);cube('Rear stabilizer',(-4.35,0,1.50),(.70,2.85,.14),color,.025)
  cyl('Coaxial rotor mast',(-.60,0,2.82),.12,1.10,STEEL,24);cyl('Upper swashplate',(-.60,0,3.32),.30,.11,ARMOR,24)
 else:
  wedge('Faceted stealth drone body',-2.8,3.0,.88,.20,.90,1.25,.68,color);wedge('Angled sensor crown',-.8,2.2,.63,.16,1.58,1.74,.28,DARK)
  for sy in [-1,1]:
   for x in [-1.65,1.15]:
    cube('Ducted fan outrigger',(x,sy*1.1,1.15),(.52,1.50,.19),ARMOR,.035);ring('Ducted rotor shroud',(x,sy*1.97,1.30),.78,.14,color);ring('Duct reinforced rim',(x,sy*1.97,1.36),.81,.035,STEEL)
   cube('Retractable weapon bay',(.0,sy*.80,1.06),(1.8,.32,.43),ARMOR,.045);cube('Bay service seam',(.0,sy*.98,1.06),(1.62,.02,.32),BLACK,.003)
   mesh('Canted tail fin',[(-2.5,sy*.5,1.25),(-3.4,sy*1.1,2.13),(-2.4,sy*1.1,2.0),(-1.9,sy*.5,1.25)],[(0,1,2,3)],color)
  ellipsoid('Drone targeting ball',(2.00,0,.93),(.35,.35,.30),LENS)
 for sy in [-1,1]:
  rod('Landing strut',(.70,sy*.62,1.03),(.85,sy*.95,.25),.055,STEEL);cyl('Landing wheel',(.85,sy*.96,.25),.22,.15,RUBBER,20,'Y')
  cube('Recognition panel',(-1.4,sy*.66,1.9),(.52,.025,.17),WHITE,.005)
 for j in range(8):cube('Airframe cooling louver',(-1.65+j*.17,0,2.06),(.05,.84,.04),BLACK,.003)
 return finish('Advanced aircraft '+str(model))

def tactical_missile(model):
 color=[CERAMIC,PAINT,DARK,CERAMIC][model];length=[6.2,6.8,6.4,7.2][model]
 if model==2:
  wedge('Boost-glide lifting body',-2.9,3.3,.95,.07,.65,.65,.30,color)
  mesh('Glide upper thermal shield',[(-2.1,-.70,.98),(-2.1,.70,.98),(3.3,0,.98),(-.2,0,1.30)],[(0,1,3),(1,2,3),(2,0,3)],ARMOR)
 else:
  cyl('Missile body',(0,0,1.0),.25 if model==3 else .21,length,color,32,'X');ellipsoid('Aerodynamic nose',(length/2+.18,0,1.0),(.65,.24,.24),WHITE)
  for sy in [-1,1]:
   mesh('Tail stabilizer',[(-length/2+.2,0,1),(-length/2-.4,sy*.84,1),(-length/2+1.2,sy*.68,1),(-length/2+1.35,0,1)],[(0,1,2,3)],ARMOR)
   if model in [1,3]:cube('Cruise wing',(-.4,sy*.90,1.02),(.82,1.6,.065),ARMOR,.02)
  mesh('Vertical tail',[(-length/2+.2,0,1),(-length/2-.25,0,1.85),(-length/2+1.15,0,1.6),(-length/2+1.25,0,1)],[(0,1,2,3)],ARMOR)
  if model==3:
   for sy in [-1,1]:cube('Ramjet intake',(-.6,sy*.30,.96),(2.25,.32,.31),DARK,.05)
 for x in [-1.8,.2,1.2]:cyl('Missile segment band',(x,0,1.0),.26 if model!=2 else .12,.055,COIL,24,'X')
 cyl('Recessed nozzle',(-length/2-.06,0,1.0),.21,.15,BLACK,24,'X')
 return finish('Tactical missile model '+str(model))

def counter_system(level):
 cyl('Countermeasure armored socket',(0,0,.17),1.05,.34,CONCRETE,12);cyl('Tracking pedestal',(0,0,.63),.57,.72,ARMOR,24)
 if level==0:
  ellipsoid('CIWS radar dome',(-.20,0,1.60),(.55,.55,.67),CERAMIC)
  cyl('CIWS rotary receiver',(.55,0,1.10),.28,.85,ARMOR,16,'X')
  for j in range(6):
   a=j*pi/3;cyl('CIWS barrel',(1.24,cos(a)*.17,1.10+sin(a)*.17),.045,1.1,STEEL,12,'X')
 elif level==1:
  cube('SAM tracking body',(-.3,0,1.28),(1.0,1.1,.75),PAINT,.10)
  for sy in [-1,1]:
   for z in [1.2,1.65]:
    ob=cube('Interceptor launch canister',(.3,sy*.65,z),(2.1,.39,.39),ARMOR,.055);ob.rotation_euler.y=-.22
  cyl('SAM search radar',(-.65,0,2.02),.50,.15,CERAMIC,24,'Y')
 else:
  cube('Laser thermal base',(0,0,.80),(1.4,1.4,.84),PAINT,.10)
  for sy in [-1,1]:
   for j in range(8):cube('Laser heat exchanger',(-.5+j*.14,sy*.76,.90),(.055,.20,.76),STEEL,.006)
  cyl('Laser gimbal',(0,0,1.44),.55,.30,ARMOR,20,'Y');cyl('Laser emitter',(.65,0,1.62),.32,1.6,CERAMIC,16,'X');cyl('Laser primary optic',(1.47,0,1.62),.26,.025,OPTIC,32,'X')
  cube('Co-boresight tracker',(.38,-.44,1.88),(.55,.26,.26),ARMOR,.035);cube('Tracker optic',(.67,-.44,1.88),(.035,.19,.17),LENS,.004)
 return finish('Missile defense '+str(level))

def render(name,models,angles=16,cell=512,span=16):
 hd_atlas(name,models,angles,False,cell,span)
 p=Path(OUT)/(name+'.json');m=json.loads(p.read_text());m.update(angles=angles,owners=1,models=len(models));p.write_text(json.dumps(m))
only=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else 'all'
if only in ['all','next-hulls']:render('next-hulls',[future_hull(i) for i in range(3)])
if only in ['all','next-turrets']:render('next-turrets',[future_turret(i) for i in range(3)])
if only in ['all','next-airframes']:render('next-airframes',[future_aircraft(i) for i in range(3)],span=17)
if only in ['all','missile-models']:render('missile-models',[tactical_missile(i) for i in range(4)],1,512,12)
if only in ['all','counter-systems']:render('counter-systems',[counter_system(i) for i in range(3)],8,384,7)
print('V7_MODELS_READY',flush=True)
