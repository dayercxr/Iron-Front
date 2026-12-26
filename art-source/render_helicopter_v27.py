                                                                              
                                                     
                                                                                
   
from pathlib import Path
source=Path(__file__).with_name('render_units_v26.py')
exec(compile(source.read_text().split('\njobs=')[0],str(source),'exec'))
OUT=ROOT/'rendered-assets/aviation-v27';OUT.mkdir(parents=True,exist_ok=True)
for m,rgb,name in [(paint,(.38,.35,.25),'UH-1 CARC coating'),(edge,(.27,.28,.22),'UH-1 equipment edges')]:
 m.name=name;m.diffuse_color=(*rgb,1)
 for node in m.node_tree.nodes:
  if node.type=='VALTORGB':
   node.color_ramp.elements[0].color=(*(c*.83 for c in rgb),1);node.color_ramp.elements[1].color=(*(c*1.09 for c in rgb),1)
roofglass=material('Green overhead glazing',(.025,.085,.060),.55,.20)
def loft(name,sections,m=paint):
 N=16;verts=[]
 for x,w,z,h in sections:
  for j in range(N):
   a=j*math.tau/N;yy=math.copysign(abs(math.cos(a))**.72,math.cos(a));zz=math.copysign(abs(math.sin(a))**.72,math.sin(a));verts.append((x,yy*w,z+zz*h))
 faces=[tuple(range(N-1,-1,-1)),tuple(range((len(sections)-1)*N,len(sections)*N))];ids=[0,0]
 for i in range(len(sections)-1):
  for j in range(N):faces.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j));ids.append(0)
 o=mesh(name,verts,faces,m)
 for p in o.data.polygons:p.use_smooth=True
 return o,verts,faces,ids
def huey():
 sections=[(-2.65,.26,1.40,.33),(-2.0,.88,1.44,.68),(-.70,1.02,1.46,.79),(.65,1.00,1.45,.80),(1.40,.86,1.42,.74),(2.05,.65,1.29,.58),(2.48,.30,1.16,.34),(2.60,.045,1.13,.12)]
 body,verts,faces,ids=loft('Continuous cabin and cockpit shell',sections)
 body.data.materials.append(glass);body.data.materials.append(roofglass)
 for i in range(len(sections)-1):
  for j in range(16):
   idx=2+i*16+j
   if i==3 and j in [0,1,6,7]:ids[idx]=1
   if i==4 and j<8:ids[idx]=2 if j in [3,4] else 1
   if i==5 and (j<8 or j in [8,9,14,15]):ids[idx]=1
 for p,k in zip(body.data.polygons,ids):p.material_index=k
                                                                             
                                                                            
 edges={}
 for f,k in zip(faces,ids):
  for a,b in zip(f,(*f[1:],f[0])):edges.setdefault(tuple(sorted([a,b])),[]).append(k)
 frame_count=0
 for (a,b),materials in edges.items():
  if not any(materials):continue
  va,vb=verts[a],verts[b]
  center=abs(va[1])<.001 and abs(vb[1])<.001 and min(va[2],vb[2])>1.4
  junction=abs(va[0]-1.4)<.001 and abs(vb[0]-1.4)<.001
  if len(set(materials))>1 or center or junction:
   rod('Supported cockpit frame',va,vb,.027 if center else .022,paint);frame_count+=1
                                                                              
 for sy in [-1,1]:
  back=Vector(verts[5*16+1]).lerp(Vector(verts[5*16+2]),.65);front=Vector(verts[6*16+1]).lerp(Vector(verts[6*16+2]),.65)
  a=back.lerp(front,.72);b=back.lerp(front,.18);a.y*=sy;b.y*=sy;a.z+=.012;b.z+=.012
  rod('Windscreen wiper',a,b,.012,dark)
  box('Sliding door outer panel',(-.64,sy*1.025,1.44),(1.53,.035,1.04),paint,.035)
  box('Cabin door window',(-.64,sy*1.050,1.72),(1.29,.027,.41),glass,.035)
  box('Door window divider',(-.64,sy*1.071,1.72),(.040,.020,.43),paint,.004)
  rod('Door top rail',(-1.48,sy*1.04,2.04),(.24,sy*1.04,2.04),.023,metal)
  rod('Door lower rail',(-1.48,sy*1.035,.91),(.24,sy*1.035,.91),.020,edge)
  rod('Door handle',(-1.13,sy*1.083,1.33),(-.89,sy*1.083,1.33),.019,metal)
  for j in range(9):
   xx=-1.30+j*.167;ell('Cabin fastener',(xx,sy*1.05,1.02),(.012,.009,.012),metal)
                                                                               
  for x in [-1.40,1.20]:
   rod('Landing gear cross tube',(x,0,.80),(x,sy*1.12,.32),.055,metal)
   box('Landing gear mounting shoe',(x,sy*.55,.80),(.28,.25,.15),edge,.025)
  rod('Skid runner',(-2.16,sy*1.16,.25),(1.84,sy*1.16,.25),.065,metal)
  rod('Curved skid nose',(1.84,sy*1.16,.25),(2.11,sy*1.16,.38),.065,metal)
  for x in [-1.85,-.95,.05,1.05]:box('Skid wear shoe',(x,sy*1.16,.21),(.25,.13,.08),dark,.014)
                                                                           
  rod('Door-gun support',(-.23,sy*.92,1.10),(-.23,sy*1.29,1.31),.045,metal)
  cyl('Pintle pivot',(-.23,sy*1.29,1.44),.06,.28,metal)
  box('Door-mounted receiver',(-.05,sy*1.30,1.56),(.49,.15,.18),dark,.018)
  cyl('Machine-gun cooling jacket',(.43,sy*1.30,1.56),.045,.58,metal,'X')
  cyl('Machine-gun barrel',(.86,sy*1.30,1.56),.023,.36,dark,'X')
  box('Ammunition container',(-.35,sy*1.36,1.42),(.27,.22,.32),edge,.025)
  for j in range(5):box('Rear cabin service louver',(-1.98+j*.09,sy*.82,1.61),(.035,.045,.22),dark,.005)
  box('Cabin step',(.44,sy*1.10,.90),(.42,.24,.06),metal,.014)
                                                                              
 loft('Protected transmission housing',[(-1.56,.54,2.25,.15),(-.74,.60,2.47,.28),(.06,.48,2.39,.23),(.28,.26,2.28,.12)],paint)
 for sy in [-1,1]:
  loft('Turboshaft cowling',[(-2.21,.22,2.18,.23),(-1.55,.32,2.34,.32),(-.52,.31,2.32,.29),(-.18,.24,2.25,.18)],paint)[0].location.y=sy*.40
  cyl('Engine exhaust',(-2.26,sy*.40,2.21),.17,.30,metal,'X');cyl('Exhaust interior',(-2.42,sy*.40,2.21),.13,.014,dark,'X')
  box('Engine intake',(-.20,sy*.48,2.42),(.17,.40,.23),dark,.035)
  for j in range(6):box('Intake screen',(-.105,sy*.48-.16+j*.064,2.42),(.02,.014,.18),metal,.002)
  for j in range(6):box('Engine cooling slot',(-1.73+j*.18,sy*.71,2.37),(.10,.018,.11),dark,.006)
 cyl('Transmission collar',(-.60,0,2.75),.27,.32,edge)
 cyl('Main rotor mast',(-.60,0,3.02),.09,.57,metal)
 cyl('Main rotor hub',(-.60,0,3.28),.23,.13,metal)
 for sy in [-1,1]:
  rod('Two-blade hub root',(-.60,0,3.28),(-.60,sy*.40,3.28),.07,metal)
  rod('Rotor control linkage',(-.83,sy*.14,2.86),(-.70,sy*.30,3.24),.019,metal)
                                                               
 loft('Tail boom',[(-5.70,.10,1.69,.12),(-5.15,.15,1.64,.16),(-4.20,.21,1.59,.20),(-3.10,.29,1.53,.26),(-2.10,.42,1.48,.34)],paint)
 for x,w in [(-5.12,.15),(-4.24,.21),(-3.38,.27)]:rod('Tail section seam',(x,-w,1.67),(x,w,1.67),.012,edge)
 mesh('Vertical tail fin',[(-5.63,-.035,1.64),(-5.64,-.035,2.90),(-5.13,-.035,2.77),(-4.89,-.035,1.64),(-5.63,.035,1.64),(-5.64,.035,2.90),(-5.13,.035,2.77),(-4.89,.035,1.64)],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],paint)
 box('Tailplane',(-4.20,0,1.65),(.67,2.12,.075),paint,.025)
 cyl('Tail rotor shaft',(-5.44,-.12,2.28),.050,.42,metal,'Y')
 cyl('Tail rotor hub',(-5.44,-.35,2.28),.10,.10,metal,'Y')
 for k in range(2):
  a=.58+k*math.pi;rod('Tail rotor blade',(-5.44+math.cos(a)*.11,-.42,2.28+math.sin(a)*.11),(-5.44+math.cos(a)*.82,-.42,2.28+math.sin(a)*.82),.035,dark)
 rod('Tail skid',(-5.20,0,1.50),(-5.64,0,.86),.025,metal)
 rod('Nose pitot',(2.41,-.32,1.24),(2.85,-.32,1.20),.011,metal)
 for sy in [-1,1]:rod('Roof aerial',(.25,sy*.59,2.21),(.10,sy*.59,2.65),.010,dark)
 box('Roof access panel',(.16,0,2.27),(.56,.90,.035),edge,.018)
 (OUT/'geometry-review.json').write_text(json.dumps({'version':27,'cockpitGlazedFaces':ids.count(1)+ids.count(2),'overheadGlazedFaces':ids.count(2),'cockpitFrameEdges':frame_count,'opaqueFacesBehindGlazing':0,'mainRotorHub':[-.6,0,3.28],'mainRotorBladesBaked':False,'tailRotorBlades':2,'crewLayout':'side-by-side','originalGeometry':True},indent=2)+'\n')
render('airframes-0',huey)
(OUT/'render-settings.json').write_text(json.dumps({'version':27,'cell':1280,'angles':16,'span':17,'samples':40,'denoising':True,'renderer':bpy.app.version_string},indent=2)+'\n')
