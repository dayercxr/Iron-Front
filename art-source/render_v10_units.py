                                                                          
from pathlib import Path
exec(compile(Path(__file__).with_name('render_v10_bases.py').read_text().split('\nonly=sys.argv')[0],str(Path(__file__).with_name('render_v10_bases.py')),'exec'))
OUT=os.path.join(ROOT,'rendered-assets','v10-source');os.makedirs(OUT,exist_ok=True);S.cycles.samples=48

def loft(name,sections,m):
 vs=[];N=12
 for x,w,z,h in sections:
  for j in range(N):
   a=j*2*pi/N;vs.append((x,cos(a)*w,z+sin(a)*h))
 fs=[tuple(range(N-1,-1,-1)),tuple(range((len(sections)-1)*N,len(sections)*N))]
 for i in range(len(sections)-1):
  for j in range(N):fs.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j))
 return mesh(name,vs,fs,m)
def aircraft_panels(width,paint):
 for sy in [-1,1]:
  for j in range(7):
   x=-1.8+j*.48
   rod('Fuselage service seam',(x,sy*width*.91,1.27),(x,sy*width*.91,1.79),.010,ARMOR)
   bolts([(x,sy*width*.96,1.39),(x,sy*width*.96,1.68)],.018,'Y')
  cube('Flare countermeasure cassette',(-1.70,sy*(width+.08),1.52),(.46,.13,.28),ARMOR,.025)
  for j in range(4):cube('Flare aperture',(-1.85+j*.1,sy*(width+.155),1.52),(.065,.02,.12),BLACK,.003)
def cockpit(width,style,paint):
 if style=='utility':
  for sy in [-1,1]:
   for x in [-1.0,-.28,.45]:
    cube('Sliding cabin door frame',(x,sy*(width+.025),1.72),(.66,.055,.94),paint,.045)
    cube('Cabin door glazing',(x,sy*(width+.06),1.97),(.52,.025,.37),LENS,.025)
    rod('Cabin door handle',(x-.17,sy*(width+.08),1.58),(x+.11,sy*(width+.08),1.58),.018,STEEL)
  for sy in [-1,1]:
   mesh('Utility windscreen',[(1.25,sy*.08,1.85),(2.25,sy*.12,1.65),(1.98,sy*.62,2.13),(1.25,sy*.69,2.35)],[(0,1,2,3)],LENS)
   rod('Windscreen frame',(1.25,sy*.69,2.35),(1.98,sy*.62,2.13),.027,paint)
 elif style=='sidebyside':
  for sy in [-1,1]:
   ellipsoid('Side-by-side armored canopy',(1.38,sy*.41,1.98),(1.11,.42,.53),LENS)
   rod('Canopy roof frame',(.50,sy*.42,2.38),(2.14,sy*.42,2.24),.034,paint)
  rod('Center canopy divider',(.40,0,2.48),(2.33,0,2.12),.045,paint)
 elif style=='drone':
  wedge('Faceted avionics spine',-.50,2.60,width*.65,.10,1.80,1.49,.29,paint)
  for sy in [-1,1]:cube('Multispectral sensor', (2.15,sy*.31,1.55),(.24,.18,.17),LENS,.03)
 else:
  for x,z,l in [(1.75,1.95,.82),(.52,2.26,.85)]:
   ellipsoid('Tandem ballistic canopy',(x,0,z),(l,width*.81,.43),LENS)
   for sy in [-1,1]:
    rod('Armored canopy sill',(x-l*.78,sy*width*.67,z-.13),(x+l*.80,sy*width*.67,z-.13),.035,paint)
    rod('Canopy longitudinal frame',(x-l*.78,sy*width*.57,z+.27),(x+l*.70,sy*width*.57,z+.20),.028,paint)
   cube('Canopy transverse arch',(x-l*.66,0,z+.23),(.10,width*1.32,.19),paint,.035)
def engines(width,paint,index):
 for sy in [-1,1]:
  yy=sy*(width*.95)
  loft('Armored turboshaft nacelle',[(-2.45,.19,2.05,.22),(-1.85,.36,2.12,.37),(-.62,.37,2.10,.36),(-.12,.27,2.05,.25)],paint)
  ob=parts[-1];ob.location.y=yy
  cyl('Recessed turbine intake',(-.095,yy,2.08),.245,.04,BLACK,32,'X');ring('Intake machined rim',(-.08,yy,2.08),.25,.027,TITANIUM,'X')
  for j in range(5):cube('Intake protective grille',(-.05,yy-.16+j*.08,2.08),(.025,.018,.37),STEEL,.002)
  cyl('Exhaust heat suppressor',(-2.48,yy,2.07),.23,.24,ARMOR,32,'X');cyl('Black exhaust recess',(-2.62,yy,2.07),.17,.025,BLACK,32,'X')
  for j in range(7):cube('Engine access louver',(-1.94+j*.21,yy+sy*.35,2.13),(.11,.025,.21),BLACK,.004)
def rotor_mechanics(coax=False):
 cyl('Main transmission collar',(-.60,0,2.57),.36,.34,ARMOR,32)
 cyl('Main rotor mast',(-.60,0,2.98),.105,.74,STEEL,28)
 for z in ([2.96,3.24] if coax else [3.03]):
  ring('Swashplate',(-.60,0,z),.28,.035,TITANIUM)
  for j in range(6):
   a=j*pi/3;rod('Pitch linkage',(-.60+cos(a)*.18,sin(a)*.18,z-.17),(-.60+cos(a)*.36,sin(a)*.36,z+.11),.020,STEEL)
def wing_weapons(width,paint,style='missile'):
 for sy in [-1,1]:
  mesh('Swept weapon stub wing',[(-1.0,sy*width,1.45),(.7,sy*width,1.45),(.30,sy*(width+1.9),1.37),(-.60,sy*(width+1.95),1.36)],[(0,1,2,3)],paint)
  for j in range(2):
   y=sy*(width+.60+j*.74)
   cube('Weapon pylon',(-.2,y,1.25),(.46,.19,.40),ARMOR,.025)
   if style=='rocket':
    cyl('Rocket pod shell',(.05,y,1.03),.27,1.65,paint,32,'X')
    for k in range(7):
     a=k*2*pi/7;cyl('Individual rocket aperture',(.89,y+cos(a)*.16,1.03+sin(a)*.16),.047,.025,BLACK,16,'X')
   else:
    for yy in [y-.15,y+.15]:
     cube('Missile launch rail',(-.02,yy,1.13),(1.85,.07,.07),STEEL,.01)
     cyl('Guided missile',(.05,yy,.99),.085,1.90,CERAMIC,24,'X');ellipsoid('Missile seeker',(1.09,yy,.99),(.18,.085,.085),LENS)
     for x in [-.62,.60]:cube('Missile stabilizer',(x,yy,.99),(.21,.35,.025),ARMOR,.004)
def tail_and_gear(width,paint,style,index):
 wedge('Tapered tail boom',-5.45,-1.7,.11,width*.72,1.37,1.48,.28,paint)
 for x in [-2.8,-3.4,-4.0,-4.6]:rod('Tail structural seam',(x,-.17,1.67),(x,.17,1.67),.013,ARMOR)
 mesh('Vertical stabilizer',[(-5.38,0,1.45),(-5.72,0,2.85),(-4.80,0,2.61),(-4.60,0,1.48)],[(0,1,2,3)],paint)
 cube('Horizontal tailplane',(-4.32,0,1.73),(.66,2.22,.10),paint,.025)
 if style not in ['coax','drone']:
  cyl('Tail rotor shaft',(-5.14,-.20,2.12),.055,.55,STEEL,24,'Y')
  for j in range(4):
   a=j*pi/2;o=cube('Tail rotor blade',(-5.14+cos(a)*.34,-.51,2.12+sin(a)*.34),(.80,.035,.075),BLACK,.007);o.rotation_euler.y=-a
 if style=='utility':
  for sy in [-1,1]:
   rod('Landing skid',(2.0,sy*1.08,.23),(-2.15,sy*1.08,.23),.065,STEEL)
   for x in [-1.35,1.05]:rod('Skid strut',(x,sy*.60,1.02),(x,sy*1.08,.23),.055,STEEL)
 else:
  for sy in [-1,1]:
   rod('Main landing strut',(-.6,sy*.5,1.03),(-.82,sy*1.00,.25),.06,STEEL);cyl('Landing tire',(-.82,sy*1.04,.25),.23,.16,RUBBER,28,'Y');cyl('Landing wheel hub',(-.82,sy*1.14,.25),.115,.035,TITANIUM,24,'Y')
  rod('Nose landing strut',(1.58,0,1.05),(1.80,0,.24),.055,STEEL);cyl('Nose landing tire',(1.80,0,.23),.21,.15,RUBBER,24,'Y')
def stealth_aircraft(index):
 paint=SLATEGREEN if index==6 else BLUESTEEL if index==14 else GUNMETAL
 span=4.15 if index==6 else 5.25 if index==14 else 4.80
 wedge('Low observable central fuselage',-3.15,3.35,.78,.05,.87,1.26,.53,paint)
 for sy in [-1,1]:
  mesh('Cranked swept wing',[(1.30,sy*.40,1.15),(-1.25,sy*span,1.02),(-2.80,sy*(span-.35),1.0),(-2.15,sy*.48,1.11)],[(0,1,2,3)],paint)
  rod('Leading-edge metallic strip',(1.30,sy*.40,1.17),(-1.25,sy*span,1.04),.027,TITANIUM)
  for j in range(3):rod('Wing control-surface seam',(-1.4-j*.38,sy*(span-.55),1.035),(-1.72-j*.30,sy*.92,1.14),.011,ARMOR)
  cube('Recessed dorsal intake',(-.35,sy*.65,1.73),(1.05,.37,.08),BLACK,.045)
  for j in range(7):cube('Intake ramp grille',(-.76+j*.13,sy*.65,1.78),(.04,.31,.025),TITANIUM,.003)
  cube('Protected vectored nozzle',(-2.87,sy*.49,1.20),(.58,.52,.31),ARMOR,.055);cube('Dark exhaust aperture',(-3.18,sy*.49,1.20),(.025,.39,.17),BLACK,.005)
  mesh('Canted vertical stabilizer',[(-2.7,sy*.48,1.43),(-3.15,sy*1.15,2.56),(-2.20,sy*1.14,2.34),(-1.45,sy*.46,1.45)],[(0,1,2,3)],paint)
  if index==15:
   mesh('Forward control canard',[(2.65,sy*.25,1.4),(2.10,sy*2.75,1.30),(1.15,sy*2.55,1.24),(1.75,sy*.35,1.32)],[(0,1,2,3)],TITANIUM)
   loft('Heavy shielded propulsion housing',[(-3.3,.28,1.45,.26),(-2.4,.55,1.60,.49),(.2,.44,1.56,.40),(.8,.20,1.49,.21)],paint).location.y=sy*1.08
   cube('Large protected exhaust aperture',(-3.35,sy*1.08,1.48),(.045,.48,.28),BLACK,.018)
   cube('Electromagnetic gun fairing',(-.15,sy*2.85,1.27),(1.70,.40,.32),ARMOR,.065)
   cyl('Recessed gun muzzle',(.72,sy*2.85,1.27),.10,.06,BLACK,24,'X')
  cube('Internal weapon bay seam',(-.40,sy*.55,.93),(1.9,.035,.035),BLACK,.004)
  rod('Retractable gear leg',(-1.05,sy*.42,.88),(-1.05,sy*.78,.23),.04,STEEL);cyl('Small landing tire',(-1.05,sy*.80,.22),.18,.10,RUBBER,24,'Y')
 ellipsoid('Multispectral nose sensor',(2.76,0,1.31),(.24,.22,.18),LENS)
 wedge('Autonomous avionics spine',-.7,2.4,.44,.12,1.55,1.47,.20,paint)
 for x in [-1.7,-.1]:
  cyl('Flush VTOL lift-fan cover',(x,0,1.65),.49,.035,ARMOR,48)
  for j in range(5):rod('Lift fan armored grille',(x-.34+j*.17,-.37,1.68),(x-.34+j*.17,.37,1.68),.025,TITANIUM)
 for j in range(10):cube('Aft thermal louver',(-2.0+j*.13,0,1.58),(.05,.68,.045),BLACK,.003)
 stencil(['WRAITH','PEREGRINE','ARCHANGEL'][[6,14,15].index(index)],(-.45,0,1.80),.15,material=WHITE)
 return finish('V10 autonomous stealth aircraft '+str(index))
def aircraft(index):
 if index in [6,14,15]:return stealth_aircraft(index)
 cfg={0:(.94,'utility',PAINT),1:(.49,'tandem',OLIVE),2:(.73,'tandem',PAINT),3:(.56,'tandem',SLATEGREEN),4:(.78,'tilt',PAINT),5:(.71,'drone',BLUESTEEL),7:(.55,'tandem',OLIVE),8:(.75,'tandem',SAND),9:(.82,'tandem',SLATEGREEN),10:(.58,'tandem',OLIVE),11:(.51,'tandem',SAND),12:(.70,'tandem',SLATEGREEN),13:(1.04,'sidebyside',OLIVE)}
 width,style,paint=cfg[index];name=['UH1','AH1Z','AH64E','RAH66','KESTREL','VALKYRIE','WRAITH','TIGER','ROOIVALK','MI28','Z10','LCH','AW249','KA52'][index]
 sections=[(-2.75,.22,1.45,.30),(-2.05,width*.84,1.49,.61),(-.55,width,1.50,.75),(.65,width*.91,1.45,.68),(1.80,width*.65,1.37,.54),(2.80,width*.21,1.20,.25),(3.14,.035,1.18,.10)]
 if index==0:sections=[(-2.75,.23,1.44,.30),(-2.03,.87,1.43,.63),(-.8,.98,1.45,.83),(.7,.98,1.45,.83),(1.50,.84,1.44,.76),(2.05,.62,1.38,.54),(2.38,.24,1.28,.29)]
 loft('Sculpted armored airframe',sections,paint)
 cockpit(width,'sidebyside' if index==13 else 'drone' if index==5 else 'utility' if index==0 else 'tandem',paint)
 aircraft_panels(width,paint)
 if index==4:
  cube('Tiltrotor composite wing',(-.45,0,1.91),(1.10,6.50,.15),paint,.055)
  for sy in [-1,1]:
   ellipsoid('Tilting turboshaft nacelle',(-.48,sy*2.72,2.06),(.95,.43,.44),paint);cyl('Nacelle intake',(.45,sy*2.72,2.10),.28,.06,BLACK,32,'X')
   cyl('Proprotor shaft',(-.48,sy*2.72,2.70),.095,.72,TITANIUM,28)
   for j in range(7):cube('Nacelle cooling slit',(-1.10+j*.16,sy*3.10,2.12),(.08,.025,.17),BLACK,.005)
  wing_weapons(width,paint,'missile')
 else:
  engines(width,paint,index);rotor_mechanics(index in [5,13])
  if index!=0:wing_weapons(width,paint,'rocket' if index in [1,8,9] else 'missile')
  else:
   for sy in [-1,1]:
    cube('Cabin door pintle gun',(-.35,sy*1.12,1.45),(.45,.20,.18),ARMOR,.025)
    rod('Door gun barrel',(-.15,sy*1.12,1.45),(.65,sy*1.57,1.43),.037,STEEL)
 tail_and_gear(width,paint,'utility' if index==0 else 'coax' if index in [5,13] else style,index)
 for sy in [-1,1]:
  cyl('Navigation lamp',(-.50,sy*(width+1.83),1.42),.055,.055,REDLIGHT if sy<0 else GREENLIGHT,20)
  rod('Pitot probe',(2.40,sy*.31,1.45),(3.20,sy*.37,1.38),.017,STEEL)
 ellipsoid('Gimbaled target acquisition turret',(2.35,0,.92),(.36,.32,.28),ARMOR);ellipsoid('Infrared optic',(2.64,-.05,.94),(.10,.14,.14),LENS)
 cube('Chin cannon receiver',(1.65,0,.73),(.66,.27,.22),ARMOR,.035);cyl('Cannon barrel',(2.39,0,.73),.045,.97,STEEL,20,'X')
 if index in [2,9]:ellipsoid('Mast-mounted radar',(-.60,0,3.52),(.45,.45,.25),CERAMIC)
 if index==3:
  for sy in [-1,1]:cube('Closed low-observable weapon bay',(-.25,sy*.75,1.28),(1.85,.26,.45),SLATEGREEN,.05)
  ring('Shrouded tail-rotor housing',(-5.14,-.49,2.12),.55,.115,SLATEGREEN,'Y')
 stencil(name,(-3.65,-.08,1.76),.16,material=WHITE)
 return finish('V10 detailed '+name)

def missile(index):
 paint=[OLIVE,CERAMIC,GUNMETAL,SLATEGREEN,OLIVE,BLUESTEEL,PAINT,OLIVE,SAND,GUNMETAL][index]
 glider=index in [2,9];length=[5.8,6.8,6.1,7.0,6.2,6.3,5.5,6.6,7.0,6.4][index]
 if glider:
  wedge('Thermal-protected lifting body',-2.9,3.1,.72,.045,.72,.77,.34,paint)
  for sy in [-1,1]:
   mesh('Hypersonic delta control wing',[(1.6,sy*.22,.98),(-2.1,sy*1.58,.85),(-2.7,sy*1.34,.82),(-1.8,sy*.35,.89)],[(0,1,2,3)],ARMOR)
   rod('Ceramic leading edge',(1.6,sy*.22,1.0),(-2.1,sy*1.58,.87),.025,CERAMIC)
  wedge('Thermal nose cap',2.25,3.16,.18,.02,.77,.77,.31,CERAMIC)
 else:
  radius=.29 if index in [0,7,8] else .23
  cyl('Segmented missile airframe',(-.25,0,1.0),radius,length,paint,40,'X')
  ellipsoid('Tapered seeker radome',(length/2-.05,0,1.0),(.75,radius,radius),CERAMIC)
  for sy in [-1,1]:
   mesh('Tail control fin',[(-length*.46,0,1),(-length*.52,sy*.83,1),(-length*.24,sy*.65,1),(-length*.17,0,1)],[(0,1,2,3)],ARMOR)
   if index in [1,3,4,5]:
    o=cube('Cruise wing',(-.35,sy*1.03,1.02),(.88,1.78,.065),paint,.025);o.rotation_euler.z=-sy*.14
    cube('Wing hinge',(-.35,sy*.35,1.03),(.40,.18,.11),STEEL,.015)
  mesh('Dorsal stabilizer',[(-length*.47,0,1),(-length*.53,0,1.89),(-length*.25,0,1.66),(-length*.18,0,1)],[(0,1,2,3)],ARMOR)
  for x in [-length*.33,-.45,1.38]:
   cyl('Airframe mating ring',(x,0,1.0),radius+.018,.055,TITANIUM,32,'X')
   for j in range(8):
    a=j*pi/4;cube('Access fastener',(x,cos(a)*(radius+.025),1+sin(a)*(radius+.025)),(.026,.026,.026),STEEL,.003)
  if index in [3,4]:
   for sy in [-1,1]:cube('Ramjet intake',(-.8,sy*.32,.97),(2.1,.27,.27),GUNMETAL,.045)
  if index==5:cube('Recessed cruise intake',(-1.9,0,.74),(1.0,.42,.17),BLACK,.035)
 cyl('Dark recessed nozzle',(-length/2-.30,0,1),.19,.16,BLACK,32,'X');ring('Nozzle flange',(-length/2-.38,0,1),.19,.025,TITANIUM,'X')
 for x in [-1.5,.55]:
  cyl('Low-contrast identification band',(x,0,1),.303 if index in [0,7,8] else .242,.13,WHITE,32,'X') if not glider else cube('Thermal panel seam',(x,0,1.12),(.035,1.02,.025),TITANIUM,.002)
 stencil(str(70+index),(-.60,0,1.34),.16,material=WHITE)
 return finish('V10 missile '+str(index))
def new_gun(kind,level):
 cyl('Heavy mounting socket',(0,0,.20),1.22,.40,CHALK,12);cyl('Turret race',(0,0,.51),.85,.24,ARMOR,40)
 cube('Rotating armored receiver',(-.15,0,1.11),(1.65,1.38,1.00),BLUESTEEL,.17)
 if kind==3:
  cyl('Vulcan mantlet',(.70,0,1.25),.34,.45,ARMOR,24,'X')
  for j in range(6):
   a=j*pi/3;cyl('Rotary cannon barrel',(1.77,cos(a)*.17,1.25+sin(a)*.17),.048,1.85,STEEL,16,'X')
  for x in [1.20,2.35]:ring('Rotary barrel brace',(x,0,1.25),.24,.035,TITANIUM,'X')
  ellipsoid('Gun tracking radome',(-.50,0,1.98),(.49,.49,.34),CERAMIC)
 elif kind==4:
  for sy in [-1,1]:
   for z in [1.05,1.62]:
    o=cube('ATGM armored launch canister',(.65,sy*.53,z),(2.7,.44,.44),OLIVE,.055);o.rotation_euler.y=-.14
    cube('Dark launch aperture',(2.01,sy*.53,z+.19),(.025,.33,.33),BLACK,.01)
  cube('Optical fire-control head',(-.25,0,2.04),(.65,.55,.36),ARMOR,.05);cube('Thermal lens',(.09,0,2.04),(.025,.35,.24),LENS,.005)
 else:
  cube('Enclosed rail barrel',(1.80,0,1.34),(3.1,.38,.34),ARMOR,.055)
  for x in [.8,1.55,2.3,3.05]:cube('Insulated barrel jacket',(x,0,1.34),(.40,.46,.43),BLUESTEEL,.035)
  cube('Rail muzzle aperture',(3.38,0,1.34),(.025,.20,.12),BLACK,.004)
  for sy in [-1,1]:
   for j in range(8):cube('Protected heat exchanger',(-.65+j*.13,sy*.76,1.13),(.045,.15,.61),TITANIUM,.006)
  radar(-.30,0,1.70,1)
 for j in range(level):
  a=-pi/2+j*pi*2/3;x=cos(a)*.92;y=sin(a)*.92;cube('Upgrade ballistic cheek',(x,y,.74),(.55,.45,.77),CHALK,.07)
 for sy in [-1,1]:
  bolts([(-.60,sy*.70,1.30),(.15,sy*.70,1.30)],.035,'Y');cube('Mount faction stripe',(-.30,sy*.72,1.00),(.66,.025,.15),BLUE,.006)
 return finish('V10 gun '+str(kind)+' level '+str(level))
def advanced_defense(model):
 cyl('Countermeasure foundation',(0,0,.18),1.28,.35,CHALK,12);cyl('Tracking pedestal',(0,0,.65),.62,.75,ARMOR,32)
 if model==3:
  cube('Patriot tracking body',(-.55,0,1.25),(1.1,1.35,.80),BLUESTEEL,.10)
  for sy in [-1,1]:
   for z in [1.2,1.75]:
    o=cube('PAC interceptor canister',(.40,sy*.59,z),(3.5,.49,.49),OLIVE,.06);o.rotation_euler.y=-.22
    cube('Canister front seal',(2.15,sy*.59,z+.39),(.025,.37,.37),BLACK,.015)
  radar(-.65,0,1.85,1)
 elif model==4:
  cube('SeaRAM armored receiver',(-.15,0,1.28),(1.85,1.55,.92),CERAMIC,.13)
  for sy in [-1,1]:
   for z in [1.10,1.50,1.90]:cyl('RAM launch tube',(.95,sy*.48,z),.17,2.3,ARMOR,24,'X');cyl('Recessed tube mouth',(2.12,sy*.48,z),.13,.025,BLACK,24,'X')
  ellipsoid('Tracking radar dome',(-.62,0,2.15),(.47,.47,.60),CERAMIC)
 else:
  cube('Pulse-array armored base',(0,0,1.02),(1.65,1.65,1.15),BLUESTEEL,.13)
  for sy in [-1,1]:
   cyl('Directed-energy emitter',(.80,sy*.48,1.83),.28,1.85,CERAMIC,24,'X');cyl('Emitter optic',(1.74,sy*.48,1.83),.22,.025,LENS,32,'X')
   for j in range(10):cube('Array cooling fin',(-.65+j*.14,sy*.89,1.11),(.045,.17,.81),TITANIUM,.005)
  cube('Co-boresight optical tracker',(.12,0,2.25),(.55,.42,.31),ARMOR,.045);cube('Tracker glass',(.41,0,2.25),(.025,.28,.20),LENS,.005)
 return finish('V10 defense model '+str(model))

only=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else 'aircraft'
index=int(sys.argv[sys.argv.index('--index')+1]) if '--index' in sys.argv else 0
level=int(sys.argv[sys.argv.index('--level')+1]) if '--level' in sys.argv else 1
if only=='aircraft':batch('airframes-'+str(index),[aircraft(index)],16,1024,17)
elif only=='missiles':batch('missiles-v10',[missile(i) for i in range(10)],1,1024,12,4)
elif only=='gun':batch('guns-'+str(index*3+level-1),[new_gun(index,level)],16,768,10)
elif only=='defenses':batch('counter-advanced',[advanced_defense(i) for i in [3,4,5]],8,768,9)
print('V10_UNIT_READY',only,index,level,flush=True)
