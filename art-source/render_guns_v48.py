                                                                              
                                                                                  
                                                                                     
   
from pathlib import Path
source=Path(__file__).with_name('render_units_v26.py')
exec(compile(source.read_text().split('\njobs=')[0],str(source),'exec'))
OUT=ROOT/'rendered-assets/guns-v48';OUT.mkdir(parents=True,exist_ok=True)
S.render.resolution_x=S.render.resolution_y=1024;S.cycles.samples=64;S.cycles.use_denoising=False;S.cycles.adaptive_threshold=.025;S.render.threads=6;cam.data.ortho_scale=10
field=material('Dull field green CARC',(.145,.185,.115),.22,.77)
edge=material('Worn phosphate edges',(.235,.255,.205),.48,.62)
steel=material('Parkerized gun steel',(.045,.055,.045),.66,.56)
recess=material('Recessed cavities',(.014,.020,.016),.12,.88)
grey=material('Matte naval gunmetal paint',(.235,.27,.245),.30,.74)
sand=material('Desaturated earth armor',(.285,.265,.195),.25,.77)
olive=material('Olive launcher canisters',(.175,.205,.105),.15,.82)
optic=material('Small coated optical glass',(.018,.075,.085),.6,.20)
accent=material('Small faction recognition stripe',(.10,.29,.43),.15,.76)
for m in [field,grey,sand,olive,edge]:
 nodes=m.node_tree.nodes;links=m.node_tree.links;p=nodes.get('Principled BSDF');rgb=m.diffuse_color[:3]
 n=nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=8;n.inputs['Detail'].default_value=2
 ramp=nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].color=(*(x*.80 for x in rgb),1);ramp.color_ramp.elements[1].color=(*(x*1.10 for x in rgb),1);links.new(n.outputs['Fac'],ramp.inputs['Fac'])
 ao=nodes.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.35;ao.samples=4;ao.only_local=True
 mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.38;links.new(ramp.outputs['Color'],mix.inputs[1]);links.new(ao.outputs['Color'],mix.inputs[2]);links.new(mix.outputs[0],p.inputs['Base Color'])
 fine=nodes.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=80
 bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.10;bump.inputs['Distance'].default_value=.005;links.new(fine.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])
def plate(name,p,size,m=field):return box(name,p,size,m,.009)
def screw(p,axis='Z',r=.022):return cyl('Captive hex fastener',p,r,.018,edge,axis,8)
def foot(color=field):
 cyl('Thin mounting flange',(0,0,.055),.84,.11,color,vertices=48)
 for i in range(12):
  a=i*math.tau/12;screw((math.cos(a)*.74,math.sin(a)*.74,.12))
 cyl('Azimuth bearing seal',(0,0,.15),.58,.075,recess,vertices=48)
 cyl('Azimuth race',(0,0,.205),.56,.055,edge,vertices=48)
 cyl('Short armored pedestal',(0,0,.38),.40,.30,color,vertices=24)
 for sy in [-1,1]:
  plate('Pedestal access cover',(-.02,sy*.397,.38),(.35,.022,.18),color)
  plate('Recognition inset',(-.02,sy*.414,.38),(.22,.012,.036),accent)
  for xx in [-.13,.10]:screw((xx,sy*.414,.43),'Y',.018)
 plate('Lower electrical connector',(-.41,0,.36),(.075,.25,.17),recess)
def fork(width,z,color=field):
 for sy in [-1,1]:
  plate('Load bearing cheek',(-.12,sy*width,.67),(.55,.11,.46),color)
  cyl('Elevation trunnion',(-.02,sy*(width+.075),z),.15,.085,edge,'Y',32)
  cyl('Trunnion dust cover',(-.02,sy*(width+.126),z),.105,.023,color,'Y',32)
  screw((-.02,sy*(width+.143),z),'Y',.035)
def sight(x,y,z,color=field,size=1):
 plate('Compact optical sight',(x,y,z),(.34*size,.28*size,.22*size),color)
 for yy,rr in [(-.062,.060),(.068,.035)]:
  cyl('Optic protective rim',(x+.177*size,y+yy*size,z),rr*size,.025*size,recess,'X',24)
  cyl('Sight window',(x+.192*size,y+yy*size,z),rr*.78*size,.006*size,optic,'X',24)
 plate('Optic sun hood',(x+.12*size,y,z+.124*size),(.23*size,.30*size,.025*size),color)
def barrel(x0,x1,y,z,r=.055,color=steel):
 cyl('Continuous gun tube',((x0+x1)/2,y,z),r,x1-x0,color,'X',32)
 cyl('Breech-end barrel collar',(x0+.15,y,z),r*1.36,.15,edge,'X',32)
 cyl('Muzzle lip',(x1-.018,y,z),r*1.10,.04,steel,'X',32)
 cyl('Deep muzzle bore',(x1+.007,y,z),r*.70,.008,recess,'X',32)
def ventbox(p,size,color=field):
 x,y,z=p;w,d,h=size;plate('Ammunition/service box',p,size,color)
 plate('Box lid',(x,y,z+h/2+.018),(w+.025,d+.025,.028),color)
 for xx in [-.30,.30]:
  screw((x+xx*w,y-d/2-.012,z+.18*h),'Y')
  plate('Case latch',(x+xx*w,y-d/2-.025,z-.18*h),(.055,.025,.12),edge)
def shield(side,x,z,length,height,color=field):
                                                                               
 y=side;v=[(x-length/2,y,z-height/2),(x+length*.47,y,z-height/2),(x+length*.30,y,z+height/2),(x-length/2,y,z+height/2)]
 o=mesh('Folded ballistic shield',v,[(0,1,2,3)],color);sol=o.modifiers.new('Steel sheet thickness','SOLIDIFY');sol.thickness=.035;be=o.modifiers.new('Folded edges','BEVEL');be.width=.012;be.segments=2
 rod('Shield top fold',v[2],v[3],.020,edge)
def upgrades(kind,level,color=field):
 if level>=2 and kind not in [2,4,5]:
  for sy in [-1,1]:
   if kind in [0,3]:shield(sy*.27,-.30,.85,.62,.27,color)
   else:shield(sy*.51,-.24,.98,.82,.41,color)
 if level>=3:
                                                                     
  px=-.48;py=.0 if kind==4 else .22
  cyl('Panoramic sight stem',(px,py,1.14),.055,.27,edge)
  sight(px,py,1.32,color,.76)
 for sy in [-1,1]:rod('Protected power loom',(-.38,sy*.19,.40),(-.38,sy*.26,.72),.024,rubber)
def sentinel(level):
 foot(field);fork(.30,.84)
 plate('Exposed autocannon receiver',(.09,0,.89),(1.00,.35,.30),field)
 plate('Receiver top cover',(-.02,0,1.06),(.69,.38,.045),edge)
 barrel(.47,2.70,0,.91,.055)
 cyl('Slotted flash suppressor',(2.66,0,.91),.077,.18,steel,'X')
 for sy in [-1,1]:plate('Suppressor vent',(2.68,sy*.075,.91),(.10,.012,.025),recess)
 ventbox((-.37,-.55,.83),(.66,.39,.40),field)
 for j in range(7):plate('Enclosed feed chute',(-.27+j*.065,-.35+j*.018,.91),(.05,.10,.11),steel)
 sight(.02,.40,1.04,field,.82);upgrades(0,level)
def skyguard(level):
 foot(field);fork(.48,.87)
 plate('Cross mounting beam',(-.12,0,.74),(.70,1.28,.20),field)
 for sy in [-1,1]:
  plate('Autocannon breech',(-.04,sy*.35,.96),(.92,.28,.31),field)
  barrel(.40,2.72,sy*.35,.96,.052)
  cyl('Barrel gas jacket',(.76,sy*.35,.96),.092,.56,field,'X')
  for j in range(6):plate('Cooling shroud slot',(.55+j*.075,sy*.35-.086,1.00),(.035,.012,.027),recess)
  cyl('Side ammunition drum',(-.38,sy*.77,.91),.29,.34,field,'Y',40)
  cyl('Drum endplate',(-.38,sy*.95,.91),.255,.025,edge,'Y',40)
  cyl('Drum hub',(-.38,sy*.97,.91),.075,.035,steel,'Y')
 sight(-.40,0,1.18,field,.85);upgrades(1,level)
def bastion(level):
 foot(grey)
                                                                        
 hullshape('Faceted twin turret',-.88,.60,.64,.55,1.12,-.64,.33,.47,grey)
 for sy in [-1,1]:
  yy=sy*.25;cyl('Twin gun mantlet',(.46,yy,.87),.15,.38,grey,'X',32)
  barrel(.55,2.76,yy,.87,.074)
  cyl('Recoil sleeve',(.80,yy,.87),.112,.50,grey,'X')
  plate('Turret flank panel',(-.34,sy*.66,.79),(.58,.028,.25),grey)
  for xx in [-.55,-.13]:
   rod('Side panel stand-off',(xx,sy*.57,.79),(xx,sy*.66,.79),.024,edge);screw((xx,sy*.68,.87),'Y')
 plate('Roof access hatch',(-.38,0,1.13),(.46,.50,.025),edge)
 for yy in [-.16,.16]:rod('Hatch handle',(-.48,yy,1.16),(-.27,yy,1.16),.016,steel)
 sight(.0,-.49,1.09,grey,.82)
 if level>=2:
  for sy in [-1,1]:shield(sy*.68,-.15,.81,.96,.31,grey)
 if level>=3:sight(-.57,.22,1.30,grey,.72)
def vulcan(level):
 foot(field);fork(.33,.89)
 cyl('Rotary cannon drive',(.0,0,.92),.24,.76,field,'X',40)
 plate('Drive upper housing',(-.14,0,1.09),(.64,.44,.16),field)
 for j in range(6):
  a=j*math.tau/6;yy=math.cos(a)*.12;zz=.92+math.sin(a)*.12;barrel(.38,2.45,yy,zz,.028)
 for xx in [.64,2.20]:cyl('Barrel cluster clamp',(xx,0,.92),.167,.065,steel,'X',40)
 cyl('Ammunition feed drum',(-.39,-.61,.86),.30,.55,field,'Y',48)
 cyl('Feed drum endcap',(-.39,-.90,.86),.265,.025,edge,'Y',48)
 rod('Protected feed path',(-.17,-.39,.94),(.10,-.24,.94),.11,steel)
 sight(.03,.40,1.03,field,.80);upgrades(3,level)
def launch_tube(x,y,z):
 cyl('Sealed ATGM transport tube',(x,y,z),.135,2.42,olive,'X',40)
 for xx in [x-.91,x+.82]:
  cyl('Container fastening band',(xx,y,z),.154,.07,edge,'X',40)
  plate('Saddle clamp',(xx,y,z-.15),(.13,.27,.065),field)
 for xx in [x-1.225,x+1.225]:
  cyl('Rubber container rim',(xx,y,z),.147,.045,rubber,'X',40)
  cyl('Closed launch-container cap',(xx+(.027 if xx>x else -.027),y,z),.123,.012,olive,'X',40)
 plate('Small container data label',(x-.45,y-.135,z),(.25,.009,.045),mark)
def coyote(level):
 foot(field);fork(.24,.84)
 plate('ATGM central frame',(-.12,0,.87),(.67,.42,.26),field)
 for sy in [-1,1]:
  rod('Launcher cross beam',(-.14,sy*.18,.88),(-.14,sy*.57,.97),.058,edge)
  cyl('Launcher pivot',(-.14,sy*.43,1.00),.12,.22,field,'Y')
  plate('Tube mounting spine',(.16,sy*.55,1.00),(1.86,.16,.16),field)
  for row in range(1 if level==1 else 2):
   z=1.15+row*.34;launch_tube(.22,sy*.55,z)
   if row:
    plate('Upper mounting rail',(.16,sy*.55,z-.17),(1.86,.12,.065),field)
    for xx in [-.69,1.04]:rod('Upper saddle support',(xx,sy*.55,1.02),(xx,sy*.55,z-.15),.036,edge)
 plate('Central sight post',(-.49,0,1.09),(.16,.19,.30),field)
 sight(-.42,0,1.30,field,.95)
 if level>=2:
  for sy in [-1,1]:plate('Lower electronics enclosure',(-.34,sy*.25,.66),(.52,.14,.20),field)
 if level>=3:
                                                                         
  sight(-.48,-.23,1.25,field,.63)
  plate('Lower blast shield',(-.26,0,.77),(.65,.61,.045),field)
 for sy in [-1,1]:rod('Armored control cable',(-.39,sy*.15,.40),(-.52,sy*.26,.93),.023,rubber)
def argus(level):
 foot(sand)
 hullshape('Low enclosed long-gun turret',-.94,.66,.55,.55,1.06,-.72,.36,.39,sand)
 cyl('Conventional mantlet',(.53,0,.85),.22,.37,sand,'X',40)
                                                                               
 barrel(.63,2.92,0,.86,.085)
 cyl('Full-length thermal sleeve',(1.57,0,.86),.113,1.56,sand,'X',40)
 for xx in [1.01,1.63,2.29]:cyl('Thermal sleeve seam',(xx,0,.86),.123,.045,edge,'X',40)
 cyl('Muzzle reference housing',(2.62,0,.98),.04,.15,steel,'X')
 sight(.05,-.47,1.09,sand,.86)
 plate('Breech service hatch',(-.42,0,1.075),(.51,.46,.025),edge)
 for sy in [-1,1]:
  plate('Vent recess',(-.65,sy*.49,.76),(.33,.025,.21),recess)
  for j in range(5):plate('Vent slat',(-.78+j*.064,sy*.51,.76),(.019,.025,.16),edge)
 if level>=2:
  for sy in [-1,1]:
   shield(sy*.58,-.15,.76,.95,.29,sand)
   for xx in [-.48,.12]:rod('Armor panel stand-off',(xx,sy*.47,.76),(xx,sy*.58,.76),.025,edge)
 if level>=3:sight(-.59,.19,1.23,sand,.70)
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
(OUT/'render-settings.json').write_text(json.dumps({'version':48,'cell':1024,'angles':16,'span':10,'cameraElevation':60,'cyclesSamples':64,'denoising':False,'originalGeometry':True,'renderer':bpy.app.version_string},indent=2)+'\n')
