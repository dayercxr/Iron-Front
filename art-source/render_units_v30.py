                                                                          
                                                                                 
                                                                     
   
from pathlib import Path
source=Path(__file__).with_name('render_units_v26.py')
exec(compile(source.read_text().split('\njobs=')[0],str(source),'exec'))
OUT=ROOT/'rendered-assets/units-v30';OUT.mkdir(parents=True,exist_ok=True)

def leopard_hull():
 tank_hull(False)
 for sy in [-1,1]:
  for i in range(5):box('A8 reinforced skirt module',(.9-i*.74,sy*2.08,1.33),(.69,.15,.57),edge,.035)
  box('Hull front applique',(2.48,sy*.75,1.49),(.73,1.35,.15),edge,.05)
  rod('Front tow cable',(2.7,sy*.97,.99),(3.3,sy*.97,.99),.045,metal)
def leopard_turret():
 turret(False)
                                                                  
 cyl('L55 barrel extension',(5.5,0,2.16),.097,1.00,paint,'X')
 cyl('L55 muzzle',(6.02,0,2.16),.113,.13,metal,'X');cyl('L55 dark bore',(6.09,0,2.16),.079,.012,dark,'X')
 for sy in [-1,1]:
  for xx in [-1.62,.80]:
   box('Supported Trophy radar bracket',(xx,sy*1.52,2.68),(.32,.22,.19),metal)
   panel=box('Trophy radar face',(xx,sy*1.66,2.80),(.32,.09,.27),dark,.02);panel.rotation_euler.x=sy*.16
  box('Trophy launcher pedestal',(-.73,sy*1.48,2.56),(.51,.28,.25),edge)
  cyl('Trophy rotating base',(-.73,sy*1.48,2.76),.20,.16,metal)
  box('Trophy launcher',(-.73,sy*1.49,2.91),(.50,.25,.16),paint)
  box('Crew blast shield',(-.72,sy*1.25,2.96),(.60,.06,.44),edge)
                                                                                  

def leclerc_hull():
 running_gear(True)
 hullshape('Leclerc six-wheel hull',-3.18,3.07,1.42,.66,1.48,-2.95,2.31,1.26)
 for sy in [-1,1]:
  for i in range(5):box('Leclerc hinged skirt',(-2.6+i*1.03,sy*1.93,1.30),(.95,.10,.52),paint)
  box('Forward sloped applique',(2.26,sy*.69,1.48),(.68,1.14,.13),edge)
  box('Rear exhaust bank',(-3.20,sy*.81,1.12),(.08,.90,.40),dark)
  for j in range(6):box('Exhaust louvre',(-3.25,sy*.81, .97+j*.055),(.05,.85,.02),metal,.003)
  box('Light cluster',(2.77,sy*1.22,1.37),(.17,.25,.22),edge)
  box('Recessed headlamp',(2.87,sy*1.22,1.39),(.02,.16,.10),mark,.005)
  rod('Tow hook',(3.02,sy*.93,.87),(3.15,sy*.93,1.06),.05,metal)
  bolts(-2.8,2.0,sy*1.19,1.51,10)
 for j in range(18):box('Hyperbar engine deck',(-2.87+j*.075,0,1.51),(.035,2.05,.045),dark,.003)
 cyl('Offset driver hatch',(1.50,-.61,1.54),.32,.07,edge)
 for j in range(3):box('Driver optical block',(1.82,-.86+j*.21,1.60),(.12,.12,.09),lens,.005)
 cyl('Turret race',(-.10,0,1.57),1.03,.15,dark)
def leclerc_turret():
 hullshape('Low Leclerc turret',-2.04,1.51,1.27,1.63,2.49,-1.88,1.09,1.12)
 for sy in [-1,1]:
  hullshape('Separated frontal armor wedge',.13,1.60,.50,1.73,2.48,.20,1.12,.48,edge).location.y=sy*.73
  box('Autoloader bustle side',(-1.43,sy*1.30,2.13),(1.28,.16,.56),paint)
  for j in range(3):rod('GALIX discharger',(-.65-j*.20,sy*1.42,2.11),(-.60-j*.20,sy*1.55,2.31),.058,dark)
  rod('Radio antenna',(-1.70,sy*.80,2.52),(-1.82,sy*.80,3.51),.010,dark)
 box('Armored mantlet',(1.35,0,2.03),(.51,.60,.52),paint,.07)
 cyl('CN120 smoothbore',(3.23,0,2.12),.093,3.62,paint,'X')
 cyl('Thermal sleeve',(2.65,0,2.12),.13,1.45,edge,'X')
 cyl('Muzzle reference sleeve',(5.07,0,2.12),.112,.18,metal,'X');cyl('Recessed bore',(5.17,0,2.12),.075,.012,dark,'X')
 for j in range(3):box('Autoloader roof panel',(-1.60+j*.45,0,2.53),(.40,1.72,.045),edge,.014)
 for sy in [-1,1]:cyl('Crew hatch',(.04,sy*.60,2.56),.31,.07,paint)
 box('Gunner sight',(.79,-.67,2.55),(.39,.38,.28),paint)
 box('Sight aperture',(1.0,-.67,2.58),(.018,.25,.15),lens)
 cyl('HL70 sight pedestal',(-.44,.64,2.71),.16,.28,metal)
 box('HL70 panoramic head',(-.44,.64,2.91),(.32,.32,.23),edge)
 box('Panoramic glass',(-.26,.64,2.94),(.018,.24,.11),lens)
 rod('MG pintle',(.08,.64,2.60),(.08,.64,2.89),.035,metal)
 box('Roof machine gun',(.32,.64,2.94),(.50,.12,.12),dark,.01);cyl('MG barrel',(.86,.64,2.94),.025,.64,metal,'X')
 box('Recognition panel',(-.53,0,2.56),(.28,.35,.014),mark,.002)

def cabin(name,rings,glazed):
                                                                                   
 vertices=[]
 for x,w,z,h in rings:
  for yy,zz in [(-.72,-.8),(.72,-.8),(1,-.2),(1,.56),(.64,1),(-.64,1),(-1,.56),(-1,-.2)]:vertices.append((x,w*yy,z+h*zz))
 faces=[];ids=[]
 faces.append(tuple(reversed(range(8))));ids.append(0)
 for i in range(len(rings)-1):
  for j in range(8):faces.append((i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j));ids.append(1 if (i,j) in glazed else 0)
 faces.append(tuple(range((len(rings)-1)*8,len(rings)*8)));ids.append(0)
 o=mesh(name,vertices,faces,paint);o.data.materials.append(glass)
 for p,k in zip(o.data.polygons,ids):p.material_index=k
 edges=set()
 for face,k in zip(faces,ids):
  if k:
   for a,b in zip(face,face[1:]+face[:1]):edges.add(tuple(sorted((a,b))))
 for a,b in edges:rod(name+' window frame',vertices[a],vertices[b],.025,edge)
 return o
def helo_details(tiger=False):
 for sy in [-1,1]:
  ex=-1.20 if tiger else -1.55;ey=.43 if tiger else .70
  ell('Twin engine cowling',(ex,sy*ey,2.30),(1.17,.34 if tiger else .46,.38),paint)
  cyl('Engine intake',(-.10 if tiger else -.35,sy*ey,2.32),.25 if tiger else .32,.16,dark,'X')
  cyl('Intake lip',(-.005 if tiger else -.25,sy*ey,2.32),.27 if tiger else .34,.04,metal,'X')
  cyl('Exhaust tube',(-2.24 if tiger else -2.63,sy*ey,2.28),.22,.36,metal,'X')
  cyl('Exhaust recess',(-2.43 if tiger else -2.82,sy*ey,2.28),.17,.012,dark,'X')
  for j in range(7):box('Engine service vent',(-1.90+j*.19,sy*(ey+.28),2.36),(.09,.018,.12),dark,.003)
 cyl('Main gearbox',(-.60,0,2.65),.29,.42,edge)
 cyl('Main rotor mast',(-.60,0,2.98),.085,.55,metal)
 cyl('Four-blade rotor hub',(-.60,0,3.28),.20,.13,metal)
 for k in range(4):
  a=k*math.tau/4;rod('Rotor root',(-.6,0,3.28),(-.6+.32*math.cos(a),.32*math.sin(a),3.28),.045,metal)
def tail(xend=-5.55,tiger=False):
 verts=[]
 for xx,ww,hh,zz in [(xend,.085,.12,1.60),(xend+.8,.14,.15,1.59),(-3.60,.22,.21,1.55),(-2.03,.36,.31,1.48)]:
  for j in range(8):
   a=j*math.tau/8;verts.append((xx,math.cos(a)*ww,zz+math.sin(a)*hh))
 faces=[tuple(reversed(range(8))),tuple(range(24,32))]
 for i in range(3):
  for j in range(8):faces.append((i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j))
 mesh('Tapered sectioned tail boom',verts,faces,paint)
 mesh('Vertical tail fin',[(xend,0,1.47),(xend-.25,0,2.96),(xend+.29,0,2.89),(xend+.68,0,1.47)],[(0,1,2,3)],paint)
 box('Horizontal tailplane',(xend+.79,0,1.71),(.68,1.89,.08),edge)
 for sy in [-1,1]:
  rod('Tail aerial',(-3.7,sy*.12,1.75),(-4.6,sy*.12,1.98),.012,metal)
  for xx in [-3.50,-2.72]:box('Tail service latch',(xx,sy*.22,1.59),(.09,.02,.06),metal,.006)
 cyl('Tail rotor shaft',(xend+.08,-.20,2.38),.055,.44,metal,'Y')
 for k in range(4):
  a=.33+k*math.tau/4;rod('Tail rotor blade',(xend+.08+math.cos(a)*.12,-.46,2.38+math.sin(a)*.12),(xend+.08+math.cos(a)*.69,-.46,2.38+math.sin(a)*.69),.03,dark)
def tiger_uht():
 cabin('Tandem Tiger cabin',[(-2.35,.48,1.40,.55),(-.72,.49,1.45,.63),(.08,.43,1.45,1.10),(.80,.42,1.39,.85),(1.64,.36,1.19,.84),(2.43,.26,1.04,.44)],{(i,j) for i in [1,2,3,4] for j in [2,3,4,5,6]})
                                                                           
 box('Rear cockpit coaming',(.13,0,1.47),(.23,.69,.12),dark)
 box('Front cockpit coaming',(1.63,0,1.19),(.26,.58,.11),dark)
 for sy in [-1,1]:
  box('Pilot lower door armor',(1.10,sy*.36,.96),(.86,.08,.25),edge,.035)
  box('Rear lower door armor',(.16,sy*.43,1.20),(.72,.07,.26),edge,.035)
  for j in range(5):box('Rear fuselage service slot',(-2.0+j*.19,sy*.47,1.52),(.10,.02,.08),dark,.004)
  rod('Boarding handhold',(.4,sy*.48,.98),(.8,sy*.48,.98),.018,metal)
 helo_details(True);tail(tiger=True)
 cyl('Mast sight support',(-.6,0,3.56),.07,.49,metal)
 ell('OSIRIS mast sight',(-.6,0,3.91),(.28,.28,.25),edge)
 box('OSIRIS sensor face',(-.295,0,3.92),(.025,.27,.19),lens)
 ell('UHT unarmed chin',(2.24,0,.91),(.34,.27,.25),paint)
 for sy in [-1,1]:
  box('Supported weapon wing',(-.75,sy*.99,1.38),(.89,1.20,.09),edge)
  for yy in [1.00,1.50]:
   box('Missile pylon',(-.73,sy*yy,1.20),(.26,.13,.29),metal)
   for z in [.96,1.11]:
    cyl('PARS launch tube',(-.56,sy*yy,z),.08,1.35,paint,'X');cyl('Launch tube cap',(.13,sy*yy,z),.075,.02,dark,'X')
  rod('Main gear',(-1.60,sy*.40,1.02),(-1.88,sy*.87,.25),.057,metal)
  cyl('Main landing tire',(-1.88,sy*.89,.25),.23,.13,rubber,'Y')
  cyl('Landing wheel hub',(-1.88,sy*.97,.25),.095,.02,metal,'Y')
  box('Canopy door handle',(.75,sy*.45,1.57),(.18,.025,.04),metal,.003)
 rod('Tail wheel strut',(-4.8,0,1.4),(-4.9,0,.36),.035,metal);cyl('Tail wheel',(-4.9,0,.25),.18,.11,rubber,'Y')
def nh90():
 cabin('NH90 angular transport shell',[(-2.80,.74,1.42,.72),(-1.82,.96,1.38,.91),(.35,.95,1.35,.93),(1.30,.90,1.31,.84),(2.13,.71,1.12,.75),(2.77,.40,.99,.38)],{(i,j) for i in [3,4] for j in [2,3,4,5,6]})
 helo_details();tail(-6.17)
 for sy in [-1,1]:
  box('Sliding troop door',(-.55,sy*.97,1.20),(1.31,.035,1.38),edge,.03)
  box('Cabin window',(-.55,sy*.996,1.51),(.71,.017,.48),glass,.055)
  for xx in [-1.65,.58]:box('Cabin side window',(xx,sy*.962,1.57),(.52,.025,.43),glass,.045)
  rod('Door top rail',(-1.33,sy*1.01,2.02),(.29,sy*1.01,2.02),.022,metal)
  rod('Door handle',(-.02,sy*1.02,1.31),(.15,sy*1.02,1.31),.018,metal)
  rod('Main gear leg',(-1.85,sy*.65,.84),(-2.07,sy*1.16,.29),.065,metal)
  cyl('Main tire',(-2.07,sy*1.19,.29),.26,.17,rubber,'Y');cyl('Wheel hub',(-2.07,sy*1.29,.29),.11,.025,metal,'Y')
                                                                                
  rod('Door gun support',(-.28,sy*1.02,1.08),(-.28,sy*1.30,1.20),.035,metal)
  box('Door gun receiver',(-.11,sy*1.31,1.25),(.35,.10,.12),dark,.01);cyl('Door gun barrel',(.36,sy*1.31,1.25),.027,.60,metal,'X')
 rod('Nose undercarriage',(1.85,0,.78),(1.88,0,.27),.055,metal)
 for sy in [-1,1]:cyl('Twin nose tire',(1.88,sy*.10,.23),.21,.12,rubber,'Y')
 ell('Nose sensor',(2.26,0,.70),(.25,.27,.23),edge);box('Sensor window',(2.51,0,.71),(.02,.25,.13),lens)
 box('Roof recognition panel',(.05,0,2.30),(.28,.40,.018),mark,.003)
 for sy in [-1,1]:
  for j in range(9):box('Rear cabin cooling louvre',(-2.66+j*.09,sy*.76,1.83),(.04,.02,.17),dark,.003)
  rod('Fuselage access step',(.56,sy*.79,.74),(.56,sy*1.05,.61),.028,metal)
  rod('Cabin boarding rail',(-1.05,sy*1.07,.58),(-.09,sy*1.07,.58),.028,metal)
  for xx in [-1.55,.44]:rod('Cabin roof aerial',(xx,sy*.67,2.21),(xx-.17,sy*.67,2.58),.012,dark)
def gazelle_cabin():
                                                                        
 rings=[(-1.53,.53,1.03,.51),(-.65,.72,1.10,.72),(.05,.74,1.08,.73),(.60,.69,1.02,.70),(1.10,.54,.94,.58),(1.50,.32,.86,.38),(1.70,.08,.82,.14)]
 vertices=[]
 for xx,ww,zz,hh in rings:
  for j in range(16):
   a=j*math.tau/16;vertices.append((xx,math.cos(a)*ww,zz+math.sin(a)*hh))
 faces=[tuple(reversed(range(16)))];ids=[0]
 for i in range(len(rings)-1):
  for j in range(16):
   faces.append((i*16+j,i*16+(j+1)%16,(i+1)*16+(j+1)%16,(i+1)*16+j));ids.append(1 if i>=1 and math.sin((j+.5)*math.tau/16)>-.40 else 0)
 faces.append(tuple(range(96,112)));ids.append(0)
 o=mesh('Rounded Gazelle bubble cabin',vertices,faces,paint);o.data.materials.append(glass)
 for p,k in zip(o.data.polygons,ids):p.material_index=k;p.use_smooth=True
 for i in [1,3,5]:
  for j in range(16):
   if math.sin((j+.5)*math.tau/16)>-.40:rod('Curved canopy cross frame',vertices[i*16+j],vertices[i*16+(j+1)%16],.022,edge)
 for j in [0,4,8,9,15]:
  for i in range(1,len(rings)-1):rod('Curved canopy longitudinal frame',vertices[i*16+j],vertices[(i+1)*16+j],.022,edge)
def gazelle():
 gazelle_cabin()
 ell('Single engine housing',(-1.07,0,1.96),(.81,.36,.30),paint)
 cyl('Engine exhaust',(-1.95,0,1.98),.19,.40,metal,'X');cyl('Exhaust recess',(-2.16,0,1.98),.14,.015,dark,'X')
 cyl('Transmission',(-.60,0,2.25),.20,.30,edge);cyl('Rotor mast',(-.60,0,2.60),.06,.48,metal);cyl('Three-blade rotor hub',(-.60,0,2.85),.17,.10,metal)
 for k in range(3):
  a=k*math.tau/3;rod('Rotor root',(-.60,0,2.85),(-.60+.26*math.cos(a),.26*math.sin(a),2.85),.035,metal)
 mesh('Slender tapered tail boom',[(-4.85,-.07,1.25),(-4.85,.07,1.25),(-4.85,.07,1.45),(-4.85,-.07,1.45),(-1.53,-.22,.99),(-1.53,.22,.99),(-1.53,.22,1.48),(-1.53,-.22,1.48)],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],paint)
                                                                  
 bpy.ops.mesh.primitive_torus_add(major_radius=.47,minor_radius=.095,major_segments=48,minor_segments=12,location=(-4.76,0,1.74),rotation=(math.pi/2,0,0));keep(bpy.context.object,paint)
 cyl('Fenestron hub',(-4.76,-.02,1.74),.10,.20,metal,'Y')
 for k in range(13):
  a=k*math.tau/13;rod('Fenestron blade',(-4.76+math.cos(a)*.09,-.03,1.74+math.sin(a)*.09),(-4.76+math.cos(a+.13)*.39,-.03,1.74+math.sin(a+.13)*.39),.024,dark)
 mesh('Tail fin',[(-5.11,0,2.03),(-5.12,0,2.83),(-4.65,0,2.59),(-4.37,0,1.84)],[(0,1,2,3)],paint)
 box('Tailplane',(-3.69,0,1.33),(.49,1.55,.065),edge)
 for sy in [-1,1]:
  rod('Landing skid',(-1.75,sy*.93,.20),(1.45,sy*.93,.20),.044,metal)
  rod('Curved skid toe',(1.45,sy*.93,.20),(1.71,sy*.93,.35),.044,metal)
  for xx in [-1.0,.67]:rod('Skid support',(xx,sy*.47,.79),(xx,sy*.93,.20),.04,metal)
  box('HOT launcher support',(-.82,sy*.95,1.17),(.30,.58,.09),edge)
  for yy in [1.05,1.29]:
   cyl('HOT missile container',(-.66,sy*yy,.99),.085,1.32,paint,'X');cyl('Launcher cap',(.015,sy*yy,.99),.079,.018,dark,'X')
  rod('Canopy door handle',(.14,sy*.72,1.13),(.36,sy*.72,1.13),.018,metal)
 box('VIVIANE roof doubler',(.25,-.36,1.75),(.39,.43,.065),paint,.03)
 cyl('VIVIANE supported pedestal',(.25,-.36,1.91),.15,.27,metal)
 box('VIVIANE optical head',(.25,-.36,2.14),(.46,.41,.30),edge,.06)
 for yy,r in [(-.46,.08),(-.27,.06)]:cyl('VIVIANE sensor glass',(.49,yy,2.15),r,.018,lens,'X')
 box('Lower instrument panel',(1.07,0,1.00),(.19,.73,.13),dark,.02)
 for sy in [-1,1]:
  for j in range(6):box('Engine intake grille',(-1.59+j*.12,sy*.29,2.12),(.05,.025,.11),dark,.003)
  rod('Canopy lower sill',(-.30,sy*.67,.87),(.88,sy*.58,.74),.028,edge)
  box('Cabin lower access panel',(-.73,sy*.55,.96),(.38,.04,.25),edge,.025)

jobs={'hulls-13':leopard_hull,'turrets-13':leopard_turret,'hulls-14':leclerc_hull,'turrets-14':leclerc_turret,'airframes-16':tiger_uht,'airframes-17':nh90,'airframes-18':gazelle}
chosen=sys.argv[sys.argv.index('--key')+1] if '--key' in sys.argv else None
for key,fn in jobs.items():
 if not chosen or key==chosen:render(key,fn)
(OUT/'render-settings.json').write_text(json.dumps({'version':30,'cell':1280,'angles':16,'span':17,'cameraElevation':60,'samples':40,'denoising':True,'renderer':bpy.app.version_string,'originalGeometry':True,'mainRotorBladesBaked':False},indent=2)+'\n')
