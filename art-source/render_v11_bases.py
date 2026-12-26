                                                                                       
from pathlib import Path
exec(compile(Path(__file__).with_name('render_v10_bases.py').read_text().split('\nonly=sys.argv')[0],str(Path(__file__).with_name('render_v10_bases.py')),'exec'))
OUT=os.path.join(ROOT,'rendered-assets','v11-source');os.makedirs(OUT,exist_ok=True)
S.cycles.samples=48
_old_site=make_site
_old_fort=fortification
FRONT_MATERIALS={}
def fortification(kind,variant,level):
 start=len(parts);_old_fort(kind,variant,level)
 for ob in parts[start:]:
  if ob.location.y> -2.55:continue
  for slot in ob.material_slots:
   old=slot.material
   if old.name not in FRONT_MATERIALS:
    m=old.copy();m.name=old.name+' / foreground';node=m.node_tree.nodes.new('ShaderNodeOutputAOV');node.name='Front occlusion';node.aov_name='FortFront';node.inputs['Value'].default_value=1;FRONT_MATERIALS[old.name]=m
   slot.material=FRONT_MATERIALS[old.name]
def tower(x,y,h=3.8,w=1.2):
 cube('Tapered observation tower shaft',(x,y,h/2),(w*.64,w*.66,h),CHALK,.10)
 start=len(parts);cabin(x,y,w*1.55,w*1.45,h*.22,BLUESTEEL)
                                                                          
 for ob in parts[start:]:ob.location.z+=h-.6
 panel_roof(x,y,w*1.9,w*1.8,h+.9,GUNMETAL);access_ladder(x,y+.45,h)
def cooling_bank(x,y):
 for j in range(4):
  cube('Shielded cooling cell',(x+j*.4,y,.7),(.31,1.3,1.05),BLUESTEEL,.04)
  for k in range(6):cube('Cooling radiator grille',(x+j*.4,y-.66,.30+k*.13),(.25,.025,.045),BLACK,.002)
def dome_bunker(x,y,r=2.2):
 cyl('Buried circular command drum',(x,y,.65),r,1.1,CHALK,80)
 ellipsoid('Armored segmented dome',(x,y,1.25),(r,r,.72),GUNMETAL)
 for j in range(12):
  a=j*pi/6;rod('Radial armor joint',(x+cos(a)*.3,y+sin(a)*.3,1.94),(x+cos(a)*r*.96,y+sin(a)*r*.96,1.40),.025,TITANIUM)
 cube('Recessed blast entrance',(x,y-r,.57),(1.2,.25,.83),BLACK,.025)
def gantry(x,y,w=3.6,h=3.0):
 for xx in [x-w/2,x+w/2]:
  rod('Heavy crane upright',(xx,y,.18),(xx,y,h),.12,YELLOW)
  rod('Crane diagonal brace',(xx,y-.25,.18),(xx,y+.25,h),.055,GUNMETAL)
 cube('Bridge crane crossbeam',(x,y,h),(w+.35,.33,.32),YELLOW,.045)
 cube('Crane trolley',(x+.3,y,h-.2),(.65,.55,.22),GUNMETAL,.04)
 rod('Recovery winch cable',(x+.3,y,h-.3),(x+.3,y,1.25),.035,STEEL)
def architecture(kind,variant,level):
 if variant==0:return _old_site(kind,variant,level)
 site_apron(kind,variant)
 if kind=='armor':
  if variant==1:
                                                                                 
   bunker(0,1.65,6.5,3.2,2.0);panel_roof(0,1.65,6.7,3.4,2.38,BLUESTEEL)
   for x in [-2.05,0,2.05]:
    cube('Deep individual vehicle blast door',(x,-.015,1.0),(1.65,.12,1.55),BLACK,.045)
    for j in range(7):cube('Horizontal door armor',(x,-.09,.35+j*.2),(1.55,.08,.09),TITANIUM,.008)
   tower(3.25,1.35,3.5,.72);cooling_bank(-3.4,-.55)
  else:
                                                                          
   service_bay(-2.85,1.0,1.55,4.0,2.0,1);cabin(2.55,2.7,2.15,1.1,1.65)
   gantry(.5,.65,3.65,3.45)
   for x in [.6,1.55,2.5]:
    cube('Crated replacement engine',(x,2.45,.56),(.75,1.05,.8),ARMOR,.06)
   for x in [-.8,1.1]:painted_line(x,-1.0,.06,2.5,YELLOW)
 elif kind=='air':
  if variant==1:
                                                                                 
   helipad(0,-.35);ring_wall('Aircraft lift perimeter',0,-.35,2.8,2.65,.15,.13,TITANIUM)
   helipad(0,-.35);tower(-3.15,1.65,3.9,.84)
   for x in [-1.6,1.6]:bunker(x,3.25,2.3,1.15,.85)
   for x in [-1.85,1.85]:
    for j in range(7):cube('Elevator armored guide rail',(x,-1.9+j*.48,.30),(.12,.33,.10),YELLOW,.009)
   cooling_bank(2.6,.15)
  else:
                                                                              
   for x in [-1.65,1.65]:
    cyl('Twin circular VTOL landing pad',(x,-.45,.20),1.57,.09,GUNMETAL,80)
    for xx in [-.34,.34]:painted_line(x+xx,-.45,.12,1.0,WHITE,.26)
    painted_line(x,-.45,.70,.12,WHITE,.26)
    for j in range(12):
     a=j*pi/6;cyl('Inset pad beacon',(x+cos(a)*1.4,-.45+sin(a)*1.4,.27),.045,.03,GREENLIGHT,16)
   cabin(0,2.7,4.2,1.35,2.05);panel_roof(0,2.7,4.5,1.65,2.45,BLUESTEEL)
   radar(0,2.7,2.7,1)
   for sx in [-1,1]:
    cyl('Horizontal aviation fuel reservoir',(sx*3.5,1.0,.65),.48,2.0,TITANIUM,40,'Y')
    cube('Reservoir containment wall',(sx*3.5,1.0,.25),(1.25,2.35,.22),CHALK,.04)
 elif kind=='missile':
  if variant==1:
                                                                        
   for x in [-1.25,1.25]:
    silo(x,.25,1.02,True)
    door=cube('Upright hinged silo blast leaf',(x,1.35,1.9),(1.8,.20,2.8),BLUESTEEL,.09);door.rotation_euler.x=-.12
    for j in range(4):cube('Blast-leaf transverse armor',(x,1.20,.95+j*.48),(1.55,.12,.16),TITANIUM,.02)
   bunker(0,3.65,1.5,.9,.8);radar(0,3.65,1.3,1)
  else:
                                                                           
   cube('Deep vertical-launch caisson',(0,.65,.42),(3.6,3.6,.60),GUNMETAL,.15)
   for row in range(3):
    for col in range(3):
     x=-1.12+col*1.12;y=-.47+row*1.12
     cube('Black launch-cell shaft',(x,y,.75),(.85,.85,.10),BLACK,.025)
     for sy in [-1,1]:cube('Square launch-cell rim',(x,y+sy*.47,.83),(.98,.08,.14),TITANIUM,.012)
     for sx in [-1,1]:cube('Square launch-cell rim',(x+sx*.47,y,.83),(.08,.98,.14),TITANIUM,.012)
     if (row+col)%2:
      o=cube('Vertical armored cell lid',(x,y+.45,1.30),(.86,.10,.91),BLUESTEEL,.04);o.rotation_euler.x=-.12
     else:
      cyl('Ready missile in VLS cell',(x,y,1.0),.18,.55,CERAMIC,32)
   for x in [-2.6,2.6]:cube('VLS longitudinal blast bank',(x,.65,.85),(.55,3.4,1.5),CHALK,.12)
   radar(0,3.7,1.1,0)
 elif kind=='hq':
  if variant==1:
   dome_bunker(0,1.5,2.65);tower(3.15,1.1,4.0,.75);cabin(-3.2,.4,1.3,2.1,1.2)
  else:
                                                                                  
   tower(0,2.1,4.9,1.12)
   for sx in [-1,1]:cabin(sx*2.8,1.1,1.5,3.1,1.4);radar(sx*2.8,1.8,1.8,sx==1)
   cube('Command data trench',(0,-.3,.22),(2.8,1.0,.12),GUNMETAL,.03)
 elif kind=='relay':
  if variant==1:
                                             
   dome_bunker(-1.0,1.8,1.85);radar(-1.0,1.8,2.25,0);tower(3.1,1.3,3.0,.7)
   for sx in [-1,1]:cube('Long battery enclosure',(sx*2.7,-.6,.7),(1.0,2.8,1.0),BLUESTEEL,.07)
  else:
                                                                      
   cabin(-2.8,1.55,1.4,2.5,1.5)
   for x in [-.6,1.1,2.8]:
    cube('Power transformer',(x,1.7,.85),(1.2,1.65,1.4),BLUESTEEL,.10)
    for z in [.65,.9,1.15]:cube('Transformer cooling flange',(x,1.7,z),(1.45,1.9,.08),TITANIUM,.012)
    for yy in [1.2,2.1]:cyl('Ceramic transformer bushing',(x,yy,1.85),.12,.75,CERAMIC,24)
   for x in [-.55,.55]:rod('Lattice mast leg',(x,-.15,.15),(x*.25,-.15,4.25),.05,STEEL)
   for j in range(7):rod('Lattice mast diagonal',(-.5,-.15,.25+j*.55),(.5,-.15,.80+j*.55),.035,STEEL)
 elif kind=='fort':
  if variant==1:
   dome_bunker(0,1.35,2.8)
   for sx in [-1,1]:bunker(sx*3.0,.35,1.5,2.5,1.85)
   radar(0,1.35,2.3,1)
  else:
                                                     
   bunker(0,2.2,2.35,2.25,2.9)
   for sx in [-1,1]:bunker(sx*2.85,.7,1.5,3.7,1.15)
   for x in [-.65,0,.65]:cube('Elevated armored firing aperture',(x,.98,2.35),(.38,.07,.22),BLACK,.012)
   radar(0,2.2,3.4,0)
 fortification(kind,variant,level)
 return finish('V11 '+kind+' architectural family '+str(variant)+' fort '+str(level))

only=sys.argv[sys.argv.index('--kind')+1] if '--kind' in sys.argv else 'armor'
variant=int(sys.argv[sys.argv.index('--variant')+1]) if '--variant' in sys.argv else 1
layer=S.view_layers[0];aov=layer.aovs.add();aov.name='FortFront';aov.type='VALUE'
S.use_nodes=True;nt=S.node_tree;nt.nodes.clear();rl=nt.nodes.new('CompositorNodeRLayers');comp=nt.nodes.new('CompositorNodeComposite');nt.links.new(rl.outputs['Image'],comp.inputs['Image'])
alpha=nt.nodes.new('CompositorNodeSetAlpha');nt.links.new(rl.outputs['Image'],alpha.inputs['Image']);nt.links.new(rl.outputs['FortFront'],alpha.inputs['Alpha'])
out=nt.nodes.new('CompositorNodeOutputFile');out.base_path=OUT;out.format.file_format='PNG';out.format.color_mode='RGBA';out.format.color_depth='8'
name='base-'+only+'-'+str(variant);out.file_slots[0].path=name+'-front';nt.links.new(alpha.outputs['Image'],out.inputs[0])
batch(name,[architecture(only,variant,lv) for lv in range(4)],1,1536,17.5,2)
front=Path(OUT,name+'-front0001.png');target=Path(OUT,name+'-front.png')
if front.exists():front.replace(target)
Path(OUT,name+'-front.json').write_text(Path(OUT,name+'.json').read_text())
print('V11_BASE_READY',only,variant,flush=True)
