                                                                                       
from pathlib import Path
exec(compile(Path(__file__).with_name('render_v9.py').read_text().split('\nonly=sys.argv')[0],str(Path(__file__).with_name('render_v9.py')),'exec'))
OUT=os.path.join(ROOT,'rendered-assets','v10-source');os.makedirs(OUT,exist_ok=True)
S.cycles.samples=48
TITANIUM=mat('Brushed titanium panels',(.30,.35,.34),.65,.44,130,.004)
GUNMETAL=mat('Graphite ballistic steel',(.11,.15,.16),.65,.52,120,.006)
CHALK=mat('Pale blast concrete',(.48,.49,.43),.05,.82,120,.014)
BLUESTEEL=mat('Blue gray armored panels',(.17,.24,.26),.48,.61,100,.006)

def painted_line(x,y,w,d,m=WHITE,z=.18):return cube('Apron paint',(x,y,z),(w,d,.014),m,.002)
def panel_roof(x,y,w,d,z,m=GUNMETAL):
 cube('Overhanging armored roof',(x,y,z),(w,d,.16),m,.025)
 for i in range(max(2,int(w/.3))):
  xx=x-w/2+.15+i*.3;rod('Standing roof seam',(xx,y-d/2+.06,z+.09),(xx,y+d/2-.06,z+.09),.012,TITANIUM)
def vent_unit(x,y,z):
 cube('Shielded HVAC enclosure',(x,y,z+.17),(.77,.68,.34),TITANIUM,.035)
 cyl('Fan well',(x,y,z+.35),.25,.02,BLACK,28)
 for i in range(6):
  a=i*pi/3;rod('Fan grille',(x+cos(a)*.24,y+sin(a)*.24,z+.38),(x-cos(a)*.24,y-sin(a)*.24,z+.38),.013,STEEL)
def cabin(x,y,w=1.6,d=1.8,h=1.5,paint=BLUESTEEL):
 cube('Armored operations cabin',(x,y,h/2+.16),(w,d,h),CHALK,.09)
 panel_roof(x,y,w+.18,d+.18,h+.25,paint)
 for xx in [-.28,0,.28]:
  cube('Framed ballistic window',(x+xx*w,y-d/2-.035,h*.70+.15),(w*.22,.07,.33),GUNMETAL,.012)
  cube('Coated observation glass',(x+xx*w,y-d/2-.08,h*.70+.15),(w*.17,.025,.22),LENS,.005)
 cube('Steel personnel door',(x,y-d/2-.055,.56),(.48,.075,.78),paint,.025)
 rod('Door handle',(x+.15,y-d/2-.11,.48),(x+.15,y-d/2-.11,.66),.017,STEEL)
 vent_unit(x,y+.18,h+.35)
 rod('Protected downpipe',(x+w*.47,y+d*.38,.18),(x+w*.47,y+d*.38,h+.18),.027,STEEL)
def radar(x,y,z=1.7,variant=0):
 cyl('Radar mounting base',(x,y,z),.33,.17,GUNMETAL,24);rod('Radar mast',(x,y,z),(x,y,z+1.15),.065,STEEL)
 if variant%2:
  o=cube('AESA surveillance face',(x,y,z+1.28),(1.05,.17,.72),BLUESTEEL,.07);o.rotation_euler.x=.12
  for xx in [-.32,0,.32]:cube('Radome panel seam',(x+xx,y-.097,z+1.28),(.015,.02,.54),TITANIUM,.002)
 else:
  cyl('Tracking dish',(x,y,z+1.22),.55,.12,CHALK,48,'Y');rod('Dish feed',(x,y-.05,z+1.22),(x,y-.58,z+1.22),.025,STEEL)
def access_ladder(x,y,h):
 for xx in [x-.19,x+.19]:rod('Service ladder rail',(xx,y,.17),(xx,y,h),.022,STEEL)
 for j in range(int(h/.23)):rod('Ladder rung',(x-.19,y,.27+j*.23),(x+.19,y,.27+j*.23),.018,TITANIUM)
def bunker(x,y,w=1.8,d=1.6,h=1.1):
 cube('Embedded ballistic bunker',(x,y,.15+h/2),(w,d,h),CHALK,.18)
 cube('Deep overhanging bunker roof',(x,y,h+.28),(w+.25,d+.25,.26),GUNMETAL,.08)
 for xx in [-.28,0,.28]:cube('Recessed armored vision slit',(x+xx*w,y-d/2-.015,h*.70),(.20,.04,.14),BLACK,.005)
 for sy in [-1,1]:cube('Roof reinforcement',(x,y+sy*d*.30,h+.44),(w*.82,.10,.08),TITANIUM,.015)
def ring_wall(name,x,y,outer,inner,z,height,m):
 vs=[];N=64
 for zz in [z,z+height]:
  for r in [outer,inner]:vs += [(x+cos(i*2*pi/N)*r,y+sin(i*2*pi/N)*r,zz) for i in range(N)]
 fs=[]
 for i in range(N):
  j=(i+1)%N;fs += [(i,j,j+2*N,i+2*N),(i+N,i+3*N,j+3*N,j+N),(i+2*N,j+2*N,j+3*N,i+3*N)]
 return mesh(name,vs,fs,m)
def site_apron(kind,variant):
 if kind=='air':
  cyl('Circular recessed aviation apron',(0,0,.055),5.30,.11,CHALK,128);cyl('Inset aviation surface',(0,0,.13),5.02,.035,ASPHALT,128)
 else:
  sides=3 if kind=='missile' else 6;r=6.0 if sides==3 else 5.25;a=pi/2 if sides==3 else 0
  polygon_slab('Low geometric reinforced apron',r,.055,.11,sides,a,CHALK);polygon_slab('Inset working deck',r-.18,.127,.035,sides,a,SLATE)
 for x in [-1.1,1.1]:painted_line(x,-2.9,.06,2.0,YELLOW)
 for x,y in [(-3.25,-2.13),(3.25 if kind!='missile' else 3.55,-2.13)]:
  cyl('Reinforced weapon socket',(x,y,.20),.57,.10,GUNMETAL,40);cyl('Flush mount cover',(x,y,.27),.43,.045,TITANIUM,32)
 for x in [-.70,0,.70]:
  cube('Drain well',(x,-2.5,.17),(.56,.14,.035),BLACK,.004)
  for j in range(6):cube('Drain grating',(x-.23+j*.09,-2.5,.20),(.025,.16,.025),STEEL,.003)
 for x in [-1.50,1.50]:
  cube('Gate bollard',(x,-3.55,.48),(.17,.17,.66),YELLOW,.025)
  for zz in [.30,.53]:cube('Bollard black stripe',(x,-3.645,zz),(.18,.02,.10),BLACK,.002)
 for x in [-2.0,0,2.0]:painted_line(x,.10,.014,5.3,TITANIUM)
def fortification(kind,variant,level):
 if kind=='air':
  spots=[(cos(a)*5.12,sin(a)*5.12,a) for a in [j*2*pi/18 for j in range(18)] if not(sin(a)<-.70 and abs(cos(a))<.55)]
 elif kind=='missile':
  spots=[]
  for edge in range(3):
   a=pi/2+edge*2*pi/3;b=a+2*pi/3
   for j in range(6):
    t=(j+.5)/6;x=6*(cos(a)*(1-t)+cos(b)*t);y=6*(sin(a)*(1-t)+sin(b)*t)
    if y< -2.7 and abs(x)<1.7:continue
    spots.append((x,y,(a+b)/2))
 else:
  spots=[]
  for edge in range(6):
   a=edge*pi/3;b=a+pi/3
   for j in range(3):
    t=(j+.5)/3;x=5.2*(cos(a)*(1-t)+cos(b)*t);y=5.2*(sin(a)*(1-t)+sin(b)*t)
    if y< -3.2 and abs(x)<1.6:continue
    spots.append((x,y,(a+b)/2))
 for x,y,a in spots:
  if level==0:
   ob=cube('Low unfortified edge curb',(x,y,.27),(.95,.18,.24),CHALK,.025);ob.rotation_euler.z=a+pi/2
  elif level==1:
   ob=cube('Tier I full-height gabion',(x,y,.66),(1.24,.66,1.02),HESCO,.045);ob.rotation_euler.z=a+pi/2
   for z in [.22,.63,1.12]:
    ob=cube('Gabion steel rim',(x,y,z),(1.27,.69,.025),MESHSTEEL,.003);ob.rotation_euler.z=a+pi/2
   for k in [-.42,-.14,.14,.42]:
    xx=x+cos(a+pi/2)*k;yy=y+sin(a+pi/2)*k;rod('Welded basket face wire',(xx+cos(a)*.35,yy+sin(a)*.35,.20),(xx+cos(a)*.35,yy+sin(a)*.35,1.13),.013,MESHSTEEL)
  else:
   height=1.62 if level==2 else 1.98
   ob=cube('Tier II angled ballistic wall' if level==2 else 'Tier III armored curtain wall',(x,y,height/2+.13),(1.27,.48,height),CHALK,.11);ob.rotation_euler.z=a+pi/2
   ob=cube('Heavy armored parapet',(x,y,height+.20),(1.34,.62,.16),GUNMETAL,.03);ob.rotation_euler.z=a+pi/2
   ob=cube('Faction perimeter panel',(x+cos(a)*.25,y+sin(a)*.25,.9),(1.04,.025,.18),BLUE,.01);ob.rotation_euler.z=a+pi/2
   if level==3:
    for k in [-.48,.48]:
     xx=x+cos(a+pi/2)*k;yy=y+sin(a+pi/2)*k;rod('Outward wire support',(xx,yy,height+.3),(xx+cos(a)*.18,yy+sin(a)*.18,height+.72),.025,STEEL)
    for j in range(8):
     u=j/7-.5;v=(j+1)/7-.5
     rod('Concertina coil',(x+cos(a+pi/2)*u+cos(a)*sin(j*pi/2)*.11,y+sin(a+pi/2)*u+sin(a)*sin(j*pi/2)*.11,height+.62+cos(j*pi/2)*.11),(x+cos(a+pi/2)*v+cos(a)*sin((j+1)*pi/2)*.11,y+sin(a+pi/2)*v+sin(a)*sin((j+1)*pi/2)*.11,height+.62+cos((j+1)*pi/2)*.11),.013,STEEL)
 if level>=2:
  for a in ([.20*pi,.80*pi] if level==2 else [.15*pi,.85*pi,1.50*pi]):
   rr=4.60 if kind!='missile' else 3.6;x,y=cos(a)*rr,sin(a)*rr
   if level==2:bunker(x,y,1.05,.95,.95)
   else:
    cube('Tier III elevated bastion',(x,y,1.30),(1.02,1.05,2.35),CHALK,.13);panel_roof(x,y,1.25,1.28,2.58,GUNMETAL)
    for xx in [-.27,0,.27]:cube('Tower armored vision slit',(x+xx,y-.54,2.10),(.19,.035,.17),BLACK,.006)
    cube('Bastion faction band',(x,y-.55,1.46),(.77,.025,.20),BLUE,.009);access_ladder(x,y+.58,2.6)
    cyl('Covered remote weapon hardpoint',(x,y,2.79),.34,.17,BLUESTEEL,24)
def service_bay(x,y,w=2.3,d=2.5,h=1.65,style=0):
 cube('Deep workshop rear wall',(x,y+d/2,h/2+.16),(w,.18,h),CHALK,.04)
 for xx in [x-w/2,x+w/2]:cube('Bay blast pier',(xx,y,h/2+.16),(.20,d,h),BLUESTEEL,.035)
 cube('Overhead rolling door cassette',(x,y-d/2,h+.12),(w+.15,.25,.24),BLUE,.035)
 panel_roof(x,y,w+.34,d+.22,h+.32,BLUESTEEL if style else GUNMETAL)
 for xx in [x-.63,x+.63]:
  painted_line(xx,y-.25,.055,d*.85,YELLOW)
  for j in range(4):cube('Inspection pit rail',(xx,y-.9+j*.50,.22),(.065,.37,.045),STEEL,.005)
 cube('Interior tool bank',(x,y+d/2-.16,.65),(w*.70,.30,.85),ARMOR,.035)
 cube('Internal maintenance lamp',(x,y-d*.25,h+.03),(w*.65,.09,.035),WHITE,.005)
 for j in [-.5,0,.5]:cube('Roof observation strip',(x+j,y+.2,h+.43),(.20,.65,.035),GLASS,.004)
def helipad(x=0,y=-.55):
 cyl('Lowered landing deck',(x,y,.18),2.68,.035,ASPHALT,96)
 for xx in [-.58,.58]:painted_line(x+xx,y,.20,1.9,WHITE,.205)
 painted_line(x,y,1.20,.20,WHITE,.205)
 for j in range(32):
  a=j*pi/16;ob=painted_line(x+cos(a)*2.28,y+sin(a)*2.28,.24,.06,WHITE,.205);ob.rotation_euler.z=a+pi/2
  if j%4==0:cyl('Inset green approach light',(x+cos(a)*2.55,y+sin(a)*2.55,.21),.045,.025,GREENLIGHT,16)
def hardened_air_shelter(x,y,w=2.2,d=1.9):
                                                                       
 N=16;vs=[]
 for yy in [y-d/2,y+d/2]:
  for i in range(N+1):
   a=i*pi/N;vs.append((x+cos(a)*w/2,yy,.28+sin(a)*1.55))
 fs=[(i,i+1,i+1+N+1,i+N+1) for i in range(N)];mesh('Hardened aviation vault',vs,fs,CHALK)
 cube('Shelter dark back wall',(x,y+d/2,.78),(w,.12,1.12),BLUESTEEL,.06)
 for j in range(6):
  yy=y-d/2+j*d/5
  for i in range(12):
   a=i*pi/12;b=(i+1)*pi/12;rod('Vault structural rib',(x+cos(a)*w*.515,yy,.28+sin(a)*1.60),(x+cos(b)*w*.515,yy,.28+sin(b)*1.60),.026,TITANIUM)
 cube('Retracted armored door',(x,y-d/2-.04,1.37),(w*.90,.16,.38),GUNMETAL,.045)
def silo(x,y,r=.80,open=True):
 cyl('Deep black silo shaft',(x,y,.19),r*.82,.035,BLACK,64)
 ring_wall('Thick circular silo retaining wall',x,y,r+.18,r*.81,.20,.27,CHALK)
 ring('Machined armored silo collar',(x,y,.51),r,.09,TITANIUM)
 for j in range(12):
  a=j*pi/6;cyl('Silo lock lug',(x+cos(a)*(r+.07),y+sin(a)*(r+.07),.54),.048,.08,GUNMETAL,16)
 if open:
  cyl('Missile body in launch tube',(x,y,.64),r*.33,.86,CERAMIC,40)
  bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=r*.33,radius2=.025,depth=.63,location=(x,y,1.35));remember(bpy.context.object,CERAMIC)
  cyl('Dark missile collar',(x,y,1.07),r*.34,.10,GUNMETAL,32)
  cube('Retracted armored silo lid',(x,y+r+.32,.53),(r*1.73,.58,.24),BLUESTEEL,.08)
 else:
  cyl('Sealed circular blast hatch',(x,y,.54),r*.88,.13,BLUESTEEL,48)
  for yy in [-.15,.15]:rod('Blast hatch reinforcement',(x-r*.65,y+yy,.63),(x+r*.65,y+yy,.63),.037,STEEL)
 for j in range(8):
  a=j*pi/4;o=painted_line(x+cos(a)*(r+.33),y+sin(a)*(r+.33),.24,.08,YELLOW,.19);o.rotation_euler.z=a+pi/2
def make_site(kind,variant,level):
 site_apron(kind,variant)
 if kind=='air':
  helipad()
  if variant==0:
   hardened_air_shelter(-2.1,2.5,2.0,1.6);hardened_air_shelter(.3,2.8,2.1,1.5);cabin(3.0,1.3,1.25,1.7,1.55)
  elif variant==1:
   for sx in [-1,1]:
    bunker(sx*2.6,2.0,1.65,2.15,1.15)
    for j in range(5):cube('Retracted elevator blast door',(sx*(.4+j*.20),2.2,.37),(.15,1.6,.16),BLUESTEEL,.015)
   cabin(0,3.55,1.8,.9,1.20);radar(0,3.55,1.60,1)
  else:
   hardened_air_shelter(-2.6,1.7,1.85,2.0);cabin(2.2,2.55,2.0,1.4,1.65)
   for x in [1.5,2.7]:rod('Service gantry leg',(x,1.4,.2),(x,1.4,2.45),.065,YELLOW)
   cube('Aviation hoist beam',(2.1,1.4,2.46),(1.7,.17,.16),YELLOW,.025);rod('Hoist cable',(2.0,1.4,2.4),(2.0,1.4,1.25),.025,STEEL)
  for x in [1.8,2.35,2.90]:cyl('Bunded aviation fuel cylinder',(x,-3.0,.62),.21,.85,TITANIUM,32)
  cube('Fire-suppression cabinet',(-3.65,-.6,.60),(.52,.65,.87),RED,.035)
  for j in range(3):ring('Coiled service hose',(-3.35,-1.0,.25+j*.04),.29,.025,BLACK)
  rod('Anemometer mast',(3.35,-.20,.2),(3.35,-.20,2.55),.027,STEEL);rod('Wind sensor',(3.08,-.20,2.55),(3.62,-.20,2.55),.02,TITANIUM)
 elif kind=='missile':
  if variant==0:
   silo(0,.85,1.10,True);silo(-1.5,-.65,.62,False);silo(1.5,-.65,.62,False);bunker(0,3.20,1.55,1.10,.95)
  elif variant==1:
   for x,y in [(0,2.05),(-1.15,-.15),(1.15,-.15)]:silo(x,y,.76,True)
   bunker(0,-1.75,1.35,.75,.85)
  else:
   for row in range(2):
    for col in range(3):silo(-.98+col*.98,-.25+row*1.15,.44,row==1 and col==1)
   bunker(0,3.35,1.65,.90,1.05)
  for sx in [-1,1]:
   cube('Heavy launch blast baffle',(sx*2.25,.30,.70),(.42,2.65,1.05),CHALK,.11)
   for yy in [-.6,0,.6]:cube('Blast baffle cap rib',(sx*2.25,.30+yy,1.28),(.50,.13,.11),GUNMETAL,.025)
  radar(0,3.20,1.55,variant)
  for x in [-.8,.8]:rod('Armored silo service conduit',(x,-1.8,.25),(x,1.4,.25),.065,GUNMETAL)
 elif kind=='armor':
  if variant==0:
   service_bay(-1.95,1.8,2.35,2.55);service_bay(.55,1.8,2.35,2.55);cabin(3.30,.60,1.2,1.7,1.4)
  elif variant==1:
   bunker(-2.15,1.8,2.1,2.0,1.3);service_bay(.70,1.9,2.75,2.6,1.9,1);cabin(3.0,-.45,1.4,1.4,1.15)
  else:
   service_bay(-2.1,1.55,1.9,2.9,1.6,1);service_bay(.20,2.40,1.9,1.55,1.4);cabin(2.7,1.65,1.7,1.5,1.6)
  for x in [-1.45,.75]:rod('Maintenance gantry post',(x,-.15,.2),(x,-.15,2.25),.065,YELLOW)
  cube('Armored recovery gantry',(-.35,-.15,2.25),(2.65,.20,.18),YELLOW,.02);rod('Hanging gantry hook',(-.20,-.15,2.18),(-.20,-.15,1.40),.028,STEEL)
  utilities(-3.15,-1.1,BLUE);stencil('0'+str(variant+1),(.10,-1.05,.20),.42,material=WHITE)
 elif kind=='hq':
  if variant==0:
   bunker(-1.65,1.20,2.45,2.20,1.35);cabin(1.45,1.3,2.4,2.4,2.05);radar(1.45,1.5,2.5,1)
  elif variant==1:
   bunker(0,1.2,3.4,2.7,1.45);cabin(0,1.6,2.3,1.7,2.65);radar(-2.9,1.2,1.6,0)
  else:
   cabin(-2.3,1.3,1.7,2.6,1.65);cabin(.05,2.2,1.9,1.5,2.1);cabin(2.5,1.2,1.65,2.5,1.65);radar(0,.7,2.4,1)
  for x in [-1.0,.25,1.5]:cube('Command cable trunk',(x,-1.55,.28),(.7,.75,.22),GUNMETAL,.04)
  stencil('HQ',(0,-.55,.20),.52,material=WHITE)
 elif kind=='relay':
  cabin(-2.20,1.45,1.6,2.1,1.55)
  for j in range(2+variant):
   x=.1+(j%2)*1.55;y=2.3-(j//2)*1.85
   cube('Armored generator',(x,y,.68),(1.15,1.50,1.05),BLUESTEEL,.09)
   for k in range(7):cube('Generator radiator fin',(x-.43+k*.14,y-.77,.73),(.055,.045,.70),BLACK,.004)
   rod('Generator exhaust',(x,y+.55,.8),(x,y+.55,1.90),.06,STEEL)
  radar(2.35,2.5,1.7,variant)
  for x in [-1.30,1.10]:
   ob=cube('Protected photovoltaic bank',(x,-.75,.70),(1.6,1.25,.09),LENS,.015);ob.rotation_euler.x=.19
   for xx in [-.52,0,.52]:rod('Solar cell divider',(x+xx,-1.34,.61),(x+xx,-.15,.83),.012,TITANIUM)
 else:
  for x,y,w,d in ([(-2.0,1.4,2.4,2.4),(1.15,1.8,2.3,2.1)] if variant==0 else [(-1.8,1.6,1.8,2.8),(1.35,.9,2.6,2.7)] if variant==1 else [(-2.15,.8,1.8,2.8),(.05,2.4,2.0,1.7),(2.3,.8,1.5,2.7)]):bunker(x,y,w,d,1.25+variant*.10)
  radar(.3,2.6,1.8,variant);utilities(-1.6,-1.35,BLUE)
 fortification(kind,variant,level)
 return finish('V10 '+kind+' architecture '+str(variant)+' fort '+str(level))

only=sys.argv[sys.argv.index('--kind')+1] if '--kind' in sys.argv else 'air'
variant=int(sys.argv[sys.argv.index('--variant')+1]) if '--variant' in sys.argv else 0
batch('base-'+only+'-'+str(variant),[make_site(only,variant,lv) for lv in range(4)],1,1536,17.5,2)
print('V10_BASE_READY',only,variant,flush=True)
