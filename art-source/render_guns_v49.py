                                                                                
                                                                              
                                                                                     
   
from pathlib import Path
base=Path(__file__).with_name('render_guns_v48.py')
exec(compile(base.read_text().split('\ndef sentinel')[0],str(base),'exec'))
OUT=ROOT/'rendered-assets/guns-v49';OUT.mkdir(parents=True,exist_ok=True)
if '--threads' in sys.argv:S.render.threads=int(sys.argv[sys.argv.index('--threads')+1])
                                                                        
                                                              
def base_ring(color=field,r=.71):
 cyl('Flush deck attachment',(0,0,.055),r,.11,color,vertices=48)
 cyl('Protected bearing gasket',(0,0,.135),r*.81,.065,recess,vertices=48)
 cyl('Low rotating collar',(0,0,.205),r*.78,.10,color,vertices=48)
 for j in range(8):
  a=j*math.tau/8;screw((math.cos(a)*r*.89,math.sin(a)*r*.89,.12),r=.017)
def body(name,x0,x1,w,z0,z1,color=field):
 o=hullshape(name,x0,x1,w,z0,z1,x0+.12,x1-.19,w*.78,color)
 be=o.modifiers.new('Small welded edge chamfer','BEVEL');be.width=.018;be.segments=2;o.modifiers.new('Flat plate normals','WEIGHTED_NORMAL');return o
def service_panel(x,y,z,w,h,color=field):
 plate('Inset service door',(x,y,z),(w,.016,h),color)
 for xx in [-1,1]:
  for zz in [-1,1]:screw((x+xx*w*.39,y-.013,z+zz*h*.36),'Y',.012)
 rod('Service door pull',(x-.07,y-.032,z),(x+.07,y-.032,z),.010,steel)
def roof_panel(x,y,z,w,d,color=field):
 plate('Flush roof hatch',(x,y,z),(w,d,.022),color)
 for yy in [-1,1]:plate('Hatch hinge',(x-w*.30,y+yy*d*.32,z+.020),(.06,.09,.022),edge)
 rod('Recessed hatch grip',(x+.025,y-.075,z+.025),(x+.025,y+.075,z+.025),.012,steel)
def flush_sight(x,y,z,color=field,scale=1):
                                                                           
 body('Integrated sight housing',x-.20*scale,x+.17*scale,.17*scale,z-.13*scale,z+.16*scale,color).location.y=y
 plate('Recessed optical face',(x+.164*scale,y,z),(.012,.24*scale,.14*scale),recess)
 plate('Thermal window',(x+.173*scale,y-.045*scale,z),(.009,.095*scale,.093*scale),optic)
 plate('Day camera window',(x+.173*scale,y+.067*scale,z),(.009,.056*scale,.071*scale),glass)
def seams(color,x0,x1,y,z,count=5):
 for j in range(count):plate('Recessed ventilation louver',(x0+(x1-x0)*j/max(1,count-1),y,z),(.025,.018,.11),recess)
def recognition(x,y,z,w=.30):plate('Restrained identification plate',(x,y,z),(w,.012,.045),accent)
def cannon_tube(start,end,y,z,r=.052):
 barrel(start,end,y,z,r)
                                                                           
 cyl('Recoil sleeve',(start+.12,y,z),r*1.40,.30,steel,'X',32)
def sentinel(level):
 base_ring();body('Compact remote weapon pedestal',-.44,.40,.37,.20,.64)
                                                                    
 body('Lower gun cradle',-.53,.58,.28,.59,.84)
 plate('Visible receiver',(-.08,-.04,.92),(.86,.25,.20),steel)
 plate('Receiver cover',(-.15,-.04,1.034),(.61,.27,.035),field)
 cannon_tube(.37,2.18,-.04,.94,.048)
 cyl('Short slotted muzzle device',(2.13,-.04,.94),.063,.13,steel,'X')
 body('Attached ammunition case',-.62,.09,.21,.61,.98).location.y=-.40
 plate('Ammunition lid',(-.30,-.40,.99),(.65,.43,.026),field)
 plate('Enclosed feed bridge',(-.11,-.23,.89),(.31,.23,.10),rubber)
 flush_sight(.05,.33,.91,field,.90)
 recognition(-.12,-.614,.81,.25)
 if level>=2:
  for sy in [-1,1]:body('Receiver side protection',-.52,.28,.055,.80,1.02).location.y=sy*.20
 if level>=3:flush_sight(-.29,.25,1.15,field,.72)
def skyguard(level):
 base_ring(r=.77);body('Low anti-aircraft turret',-.75,.52,.67,.22,.75)
                                                                             
 body('Twin cannon elevation cradle',-.39,.54,.48,.65,1.00)
 for sy in [-1,1]:
  yy=sy*.29;cyl('Gun mounting collar',(.46,yy,.88),.108,.27,field,'X')
  cannon_tube(.54,2.47,yy,.88,.047)
  cyl('Short cooling jacket',(.83,yy,.88),.070,.40,steel,'X')
  body('Integrated side feed housing',-.74,-.04,.145,.53,.88).location.y=sy*.60
  roof_panel(-.36,sy*.60,.89,.45,.25)
 seams(field,-.59,-.22,-.751,.68)
 flush_sight(-.42,0,1.03,field,.84)
 recognition(-.28,-.758,.47)
 if level>=2:
  for sy in [-1,1]:plate('Skirt applique',(-.24,sy*.68,.45),(.78,.035,.20),field)
 if level>=3:
  cyl('Short supported tracking base',(-.56,0,1.17),.13,.14,field)
  ell('Compact tracking radome',(-.56,0,1.32),(.20,.20,.18),grey)
def bastion(level):
 base_ring(grey,.79)
 body('Enclosed naval twin battery',-.94,.62,.70,.25,1.14,grey)
                                                                               
 plate('Dark mantlet opening',(.50,0,.77),(.035,.77,.37),rubber)
 for sy in [-1,1]:
  yy=sy*.235;cyl('Independent gun sleeve',(.63,yy,.79),.112,.36,grey,'X')
  cannon_tube(.74,2.45,yy,.79,.065)
 roof_panel(-.36,0,1.16,.56,.62,grey)
 service_panel(-.37,-.69,.66,.53,.28,grey)
 flush_sight(.03,-.48,1.09,grey,.74)
 recognition(-.35,-.71,.40,.34)
 if level>=2:
  for sy in [-1,1]:plate('Thin turret armor cheek',(.13,sy*.62,.75),(.52,.055,.34),grey)
 if level>=3:flush_sight(-.53,.34,1.22,grey,.70)
def vulcan(level):
 base_ring(grey,.73)
 body('Enclosed rotary drive pedestal',-.64,.35,.51,.21,.89,grey)
 body('Rotary cannon receiver casing',-.42,.64,.35,.66,1.10,grey)
 cyl('Barrel rear mounting plate',(.59,0,.86),.205,.15,steel,'X',40)
 for j in range(6):
  a=j*math.tau/6;cannon_tube(.66,2.03,math.cos(a)*.115,.86+math.sin(a)*.115,.025)
 for xx in [.85,1.84]:cyl('Rotary barrel support band',(xx,0,.86),.161,.055,steel,'X',40)
 body('Flush ammunition enclosure',-.69,.13,.17,.43,.87,grey).location.y=-.55
 service_panel(-.31,-.71,.63,.48,.26,grey)
                                                                          
 cyl('Integrated tracking housing',(-.42,.03,1.13),.275,.41,grey,vertices=48)
 ell('Rounded tracking cap',(-.42,.03,1.33),(.276,.276,.23),grey)
 flush_sight(.21,.40,.96,grey,.73)
 recognition(-.27,-.723,.44,.26)
 if level>=2:plate('Lower receiver armor',(.13,-.36,.86),(.68,.045,.28),grey)
 if level>=3:flush_sight(-.35,-.31,1.18,grey,.65)
def coyote(level):
 base_ring(field,.71)
 body('Compact launcher turntable',-.54,.44,.43,.21,.67)
                                                                        
 body('Launcher elevation saddle',-.43,.45,.39,.60,.87)
 hullshape('Armored dual launcher cassette',-.94,1.28,.58,.86,1.38,-.82,1.28,.50,field)
 plate('Recessed dual-cell front', (1.291,0,1.03),(.023,.94,.29),recess)
 for sy in [-1,1]:
                                                                         
  cyl('Recessed launch opening',(1.310,sy*.235,1.045),.106,.012,rubber,'X',40)
  cyl('Inner dark launch aperture',(1.318,sy*.235,1.045),.079,.008,recess,'X',40)
  plate('Cassette end trim',(1.299,sy*.50,1.045),(.045,.028,.34),field)
  service_panel(-.11,sy*.584,1.08,.86,.19,field)
  for xx in [-.72,.72]:plate('Cassette lifting attachment',(xx,sy*.42,1.385),(.13,.07,.045),steel)
 roof_panel(-.10,0,1.405,1.28,.68,field)
 plate('Central cassette seam',(.10,0,1.424),(1.23,.018,.008),recess)
                                                                          
 body('Attached optical cheek',-.45,.15,.14,.64,1.02).location.y=-.64
 flush_sight(-.08,-.64,1.06,field,.88)
 recognition(-.32,-.79,.76,.27)
 if level>=2:
  for sy in [-1,1]:plate('Flush cassette armor',(-.06,sy*.602,1.12),(1.53,.035,.22),field)
 if level>=3:
  flush_sight(-.50,.31,1.43,field,.66)
  for j in range(4):plate('Rear electronics cooling slit',(-.954,-.25+j*.16,1.03),(.012,.075,.10),recess)
def argus(level):
 base_ring(sand,.79)
 body('Low conventional armored gun turret',-1.00,.73,.65,.23,1.03,sand)
 body('Tapered armored mantlet',.42,.93,.25,.50,.89,sand)
 cannon_tube(.86,2.65,0,.73,.073)
 cyl('Enclosed thermal barrel shroud',(1.44,0,.73),.106,1.01,sand,'X',40)
 for xx in [1.01,1.88]:cyl('Subtle shroud joint',(xx,0,.73),.113,.035,edge,'X')
 roof_panel(-.47,0,1.05,.56,.57,sand)
 flush_sight(.15,-.41,1.03,sand,.80)
 service_panel(-.49,-.63,.62,.48,.24,sand)
 seams(sand,-.78,-.43,.623,.65,6)
 recognition(-.35,-.65,.40,.30)
 if level>=2:
  for sy in [-1,1]:body('Integrated armor wedge',-.32,.48,.095,.46,.88,sand).location.y=sy*.61
 if level>=3:flush_sight(-.59,.29,1.16,sand,.67)
functions=[sentinel,skyguard,bastion,vulcan,coyote,argus]
kinds=[int(sys.argv[sys.argv.index('--gun')+1])] if '--gun' in sys.argv else range(6)
levels=[int(sys.argv[sys.argv.index('--tier')+1])] if '--tier' in sys.argv else range(1,4)
views=[int(sys.argv[sys.argv.index('--view')+1])] if '--view' in sys.argv else range(16)
for kind in kinds:
 for level in levels:
  for o in list(parts):bpy.data.objects.remove(o,do_unlink=True)
  parts=[];functions[kind](level);objects=list(parts);pivot=bpy.data.objects.new('Gun pivot',None);bpy.context.collection.objects.link(pivot)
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
(OUT/'render-settings.json').write_text(json.dumps({'version':49,'cell':1024,'angles':16,'span':10,'cameraElevation':60,'cyclesSamples':64,'denoising':False,'originalGeometry':True,'renderer':bpy.app.version_string},indent=2)+'\n')
