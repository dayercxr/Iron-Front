                                                                                  
                                                                     
   
from pathlib import Path
v3=Path(__file__).with_name('render_v3.py').read_text().split("\nonly=sys.argv")[0]
exec(compile(v3,str(Path(__file__).with_name('render_v3.py')),'exec'))
OUT=os.path.join(ROOT,'rendered-assets','hd');os.makedirs(OUT,exist_ok=True)
S.cycles.samples=48;S.cycles.adaptive_threshold=.045;S.cycles.use_denoising=False
S.cycles.max_bounces=4;S.cycles.diffuse_bounces=2;S.cycles.glossy_bounces=2;S.render.filter_size=.85;S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.15
sun.data.energy=2.35;sun.data.angle=.075
S.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.36
BRASS=mat('Weathered brass fittings',(.33,.245,.12),.73,.42,95,.008)
RUST=mat('Oxidized exhaust steel',(.16,.12,.085),.77,.64,70,.012)
DUST=mat('Dry dust on exposed edges',(.42,.38,.27),.12,.88,90,.009)
LENS=mat('Coated sapphire optics',(.025,.16,.20),.72,.13,0)
REDLIGHT=mat('Red navigation lens',(.48,.025,.013),.25,.22,0)
GREENLIGHT=mat('Green navigation lens',(.015,.34,.16),.25,.22,0)
for m in [PAINT,GREEN,LIGHT,DARK,ARMOR,CONCRETE,HESCO]:
 n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');old=p.inputs['Base Color'].links[0].from_socket if p.inputs['Base Color'].is_linked else None
 ao=n.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.65;ao.samples=4;ao.only_local=True
 mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.46
 if old:l.new(old,mix.inputs[1])
 else:mix.inputs[1].default_value=m.diffuse_color
 l.new(ao.outputs['Color'],mix.inputs[2]);l.new(mix.outputs[0],p.inputs['Base Color'])

def rod(name,a,b,r,m):
                                                                               
 a=Vector(a);b=Vector(b);d=(b-a).normalized();u=d.cross(Vector((0,0,1)))
 if u.length<.01:u=d.cross(Vector((0,1,0)))
 u.normalize();v=d.cross(u);vs=[]
 for center in [a,b]:
  for j in range(8):vs.append(center+(u*cos(j*pi/4)+v*sin(j*pi/4))*r)
 fs=[tuple(range(7,-1,-1)),tuple(range(8,16))]+[(j,(j+1)%8,(j+1)%8+8,j+8) for j in range(8)]
 o=mesh(name,vs,fs,m)
 for poly in o.data.polygons:poly.use_smooth=len(poly.vertices)==4
 return o

def bolts(points,r=.033,axis='Z',material=STEEL):
 vs=[];fs=[]
 for x,y,z in points:
  n=len(vs)
  for layer in [0,.022]:
   for i in range(6):
    a=i*pi/3;u=cos(a)*r;v=sin(a)*r
    vs.append((x+layer,y+u,z+v) if axis=='X' else (x+u,y+layer,z+v) if axis=='Y' else (x+u,y+v,z+layer))
  fs.extend([tuple(n+i for i in range(6)),tuple(n+6+i for i in range(6))])
  for i in range(6):fs.append((n+i,n+(i+1)%6,n+(i+1)%6+6,n+i+6))
 if vs:mesh('Hex fasteners',vs,fs,material)

def ring(name,loc,r,minor,m,axis='Z'):
 bpy.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=6,location=loc,major_radius=r,minor_radius=minor);o=bpy.context.object;o.name=name
 if axis=='X':o.rotation_euler.y=pi/2
 if axis=='Y':o.rotation_euler.x=pi/2
 for p in o.data.polygons:p.use_smooth=True
 return remember(o,m)

def stencil(text,loc,size=.24,rotation=(0,0,0),material=WHITE):
 bpy.ops.object.text_add(location=loc);o=bpy.context.object;o.name='Unit stencil '+text;o.data.body=text;o.data.size=size;o.data.extrude=.001;o.data.align_x='CENTER';o.rotation_euler=rotation
 bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');return remember(o,material)

def merge_detail(model,name,fn,*args):
 global parts
 parts=[];fn(*args);extra=parts;parts=[];return join([model]+extra,name)

def hull_detail(model):
 light=model==1;sywidth=1.53 if light else 2.13
 for sy in [-1,1]:
                                                                 
  bolts([(x,sy*sywidth,z) for x in [-2.5,-1.5,-.5,.5,1.5,2.5] for z in ([.92,1.18] if light else [1.05,1.48])],.035,'Y')
  for x in [-2.4,-1.3,-.2,.9,2.0]:
   cube('Skirt hinge',(x,sy*(sywidth-.06),1.18 if light else 1.58),(.22,.11,.08),STEEL,.015)
  for j in range(5 if light else 7):
   x=-2.25+j*1.04 if light else -2.8+j*.92
   bolts([(x+cos(k*pi/3)*.15,sy*(1.57 if light else 2.06),.61+sin(k*pi/3)*.15) for k in range(6)],.024,'Y')
  for x in [-2.6,2.7]:ring('Forged towing eye',(x,sy*1.12,1.52),.12,.028,STEEL,'X')
  rod('Hull weld seam',(-2.7,sy*1.29,(1.37 if light else 1.61)),(1.7,sy*1.29,(1.37 if light else 1.61)),.015,DUST)
                                                             
 for y in [-.65,.65]:
  cyl('Cooling fan cavity',(-2.45,y,(1.27 if light else 1.67)),.39,.025,BLACK,32)
  ring('Cooling fan guard',(-2.45,y,(1.30 if light else 1.70)),.39,.027,STEEL)
  for j in range(7):
   a=j*2*pi/7;rod('Cooling fan blade',(-2.45,y,(1.295 if light else 1.695)),(-2.45+cos(a)*.34,y+sin(a)*.34,(1.295 if light else 1.695)),.025,ARMOR)
  cyl('Cooling fan hub',(-2.45,y,(1.33 if light else 1.73)),.08,.04,ARMOR,16)
 cyl('Fuel cap',(-1.6,1.05,(1.30 if light else 1.66)),.12,.05,ARMOR,20);bolts([(-3.25+i*.37,y,(1.29 if light else 1.65)) for y in [-1.18,1.18] for i in range(6)])
 for y in [-.7,0,.7]:
  cube('Spare track rubber pad',(2.2,y,(1.43 if light else 1.68)),(.60,.49,.075),TRACK,.025)
  for x in [1.91,2.49]:cube('Spare track link',(x,y,(1.47 if light else 1.72)),(.055,.57,.08),STEEL,.008)
 rod('Tow cable',(-3.1,-1.1,(1.34 if light else 1.74)),(-1.3,-1.1,(1.34 if light else 1.74)),.035,STEEL)
 rod('Pioneer shovel',(-2.9,1.0,(1.37 if light else 1.8)),(-1.45,1.0,(1.37 if light else 1.8)),.025,CANVAS);cube('Shovel head',(-2.99,1,(1.37 if light else 1.8)),(.40,.25,.045),STEEL,.04)
 stencil('0'+str(model+1),(1.0,0,1.337 if light else 1.603),.32,rotation=(0,-math.atan(.25/5.6 if light else .4/7.3),0))

def turret_detail(model):
 light=model==1;roof=2.14 if light else 2.59
 if model==3:roof=2.52
                                                                      
 for y in ([-.57] if light or model==3 else [-.78,.72]):
  bolts([(-.36+cos(k*pi/6)*.36,y+sin(k*pi/6)*.36,roof+.08) for k in range(12)],.024)
 for sy in [-1,1]:
  for x in [-1.5,-.9,-.3]:ring('Tie down loop',(x,sy*(.95 if light else 1.22),roof),.055,.014,STEEL,'Y')
  rod('Turret roof weld',(-1.30,sy*.95,roof),(.45,sy*.95,roof),.012,DUST)
  for j in range(4):cube('Periscope glass',(.23+j*.10,sy*.65,roof+.13),(.06,.08,.04),LENS,.005)
                                                              
 rear=-1.48 if light else -2.27
 for z in [2.05,2.35,2.58]:rod('Basket cross rail',(rear,-1.05,z),(rear,1.05,z),.018,STEEL)
 for y in [-1,-.66,-.33,0,.33,.66,1]:rod('Basket upright',(rear,y,2.05),(rear,y,2.58),.018,STEEL)
 for y in [-.70,.05,.77]:
  cube('Equipment pouch',(rear+.04,y,2.33),(.27,.34,.29),CANVAS,.055)
  cube('Canvas retaining strap',(rear-.105,y,2.33),(.018,.055,.34),DUST,.004)
 for x in [-.9,.0,.9]:bolts([(x,-1.0,roof+.01),(x,1.0,roof+.01)],.035)
 if model!=3:
  for y in [-.2,.2]:
   cyl('Barrel thermal sleeve clamp',(2.80+y,0,2.22 if not light else 1.79),.174 if not light else .13,.045,STEEL,24,'X')
 else:
  for y in [-.26,.26]:
   for x in [2.35,3.8,4.8]:cyl('Barrel collar',(x,y,2.11),.145,.08,STEEL,24,'X')
 stencil('A'+str(11+model),(-.8,0,roof+.055),.31)

def aircraft_detail(model):
                                                                               
 for sy in [-1,1]:
  rod('Pitot tube',(2.04,sy*.30,1.77),(2.90,sy*.34,1.72),.018,STEEL)
  cyl('Navigation lamp',(-.2,sy*[.92,1.48,2.02,.79][model],1.53 if model==0 else 1.455),.065,.055,REDLIGHT if sy<0 else GREENLIGHT,16)
  bolts([(x,sy*[.88,.4818,.66,.65][model]*.65,1.55+(.86 if model==0 else .71)*math.sqrt(max(.05,1-(x/(2.0 if model==0 else 2.45))**2-.65**2))+.012) for x in [-1.4+i*.32 for i in range(9)]],.018,'Z',STEEL) if model!=3 else bolts([(x,sy*.37,2.03) for x in [-1.2,-.8,-.4,0,.4]],.018)
  if model==0:
   for x in [-1.5,-.8]:cube('Access panel hinge',(x,sy*.89,1.65),(.15,.055,.07),STEEL,.008)
  if model!=3:rod('Hydraulic landing hose',(-.2,sy*(.41 if model==1 else .56),1.12),(-.3,sy*(.65 if model==1 else .84),.53),.019,BLACK)
  if model in [1,2]:
   ring('Exhaust rim',(-2.25,sy*(.438 if model==1 else .60),1.98),.20 if model==1 else .25,.025,RUST,'X')
   for yy in [1.32,1.82]:
                                              
    for k in range(7):
     a=k*2*pi/7;cyl('Rocket tube rim',(.995,sy*yy*(.73 if model==1 else 1)+cos(a)*.115*(.73 if model==1 else 1),1.15+sin(a)*.115),.033,.035,STEEL,10,'X')
    if model==2:
     for x in [-.39,.57]:
      for a in [0,pi/2]:
       o=cube('Missile stabilizer fin',(x,sy*yy,1.51),(.18,.32,.018),STEEL,.008);o.rotation_euler.x=a
                             
  for x in [-3,-3.7,-4.4]:rod('Tail panel seam',(x,-.16,1.82),(x,.16,1.82),.012,ARMOR)
  if model==0:
   cube('Door runner',(-.25,sy*.92,2.17),(1.65,.04,.035),STEEL,.005)
   rod('Door handle',(-.5,sy*.91,1.62),(-.25,sy*.91,1.62),.018,STEEL)
   for x in [-.8,.35]:bolts([(x,sy*.92,1.27),(x,sy*.92,2.05)],.022,'Y')
                                                                                
 ring('Rotor swashplate',(-.60,0,2.91),.27,.028,STEEL)
 for j in range(5 if model==3 else 4):
  a=j*2*pi/(5 if model==3 else 4);rod('Pitch control link',(-.60+cos(a)*.20,sin(a)*.20,2.83),(-.60+cos(a)*.34,sin(a)*.34,3.07),.018,STEEL)
 stencil('0'+str(21+model),(-3.75,-.10,1.79),.22,rotation=(0,-.035,0))

def base_detail(kind,owner,level):
 color=[NEUTRAL,BLUE,RED][owner]
                                                                      
 for j in range(6):
  a=j*pi/3;rr=3.75;xx=cos(a)*rr;yy=sin(a)*rr
  o=cube('Parapet retaining plate',(xx,yy,1.50),(.48,.20,.045),STEEL,.01);o.rotation_euler.z=a+pi/2
  bolts([(xx+cos(a+pi/2)*.16,yy+sin(a+pi/2)*.16,1.54),(xx-cos(a+pi/2)*.16,yy-sin(a+pi/2)*.16,1.54)],.032)
  for k in [-.18,.18]:
   o=cube('Bunker ventilation grille',(xx,yy,.76+k*.1),(.62,.045,.055),STEEL,.006);o.rotation_euler.z=a+pi/2
 if kind not in ['air','relay','fort']:
                                                                                    
  for x in [-1.4,1.4]:
   cube('Roof ventilation box',(x,.3,2.90),(.64,.69,.26),ARMOR,.05)
   for k in range(6):cube('Roof vent louver',(x-.24+k*.095,.3,3.045),(.035,.57,.035),STEEL,.004)
   bolts([(x+dx,.3+dy,3.05) for dx in [-.28,.28] for dy in [-.29,.29]],.022)
  for sy in [-1,1]:
   rod('Rain gutter',(-2.4,sy*1.83,2.68),(2.4,sy*1.83,2.68),.035,STEEL)
   rod('Downspout',(2.32,sy*1.83,1.26),(2.32,sy*1.83,2.68),.035,STEEL)
   cube('Air conditioning unit',(-2.1,sy*1.76,1.70),(.75,.35,.57),ARMOR,.04)
   for i in range(6):cube('AC grille',(-2.36+i*.10,sy*1.96,1.71),(.035,.025,.39),BLACK,.004)
  cube('Armored personnel door',(1.84,-1.35,1.73),(.58,.07,.92),ARMOR,.025)
  cube('Personnel door vision',(1.84,-1.40,1.91),(.34,.025,.19),LENS,.004)
  rod('Door handrail',(2.18,-1.44,1.33),(2.18,-1.44,2.11),.022,STEEL)
  stencil('HQ' if kind=='hq' else 'MOTOR POOL',(0,-.3,2.81),.37,material=WHITE)
 elif kind=='air':
  for j in range(12):
   a=j*pi/6;cyl('Recessed landing lamp',(cos(a)*2.96,sin(a)*2.96,1.34),.052,.035,LENS,12)
                                                                        
  for sy in [-1,1]:
   cube('Airfield service cabinet',(-2.7,sy*2,1.48),(.57,.45,.67),color,.04)
   cyl('Fire extinguisher',(-2.2,sy*2.6,1.39),.10,.46,RED,16)
   rod('Extinguisher hose',(-2.2,sy*2.6,1.63),(-2.0,sy*2.6,1.28),.019,BLACK)
 elif kind=='relay':
  for x in [-.8,.8]:
   cube('Communications cooling grille',(x,-1.27,1.80),(.55,.055,.64),BLACK,.02)
   for z in [1.58,1.72,1.86,2.0]:cube('Electronics vent slat',(x,-1.31,z),(.50,.025,.035),STEEL,.004)
  for y in [-2.1,2.1]:cube('Backup battery bank',(2.35,y,1.52),(.58,.68,.48),ARMOR,.03)
  for a in [0,2*pi/3,4*pi/3]:rod('Guy cable',(0,0,4.8),(cos(a)*3.10,sin(a)*3.10,1.35),.014,STEEL)
 else:
  for j in range(6):
   a=j*pi/3;bolts([(cos(a)*2.25,sin(a)*2.25,2.48)],.057)
  for y in [-1.8,1.8]:
   cube('Pillbox ventilation hood',(-.8,y,2.55),(.72,.40,.22),ARMOR,.035)
   for k in range(6):cube('Vent bars',(-1.06+k*.10,y,2.68),(.035,.32,.025),STEEL,.004)
                                                           
 for x,y in [(-2.75,-2.05),(2.55,2.05)]:
  cube('Munitions crate core',(x,y,1.40),(.63,.53,.52),CANVAS,.025)
  for z in [1.23,1.40,1.57]:cube('Supply crate slat',(x,y,z),(.65,.55,.14),CANVAS,.015)
  for dx in [-.21,.21]:cube('Crate band',(x+dx,y,1.40),(.05,.58,.55),STEEL,.005)
 if level>=1:
  for j in range(12):
   a=j*pi/6;rr=4.66
                                                                      
   for dx in [-.44,-.22,0,.22,.44]:
    xx=cos(a)*(rr+.326)+cos(a+pi/2)*dx;yy=sin(a)*(rr+.326)+sin(a+pi/2)*dx
    rod('Gabion vertical wire',(xx,yy,.12),(xx,yy,.96),.009,STEEL)
 if level>=2:
  for j in range(6):
   a=j*pi/3+pi/6
                                                  
   pts=[]
   for i in range(40):
    t=i/39;aa=a-.20+t*.40;rr=5.03+sin(t*8*pi)*.11;pts.append((cos(aa)*rr,sin(aa)*rr,2.12+cos(t*8*pi)*.11))
   for p,q in zip(pts,pts[1:]):rod('Concertina coil',p,q,.009,STEEL)
 if level>=3:
  for sy in [-1,1]:
   cube('Bastion armor hatch',(2.0,sy*3.8,1.85),(.64,.58,.10),ARMOR,.04)
   bolts([(2.0+x,sy*3.8+y,1.92) for x in [-.23,.23] for y in [-.20,.20]])

def gun_detail(kind,level):
 ring('Turret ring gear',(0,0,.36),.68,.035,STEEL)
 bolts([(cos(i*pi/6)*.65,sin(i*pi/6)*.65,.40) for i in range(12)],.027)
 for sy in [-1,1]:
  rod('Elevation hydraulic ram',(-.2,sy*.52,.58),(.65,sy*.52,.97),.043,STEEL)
  cyl('Trunnion axle',(.16,sy*.57,.87),.16,.10,ARMOR,24,'Y')
  bolts([(.16+cos(j*pi/2)*.11,sy*.63,.87+sin(j*pi/2)*.11) for j in range(4)],.024,'Y')
  cube('Ammunition feed belt',(-.45,sy*.58,.74),(.50,.16,.11),TRACK,.02)
  for x in [-.62,-.50,-.38,-.26]:cube('Ammunition belt link',(x,sy*.59,.82),(.04,.19,.035),BRASS,.006)
  if kind==1:
   for x in [.48,.68,.88]:cyl('Barrel cooling ring',(x,sy*.27,1.02),.082,.045,STEEL,20,'X')
  if kind==2:
   for x in [1.02,1.46,2.19]:cyl('Heavy thermal jacket collar',(x,sy*.32,.95),.15,.075,ARMOR,24,'X')
 cube('Gunner optic frame',(-.22,-.35,1.27),(.25,.21,.14),ARMOR,.02);cube('Gunner optic lens',(-.07,-.35,1.27),(.025,.16,.09),LENS,.005)
 if level>=2:bolts([(-.2,sy*.78,z) for sy in [-1,1] for z in [.70,.98]],.035,'Y')

def abrams_turret_hd(model):
                                                                                      
 cyl('Turret bearing',(-.05,0,1.66),1.21,.2,ARMOR,48)
 bottom=[(-2.25,-1.25,1.86),(-.05,-1.45,1.86),(1.80,-.90,1.86),(1.80,.90,1.86),(-.05,1.45,1.86),(-2.25,1.25,1.86)]
 top=[(-2.02,-1.08,2.49),(-.20,-1.17,2.49),(1.25,-.72,2.49),(1.25,.72,2.49),(-.20,1.17,2.49),(-2.02,1.08,2.49)]
 mesh('Faceted welded turret shell',bottom+top,[(0,5,4,3,2,1),(6,7,8,9,10,11)]+[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)],PAINT)
 for sy in [-1,1]:
                                                                           
  vs=[(.1,sy*1.40,1.97),(1.7,sy*.93,1.97),(1.26,sy*.75,2.51),(-.11,sy*1.19,2.51)]
  ob=mesh('Composite frontal cheek',vs,[(0,1,2,3)],PAINT)
  sol=ob.modifiers.new('Cheek plate thickness','SOLIDIFY');sol.thickness=.12;bpy.context.view_layer.objects.active=ob;bpy.ops.object.modifier_apply(modifier=sol.name)
  for j in range(4):
   cyl('Smoke grenade tube',(.42+j*.18,sy*1.37,2.18),.064,.23,BLACK,12,'Y')
  for x in [-1.85,-1.45,-1.05]:cube('Blowout roof panel',(x,sy*.54,2.512),(.34,.89,.025),PAINT,.012)
  rod('Roof panel channel',(-2.0,sy*.99,2.535),(-.83,sy*.99,2.535),.011,ARMOR)
  cube('Turret side recognition',(-.47,sy*1.34,2.17),(.65,.025,.22),WHITE,.005)
  if model==2:
   for j in range(3):
    o=cube('SEP turret armor cassette',(-1.60+j*.52,sy*1.31,2.15),(.44,.20,.38),PAINT,.025)
    bolts([(-1.60+j*.52,sy*1.43,2.13)],.029,'Y')
 cube('Gun mantlet',(1.50,0,2.17),(.65,.60,.45),ARMOR,.08)
 cyl('120mm smoothbore',(3.43,0,2.22),.105,3.85,PAINT,32,'X');cyl('Bore evacuator',(3.02,0,2.22),.165,.60,PAINT,32,'X')
 cyl('Muzzle lip',(5.37,0,2.22),.12,.12,STEEL,32,'X');cyl('Recessed dark bore',(5.438,0,2.22),.083,.006,BLACK,32,'X')
 for y in [-.68,.66]:
  cyl('Crew hatch retaining ring',(-.40,y,2.55),.39,.075,ARMOR,40)
  cyl('Recessed hatch cover',(-.40,y,2.61),.33,.045,PAINT,40)
  cube('Hatch retaining hinge',(-.74,y,2.64),(.14,.33,.085),STEEL,.018)
  rod('Hatch grab handle',(-.41,y-.10,2.68),(-.41,y+.10,2.68),.024,STEEL)
  for j in range(5):
   a=-pi/2+j*pi/4;x=-.40+cos(a)*.44;yy=y+sin(a)*.44
   ob=cube('Commander vision block',(x,yy,2.67),(.15,.11,.11),ARMOR,.015);ob.rotation_euler.z=a
   ob=cube('Vision glass',(x,yy,2.733),(.10,.07,.012),LENS,.002);ob.rotation_euler.z=a
 cube('Gunner primary sight',(.52,-.62,2.67),(.55,.39,.25),ARMOR,.045)
 cube('Gunner lens window',(.81,-.62,2.68),(.024,.29,.16),LENS,.005)
 rod('M2 machine-gun pintle',(-.65,-.65,2.72),(-.65,-.65,3.04),.05,STEEL)
 cube('M2 receiver',(-.25,-.65,3.08),(.70,.16,.16),STEEL,.015);cyl('M2 cooling shroud',(.33,-.65,3.08),.046,.50,BLACK,16,'X');cyl('M2 muzzle',(.66,-.65,3.08),.025,.30,STEEL,12,'X')
 cube('M2 ammunition box',(-.36,-.85,3.09),(.31,.23,.24),ARMOR,.025)
 for sy in [-1,1]:rod('Radio whip',(-1.55,sy*1.02,2.52),(-1.70,sy*1.06,4.10),.012,BLACK)
 if model==2:
  cyl('Independent thermal viewer',(.38,.65,2.77),.24,.40,ARMOR,32)
  cube('CITV glass',(.63,.65,2.84),(.025,.28,.18),LENS,.005)
  for sy in [-1,1]:cube('SEP laser warning receiver',(-.65,sy*1.34,2.49),(.30,.17,.18),ARMOR,.02)
 return finish('HD Abrams turret '+str(model))

def hd_armor():
 hs,ts=armor_components()
 for i in [0,2]:
  bpy.data.objects.remove(ts[i],do_unlink=True);ts[i]=abrams_turret_hd(i)
 return [merge_detail(o,'HD hull '+str(i),hull_detail,i) for i,o in enumerate(hs)],[merge_detail(o,'HD turret '+str(i),turret_detail,i) for i,o in enumerate(ts)]

def hd_atlas(name,models,angles=1,owners=False,cell=512,span=15):
 before=sum(len(o.data.polygons) for o in models)
 atlas(name,models,angles,owners,cell,span)
 print('HD_MESH_FACES',name,before,flush=True)

only=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else 'all'
if only in ['all','hulls','turrets']:
 hs,ts=hd_armor()
 if only in ['all','hulls']:hd_atlas('hulls',hs,16,True)
 if only in ['all','turrets']:hd_atlas('turrets',ts,16,True)
if only=='light-hulls':
 hs,ts=hd_armor();hd_atlas('light-hulls',[hs[1]],16,True)
if only in ['all','airframes']:
 models=[merge_detail(o,'HD aircraft '+str(i),aircraft_detail,i) for i,o in enumerate([huey(),cobra(),apache(),comanche()])]
 hd_atlas('airframes',models,16,True)
if only in ['all','fortresses']:
 models=[]
 for o in range(3):
  for k in ['hq','armor','air','relay','fort']:
   for l in range(4):models.append(merge_detail(detailed_base(k,o,l),'HD '+k+' '+str(o)+' '+str(l),base_detail,k,o,l))
 hd_atlas('fortresses',models,cell=640)
if only in ['all','guns']:
 models=[merge_detail(gun_mount(k,l),'HD gun '+str(k)+' '+str(l),gun_detail,k,l) for k in range(3) for l in range(1,4)]
 hd_atlas('guns',models,16,False,384,10)
if only in ['all','props']:
 hd_atlas('props',[rock(i) for i in range(5)]+[palm(i) for i in range(3)]+[building(i) for i in range(4)]+[pine(i) for i in range(2)],cell=512)
print('HD_RENDER_FINISHED',flush=True)
