                                                                         
                                                                                                             
                                                                                 
   
from pathlib import Path
exec(compile(Path(__file__).with_name('render_v7_models.py').read_text().split('\nonly=sys.argv')[0],str(Path(__file__).with_name('render_v7_models.py')),'exec'))
OUT=os.path.join(ROOT,'rendered-assets','v8-source');os.makedirs(OUT,exist_ok=True)
S.cycles.samples=48;S.cycles.adaptive_threshold=.035;S.cycles.adaptive_min_samples=4;S.cycles.use_denoising=False;S.cycles.max_bounces=2;S.cycles.diffuse_bounces=1;S.cycles.glossy_bounces=1;S.render.filter_size=.55
S.view_settings.exposure=.08;sun.data.angle=.055;sun.data.energy=2.7
S.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.43
                                                                                    
for material in bpy.data.materials:
 if material.use_nodes:
  for n in material.node_tree.nodes:
   if n.type=='BUMP':n.inputs['Distance'].default_value*=.45
YELLOW=mat('Faded safety yellow',(.69,.46,.11),.10,.76,100,.008)
SLATE=mat('Poured apron slabs',(.24,.26,.24),.08,.87,150,.015)
DARKROOF=mat('Charcoal zinc roofing',(.13,.17,.17),.50,.50,170,.005)
BONE=mat('Warm cement',(.51,.50,.42),.02,.89,130,.018)
MESHSTEEL=mat('Galvanized safety mesh',(.38,.40,.36),.68,.52,0)

def mark(x,y,w,d,m=WHITE):return cube('Painted ground marking',(x,y,.135),(w,d,.012),m,.002)
def polygon_slab(name,radius,z,depth,sides,angle,material):
 vs=[(cos(angle+j*2*pi/sides)*radius,sin(angle+j*2*pi/sides)*radius,z+dz) for dz in [-depth/2,depth/2] for j in range(sides)]
 faces=[tuple(range(sides-1,-1,-1)),tuple(range(sides,2*sides))]+[(j,(j+1)%sides,(j+1)%sides+sides,j+sides) for j in range(sides)]
 return mesh(name,vs,faces,material)

def enclosure(kind,owner,level):
 color=[NEUTRAL,BLUE,RED][owner];sides=3 if kind=='missile' else 6;rad=5.75 if sides==3 else 5.08;angle=pi/2 if sides==3 else 0
 polygon_slab('Flush polygon concrete apron',rad,.035,.11,sides,angle,BONE)
 polygon_slab('Inset asphalt working surface',rad-.24,.096,.025,sides,angle,SLATE)
                                                              
 for j in range(sides):
  a=angle+(j+.5)*2*pi/sides;rr=(rad-.19)*cos(pi/sides);length=2*(rad-.26)*sin(pi/sides)
  if sin(a)<-.7:continue
  o=cube('Low wheel curb',(cos(a)*rr,sin(a)*rr,.16),(length,.12,.18),BONE,.025);o.rotation_euler.z=a+pi/2
  o=cube('Faction curb identifier',(cos(a)*rr,sin(a)*rr,.264),(length*.65,.13,.025),color,.006);o.rotation_euler.z=a+pi/2
 for x in [-1.0,1.0]:mark(x,-2.95,.065,2.1,YELLOW)
 for j in range(5):mark(0,-3.55+j*.32,.12,.14)
 for x,y in [(-3.15,-2.2),(3.0,-2.1)]:
  cyl('Recessed weapon hardpoint',(x,y,.14),.55,.07,ARMOR,32);cyl('Hardpoint armored cover',(x,y,.19),.43,.045,SLATE,32)
 if level:
  spots=[]
  for side in range(sides):
   a0=angle+side*2*pi/sides;a1=angle+(side+1)*2*pi/sides;normal=(a0+a1)/2
   pieces=3 if sides==6 else 6
   for j in range(pieces):
    t=(j+.5)/pieces;x=(cos(a0)*(1-t)+cos(a1)*t)*rad-cos(normal)*.27;y=(sin(a0)*(1-t)+sin(a1)*t)*rad-sin(normal)*.27
    if sin(normal)<-.7 and abs(x)<1.75:continue
    spots.append((x,y,normal))
  for x,y,a in spots:
   if level==1:
    o=cube('Welded gabion basket',(x,y,.46),(1.28,.56,.72),HESCO,.05);o.rotation_euler.z=a+pi/2
    for zz in [.18,.45,.76]:
     o=cube('Galvanized basket seam',(x,y,zz),(1.30,.59,.018),MESHSTEEL,.002);o.rotation_euler.z=a+pi/2
    for k in [-.43,-.22,0,.22,.43]:
     xx=x+cos(a+pi/2)*k;yy=y+sin(a+pi/2)*k
     rod('Basket wire',(xx+cos(a)*.295,yy+sin(a)*.295,.13),(xx+cos(a)*.295,yy+sin(a)*.295,.79),.008,MESHSTEEL)
   else:
    o=cube('Angled modular blast wall',(x,y,.70),(1.39,.43,1.15),BONE,.10);o.rotation_euler.z=a+pi/2
    o=cube('Wall armored cap',(x,y,1.31),(1.42,.49,.095),ARMOR,.025);o.rotation_euler.z=a+pi/2
    for k in [-.48,.48]:
     xx=x+cos(a+pi/2)*k;yy=y+sin(a+pi/2)*k;rod('Wire stanchion',(xx,yy,1.35),(xx+cos(a)*.12,yy+sin(a)*.12,1.77),.022,STEEL)
    for k in range(12):
     u=k/11-.5;v=(k+1)/11-.5
     rod('Concertina coil',(x+cos(a+pi/2)*u*1.25+cos(a)*sin(k*pi/2)*.10,y+sin(a+pi/2)*u*1.25+sin(a)*sin(k*pi/2)*.10,1.69+cos(k*pi/2)*.10),(x+cos(a+pi/2)*v*1.25+cos(a)*sin((k+1)*pi/2)*.10,y+sin(a+pi/2)*v*1.25+sin(a)*sin((k+1)*pi/2)*.10,1.69+cos((k+1)*pi/2)*.10),.009,STEEL)
  if level>=3:
   for a in ([.18*pi,.82*pi,1.5*pi] if sides==6 else [pi/2,7*pi/6,11*pi/6]):
    rr=4.55 if sides==6 else 4.0;x,y=cos(a)*rr,sin(a)*rr
    cube('Corner guard bunker',(x,y,.83),(1.05,1.05,1.5),BONE,.12);cube('Corner parapet',(x,y,1.67),(1.18,1.18,.20),ARMOR,.04)
    for xx in [-.25,.25]:cube('Guard vision slit',(x+xx,y-.535,1.2),(.20,.025,.14),BLACK,.004)
    cube('Guard tower faction panel',(x,y-.55,.62),(.62,.025,.20),color,.008)
                                                                            
 for x in [-1.5,1.5]:
  cube('Gate crash bollard',(x,-3.6,.42),(.18,.18,.65),YELLOW,.025)
  for z in [.22,.45]:cube('Bollard stripe',(x,-3.7,z),(.19,.025,.10),BLACK,.002)
 for x in [-3.0,0,3.0]:mark(x,.15,.014,5.4,ARMOR)
 for x in [-.7,0,.7]:
  cube('Drain channel',(x,-2.48,.14),(.53,.12,.04),BLACK,.004)
  for j in range(5):cube('Drain grate',(x-.21+j*.10,-2.48,.17),(.026,.14,.025),STEEL,.002)
 return color

def utilities(x,y,color):
 for j in range(3):
  cyl('Bunded fuel drum',(x+j*.40,y,.44),.17,.59,ARMOR,24)
  for z in [.23,.60]:cyl('Drum rolled seam',(x+j*.40,y,z),.18,.025,STEEL,24)
 cube('Safety spill curb',(x+.4,y,.19),(1.5,.62,.16),BONE,.025)
 for j in range(2):
  cube('Stacked supply crate',(x+.2+j*.48,y+.60,.35),(.41,.45,.42),CANVAS,.025)
  for k in [-.13,.13]:cube('Crate retaining band',(x+.2+j*.48+k,y+.60,.35),(.025,.47,.44),STEEL,.002)

def annex(x,y,color):
 cube('Low operations module',(x,y,.85),(1.43,2.06,1.44),BONE,.065)
 cube('Service roof',(x,y,1.63),(1.58,2.20,.15),DARKROOF,.025)
 for xx in [-.42,0,.42]:
  cube('Recessed observation frame',(x+xx,y-1.044,1.17),(.35,.06,.33),ARMOR,.008);cube('Anti-glare glazing',(x+xx,y-1.081,1.17),(.27,.018,.24),LENS,.003)
 cube('Personnel blast door',(x,y-1.06,.57),(.48,.07,.75),color,.02);rod('Door handle',(x+.15,y-1.12,.52),(x+.15,y-1.12,.68),.014,STEEL)
 cube('Roof HVAC unit',(x,y+.33,1.88),(.76,.75,.34),ARMOR,.025)
 cyl('HVAC fan rim',(x,y+.33,2.07),.25,.045,STEEL,32);cyl('Fan dark recess',(x,y+.33,2.10),.20,.02,BLACK,32)
 for j in range(6):
  a=j*pi/3;rod('Fan guard',(x+cos(a)*.23,y+.33+sin(a)*.23,2.13),(x-cos(a)*.23,y+.33-sin(a)*.23,2.13),.012,STEEL)
 rod('Roof downpipe',(x+.73,y+.8,.16),(x+.73,y+.8,1.58),.035,STEEL)

def compound(kind,owner,level):
 color=enclosure(kind,owner,level)
 if kind in ['armor','hq']:
                                                                                  
  cube('Rear workshop wall',(-1.20,2.45,.91),(4.5,.18,1.6),BONE,.035)
  for x in [-3.4,-1.2,1.0]:cube('Workshop structural pier',(x,1.1,.94),(.16,2.8,1.7),ARMOR,.025)
  for x in [-2.3,-.1]:
   cube('Maintenance bay floor',(x,1.1,.18),(2.0,2.6,.10),CONCRETE,.015)
   cube('Rolled service door cassette',(x,-.34,1.76),(2.06,.24,.20),color,.025)
   for xx in [x-.74,x+.74]:mark(xx,.62,.05,2.35,YELLOW)
   for yy in [.1,.55,1.0,1.45]:
    for xx in [x-.49,x+.49]:cube('Recessed inspection rail',(xx,yy,.25),(.06,.33,.04),STEEL,.003)
   cube('Interior equipment cabinet',(x,2.24,.61),(1.05,.22,.76),ARMOR,.025)
   cube('Bay fluorescent lamp',(x,.16,1.68),(1.10,.10,.035),WHITE,.005)
  for j in range(19):
   x=-3.47+j*.25;cube('Standing-seam metal canopy',(x,1.16,1.88),(.265,2.99,.075),DARKROOF,.012);rod('Roof seam',(x,-.32,1.93),(x,2.63,1.93),.012,STEEL)
  for x in [-2.6,-.5]:cube('Roof translucent panel',(x,1.5,1.96),(.42,1.05,.04),GLASS,.008)
  annex(2.47,1.16,color)
                                                                                 
  for x in [-2.9,.4]:cube('Lift gantry leg',(x,-.65,1.13),(.13,.16,1.95),YELLOW,.015)
  cube('Gantry overhead beam',(-1.25,-.65,2.15),(3.55,.23,.20),YELLOW,.02);rod('Hoist line',(-1.15,-.65,2.05),(-1.15,-.65,1.30),.022,STEEL)
  for x in [-.55,.55]:mark(x,-1.55,.06,1.35)
  utilities(-3.15,-1.33,color)
  stencil('01' if kind=='armor' else 'HQ',(-1.0,.75,1.945),.36,material=WHITE)
  if kind=='hq':
   cube('Command observation tower',(.25,2.5,2.35),(1.55,1.35,1.25),BONE,.06);cube('Command roof',(.25,2.5,3.02),(1.78,1.57,.14),DARKROOF,.03)
   for x in [-.22,.25,.72]:cube('Command viewing port',(x,1.81,2.57),(.35,.035,.33),LENS,.004)
   rod('Radio mast',(.55,2.6,3.08),(.55,2.6,4.15),.028,STEEL)
   for z in [3.7,3.95]:rod('Radio cross element',(.1,2.6,z),(1.0,2.6,z),.018,STEEL)
 elif kind=='relay':
  annex(-1.85,1.1,color)
  for x in [.4,1.65]:
   cube('Generator bank',(x,1.0,.65),(.90,2.3,1.0),ARMOR,.07)
   for j in range(12):cube('Radiator fin',(x,.03+j*.18,.78),(.96,.035,.70),STEEL,.004)
   rod('Exhaust flue',(x,1.9,.8),(x,1.9,1.93),.065,STEEL)
  for x,y in [(-1.0,-.6),(1.4,-1.0)]:
   rod('Solar panel support',(x,y,.15),(x,y,.6),.04,STEEL);o=cube('Solar panel',(x,y,.72),(1.55,.86,.07),LENS,.015);o.rotation_euler.x=.22
   for xx in [-.50,0,.5]:rod('Panel cell divider',(x+xx,y-.42,.64),(x+xx,y+.42,.82),.009,STEEL)
  rod('Lattice radio mast',(0,2.0,.15),(0,2.0,4.25),.055,STEEL)
  cyl('Microwave dish',(0,2.0,3.8),.53,.11,BONE,48,'Y');rod('Dish feed',(0,1.96,3.8),(0,1.5,3.8),.025,STEEL)
 else:
  for x,y,w,d in [(-1.9,.6,2.1,2.5),(1.3,1.15,2.5,2.1)]:
   cube('Embedded command bunker',(x,y,.66),(w,d,1.0),BONE,.22);cube('Bunker armored roof',(x,y,1.24),(w+.22,d+.22,.24),ARMOR,.10)
   for dx in [-.55,0,.55]:cube('Recessed firing port',(x+dx,y-d/2-.01,.86),(.33,.045,.18),BLACK,.008)
   cube('Shielded roof vent',(x,y,1.46),(.68,.64,.20),DARKROOF,.035)
  utilities(-1.45,-1.28,color)
 return finish('V8 grounded '+kind+' '+str(owner)+' '+str(level))

def air_compound(owner,level):
 color=[NEUTRAL,BLUE,RED][owner]
 cyl('Flush circular landing apron',(0,0,.045),5.1,.12,BONE,128);cyl('Recessed pad surface',(0,0,.11),4.72,.025,ASPHALT,128)
 for x in [-.60,.60]:mark(x,-.35,.21,2.0)
 mark(0,-.35,1.2,.21)
 for j in range(32):
  a=j*pi/16;o=mark(cos(a)*2.48,sin(a)*2.48-.35,.32,.07);o.rotation_euler.z=a+pi/2
  if j%4==0:cyl('Flush green landing light',(cos(a)*2.80,sin(a)*2.80-.35,.16),.045,.03,GREENLIGHT,16)
 for a in [j*pi/6 for j in range(12)]:
  if sin(a)<-.8:continue
  rr=4.73;o=cube('Low circular crash curb',(cos(a)*rr,sin(a)*rr,.24),(1.0,.21,.28),BONE,.045);o.rotation_euler.z=a+pi/2
  if level>=1:
   o=cube('Airfield gabion',(cos(a)*4.95,sin(a)*4.95,.46),(1.16,.50,.67),HESCO,.055);o.rotation_euler.z=a+pi/2
  if level>=2:
   o=cube('Angled airfield blast panel',(cos(a)*4.95,sin(a)*4.95,.86),(1.10,.25,.92),BONE,.06);o.rotation_euler.z=a+pi/2
  if level>=3 and sin(a)>.5:
   o=cube('Airfield bastion',(cos(a)*4.75,sin(a)*4.75,1.2),(.85,.85,1.9),ARMOR,.10);cube('Bastion cap',(cos(a)*4.75,sin(a)*4.75,2.21),(1.,1.,.15),color,.04)
 annex(-2.75,2.4,color)
 for x in [1.3,1.85,2.4]:
  cyl('Aviation fuel storage',(x,3.36,.60),.22,.9,ARMOR,32);cyl('Fuel filler cap',(x,3.36,1.09),.09,.06,STEEL,16)
 cube('Fire suppression cabinet',(3.55,1.75,.5),(.56,.6,.73),RED,.04)
 for j in range(3):cube('Service hose coil',(2.7+j*.12,2.5,.22),(.065,.75,.12),BLACK,.02)
 for x,y in [(-3.2,-2.1),(3.1,-2.1)]:cyl('Airfield gun socket',(x,y,.17),.52,.08,ARMOR,40)
 rod('Wind indicator mast',(2.6,2.9,.15),(2.6,2.9,2.45),.025,STEEL);cube('Wind indicator crossbar',(2.85,2.9,2.44),(.58,.035,.035),STEEL,.005)
 return finish('V8 recessed airfield '+str(owner)+' '+str(level))

def missile_compound(owner,level):
 color=enclosure('missile',owner,level)
                                                                               
 cube('Recessed vertical launch pit',(.15,.95,.16),(2.75,2.30,.12),BLACK,.04)
 for row in range(2):
  for col in range(3):
   x=-.70+col*.82;y=.45+row*.94
   cube('Silo retaining collar',(x,y,.30),(.73,.82,.26),BONE,.065)
   cube('Armored sliding hatch',(x,y,.48),(.67,.75,.13),ARMOR,.025)
   for yy in [y-.25,y+.25]:rod('Silo hatch reinforcement',(x-.24,yy,.56),(x+.24,yy,.56),.023,STEEL)
   cube('Hatch warning panel',(x,y,.556),(.21,.18,.015),YELLOW,.002)
 for x in [-1.42,1.68]:cube('Launch blast berm',(x,.95,.62),(.34,2.63,.94),BONE,.12)
 annex(-1.70,-.5,color)
 rod('Fire control radar mast',(-1.7,-.18,1.75),(-1.7,-.18,2.75),.045,STEEL);cyl('Radar dish',(-1.7,-.18,2.79),.37,.095,BONE,32,'Y')
 cube('Magazine bunker',(1.62,-.35,.64),(1.0,1.65,.95),BONE,.10);cube('Magazine armored roof',(1.62,-.35,1.19),(1.2,1.81,.20),ARMOR,.05)
 for yy in [-.78,-.43,-.08]:cube('Magazine access latch',(1.62,yy,1.31),(.52,.06,.035),STEEL,.005)
 for j in range(7):
  o=mark(-.68+j*.20,-1.3,.08,.42,YELLOW);o.rotation_euler.z=.45
 return finish('V8 VLS missile compound '+str(owner)+' '+str(level))

def town(variant):
 r=random.Random(33+variant)
 for i in range(2+variant%3):
  x=r.uniform(-2.7,2.3);y=r.uniform(-2.3,2.3);w=r.uniform(1.5,2.7);d=r.uniform(1.8,2.8);h=r.uniform(1.4,2.5)
  cube('Stucco civilian building',(x,y,h/2),(w,d,h),BONE,.04)
  cube('Recessed flat roof',(x,y,h+.055),(w+.09,d+.09,.11),SLATE,.015)
  for sy in [-1,1]:cube('Roof parapet',(x,y+sy*d/2,h+.18),(w+.14,.10,.28),BONE,.015)
  for sx in [-1,1]:cube('Roof parapet',(x+sx*w/2,y,h+.18),(.10,d+.14,.28),BONE,.015)
  cube('Door frame',(x,y-d/2-.02,.56),(.52,.08,1.14),ARMOR,.01);cube('Inset wooden door',(x,y-d/2-.07,.55),(.39,.025,1.04),CANVAS,.01)
  for xx in [-.43,.43]:
   cube('Window frame',(x+xx,y-d/2-.04,h*.72),(.38,.10,.44),ARMOR,.01);cube('Dark window glass',(x+xx,y-d/2-.10,h*.72),(.29,.018,.34),GLASS,.003)
   rod('Window mullion',(x+xx,y-d/2-.12,h*.72-.16),(x+xx,y-d/2-.12,h*.72+.16),.014,STEEL)
  cube('Roof air conditioner',(x-.3,y+.25,h+.28),(.6,.55,.40),ARMOR,.025)
  for j in range(5):cube('Aircon grille',(x-.5+j*.10,y-.04,h+.3),(.035,.025,.24),BLACK,.002)
  rod('Rain pipe',(x+w/2+.02,y-d/2,.1),(x+w/2+.02,y-d/2,h+.1),.025,STEEL)
 return finish('V8 detailed village '+str(variant))

def batch(name,models,angles,cell,span,cols=4):
 if Path(OUT,name+'.png').exists() and Path(OUT,name+'.json').exists():
  print('V8_BATCH_REUSED',name,flush=True);return
 entries=[(model,a) for model in models for a in range(angles)];cols=min(cols,len(entries));rows=math.ceil(len(entries)/cols);copies=[]
 for i,(model,a) in enumerate(entries):
  ob=bpy.data.objects.new(name+' frame '+str(i),model.data);bpy.context.collection.objects.link(ob);ob.location=((i%cols-(cols-1)/2)*span,((rows-1)/2-i//cols)*span/sin(ELEV),0)
  angle=a*2*pi/angles;ob.rotation_euler.z=-math.atan2(sin(angle)/sin(ELEV),cos(angle)) if angles>1 else 0;copies.append(ob)
 camera.location=(0,-100*cos(ELEV),100*sin(ELEV));camera.rotation_euler=(-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.ortho_scale=max(cols,rows)*span
 S.render.resolution_x=cols*cell;S.render.resolution_y=rows*cell;S.render.filepath=os.path.join(OUT,name+'.png');bpy.ops.render.render(write_still=True)
 for ob in copies:bpy.data.objects.remove(ob,do_unlink=True)
 Path(OUT,name+'.json').write_text(json.dumps({'cell':cell,'cols':cols,'count':len(entries),'angles':angles,'units':span}))
 print('V8_BATCH_READY',name,cell,len(entries),flush=True)

only=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else 'all'
if only in ['all','preview']:
 batch('preview',[compound('armor',1,2),air_compound(1,2),missile_compound(1,2)],1,1536,17,3)
if only in ['all','bases','bases-a','bases-b']:
 for owner in [1]:
  for kind in (['hq','armor','relay'] if only=='bases-a' else ['fort','air','missile'] if only=='bases-b' else ['hq','armor','relay','fort','air','missile']):
   models=[air_compound(owner,level) if kind=='air' else missile_compound(owner,level) if kind=='missile' else compound(kind,owner,level) for level in range(4)]
   batch('base-'+kind+'-'+str(owner),models,1,1280 if kind=='air' else 1536,17,2)
if only in ['all','hulls','turrets']:
 hs,ts=hd_armor();hs += [future_hull(i) for i in range(3)];ts += [future_turret(i) for i in range(3)]
 for key,models in [('hulls',hs),('turrets',ts)]:
  if only in ['all',key]:
   for i,model in enumerate(models):batch(key+'-'+str(i),[model],16,1024,15 if i<4 else 16)
if only in ['all','airframes']:
 models=[merge_detail(o,'V8 aircraft '+str(i),aircraft_detail,i) for i,o in enumerate([huey(),cobra(),apache(),comanche()])]+[future_aircraft(i) for i in range(3)]
 for i,model in enumerate(models):batch('airframes-'+str(i),[model],16,1024,15 if i<4 else 17)
if only in ['all','guns']:
 for kind in range(3):
  for level in range(1,4):batch('guns-'+str(kind*3+level-1),[merge_detail(gun_mount(kind,level),'V8 gun',gun_detail,kind,level)],16,768,10)
if only in ['all','props']:batch('props',[rock(i) for i in range(5)]+[palm(i) for i in range(3)]+[town(i) for i in range(4)]+[pine(i) for i in range(2)],1,1024,15)
if only in ['all','strategic']:
 batch('missile-models',[tactical_missile(i) for i in range(4)],1,1024,12)
 batch('counter-systems',[counter_system(i) for i in range(3)],8,768,7)
print('V8_RENDER_READY',only,flush=True)
