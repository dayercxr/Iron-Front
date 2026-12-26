                                                                                 
                                                                                   
   
from pathlib import Path
exec(compile(Path(__file__).with_name('render_v8.py').read_text().split('\nonly=sys.argv')[0],str(Path(__file__).with_name('render_v8.py')),'exec'))
OUT=os.path.join(ROOT,'rendered-assets','v9-source');os.makedirs(OUT,exist_ok=True)
OLIVE=mat('NATO olive green',(.22,.27,.16),.22,.68,110,.006)
SAND=mat('Desert service paint',(.49,.43,.28),.18,.73,110,.006)
SLATEGREEN=mat('Composite field green',(.24,.29,.25),.25,.61,100,.006)
CAMODARK=mat('Camouflage dark green',(.10,.15,.10),.16,.77,120,.006)
S.cycles.samples=48

                                                               
ARMOR_CONFIG={3:(7.8,1.70,PAINT,7,'vanguard'),4:(7.6,1.68,SLATEGREEN,7,'aegis'),5:(8.2,1.87,SAND,7,'bastion'),6:(7.9,1.74,OLIVE,7,'obsidian'),7:(7.8,1.72,OLIVE,7,'leopard'),8:(8.0,1.82,SAND,6,'challenger'),9:(7.0,1.60,OLIVE,6,'leclerc'),10:(7.4,1.63,SAND,6,'k2')}

def ground_hull(index):
 length,width,paint,wheels,name=ARMOR_CONFIG[index]
 wedge('Welded monocoque hull',-length/2,length/2,width,width*.84,.60,.94,.58,paint)
 wedge('Sloped glacis plate',1.15,length/2+.15,width*.83,width*.71,1.11,.83,.24,paint)
 for sy in [-1,1]:
  cube('Continuous rubber-padded track',(-.10,sy*(width+.10),.57),(length-.22,.66,.96),TRACK,.21)
  for j in range(wheels):
   x=-length*.38+j*length*.76/(wheels-1)
   cyl('Rubber road wheel',(x,sy*(width+.44),.59),.39,.075,RUBBER,28,'Y')
   cyl('Armored wheel hub',(x,sy*(width+.485),.59),.255,.065,paint,24,'Y')
   bolts([(x+cos(k*pi/3)*.15,sy*(width+.525),.59+sin(k*pi/3)*.15) for k in range(6)],.023,'Y')
  for j in range(33):
   x=-length*.45+j*length*.9/32
   cube('Individual track shoe',(x,sy*(width+.10),1.075),(.12,.68,.055),STEEL,.008)
  cube('Long fender',(-.09,sy*(width+.10),1.18),(length-.02,.80,.16),paint,.045)
  for j in range(6):
   x=-length*.37+j*length*.74/5
   cube('Replaceable skirt panel',(x,sy*(width+.48),1.06),(length*.115,.12,.68),paint,.035)
   cube('Skirt hinge',(x,sy*(width+.50),1.43),(.19,.06,.075),STEEL,.012)
   bolts([(x-length*.047,sy*(width+.55),1.30),(x+length*.047,sy*(width+.55),1.30)],.03,'Y')
  for x in [-length*.43,length*.42]:
   ring('Recovery lug',(x,sy*.96,1.35),.12,.035,STEEL,'X')
  cube('Headlight guard',(length*.44,sy*1.17,1.30),(.17,.42,.27),ARMOR,.025)
  cube('Sealed running light',(length*.455,sy*1.17,1.30),(.025,.28,.14),WHITE,.012)
  rod('Tow cable',(-length*.43,sy*1.11,1.48),(-length*.19,sy*1.11,1.48),.045,STEEL)
  cube('Rear mud flap',(-length*.49,sy*(width+.11),.43),(.10,.65,.65),RUBBER,.015)
                                                             
 for y in [-.64,.64]:
  cyl('Engine fan recess',(-length*.31,y,1.54),.40,.055,BLACK,32)
  ring('Fan guard rim',(-length*.31,y,1.59),.39,.025,STEEL)
  for j in range(7):
   a=j*2*pi/7;rod('Fan grille',(-length*.31,y,1.60),(-length*.31+cos(a)*.36,y+sin(a)*.36,1.60),.018,ARMOR)
 for j in range(12):cube('Engine deck louver',(-length*.43+j*.07,0,1.55),(.035,.94,.045),BLACK,.005)
 for sy in [-1,1]:
  cube('Tool stowage',(-.95,sy*1.10,1.48),(1.20,.36,.18),CANVAS,.04)
  for x in [-1.37,-.59]:cube('Tool stowage strap',(x,sy*1.10,1.50),(.045,.39,.20),ARMOR,.006)
  cyl('Fuel filler',(-2.0,sy*1.12,1.53),.12,.045,STEEL,24)
 cyl('Driver hatch',(2.10,.15,1.38),.37,.07,paint,32)
 for y in [-.25,.05,.35]:cube('Driver periscope',(2.40,y,1.50),(.11,.15,.08),LENS,.009)
 cyl('Turret race',(0,0,1.58),1.16,.17,ARMOR,48)
 if index in [7,9]:
  for x,y in [(-2.6,-1.65),(.8,1.65),(2.5,-1.36)]:cube('Matte camouflage armor insert',(x,y,1.45),(.85,.16,.22),CAMODARK,.03)
 if index in [4,6]:
  for sy in [-1,1]:
   cube('Shielded electrical service conduit',(-.35,sy*1.24,1.50),(2.8,.14,.12),ARMOR,.035)
   for j in range(4):cube('Thermal management outlet',(-2.65+j*.25,sy*1.31,1.57),(.13,.32,.045),BLACK,.005)
 stencil(str(30+index),(2.12,-.62,1.48),.25,material=WHITE)
 return finish('V9 '+name+' continuous-track hull')

def armor_turret(index):
 length,width,paint,wheels,name=ARMOR_CONFIG[index];near=index<=6
 rear=-2.20 if index in [5,7,8] else -1.9
 front=1.65 if index!=10 else 1.85
 cyl('Turret bearing',(0,0,1.70),1.13,.17,ARMOR,48)
 if index==8:
  cube('Challenger armored turret box',(-.15,0,2.10),(3.9,2.55,.91),paint,.22)
 else:wedge('Low welded turret',rear,front,1.33 if index!=9 else 1.15,.77,1.74,1.98,.62,paint)
 for sy in [-1,1]:
  o=wedge('Modular wedge cheek',.05,1.85, .45,.18,1.94,2.02,.48,paint);o.location.y=sy*.92;o.rotation_euler.z=-sy*.11
  for j in range(4):
   x=-1.55+j*.57
   cube('Side composite armor cassette',(x,sy*1.29,2.16),(.46,.20,.43),paint,.045)
   bolts([(x,sy*1.405,2.27),(x,sy*1.405,2.04)],.025,'Y')
                                                                             
  cube('APS radar panel',(-.66,sy*1.45,2.49),(.36,.10,.23),ARMOR,.025)
  cube('Radar radome',(-.66,sy*1.51,2.49),(.27,.02,.15),CERAMIC,.01)
  for j in range(4):
   ob=cyl('Smoke grenade launcher',(-1.30+j*.19,sy*1.47,2.15),.065,.23,BLACK,14,'Y');ob.rotation_euler.x=sy*.30
  for x in [-1.5,-.75,0]:ring('Tie-down loop',(x,sy*1.22,2.57),.055,.015,STEEL,'Y')
                                                                         
 z=2.19;barrel_length=4.10 if index in [3,4,7,8] else 3.65 if index in [5,6] else 3.35
 cube('Armored gun mantlet',(1.44,0,z),(.66,.82,.73),paint,.12)
 if index==4:
  cube('Enclosed rail accelerator',(3.5,0,z),(3.8,.40,.34),ARMOR,.065)
  for x in [2.1,3.0,3.9,4.8]:cube('Ceramic barrel jacket',(x,0,z),(.53,.47,.40),paint,.025)
  cube('Recessed rail muzzle',(5.45,0,z),(.15,.44,.35),STEEL,.025);cube('Muzzle bore',(5.53,0,z),(.025,.20,.10),BLACK,.004)
 else:
  cyl('Thermal cannon sleeve',(1.65+barrel_length*.43,0,z),.19 if near else .145,barrel_length*.85,paint,32,'X')
  cyl('Muzzle tube',(1.65+barrel_length*.86,0,z),.13 if near else .10,barrel_length*.25,STEEL,28,'X')
  muzzle=1.65+barrel_length*.985;cyl('Dark muzzle bore',(muzzle,0,z),.095 if near else .077,.025,BLACK,28,'X')
  for x in [2.20,3.28]:cyl('Thermal sleeve collar',(x,0,z),.20 if near else .158,.075,STEEL,24,'X')
  if index in [5,6]:
   for x in [2.35,2.85,3.35,3.85]:cyl('Covered accelerator collar',(x,0,z),.245,.20,paint,12,'X')
  if index in [7,8]:cyl('Fume extractor',(3.43,0,z),.21,.48,paint,28,'X')
                                                                   
 cube('Turret bustle magazine',(rear-.12,0,2.18),(.75,2.24,.64),paint,.075)
 for y in [-.80,-.27,.27,.80]:cube('Blowout panel',(rear-.10,y,2.54),(.63,.44,.035),ARMOR,.008)
 for y in [-.67,.67]:
  cyl('Crew service hatch',(-.37,y,2.61),.31,.07,paint,32);ring('Hatch rim',(-.37,y,2.66),.29,.02,STEEL)
  rod('Hatch handle',(-.48,y-.08,2.73),(-.26,y-.08,2.73),.025,STEEL)
 cyl('Panoramic sight mast',(-.92,.75,2.82),.15,.43,ARMOR,24)
 cube('Commander thermal sight',(-.92,.75,3.08),(.45,.43,.30),paint,.045);cube('Thermal sight glass',(-.68,.75,3.08),(.025,.28,.19),LENS,.005)
 cube('Gunner sight housing',(.62,-.62,2.68),(.59,.45,.29),paint,.045);cube('Gunner sight glass',(.93,-.62,2.68),(.02,.30,.19),LENS,.004)
 if index in [3,5,6,7,8]:
  cube('Remote weapon receiver',(-.25,-.70,3.01),(.53,.25,.28),ARMOR,.04);cyl('Remote machine-gun barrel',(.32,-.70,3.02),.035,.82,STEEL,16,'X')
 for sy in [-1,1]:
  rod('Radio antenna',(rear+.2,sy*.83,2.50),(rear+.2,sy*.83,3.45),.016,STEEL)
  cube('Rear crew pack',(rear-.53,sy*.70,2.20),(.24,.45,.40),CANVAS,.06)
 stencil(str(40+index),(-.30,0,2.64),.22,material=WHITE)
 return finish('V9 '+name+' grounded turret')

def international_airframe(index):
                                                                                  
 cfg={7:('Tiger',OLIVE,.53,2.65,4,True),8:('Rooivalk',SAND,.70,2.85,5,False),9:('Mi-28NM',SLATEGREEN,.76,3.10,5,False),10:('Z-10',OLIVE,.56,2.70,5,True)}
 name,paint,width,length,blades,slender=cfg[index]
 ellipsoid('Armored tandem fuselage',(.05,0,1.54),(length,width,.78),paint)
                                                                
 for x,z,l in [(1.75,1.92,.78),(.65,2.25,.78)]:
  ellipsoid('Tandem canopy glazing',(x,0,z),(l,width*.80,.43),LENS)
  for sy in [-1,1]:rod('Canopy armored frame',(x-l*.70,sy*width*.53,z+.29),(x+l*.72,sy*width*.53,z+.16),.027,paint)
 cube('Cockpit center armor',(.98,0,2.30),(.11,width*1.38,.18),paint,.025)
 for sy in [-1,1]:
  yy=sy*(width*.85)
  ellipsoid('Separate turboshaft nacelle',(-1.25,yy,2.01),(1.22,.30 if slender else .39,.35),paint)
  cyl('Engine intake rim',(-.12,yy,2.03),.25 if slender else .32,.14,ARMOR,28,'X');cyl('Recessed intake',(-.04,yy,2.03),.19 if slender else .25,.03,BLACK,28,'X')
  cyl('Exhaust suppressor',(-2.39,yy,2.06),.20 if slender else .29,.25,ARMOR,28,'X');cyl('Dark exhaust mouth',(-2.54,yy,2.06),.15 if slender else .23,.025,BLACK,28,'X')
  span=1.70 if slender else 2.10
  cube('Weapon stub wing',(-.35,sy*(width+.70),1.40),(1.25,span,.14),paint,.045)
  if slender:
   for j in range(2):
    y=sy*(width+.42+j*.52)
    cube('Guided-missile launch rail',(.07,y,1.16),(1.8,.12,.10),ARMOR,.015)
    cyl('Guided anti-armor missile',(.12,y,1.04),.10,1.85,CERAMIC,24,'X');ellipsoid('Missile seeker', (1.10,y,1.04),(.18,.10,.10),BLACK)
  else:
   for yy2 in [sy*1.32,sy*1.92]:
    cyl('Multi-tube rocket pod',(.05,yy2,1.10),.24,1.55,paint,24,'X')
    for j in range(7):
     a=j*2*pi/7;cyl('Rocket aperture',(.84,yy2+cos(a)*.14,1.10+sin(a)*.14),.044,.025,BLACK,12,'X')
  rod('Main landing leg',(-.25,sy*.47,.93),(-.50,sy*1.02,.24),.055,STEEL)
  cyl('Landing tire',(-.50,sy*1.04,.24),.23,.16,RUBBER,24,'Y');cyl('Landing hub',(-.50,sy*1.14,.24),.11,.035,ARMOR,20,'Y')
  cube('Flare dispenser',(-1.63,sy*(width+.08),1.60),(.42,.17,.27),ARMOR,.025)
  for j in range(3):cube('Engine access vent',(-1.87+j*.30,sy*(width+.10),2.12),(.16,.035,.17),BLACK,.005)
  cyl('Navigation light',(-.45,sy*(width+1.38),1.50),.06,.06,REDLIGHT if sy<0 else GREENLIGHT,16)
 wedge('Tapered tail boom',-5.3,-1.8,.11,.47,1.41,1.50,.28,paint)
 cube('Horizontal stabilizer',(-4.35,0,1.66),(.63,2.15,.12),paint,.025)
 mesh('Vertical tail fin',[(-5.2,0,1.40),(-5.6,0,2.80),(-4.70,0,2.58),(-4.65,0,1.44)],[(0,1,2,3)],paint)
 cyl('Tail rotor shaft',(-5.10,-.21,2.12),.055,.53,STEEL,20,'Y')
 for j in range(4):
  a=j*pi/2;o=cube('Tail rotor blade',(-5.10+cos(a)*.35,-.51,2.12+sin(a)*.35),(.78,.035,.075),BLACK,.008);o.rotation_euler.y=-a
 cyl('Main rotor mast',(-.60,0,2.75),.10,.85,STEEL,24);ring('Rotor swashplate',(-.60,0,3.01),.27,.033,ARMOR)
 for j in range(blades):
  a=j*2*pi/blades;rod('Pitch-control link',(-.60+cos(a)*.20,sin(a)*.20,2.91),(-.60+cos(a)*.35,sin(a)*.35,3.16),.019,STEEL)
 ellipsoid('Chin optical turret',(2.28,0,.98),(.35,.33,.30),ARMOR);ellipsoid('Optical lens',(2.52,-.08,1.0),(.12,.15,.15),LENS)
 cube('Chin cannon receiver',(1.70,0,.74),(.66,.31,.24),ARMOR,.04);cyl('Chin cannon barrel',(2.40,0,.74),.045,.94,STEEL,20,'X')
 rod('Nose gear strut',(1.45,0,.91),(1.68,0,.23),.055,STEEL);cyl('Nose tire',(1.68,0,.23),.20,.16,RUBBER,24,'Y')
 if index==9:ellipsoid('Mast-mounted surveillance radar',(-.60,0,3.49),(.49,.49,.26),CERAMIC)
 stencil(name.upper(),(-3.65,-.08,1.76),.18,material=WHITE)
 return finish('V9 '+name+' attack helicopter')

def international_missile(index):
 if index==4:
  cyl('BrahMos ramjet fuselage',(-.25,0,1),.34,5.4,OLIVE,36,'X');ellipsoid('Long tapered radome',(2.76,0,1),(1.02,.34,.34),CERAMIC)
  cyl('Ramjet inlet collar',(-2.92,0,1),.39,.24,ARMOR,32,'X');cyl('Recessed ramjet inlet',(-3.06,0,1),.27,.025,BLACK,32,'X')
  for sy in [-1,1]:
   cube('Cruise wing',(-.30,sy*.91,1.03),(1.36,1.46,.06),ARMOR,.015)
   mesh('Tail stabilizer',[(-2.30,0,1),(-2.9,sy*.80,1),(-1.95,sy*.66,1),(-1.50,0,1)],[(0,1,2,3)],ARMOR)
  for x in [-2.3,-.4,1.5]:cyl('Airframe section joint',(x,0,1),.346,.045,STEEL,32,'X')
 else:
  wedge('Storm Shadow faceted body',-3.1,2.65,.35,.21,.70,.81,.48,SLATEGREEN)
  ellipsoid('Low-observable nose',(2.65,0,.98),(.64,.27,.23),ARMOR)
  for sy in [-1,1]:
   o=cube('Folding cruise wing',(-.20,sy*1.09,1.10),(.71,2.02,.075),ARMOR,.025);o.rotation_euler.z=-sy*.15
   mesh('Canted tail surface',[(-2.85,sy*.24,.94),(-3.25,sy*1.0,1.35),(-2.25,sy*.83,1.32),(-1.85,sy*.22,.94)],[(0,1,2,3)],SLATEGREEN)
  cube('Recessed intake',(-1.8,0,.67),(.85,.38,.16),BLACK,.035)
  cyl('Rear exhaust',(-3.11,0,.96),.20,.12,BLACK,28,'X')
 stencil('04' if index==4 else '05',(-.70,0,1.27),.19,material=WHITE)
 return finish('V9 international missile '+str(index))

only=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else 'hulls'
index=int(sys.argv[sys.argv.index('--index')+1]) if '--index' in sys.argv else 4
if only=='hulls':batch('hulls-'+str(index),[ground_hull(index)],16,1024,16)
elif only=='turrets':batch('turrets-'+str(index),[armor_turret(index)],16,1024,16)
elif only=='airframes':batch('airframes-'+str(index),[international_airframe(index)],16,1024,17)
elif only=='missiles':batch('new-missiles',[international_missile(i) for i in [4,5]],1,1024,12,2)
print('V9_RENDER_READY',only,index,flush=True)
