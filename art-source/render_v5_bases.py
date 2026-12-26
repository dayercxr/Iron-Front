                                                                          
from pathlib import Path
exec(compile(Path(__file__).with_name('render_hd.py').read_text().split('\nonly=sys.argv')[0],str(Path(__file__).with_name('render_hd.py')),'exec'))
JADE=mat('Jade enamel',(.08,.32,.25),.25,.65,90,.015);AMBER=mat('Amber enamel',(.52,.33,.08),.25,.65,90,.015)
def airfield(owner,level):
 color=[NEUTRAL,BLUE,RED][owner]
 for r,z,d,m in [(4.9,.12,.24,CONCRETE),(4.6,.34,.20,color),(4.26,.48,.12,CONCRETE),(3.25,.57,.08,ASPHALT)]:cyl('Circular airfield platform',(0,0,z),r,d,m,96)
 for x in [-.7,.7]:cube('Landing H',(x,0,.62),(.27,2.4,.015),WHITE,0)
 cube('Landing H crossbar',(0,0,.62),(1.4,.27,.015),WHITE,0)
 for j in range(24):
  a=j*pi/12;o=cube('Landing circle',(cos(a)*2.9,sin(a)*2.9,.625),(.48,.09,.02),WHITE,.005);o.rotation_euler.z=a+pi/2
  if j%2==0:cyl('Recessed perimeter light',(cos(a)*3.35,sin(a)*3.35,.65),.055,.05,LENS,12)
 for j in range(10):
  a=j*pi/5;o=cube('Curved edge armor',(cos(a)*4.28,sin(a)*4.28,.78),(1.35,.27,.40),color,.065);o.rotation_euler.z=a+pi/2
 cube('Airfield operations cabin',(-2.75,2.6,1.12),(1.2,1.1,1.15),color,.07);cube('Operations roof',(-2.75,2.6,1.75),(1.38,1.26,.16),CONCRETE,.04);cube('Control glazing',(-2.75,2.02,1.30),(.94,.03,.28),LENS,.006)
 rod('Aerial',(-3.0,2.7,1.85),(-3.0,2.7,3.0),.023,STEEL)
 for sy in [-1,1]:
  cube('Airfield service chest',(-3.1,sy*1.4,.90),(.65,.56,.6),ARMOR,.05);cyl('Fire extinguisher',(-2.5,sy*2.6,.86),.12,.5,RED,20)
 for j in range(12):
  a=j*pi/6
  if level>=1:
   o=cube('Reinforced perimeter gabion',(cos(a)*4.95,sin(a)*4.95,.65),(1.15,.58,1.03),HESCO,.06);o.rotation_euler.z=a+pi/2
   for z in [.3,.6,.9]:o=cube('Gabion wire',(cos(a)*4.95,sin(a)*4.95,z),(1.17,.60,.025),STEEL,.003);o.rotation_euler.z=a+pi/2
  if level>=2:
   aa=a+.12;rod('Circular razor wire',(cos(a)*5.1,sin(a)*5.1,1.85),(cos(aa)*5.1,sin(aa)*5.1,1.85),.018,STEEL)
 if level>=2:
  for j in range(8):
   a=j*pi/4;o=cube('Blast deflector',(cos(a)*4.93,sin(a)*4.93,1.2),(1.55,.28,1.35),CONCRETE,.07);o.rotation_euler.z=a+pi/2
 if level>=3:
  for j in range(3):
   a=j*2*pi/3;cyl('Airfield guard tower',(cos(a)*5,sin(a)*5,1.25),.61,2.0,ARMOR,24);cyl('Guard tower crown',(cos(a)*5,sin(a)*5,2.30),.70,.16,color,24)
 return finish('Circular airfield '+str(owner)+' '+str(level))
def missile_site(owner):
 color=[NEUTRAL,BLUE,RED,JADE,AMBER][owner]
 for r,z,d,m in [(5.45,.18,.36,CONCRETE),(5.12,.55,.42,ARMOR),(4.96,.83,.16,color),(4.66,.94,.12,CONCRETE)]:
  o=cyl('Raised triangular armored platform',(0,0,z),r,d,m,3);o.rotation_euler.z=pi/2
 cube('Launcher pit',(0,.6,1.01),(3.9,2.7,.15),BLACK,.06);cube('Turntable foundation',(0,.6,1.27),(3.2,2.3,.42),ARMOR,.12);cyl('Slewing bearing',(0,.6,1.55),1.0,.23,STEEL,48)
                                                              
 for sy in [-1,1]:
  cube('Launch cradle',(0,.6+sy*.92,1.93),(3.4,.18,.35),color,.05)
  rod('Hydraulic cylinder',(-1.2,.6+sy*.85,1.45),(.95,.6+sy*.85,2.48),.10,STEEL)
 for row in range(2):
  for col in range(4):
   y=-.20+col*.52;z=2.1+row*.52;o=cyl('Elevated missile canister',(.35,y,z),.215,3.75,ARMOR,32,'X');o.rotation_euler.y=pi/2-.27
                                                                         
   xx=2.20;zz=z+.49;cyl('Canister door rim',(xx,y,zz),.237,.09,STEEL,32,'X');cyl('Recessed tube aperture',(xx+.055,y,zz),.183,.03,BLACK,32,'X');cyl('Missile nose',(xx+.075,y,zz),.115,.055,WHITE,24,'X')
   for x in [-.6,.8]:cube('Canister retaining strap',(x,y,z+.22),(.08,.46,.04),STEEL,.01)
 cube('Hardened command bunker',(-1.80,-1.45,1.65),(1.45,1.6,1.35),color,.13);cube('Command bunker slab',(-1.8,-1.45,2.40),(1.68,1.82,.22),CONCRETE,.05);cube('Armored observation window',(-1.8,-2.27,1.9),(1.01,.035,.28),LENS,.01)
 cyl('Radar mast',(-1.8,-1.35,2.85),.10,.85,STEEL,24);cyl('Tracking dish',(-1.8,-1.35,3.42),.58,.14,WHITE,32,'Y');rod('Radar feed',(-1.8,-1.5,3.42),(-1.8,-1.9,3.42),.035,STEEL)
 for y in [-.7,.0,.7]:
  cube('Magazine blast door',(-.2,y+2.6,1.15),(1.15,.52,.12),ARMOR,.035);bolts([(-.65,y+2.6,1.23),(.25,y+2.6,1.23)],.035)
 for sy in [-1,1]:
  cube('Sloped perimeter blast wall',(sy*2.7,-2.15,1.45),(1.40,.32,.85),CONCRETE,.09)
  for x in [sy*2.3,sy*2.7]:cyl('Cooling / fuel reservoir',(x,-1.05,1.53),.17,.80,STEEL,24)
  rod('Service conduit',(-1.2,sy*.9,1.06),(1.1,sy*.9,1.06),.038,BLACK)
 for i in range(7):cube('Access step',(0,-2.4-i*.13,.86-i*.08),(1.20,.17,.10),CONCRETE,.01)
 for j in range(7):
  x=-.8+j*.27;o=cube('Hazard safety stripe',(x,-1.5,1.035),(.10,.55,.02),WHITE,.001);o.rotation_euler.z=.45
 return finish('Raised missile battery '+str(owner))
only=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else 'all'
if only in ['all','air-sites']:hd_atlas('air-sites',[airfield(o,l) for o in range(3) for l in range(4)],cell=640,span=16)
if only in ['all','missile-sites']:hd_atlas('missile-sites',[missile_site(o) for o in range(5)],cell=640,span=16)
print('V5_BASES_READY',flush=True)
