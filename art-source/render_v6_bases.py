                                                                              
                                                    
   
from pathlib import Path
exec(compile(Path(__file__).with_name('render_v5_bases.py').read_text().split('\nonly=sys.argv')[0],str(Path(__file__).with_name('render_v5_bases.py')),'exec'))
S.cycles.samples=40

def fence(level,color,tri=False):
                                                                               
 sides=3 if tri else 6;radius=2.75 if tri else 4.65
 for j in range(sides):
  a=j*2*pi/sides+(5*pi/6 if tri else 0);x=cos(a)*radius;y=sin(a)*radius
  o=cube('Foundation armor segment',(x,y,.42),(2.7 if tri else 2.2,.42,.38),color,.08);o.rotation_euler.z=a+pi/2
  if level>=1:
   o=cube('Layered reinforced blast wall',(x,y,.85),(2.65 if tri else 2.1,.60,1.25),CONCRETE,.10);o.rotation_euler.z=a+pi/2
   for k in [-.66,0,.66]:
    xx=x+cos(a+pi/2)*k;yy=y+sin(a+pi/2)*k
    o=cube('Wall retaining rib',(xx,yy,.92),(.09,.70,1.13),ARMOR,.015);o.rotation_euler.z=a+pi/2
   o=cube('Faction parapet coping',(x,y,1.51),(2.75 if tri else 2.21,.68,.12),color,.025);o.rotation_euler.z=a+pi/2
  if level>=2:
   for k in [-.78,.78]:
    xx=x+cos(a+pi/2)*k;yy=y+sin(a+pi/2)*k;rod('Concertina wire post',(xx,yy,1.53),(xx,yy,2.05),.025,STEEL)
   rod('Perimeter razor wire',(x-cos(a+pi/2)*1.1,y-sin(a+pi/2)*1.1,1.90),(x+cos(a+pi/2)*1.1,y+sin(a+pi/2)*1.1,1.90),.025,STEEL)
  if level>=3 and j%2==0:
   cyl('Bastion reinforced pier',(x,y,1.30),.71,2.45,CONCRETE,8);cyl('Bastion armored crown',(x,y,2.56),.79,.20,color,8)
   for k in [-.25,.25]:cube('Bastion vision slit',(x+k,y-.73,2.12),(.18,.045,.20),BLACK,.005)

def roof_details(x,y,z,w=2.4):
 for xx in [-.62,.62]:
  cube('Climate control housing',(x+xx,y,z+.18),(.80,.68,.36),ARMOR,.04);cyl('Cooling fan rim',(x+xx,y,z+.39),.25,.07,STEEL,24);cyl('Cooling fan recess',(x+xx,y,z+.44),.20,.025,BLACK,24)
  for j in range(5):
   a=j*2*pi/5;o=cube('Cooling fan blade',(x+xx+cos(a)*.095,y+sin(a)*.095,z+.47),(.22,.055,.016),STEEL,.002);o.rotation_euler.z=a
 for xx in [-w/2,w/2]:
  rod('Roof drainage pipe',(x+xx,y-1.1,.5),(x+xx,y-1.1,z),.035,STEEL)
 for j in range(9):cube('Ventilation louver',(x-.75+j*.18,y+.75,z+.06),(.06,.45,.08),BLACK,.004)

def depot(kind,owner,level):
 color=[NEUTRAL,BLUE,RED][owner]
 for r,z,d,m in [(5.10,.10,.20,CONCRETE),(4.86,.27,.15,ARMOR),(4.67,.39,.09,color),(4.42,.47,.10,CONCRETE)]:cyl('Hexagonal terraced foundation',(0,0,z),r,d,m,6)
 for y in [-3.25,-2.9,-2.55]:cube('Service road markings',(0,y,.535),(.12,.22,.014),WHITE,.002)
 if kind in ['armor','hq']:
                                                                              
  cube('Motor pool concrete shell',(-.70,.38,1.52),(4.20,3.60,2.02),CONCRETE,.11)
  cube('Armored open maintenance bay',(-.70,-1.46,1.45),(3.05,.055,1.54),BLACK,.01)
  for x in [-2.24,.84]:cube('Reinforced service bay jamb',(x,-1.55,1.45),(.23,.22,1.73),ARMOR,.025)
  cube('Armored service lintel',(-.70,-1.57,2.30),(3.24,.25,.24),color,.025)
  for x in [-1.7,-.7,.3]:cube('Maintenance interior floor rail',(x,-1.69,.58),(.09,1.2,.045),STEEL,.004)
  for i in range(7):cube('Rolled door cassette',(-.7,-1.61,2.28+i*.035),(2.91,.035,.023),STEEL,.003)
                                                                      
  for j in range(22):
   x=-2.83+j*.20;roofz=2.65+(1-abs(x+.7)/2.15)*.32
   o=cube('Standing seam roof sheet',(x,.38,roofz),(.22,3.96,.09),ARMOR,.018)
   cube('Roof raised rib',(x,.38,roofz+.065),(.025,3.91,.035),STEEL,.004)
  for y in [-1.68,2.41]:rod('Roof eave beam',(-2.96,y,2.68),(1.56,y,2.68),.045,color)
  for x in [-1.75,.25]:cube('Reinforced skylight',(x,.73,3.03),(.67,.90,.10),LENS,.02)
  cube('Command annex',(2.15,.72,1.51),(1.55,2.70,2.0),color,.10);cube('Annex roof',(2.15,.72,2.62),(1.78,2.90,.18),CONCRETE,.04)
  for x in [1.70,2.15,2.60]:cube('Armored observation glazing',(x,-.66,1.97),(.31,.04,.36),LENS,.006)
  cube('Annex personnel door',(2.16,-.70,1.12),(.62,.08,.93),ARMOR,.03);cube('Door inset vision',(2.16,-.76,1.39),(.25,.025,.15),LENS,.005)
  roof_details(2.15,.82,2.75,1.2)
  for x in [-2.4,.99]:
   rod('Service gantry upright',(x,-2.08,.54),(x,-2.08,2.80),.07,STEEL)
  cube('Overhead service gantry',(-.70,-2.08,2.80),(3.8,.19,.25),color,.025);rod('Lifting cable',(-.15,-2.10,2.70),(-.15,-2.10,1.83),.023,STEEL)
  cyl('Inspection hatch',(-2.50,1.6,3.03),.27,.08,CONCRETE,24)
  stencil('HQ' if kind=='hq' else 'ARMOR',(-.65,.0,3.06),.42,material=WHITE)
  if kind=='hq':
   cube('Elevated operations deck',(-.72,1.0,3.56),(2.20,1.61,1.22),color,.08);cube('Command roof overhang',(-.72,1.0,4.24),(2.52,1.91,.17),CONCRETE,.04)
   for x in [-1.4,-.73,-.06]:cube('Operations viewing port',(x,.17,3.70),(.44,.035,.37),LENS,.005)
   cyl('Communications mast',(-1.3,1.2,4.82),.045,1.15,STEEL,12);cyl('Directional antenna',(-1.3,1.2,5.35),.36,.12,WHITE,24,'Y')
 elif kind=='relay':
  cube('Switchgear bunker',(-1.2,.65,1.4),(2.4,3.15,1.77),color,.10);cube('Recessed bunker roof',(-1.2,.65,2.39),(2.68,3.43,.19),CONCRETE,.05);roof_details(-1.2,.65,2.52,2.2)
  for x in [1.0,2.1]:
   cube('Generator armored enclosure',(x,.6,1.25),(.83,2.75,1.40),ARMOR,.08)
   for j in range(12):cube('Radiator cooling fin',(x,.6-1.15+j*.20,1.38),(.91,.045,1.14),STEEL,.005)
   cyl('Exhaust riser',(x,1.55,2.23),.10,.85,STEEL,16)
  rod('Utility pole',(2.6,-1.7,.55),(2.6,-1.7,4.55),.075,STEEL);cube('Utility crossarm',(2.6,-1.7,4.35),(1.5,.12,.12),STEEL,.01)
  for x in [2.1,2.6,3.1]:cyl('Ceramic isolator',(x,-1.7,4.5),.12,.24,WHITE,16)
  stencil('POWER',(-1.2,.4,2.62),.35,material=WHITE)
 else:
  cube('Hardened central bunker',(0,.6,1.45),(4.4,3.10,1.85),ARMOR,.20);cube('Sloped reinforced roof',(0,.6,2.48),(4.83,3.49,.35),CONCRETE,.14)
  for x in [-1.65,-.55,.55,1.65]:cube('Fort firing embrasure',(x,-1.03,1.86),(.60,.08,.33),BLACK,.015)
  cube('Recessed armored blast door',(-1.2,-1.08,1.03),(.65,.13,.86),color,.035);roof_details(.2,.5,2.7,3.4)
  for x in [-2.3,2.3]:cyl('Bunker corner cupola',(x,.5,2.00),.65,1.65,ARMOR,12);cyl('Cupola cap',(x,.5,2.9),.73,.16,color,12)
  stencil('FORT',(0,-.05,2.72),.45,material=WHITE)
                                                                               
 for x in [-2.7,-2.1]:
  cyl('Bunded fuel drum',(x,-2.15,.94),.25,.78,ARMOR,20);cyl('Fuel drum band',(x,-2.15,.95),.265,.045,STEEL,20)
 for j in range(3):cube('Stacked ammunition case',(2.6,-2.1+j*.42,.78),(.68,.35,.45),HESCO,.035)
 cube('Recessed service hatch',(0,2.9,.55),(1.7,.83,.09),ARMOR,.025)
 bolts([(-.7,2.65,.61),(.7,2.65,.61),(-.7,3.1,.61),(.7,3.1,.61)],.035)
 for sy in [-1,1]:rod('Buried utility conduit',(-3.30,sy*2.5,.57),(-3.30,sy*.6,.57),.045,STEEL)
 fence(level,color)
 return finish('V6 '+kind+' faction '+str(owner)+' fortification '+str(level))

def missile_fort(owner,level):
 base=missile_site(owner);parts.append(base);base.hide_render=False
 if level>=1:
  o=cyl('Expanded missile fortification footing',(0,0,.12),6.1,.24,CONCRETE,3);o.rotation_euler.z=pi/2
  for j in range(3):
   a=5*pi/6+j*2*pi/3;cyl('Connected bastion foundation',(cos(a)*2.75,sin(a)*2.75,.25),.90,.30,CONCRETE,12)
 color=[NEUTRAL,BLUE,RED][owner];fence(level,color,True)
 if level>=1:
  for sy in [-1,1]:cube('Protected missile magazine',(sy*2.9,1.1,1.02),(.82,1.2,.62),ARMOR,.09)
 if level>=2:
  cube('Armored fire control shelter',(-2.85,-1.6,1.65),(.95,1.0,1.1),color,.1);cube('Shelter cap',(-2.85,-1.6,2.25),(1.12,1.18,.16),CONCRETE,.04)
 if level>=3:
  for sy in [-1,1]:cyl('Hardened missile silo',(sy*2.4,.9,1.3),.53,1.12,CONCRETE,24);cyl('Silo blast cap',(sy*2.4,.9,1.91),.57,.15,ARMOR,24)
 return finish('V6 missile faction '+str(owner)+' fortification '+str(level))
only=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else 'all'
if only in ['all','ground-sites']:hd_atlas('ground-sites',[depot(k,o,l) for o in range(3) for k in ['hq','armor','relay','fort'] for l in range(4)],cell=768,span=17)
if only in ['all','missile-forts']:hd_atlas('missile-forts',[missile_fort(o,l) for o in range(3) for l in range(4)],cell=768,span=17)
print('V6_BASES_READY',flush=True)
