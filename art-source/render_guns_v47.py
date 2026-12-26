                                                                               
                                                                                     
   
from pathlib import Path
source=Path(__file__).with_name('render_defenses_v46.py')
exec(compile(source.read_text().split('\nmodels=')[0],str(source),'exec'))
OUT=ROOT/'rendered-assets/guns-v47';OUT.mkdir(parents=True,exist_ok=True);cam.data.ortho_scale=10
S.cycles.samples=64;S.cycles.adaptive_threshold=.025
steelpaint=material('Gun body gray olive',(.235,.275,.21),.42,.58)
def jacket(x,y,z,length,r=.10):
 cyl('Barrel liner',(x,y,z),r,length,metal,'X',32)
 for xx in [x-length*.32,x+length*.20]:cyl('Thermal sleeve collar',(xx,y,z),r*1.30,.08,naval,'X',32)
 tip=x+length*.5;cyl('Recessed muzzle',(tip+.008,y,z),r*.74,.012,dark,'X',32)
def receiver(level,wide=1.25):
 chassis(steelpaint);cradle(1.02)
 box('Armored receiver',(-.12,0,1.12),(1.38,wide,.68),steelpaint,.095)
 for sy in [-1,1]:
  box('Removable ballistic cheek',(-.10,sy*(wide*.5+.035),1.13),(1.10,.09,.43),olive,.04)
  for xx in [-.52,.31]:
   for zz in [.99,1.27]:cyl('Cheek captive bolt',(xx,sy*(wide*.5+.09),zz),.026,.025,metal,'Y',8)
  box('Receiver faction inset',(-.15,sy*(wide*.5+.09),1.14),(.47,.016,.06),stripe,.003)
 box('Top maintenance lid',(-.27,0,1.475),(.78,wide*.68,.035),naval,.02)
 for sy in [-1,1]:rod('Lid recessed handle',(-.41,sy*wide*.21,1.51),(-.16,sy*wide*.21,1.51),.018,metal)
 sensor(.05,-wide*.5-.23,1.62)
 if level>=2:
  for sy in [-1,1]:
   box('Tier II spaced armor',(-.34,sy*(wide*.5+.14),.98),(.69,.10,.30),naval,.04)
   cooling(-.33,sy*(wide*.5+.20),1.01,.54)
 if level>=3:
  radar(-.62,0,1.96)
  for sy in [-1,1]:box('Tier III warning sensor',(.27,sy*(wide*.5+.14),1.35),(.19,.13,.14),dark,.02)
def gun(kind,level):
 receiver(level,1.22 if kind!=4 else .76)
 if kind==0:
  cyl('Autocannon mantlet',(.55,0,1.18),.28,.42,naval,'X',40)
  jacket(1.53,0,1.18,1.75,.115)
  cyl('Slotted muzzle brake',(2.48,0,1.18),.16,.20,naval,'X',32);cyl('Brake recess',(2.589,0,1.18),.084,.01,dark,'X')
  for sy in [-1,1]:box('Barrel brake slot',(2.49,sy*.151,1.18),(.09,.018,.12),dark,.004)
  box('Ammunition cassette',(-.48,.78,1.08),(.86,.36,.48),olive,.05)
 elif kind==1:
  for sy in [-1,1]:
   box('Independent cannon breech',(.30,sy*.43,1.20),(.78,.30,.34),naval,.045)
   jacket(1.36,sy*.43,1.20,1.86,.072)
   for xx in [.74,1.35]:cyl('Vented barrel shroud',(xx,sy*.43,1.20),.13,.31,steelpaint,'X')
  sensor(-.36,0,1.72)
 elif kind==2:
  box('Breech recoil block',(.22,0,1.26),(1.04,.76,.58),naval,.065)
  for sy in [-1,1]:
   yy=sy*.26;jacket(1.63,yy,1.30,1.98,.125)
   cyl('Recuperator housing',(.81,sy*.51,1.48),.09,1.01,steelpaint,'X')
   rod('Visible recoil slide',(.63,sy*.51,1.20),(1.37,sy*.51,1.20),.04,metal)
   cyl('Heavy muzzle brake',(2.64,yy,1.30),.205,.30,naval,'X');cyl('Deep muzzle bore',(2.80,yy,1.30),.10,.014,dark,'X')
   box('Brake pressure slot',(2.65,yy+sy*.20,1.30),(.14,.018,.16),dark,.003)
 elif kind==3:
  cyl('Gatling receiver',(.60,0,1.17),.30,.57,naval,'X',40)
  for j in range(6):
   a=j*math.tau/6;yy=math.cos(a)*.17;zz=1.17+math.sin(a)*.17;jacket(1.55,yy,zz,1.40,.038)
  for xx in [1.07,1.96]:cyl('Rotary cluster brace',(xx,0,1.17),.226,.09,metal,'X',40)
  box('Belt-feed ammunition pack',(-.43,.82,1.11),(.95,.45,.55),olive,.06)
  for x in [-.72,-.40,-.08]:box('Magazine stiffener',(x,1.054,1.11),(.045,.03,.43),naval,.004)
 elif kind==4:
                                                                          
  box('ATGM azimuth housing',(-.12,0,1.41),(.66,.61,.43),naval,.055)
  sensor(.15,0,1.77)
  for sy in [-1,1]:
   rod('Launcher support yoke',(-.17,sy*.35,.97),(-.17,sy*.77,1.39),.085,metal)
   cyl('Pod elevation trunnion',(-.17,sy*.65,1.39),.17,.26,naval,'Y')
   launch_pack((.20,sy*.91,1.42),1,2,2.38,-.12)
   rod('Shielded pod harness',(-.48,sy*.37,1.06),(-.72,sy*.79,1.28),.035,rubber)
  box('EO armored mast',(-.35,0,1.70),(.22,.24,.43),olive,.03)
  box('Top fire-control aperture',(-.31,0,1.95),(.34,.36,.20),naval,.035)
  cyl('Long-range optic',(-.128,0,1.95),.10,.024,lens,'X',32)
 else:
  box('Shielded rail receiver',(.47,0,1.24),(1.48,.61,.43),naval,.05)
  for sy in [-1,1]:
   box('Insulated rail jacket',(1.70,sy*.17,1.26),(1.94,.16,.31),ivory,.03)
   box('Electromagnetic rail',(1.72,sy*.07,1.26),(2.01,.045,.16),metal,.009)
   for xx in [.91,1.45,2.06,2.46]:box('Rail structural bridge',(xx,sy*.20,1.26),(.075,.20,.40),naval,.012)
  box('Recessed rail channel',(2.73,0,1.26),(.024,.18,.16),dark,.003)
  for sy in [-1,1]:cooling(-.28,sy*.79,1.11,.75)
kinds=[int(sys.argv[sys.argv.index('--gun')+1])] if '--gun' in sys.argv else range(6)
levels=[int(sys.argv[sys.argv.index('--tier')+1])] if '--tier' in sys.argv else range(1,4)
views=[int(sys.argv[sys.argv.index('--view')+1])] if '--view' in sys.argv else range(16)
for kind in kinds:
 for level in levels:
  for o in list(parts):bpy.data.objects.remove(o,do_unlink=True)
  parts=[];gun(kind,level);objects=list(parts);pivot=bpy.data.objects.new('Gun pivot',None);bpy.context.collection.objects.link(pivot)
  for o in objects:o.parent=pivot
  for j in views:
   path=OUT/f'guns-{kind*3+level-1}-{j:02}.png'
   if path.exists() and '--force' not in sys.argv:continue
   a=j*math.tau/16;pivot.rotation_euler.z=-math.atan2(math.sin(a)/math.sqrt(.75),math.cos(a));bpy.context.view_layer.update()
   projected=[world_to_camera_view(S,cam,o.matrix_world@Vector(c)) for o in objects for c in o.bound_box]
   S.render.use_border=True;S.render.use_crop_to_border=False
   S.render.border_min_x=max(0,min(p.x for p in projected)-.025);S.render.border_max_x=min(1,max(p.x for p in projected)+.025)
   S.render.border_min_y=max(0,min(p.y for p in projected)-.025);S.render.border_max_y=min(1,max(p.y for p in projected)+.025)
   S.render.filepath=str(path);bpy.ops.render.render(write_still=True);print('GUN_READY',kind,level,j,flush=True)
  for o in objects:bpy.data.objects.remove(o,do_unlink=True)
  bpy.data.objects.remove(pivot,do_unlink=True);parts=[]
(OUT/'render-settings.json').write_text(json.dumps({'version':47,'cell':1024,'angles':16,'span':10,'cameraElevation':60,'cyclesSamples':64,'denoising':False,'originalGeometry':True,'renderer':bpy.app.version_string},indent=2)+'\n')
