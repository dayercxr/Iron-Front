                                                                           
                                                                      
   
from pathlib import Path
prefix=Path(__file__).with_name('render_assets.py').read_text().split('only=sys.argv')[0]
exec(compile(prefix,str(Path(__file__).with_name('render_assets.py')),'exec'))
import json
OUT=os.path.join(ROOT,'rendered-assets','v3');os.makedirs(OUT,exist_ok=True)
S.cycles.samples=24;S.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.5
S.view_settings.exposure=.12
original_finish=finish
def capture(fn,*args):
 global finish,parts
 def take(name):
  global parts
  out=list(parts);parts=[];return out
 finish=take
 try:return fn(*args)
 finally:finish=original_finish
def join(objs,name):
 global parts
 parts=list(objs);return original_finish(name)
def ellipsoid(name,loc,scale,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=loc);o=bpy.context.object;o.name=name;o.scale=scale
 for p in o.data.polygons:p.use_smooth=True
 return remember(o,m)
HESCO=mat('Hesco gabion canvas',(.31,.285,.21),0,.95,70,.08)
DARK=mat('Stealth armor coating',(.105,.145,.135),.35,.69,100,.025)
LIGHT=mat('Light tank camouflage',(.34,.37,.24),.25,.7,75,.03)
def light_tank():
 wedge('Hull belly',-2.7,2.9,1.15,1.15,.61,.86,.55,LIGHT)
 for sy in [-1,1]:
  cube('Track run',(-.1,sy*1.22,.54),(5.8,.52,.89),TRACK,.21)
  for j in range(5):
   x=-2.25+j*1.04;cyl('Road wheel',(x,sy*1.50,.52),.37,.08,RUBBER,18,'Y');cyl('Wheel hub',(x,sy*1.55,.52),.20,.05,LIGHT,12,'Y')
  for j in range(22):cube('Track link',(-2.65+j*.25,sy*1.22,1.0),(.13,.57,.06),STEEL,.007)
  cube('Light fender',(-.15,sy*1.22,1.1),(5.85,.6,.14),LIGHT)
  cube('Side stowage',(-1.3,sy*1.49,1.23),(1.6,.14,.28),CANVAS)
 for i in range(10):cube('Engine grille',(-2.3+i*.14,0,1.22),(.05,1.9,.055),ARMOR,.006)
 cyl('Turret bearing',(.15,0,1.36),.88,.13,ARMOR,24)
 wedge('Compact wedge turret',-1.25,1.35,.93,.65,1.45,1.51,.60,LIGHT)
 cyl('Loader hatch',(-.5,.31,2.10),.3,.09,ARMOR,18)
 cube('Gunner sight',(.65,-.5,2.13),(.4,.24,.19),ARMOR);cube('Sight glass',(.87,-.5,2.15),(.03,.18,.11),GLASS,.005)
 cyl('105mm cannon',(2.65,0,1.79),.085,3.03,LIGHT,16,'X');cyl('Evacuator',(2.50,0,1.79),.14,.4,ARMOR,16,'X');cyl('Muzzle',(4.20,0,1.79),.1,.10,STEEL,16,'X')
 rod('Radio whip',(-.9,.72,2.04),(-1.1,.76,3.4),.012,BLACK)
 return finish('M8 Lancer')
def vanguard_turret():
 cyl('Turret bearing',(0,0,1.68),1.2,.16,ARMOR,32)
 wedge('Unmanned turret',-1.85,1.75,1.33,.82,1.85,1.84,.49,DARK)
 wedge('Sloped crown',-1.25,1.2,1.05,.65,2.34,2.23,.16,ARMOR)
 for sy in [-1,1]:
  cyl('Dual 140mm barrel',(3.4,sy*.26,2.11),.12,3.7,DARK,16,'X');cyl('Heavy muzzle',(5.28,sy*.26,2.11),.145,.16,STEEL,16,'X')
  cube('APS launcher',(-.45,sy*1.32,2.28),(.75,.24,.24),DARK)
  cube('APS radar',(.37,sy*1.12,2.49),(.5,.2,.19),GLASS)
 cyl('Sensor mast',(-.66,0,2.63),.19,.44,STEEL,16);ellipsoid('Panoramic optics',(-.66,0,2.9),(.28,.28,.18),GLASS)
 for i in range(6):cube('Bustle armor slat',(-2.04,-1.13+i*.44,2.15),(.17,.07,.52),DARK,.01)
 return finish('Vanguard unmanned turret')
def armor_components():
 hulls=[];turrets=[]
 for model in range(4):
  objs=capture(light_tank) if model==1 else capture(tank,0 if model==0 else 1 if model==2 else 2)
  pivot=next(i for i,o in enumerate(objs) if o.name.startswith('Turret bearing'))
  hull=objs[:pivot];turret=[]
  for o in objs[pivot:]:
   (hull if o.name.startswith(('Headlight','Reactive armor module')) else turret).append(o)
  if model==3:
   for o in turret:bpy.data.objects.remove(o,do_unlink=True)
   turret=capture(vanguard_turret)
   for o in hull:
    if o.data and hasattr(o.data,'materials'):
     for i,m in enumerate(o.data.materials):
      if m==PAINT:o.data.materials[i]=DARK
  hulls.append(join(hull,'Armor hull '+str(model)));turrets.append(join(turret,'Armor turret '+str(model)))
 return hulls,turrets
def huey():
 ellipsoid('Huey cabin',(0,0,1.55),(2.0,.88,.86),PAINT)
 ellipsoid('Bubble windshield',(1.25,0,1.85),(.91,.82,.58),GLASS)
 for sy in [-1,1]:
  rod('Windshield frame',(1.75,sy*.5,1.44),(.88,sy*.79,2.29),.055,PAINT)
  cube('Cabin door',(-.2,sy*.86,1.55),(1.32,.035,1.18),ARMOR,.03);cube('Door glazing',(-.2,sy*.89,1.86),(1.0,.025,.48),GLASS,.02)
  rod('Skid strut',(.5,sy*.7,.98),(.5,sy*1.10,.30),.055,STEEL);rod('Skid strut',(-1,sy*.7,.98),(-1,sy*1.10,.30),.055,STEEL);rod('Landing skid',(-1.7,sy*1.1,.3),(1.7,sy*1.1,.3),.075,STEEL)
  cube('Door gun breech',(-.3,sy*1.04,1.4),(.40,.18,.19),BLACK);rod('Door gun barrel',(-.1,sy*1.04,1.4),(.72,sy*1.28,1.4),.03,STEEL)
 ellipsoid('Engine cowling',(-.8,0,2.34),(1.07,.52,.37),ARMOR)
 wedge('Tail boom',-5.65,-1.3,.10,.39,1.46,1.57,.24,PAINT)
 mesh('Tail fin',[(-5.55,0,1.50),(-5.55,0,3.12),(-4.98,0,2.89),(-4.85,0,1.50)],[(0,1,2,3)],PAINT)
 cube('Tail stabilizer',(-4.3,0,1.72),(.54,2.0,.09),PAINT);rod('Rotor mast',(-.55,0,2.3),(-.55,0,3.10),.08,STEEL);cyl('Rotor hub',(-.55,0,3.10),.22,.11,STEEL,16)
 for a in [0,pi/2]:o=cube('Tail rotor',(-5.37,-.18,2.52),(.05,.04,1.1),BLACK,.005);o.rotation_euler.y=a
 return finish('UH1 utility gunship')
def cobra():
 objs=capture(heli,0)
 for o in list(objs):
  if o.name.startswith(('Main landing tire','Tail wheel','Landing strut')):objs.remove(o);bpy.data.objects.remove(o,do_unlink=True);continue
  o.location.y*=.73;o.scale.y*=.73
 global parts;parts=objs
 for sy in [-1,1]:
  rod('Cobra skid strut',(.2,sy*.4,1.1),(.2,sy*.90,.3),.05,STEEL);rod('Cobra skid strut',(-1.3,sy*.4,1.1),(-1.3,sy*.9,.3),.05,STEEL);rod('Cobra landing skid',(-2.0,sy*.9,.3),(1.2,sy*.9,.3),.06,STEEL)
 return finish('AH1 Cobra')
def apache():
 objs=capture(heli,1);global parts;parts=objs
 ellipsoid('Longbow radar dome',(-.65,0,3.32),(.45,.45,.24),ARMOR)
 return finish('AH64 Longbow')
def comanche():
 wedge('Stealth fuselage',-2.3,2.6,.65,.38,1.19,1.39,.76,DARK)
 wedge('Sloped upper chine',-1.5,1.6,.55,.33,1.96,2.15,.16,DARK)
 wedge('Tandem canopy',-.35,1.75,.44,.24,2.03,2.14,.39,GLASS)
 for sy in [-1,1]:
  rod('Canopy frame',(-.3,sy*.45,2.13),(1.77,sy*.24,2.45),.035,DARK)
  wedge('Weapons bay',-1.7,.55,.69,.80,1.15,1.22,.26,DARK)
  cyl('Cannon',(2.56,sy*.08,1.33),.035,.64,STEEL,10,'X')
  cyl('Retractable gear',(-.5,sy*.71,.75),.19,.12,RUBBER,16,'Y')
 wedge('Stealth tail',-5.7,-1.6,.12,.39,1.39,1.60,.29,DARK)
 cyl('Shrouded tail rotor',(-5.25,0,2.0),.65,.25,DARK,24,'Y');cyl('Fenestron aperture',(-5.25,-.14,2.0),.46,.025,BLACK,24,'Y')
 for j in range(7):o=cube('Fan blade',(-5.25,-.16,2.0),(.055,.025,.78),STEEL,.005);o.rotation_euler.y=j*pi/7
 mesh('Stealth tail fin',[(-5.9,.05,1.4),(-5.7,.05,3.2),(-4.9,.05,2.9),(-4.65,.05,1.5)],[(0,1,2,3)],DARK)
 rod('Low observable rotor mast',(-.6,0,2.18),(-.6,0,2.97),.1,DARK);cyl('Five blade hub',(-.6,0,2.97),.26,.14,DARK,10)
 return finish('RAH66 Comanche')
def detailed_base(kind,owner,level):
 objs=capture(bunker,kind,owner)
 if kind=='fort':
  for o in list(objs):
   if o.name.startswith(('Gun turret','Twin cannon')):objs.remove(o);bpy.data.objects.remove(o,do_unlink=True)
 global parts;parts=objs;color=[NEUTRAL,BLUE,RED][owner]
 if level>=1:
  for j in range(12):
   a=j*pi/6;rr=4.66;o=cube('Hesco perimeter',(cos(a)*rr,sin(a)*rr,.52),(1.16,.62,.87),HESCO,.055);o.rotation_euler.z=a+pi/2
   for z in [.22,.53,.84]:
    o=cube('Gabion wire strap',(cos(a)*rr,sin(a)*rr,z),(1.18,.64,.025),STEEL,.004);o.rotation_euler.z=a+pi/2
 if level>=2:
  for j in range(6):
   a=j*pi/3+pi/6;rr=4.73;o=cube('Reinforced blast wall',(cos(a)*rr,sin(a)*rr,1.12),(2.08,.42,1.50),CONCRETE,.07);o.rotation_euler.z=a+pi/2
   rod('Razor wire post',(cos(a)*5.03,sin(a)*5.03,1.6),(cos(a)*5.03,sin(a)*5.03,2.21),.027,STEEL)
  for j in range(24):
   a=j*pi/12;b=(j+1)*pi/12;rod('Razor wire',(cos(a)*5.03,sin(a)*5.03,2.1),(cos(b)*5.03,sin(b)*5.03,2.1),.015,STEEL)
 if level>=3:
  for j in range(3):
   a=j*2*pi/3;cyl('Armored corner bastion',(cos(a)*4.90,sin(a)*4.90,1.05),.72,1.95,ARMOR,8);cyl('Bastion cap',(cos(a)*4.90,sin(a)*4.90,2.08),.82,.17,color,8)
   cyl('Bastion sensor',(cos(a)*4.90,sin(a)*4.90,2.39),.15,.45,STEEL,12)
  for sy in [-1,1]:cube('Ammunition vault',(-2.8,sy*1.7,1.7),(.8,.65,.62),ARMOR)
 return finish('Fortification '+kind+' '+str(owner)+' '+str(level))
def gun_mount(kind,level):
 cyl('Steel rotating ring',(0,0,.18),.74,.29,STEEL,24)
 cyl('Armored cupola',(0,0,.52),.66,.51,ARMOR,8)
 if kind==0:
  wedge('Cannon shield',-.55,.65,.47,.34,.61,.68,.40,ARMOR)
  cyl('Defense cannon',(1.50,0,.89),.105,2.1,STEEL,16,'X');cyl('Cannon muzzle',(2.59,0,.89),.13,.1,BLACK,16,'X')
 elif kind==1:
  cube('Twin autocannon housing',(-.1,0,.91),(.88,.95,.43),GREEN)
  for sy in [-1,1]:cyl('AA autocannon',(1.05,sy*.27,1.02),.055,1.95,STEEL,12,'X');cyl('AA heat sleeve',(.51,sy*.27,1.02),.09,.55,BLACK,12,'X')
  cyl('Tracking radar',(-.52,0,1.42),.29,.12,ARMOR,20,'Y')
 else:
  wedge('Twin battery turret',-.90,.82,.75,.52,.61,.67,.55,GREEN)
  for sy in [-1,1]:
   cyl('Heavy barrel',(1.65,sy*.32,.95),.13,2.4,STEEL,16,'X');cube('Ammunition box',(-.45,sy*.83,.87),(.76,.33,.45),ARMOR)
  cube('Rangefinder',(-.15,0,1.39),(.5,.38,.19),GLASS)
 if level>=2:
  for sy in [-1,1]:cube('Reactive gun shield',(.1,sy*.67,.83),(1.0,.18,.55),GREEN,.045)
 if level>=3:
  cyl('Sentry optics',(-.58,0,1.5),.14,.42,STEEL,12);cube('Panoramic sight',(-.58,0,1.76),(.38,.30,.22),GLASS)
 return finish('Gun '+str(kind)+' '+str(level))
META={}
def atlas(name,models,angles=1,owners=False,cell=224,span=15):
 entries=[(m,a,o) for o in (range(2) if owners else [0]) for m in models for a in range(angles)]
 cols=8;rows=math.ceil(len(entries)/cols);copies=[]
 for i,(model,a,owner) in enumerate(entries):
  x=(i%cols-(cols-1)/2)*span;y=((rows-1)/2-i//cols)*span/sin(ELEV)
  ob=bpy.data.objects.new(model.name+str(i),model.data);bpy.context.collection.objects.link(ob);ob.location=(x,y,0);ang=a*2*pi/angles;ob.rotation_euler.z=-math.atan2(sin(ang)/sin(ELEV),cos(ang)) if angles>1 else 0
  if owner:
   for slot in ob.material_slots:
    if slot.material in [PAINT,LIGHT]:slot.link='OBJECT';slot.material=GREEN
  copies.append(ob)
 camera.location=(0,-100*cos(ELEV),100*sin(ELEV));camera.rotation_euler=(-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.ortho_scale=max(cols,rows)*span
 S.render.resolution_x=cols*cell;S.render.resolution_y=rows*cell;S.render.filepath=os.path.join(OUT,name+'.png');bpy.ops.render.render(write_still=True)
 for ob in copies:bpy.data.objects.remove(ob,do_unlink=True)
 META[name]={'cell':cell,'cols':cols,'count':len(entries),'units':span};Path(os.path.join(OUT,name+'.json')).write_text(json.dumps(META[name]))
 print('V3_ATLAS_READY',name,len(entries),flush=True)
only=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else 'all'
if only in ['all','hulls','turrets']:
 hulls,turrets=armor_components()
 if only in ['all','hulls']:atlas('hulls',hulls,16,True)
 if only in ['all','turrets']:atlas('turrets',turrets,16,True)
if only in ['all','airframes']:atlas('airframes',[huey(),cobra(),apache(),comanche()],16,True)
if only in ['all','fortresses']:atlas('fortresses',[detailed_base(k,o,l) for o in range(3) for k in ['hq','armor','air','relay','fort'] for l in range(4)])
if only in ['all','guns']:atlas('guns',[gun_mount(k,l) for k in range(3) for l in range(1,4)],16,False,160,10)
print('V3_RENDER_FINISHED',flush=True)
