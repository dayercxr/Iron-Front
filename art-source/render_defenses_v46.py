                                                                                   
                                                                                  
                                                                         
   
from pathlib import Path
source=Path(__file__).with_name('render_units_v26.py')
exec(compile(source.read_text().split('\njobs=')[0],str(source),'exec'))
from bpy_extras.object_utils import world_to_camera_view
OUT=ROOT/'rendered-assets/defenses-v46';OUT.mkdir(parents=True,exist_ok=True)
S.render.resolution_x=S.render.resolution_y=1024;S.cycles.samples=64;S.cycles.use_denoising=False;S.cycles.adaptive_threshold=.025
S.render.threads=6;cam.data.ortho_scale=9
ivory=material('Weathered radome ceramic',(.55,.56,.50),.18,.62)
olive=material('Launcher olive gray',(.225,.27,.20),.35,.60)
naval=material('Naval gray armor',(.32,.37,.35),.4,.55)
stripe=material('Restrained faction identifier',(.10,.30,.48),.2,.6)
bronze=material('Heat resistant collars',(.28,.235,.16),.75,.4)
def fasteners(x,y,z,n=12,r=.89):
 for i in range(n):
  a=i*math.tau/n;cyl('Foundation captive bolt',(x+r*math.cos(a),y+r*math.sin(a),z),.035,.04,metal,vertices=8)
def chassis(color=olive):
 cyl('Flush armored flange',(0,0,.08),1.09,.16,naval,vertices=48)
 cyl('Sealed slewing ring',(0,0,.21),.83,.12,dark,vertices=48)
 cyl('Bearing race',(0,0,.29),.78,.09,metal,vertices=48)
 box('Protected plinth',(0,0,.58),(1.16,1.04,.54),color,.08)
 fasteners(0,0,.17)
 for sy in [-1,1]:
  box('Accessible service panel',(-.04,sy*.528,.58),(.72,.028,.29),naval,.02)
  box('Faction inset',(-.04,sy*.55,.59),(.51,.018,.065),stripe,.004)
  for xx in [-.34,.28]:cyl('Service fastener',(xx,sy*.55,.68),.024,.02,metal,'Y',8)
 box('Electrical connector housing',(-.59,0,.55),(.15,.49,.31),dark,.025)
 for sy in [-1,1]:rod('Protected cable run',(-.61,sy*.17,.58),(-.44,sy*.35,.91),.035,rubber)
def sensor(x,y,z):
 box('Stabilized optical head',(x,y,z),(.40,.33,.27),naval,.045)
 for sy,r in [(-.075,.077),(.078,.047)]:
  cyl('Lens guard',(x+.216,y+sy,z),r+.024,.045,dark,'X');cyl('Coated sensor aperture',(x+.242,y+sy,z),r,.008,lens,'X')
def cooling(x,y,z,length=.8):
 box('Recessed cooling cassette',(x,y,z),(length,.10,.44),dark,.025)
 for i in range(9):box('Radiator vane',(x-length*.43+i*length*.107,y-.06,z),(.025,.045,.34),metal,.003)
def radar(x,y,z):
 rod('Radar armored mast',(x,y,z-.55),(x,y,z),.075,naval)
 box('Radar backplane',(x,y,z),(.19,.72,.49),naval,.04)
 box('Planar radar aperture',(x+.105,y,z),(.025,.63,.39),dark,.006)
 for j in range(4):box('Radar aperture rows',(x+.121,y,z-.145+j*.097),(.009,.59,.012),metal,.001)
def cradle(z=1.05):
 for sy in [-1,1]:
  box('Load bearing trunnion',(0,sy*.53,z),(.44,.19,.58),naval,.055)
  cyl('Elevation bearing',(0,sy*.65,z+.12),.19,.08,metal,'Y')
def launch_pack(center,ny,nz,length=2.3,angle=-.32):
                                                                                
 start=len(parts);x,y,z=center;spacing=.34
 box('Launch pod outer housing',center,(length,ny*spacing+.12,nz*spacing+.12),olive,.06)
 for sy in [-1,1]:
  for xx in [-length*.34,length*.30]:box('Structural band',(x+xx,y+sy*(ny*spacing/2+.08),z),(.09,.035,nz*spacing+.06),metal,.008)
 for j in range(ny):
  for k in range(nz):
   yy=y+(j-(ny-1)/2)*spacing;zz=z+(k-(nz-1)/2)*spacing
   box('Sealed launch-cell cap',(x+length/2+.015,yy,zz),(.035,.285,.285),dark,.016)
   box('Canister cap inset',(x+length/2+.038,yy,zz),(.012,.237,.237),naval,.006)
   box('Rear pressure cover',(x-length/2-.018,yy,zz),(.03,.272,.272),metal,.012)
   for s in [-1,1]:box('Cap hinge',(x+length/2+.047,yy+s*.10,zz),(.014,.026,.19),olive,.003)
                                                                           
 for j in range(ny):
  yy=y+(j-(ny-1)/2)*spacing;roof=z+nz*spacing/2+.075
  box('Individual canister weather cover',(x,yy,roof),(length*.77,.29,.027),naval,.008)
  for xx in [-length*.32,length*.32]:
   box('Cover captive latch',(x+xx,yy,roof+.021),(.048,.12,.018),metal,.003)
  rod('Recessed service handle',(x-.06,yy-.06,roof+.042),(x+.08,yy-.06,roof+.042),.015,dark)
 for sy in [-1,1]:
  box('Pod identification stripe',(x-length*.18,y+sy*(ny*spacing/2+.085),z+.08),(length*.32,.013,.055),stripe,.002)
 pivot=Vector(center);rot=__import__('mathutils').Matrix.Rotation(angle,4,'Y')
 for o in parts[start:]:o.location=pivot+rot.to_3x3()@(o.location-pivot);o.rotation_euler.rotate(rot)
def system(i):
 chassis(naval if i in [0,4] else olive);cradle()
 if i==0:
  box('CIWS receiver',(0,0,1.12),(1.25,.75,.55),naval,.085)
  cyl('Rotary receiver',(.67,0,1.09),.23,.45,metal,'X')
  for j in range(6):
   a=j*math.tau/6;yy=math.cos(a)*.13;zz=1.09+math.sin(a)*.13
   cyl('Rotary barrel', (1.24,yy,zz),.037,.90,metal,'X',16);cyl('Dark barrel bore',(1.70,yy,zz),.022,.008,dark,'X',12)
  for x in [.96,1.50]:cyl('Barrel cluster collar',(x,0,1.09),.19,.08,naval,'X')
  cyl('Radome lower drum',(-.33,0,1.62),.39,.49,ivory,vertices=48)
  ell('Smooth search radome',(-.33,0,1.88),(.39,.39,.43),ivory)
  cyl('Radome gasket',(-.33,0,1.41),.40,.045,dark,vertices=48)
  sensor(.22,-.52,1.57);cooling(-.26,-.40,1.12,.71)
 elif i==1:
  launch_pack((.24,0,1.33),4,2,2.25,-.24);radar(-.73,0,2.05);sensor(-.55,-.77,1.12)
 elif i==3:
  launch_pack((.25,0,1.46),2,2,2.88,-.45)
  box('Launcher hydraulic fairing',(-.50,0,.99),(.55,.59,.32),naval,.04)
  for sy in [-1,1]:rod('Supported actuator',(-.52,sy*.37,.85),(.38,sy*.37,1.38),.065,metal)
  radar(-.93,0,2.07);sensor(-.66,-.66,1.11)
 elif i==4:
  box('SeaRAM receiver',(0,0,1.22),(1.22,1.28,.68),naval,.11)
                                                                
  box('Launcher shroud',(.38,0,1.37),(1.68,1.54,1.02),naval,.12)
  for row,count in enumerate([4,3,4]):
   for j in range(count):
    yy=(j-(count-1)/2)*.34;zz=1.04+row*.33
    cyl('Launch cell rim',(1.24,yy,zz),.146,.065,metal,'X');cyl('Launch cell dark seal',(1.278,yy,zz),.119,.012,dark,'X')
    cyl('Launch cell cap',(1.287,yy,zz),.097,.01,olive,'X')
  for sy in [-1,1]:
   box('Shroud service hatch',(.12,sy*.785,1.40),(.81,.025,.45),naval,.025)
   for xx in [-.24,.48]:
    for zz in [1.23,1.57]:cyl('Hatch fastener',(xx,sy*.806,zz),.026,.013,metal,'Y',8)
   box('Shroud faction inset',(.12,sy*.806,1.39),(.46,.012,.045),stripe,.002)
  box('Roof service panel',(.31,0,1.89),(.89,.89,.025),olive,.025)
  for yy in [-.32,.32]:rod('Roof lifting grip',(.20,yy,1.93),(.42,yy,1.93),.023,metal)
  cyl('SeaRAM radar base',(-.51,0,1.86),.32,.32,ivory,vertices=40);ell('SeaRAM radome',(-.51,0,2.05),(.34,.34,.38),ivory)
  sensor(-.35,-.78,1.69);cooling(-.40,-.66,1.21,.60)
 else:
  box('Directed energy equipment body',(-.16,0,1.08),(1.42,1.20,.58),olive,.09)
  for sy in [-1,1]:cooling(-.21,sy*.63,1.08,1.05)
  for sy in [-1,1]:box('Optical gimbal support',(.04,sy*.50,1.53),(.35,.20,.62),naval,.05)
  cyl('Protected elevation axle',(.04,0,1.64),.22,1.20,metal,'Y')
  if i==2:
   cyl('Single optical director',(.48,0,1.72),.35,1.35,ivory,'X',48)
   cyl('Recessed optic baffle',(1.17,0,1.72),.307,.07,dark,'X',48);cyl('Primary optic',(1.21,0,1.72),.25,.012,lens,'X',48)
   sensor(.25,-.53,1.97)
  else:
   for sy in [-1,1]:
    cyl('Twin optical director',(.47,sy*.37,1.77),.275,1.50,ivory,'X',40)
    cyl('Emitter heat collar',(.93,sy*.37,1.77),.294,.13,bronze,'X',40)
    cyl('Recessed emitter',(1.23,sy*.37,1.77),.235,.055,dark,'X',40);cyl('Emitter glass',(1.265,sy*.37,1.77),.184,.012,lens,'X',40)
   sensor(.32,0,2.13);radar(-.83,0,1.98)
  for sy in [-1,1]:rod('Coolant manifold',(-.62,sy*.42,1.25),(.04,sy*.42,1.64),.043,rubber)
                                                                               
 for sy in [-1,1]:
  rod('Lifting lug',(-.40,sy*.41,.90),(-.15,sy*.41,.90),.033,metal)
  box('Equipment ID plate',(-.13,sy*.54,.73),(.22,.016,.055),mark,.003)
models=[int(sys.argv[sys.argv.index('--model')+1])] if '--model' in sys.argv else range(6)
views=[int(sys.argv[sys.argv.index('--view')+1])] if '--view' in sys.argv else range(8)
for i in models:
 for o in list(parts):bpy.data.objects.remove(o,do_unlink=True)
 parts=[];system(i);objects=list(parts);pivot=bpy.data.objects.new('Mount pivot',None);bpy.context.collection.objects.link(pivot)
 for o in objects:o.parent=pivot
 for j in views:
  path=OUT/f'counter-{i}-{j}.png'
  if path.exists() and '--force' not in sys.argv:continue
  a=j*math.tau/8;pivot.rotation_euler.z=-math.atan2(math.sin(a)/math.sqrt(.75),math.cos(a));bpy.context.view_layer.update()
  projected=[world_to_camera_view(S,cam,o.matrix_world@Vector(c)) for o in objects for c in o.bound_box]
  S.render.use_border=True;S.render.use_crop_to_border=False
  S.render.border_min_x=max(0,min(p.x for p in projected)-.025);S.render.border_max_x=min(1,max(p.x for p in projected)+.025)
  S.render.border_min_y=max(0,min(p.y for p in projected)-.025);S.render.border_max_y=min(1,max(p.y for p in projected)+.025)
  S.render.filepath=str(path);bpy.ops.render.render(write_still=True);print('DEFENSE_READY',i,j,flush=True)
 for o in objects:bpy.data.objects.remove(o,do_unlink=True)
 bpy.data.objects.remove(pivot,do_unlink=True);parts=[]
(OUT/'render-settings.json').write_text(json.dumps({'version':46,'cell':1024,'angles':8,'span':9,'cameraElevation':60,'cyclesSamples':64,'denoising':False,'originalGeometry':True,'renderer':bpy.app.version_string},indent=2)+'\n')
