                                                                                      
from pathlib import Path
exec(compile(Path(__file__).with_name('render_v11_bases.py').read_text().split('\nonly=sys.argv')[0],str(Path(__file__).with_name('render_v11_bases.py')),'exec'))
OUT=os.path.join(ROOT,'rendered-assets','v12-source');os.makedirs(OUT,exist_ok=True)
S.cycles.samples=48
_v11_fortification=fortification;_raw_finish=finish
CURRENT_KIND='armor';CURRENT_VARIANT=0;CURRENT_LEVEL=0
def mark_foreground(objects):
 for ob in objects:
  if ob.location.y> -2.55:continue
  for slot in ob.material_slots:
   old=slot.material
   if old.name not in FRONT_MATERIALS:
    m=old.copy();m.name=old.name+' / foreground';node=m.node_tree.nodes.new('ShaderNodeOutputAOV');node.aov_name='FortFront';node.inputs['Value'].default_value=1;FRONT_MATERIALS[old.name]=m
   slot.material=FRONT_MATERIALS[old.name]
def fortification(kind,variant,level):
 _v11_fortification(kind,variant,min(level,3));start=len(parts)
 if level>=4:
  for sx in [-1,1]:
   x=sx*(4.25 if kind!='missile' else 3.2);y=-2.3
   wedge('Tier IV sloped composite revetment',x-.58,x+.58,.35,.28,.15,.15,1.35,BLUESTEEL)
   cube('Tier IV laminated armor cap',(x,y,1.5),(1.2,.68,.20),TITANIUM,.055)
                                                                      
   parts[-2].location.y=y
   for j in range(3):cube('Composite armor course',(x,y-.38,.45+j*.34),(1.0,.08,.18),GUNMETAL,.018)
  for sx in [-1,1]:
   x=sx*3.9;y=2.0
   cyl('Tier IV protected sensor mast',(x,y,2.3),.10,2.9,GUNMETAL,32)
   cube('Tier IV enclosed radar head',(x,y,3.75),(.72,.58,.43),BLUESTEEL,.075)
   cube('Multispectral sensor face',(x,y-.30,3.76),(.52,.025,.25),LENS,.018)
 if level>=5:
  for sx in [-1,1]:
   x=sx*3.15;y=-3.0
   bunker(x,y,1.35,1.05,1.55)
   cyl('Tier V armored hardpoint cupola',(x,y,1.90),.48,.40,GUNMETAL,40)
   for j in range(5):
    a=j*2*pi/5;cube('Ceramic cupola armor tile',(x+cos(a)*.39,y+sin(a)*.39,2.04),(.28,.12,.23),CHALK,.025)
  for x in [-.7,.7]:
   cube('Tier V protected power module',(x,3.45,.75),(1.0,.85,1.1),GUNMETAL,.10)
   for j in range(5):cube('Power module thermal louver',(x-.35+j*.17,3.00,.78),(.065,.035,.65),TITANIUM,.004)
  rod('Hardened communications spine',(-1.2,3.55,1.55),(1.2,3.55,1.55),.09,STEEL)
 mark_foreground(parts[start:])
def finish(name):
                                                                                 
 if CURRENT_LEVEL==0:
  for ob in list(parts):
   if any(word in ob.name.lower() for word in ['radar','dish feed','tracking dish','aesa','radome']):
    parts.remove(ob);bpy.data.objects.remove(ob,do_unlink=True)
 if CURRENT_LEVEL>=1:
  for sx in [-1,1]:
   x=sx*3.7;y=.9
   rod('Tier I shielded worklight mast',(x,y,.15),(x,y,1.65),.035,STEEL)
   cube('Shielded worklight',(x,y,1.68),(.28,.20,.15),GUNMETAL,.025)
   cube('Worklight diffuser',(x,y-.11,1.68),(.20,.025,.09),WHITE,.008)
 if CURRENT_LEVEL>=2:
  x=-2.9 if CURRENT_VARIANT%2 else 2.9;y=2.1
  cube('Tier II protected auxiliary electronics',(x,y,.50),(.80,.75,.70),BLUESTEEL,.065)
  for j in range(4):cube('Electronics cooling grille',(x-.24+j*.16,y-.39,.55),(.055,.03,.43),BLACK,.004)
 if CURRENT_LEVEL>=3:
  x=2.9 if CURRENT_VARIANT%2 else -2.9;y=2.8
  radar(x,y,1.4,1)
  for sx in [-1,1]:cube('Tier III equipment blast shield',(x+sx*.56,y,.85),(.13,1.05,1.3),CHALK,.055)
 return _raw_finish(name)
def tier_model(kind,variant,level):
 global CURRENT_KIND,CURRENT_VARIANT,CURRENT_LEVEL
 CURRENT_KIND=kind;CURRENT_VARIANT=variant;CURRENT_LEVEL=level
 return architecture(kind,variant,level)

only=sys.argv[sys.argv.index('--kind')+1] if '--kind' in sys.argv else 'armor'
variant=int(sys.argv[sys.argv.index('--variant')+1]) if '--variant' in sys.argv else 0
layer=S.view_layers[0];aov=layer.aovs.add();aov.name='FortFront';aov.type='VALUE'
S.use_nodes=True;nt=S.node_tree;nt.nodes.clear();rl=nt.nodes.new('CompositorNodeRLayers');comp=nt.nodes.new('CompositorNodeComposite');nt.links.new(rl.outputs['Image'],comp.inputs['Image'])
alpha=nt.nodes.new('CompositorNodeSetAlpha');nt.links.new(rl.outputs['Image'],alpha.inputs['Image']);nt.links.new(rl.outputs['FortFront'],alpha.inputs['Alpha'])
out=nt.nodes.new('CompositorNodeOutputFile');out.base_path=OUT;out.format.file_format='PNG';out.format.color_mode='RGBA';out.format.color_depth='8'
name='base-'+only+'-'+str(variant);out.file_slots[0].path=name+'-front';nt.links.new(alpha.outputs['Image'],out.inputs[0])
batch(name,[tier_model(only,variant,lv) for lv in range(6)],1,1536,17.5,3)
front=Path(OUT,name+'-front0001.png')
if front.exists():front.replace(Path(OUT,name+'-front.png'))
Path(OUT,name+'-front.json').write_text(Path(OUT,name+'.json').read_text())
print('V12_BASE_READY',only,variant,flush=True)
