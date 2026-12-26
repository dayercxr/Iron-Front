                                                                                  
                                                                            
   
from pathlib import Path
import sys
mode=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else 'bases'
source=Path(__file__).with_name('render_v13_bases.py' if mode=='bases' else 'render_v10_units.py')
exec(compile(source.read_text().split('\nonly=sys.argv')[0],str(source),'exec'))
OUT=os.path.join(ROOT,'rendered-assets','v14-source');os.makedirs(OUT,exist_ok=True)
S.cycles.samples=64;S.cycles.adaptive_threshold=.025;S.cycles.adaptive_min_samples=8;S.cycles.use_denoising=False
S.render.filter_size=.60
if mode=='bases':
 _apron=site_apron;ARCH_START=0;CLEARANCE=[]
 def site_apron(kind,variant):
  global ARCH_START
  _apron(kind,variant)
  if kind=='missile':
                                                                                
                                                                                
   for ob in list(parts):
    if ob.name.startswith('Apron paint'):parts.remove(ob);bpy.data.objects.remove(ob,do_unlink=True)
   poly=polygon_points(kind,5.77)
   for vertical,offset,extent in [(True,x,3.65)for x in [-2.6,0,2.6]]+[(False,y,4.)for y in [-2.3,.3,2.8]]:
    px,py=(offset,0)if vertical else(0,offset);dx,dy=(0,1)if vertical else(1,0);lo,hi=-extent,extent
    for j,a in enumerate(poly):
     b=poly[(j+1)%len(poly)];nx,ny=b[1]-a[1],a[0]-b[0];den=nx*dx+ny*dy;bound=nx*a[0]+ny*a[1]-nx*px-ny*py
     if den>1e-8:hi=min(hi,bound/den)
     elif den< -1e-8:lo=max(lo,bound/den)
     elif bound<0:hi=lo-1
    if hi>lo:
     length=hi-lo;mid=(hi+lo)/2;painted_line(px+dx*mid,py+dy*mid,.025 if vertical else length,length if vertical else .025,SEAM,.106)
  ARCH_START=len(parts)
 def polygon_points(kind,r):
  N=96 if kind=='air' else 3 if kind=='missile' else 6;offset=pi/2 if kind=='missile' else 0
  return [(cos(offset+j*2*pi/N)*r,sin(offset+j*2*pi/N)*r) for j in range(N)]
 def fortification(kind,variant,lv):
                                                                            
                                                                      
  bpy.context.view_layer.update();r=5.25 if kind!='missile' else 6.;inner=r-.49;poly=polygon_points(kind,inner);factors=[]
  architecture=parts[ARCH_START:]
  if kind=='missile':
   for ob in architecture:ob.location.y-=.40
  bpy.context.view_layer.update()
  for ob in architecture:
   for corner in ob.bound_box:
    p=ob.matrix_world @ Vector(corner)
    for j,a in enumerate(poly):
     b=poly[(j+1)%len(poly)];nx=b[1]-a[1];ny=a[0]-b[0];limit=nx*a[0]+ny*a[1];value=nx*p.x+ny*p.y
     if value>0 and limit>0:factors.append(limit/value)
  fit=min([1]+factors)*.99
  for ob in architecture:
   ob.location.x*=fit;ob.location.y*=fit;ob.scale.x*=fit;ob.scale.y*=fit
  CLEARANCE.append({'kind':kind,'variant':variant,'tier':lv,'architectureScale':fit,'reservedPerimeterWidth':.49})
  start=len(parts);h=[.12,.43,.76,1.02,1.24,1.47,1.73][lv];pts=polygon_points(kind,r-.18)
  for j,a in enumerate(pts):
   b=pts[(j+1)%len(pts)];mx=(a[0]+b[0])/2;my=(a[1]+b[1])/2
                                                                           
   if my<(-2.7 if kind=='missile' else -3.8) and abs(mx)<1.26:continue
   dx=b[0]-a[0];dy=b[1]-a[1];length=math.hypot(dx,dy);angle=math.atan2(dy,dx)
   material=HESCO if lv==1 else CHALK
   ob=cube('Reserved perimeter blast wall',(mx,my,.10+h/2),(length+.025,.25,h),material,.025);ob.rotation_euler.z=angle
   if lv>=2:
    ob=cube('Chamfered armor coping',(mx,my,h+.13),(length+.05,.33,.13),BLUESTEEL,.025);ob.rotation_euler.z=angle
   if lv>=3:
    ob=cube('Inset composite belt',(mx,my,h*.63),(length*.91,.27,.14),GUNMETAL,.008);ob.rotation_euler.z=angle
   if lv>=4 and (kind!='air' or j%5==0):
                                                                              
    ob=cube('Protected sensor aperture',(mx,my,h+.26),(min(.47,length*.82),.23,.18),TECHGLASS,.014);ob.rotation_euler.z=angle
   if lv>=5 and (kind!='air' or j%8==0):
    ob=cube('Laminated perimeter cheek',(mx,my,h*.42),(min(.66,length*.80),.34,h*.58),BLUESTEEL,.022);ob.rotation_euler.z=angle
   if lv>=6 and (kind!='air' or j%12==0):
    ob=cube('Tier VI faceted acquisition array',(mx,my,h+.49),(min(.62,length*.9),.32,.34),BLUESTEEL,.025);ob.rotation_euler.z=angle
    ob=cube('Tier VI enclosed array face',(mx,my,h+.50),(min(.46,length*.70),.34,.18),TECHGLASS,.004);ob.rotation_euler.z=angle
  mark_foreground(parts[start:])
  if lv>=6:
                                                                             
                                                                          
   roofs=[o for o in architecture if 'roof' in o.name.lower() and o.dimensions.x>1.4 and o.dimensions.y>.7]
   if roofs:
    roof=max(roofs,key=lambda o:o.dimensions.x*o.dimensions.y);x,y=roof.location.x,roof.location.y;z=roof.location.z+roof.dimensions.z/2
    cube('Tier VI hardened command crown',(x,y,z+.22),(.92,.66,.44),BLUESTEEL,.035)
    for sy in [-1,1]:cube('Tier VI multispectral command window',(x,y+sy*.34,z+.26),(.65,.025,.17),TECHGLASS,.005)
    cyl('Tier VI flush phased array',(x,y,z+.49),.34,.10,GUNMETAL,48)
  return None
                                                                             
                                                                            
 def new_model(kind,variant,lv):
  global CURRENT_KIND,CURRENT_VARIANT,CURRENT_LEVEL
  CURRENT_KIND=kind;CURRENT_VARIANT=variant;CURRENT_LEVEL=min(lv,5)
                                                               
  global fortification
  fn=fortification
  def tier_fort(k,v,ignored):return fn(k,v,lv)
  fortification=tier_fort
  try:return model(kind,variant,min(lv,5))
  finally:fortification=fn
 kind=sys.argv[sys.argv.index('--kind')+1];variant=int(sys.argv[sys.argv.index('--variant')+1])
 layer=S.view_layers[0];aov=layer.aovs.add();aov.name='FortFront';aov.type='VALUE'
 S.use_nodes=True;nt=S.node_tree;nt.nodes.clear();rl=nt.nodes.new('CompositorNodeRLayers');comp=nt.nodes.new('CompositorNodeComposite');nt.links.new(rl.outputs['Image'],comp.inputs['Image'])
 alpha=nt.nodes.new('CompositorNodeSetAlpha');nt.links.new(rl.outputs['Image'],alpha.inputs['Image']);nt.links.new(rl.outputs['FortFront'],alpha.inputs['Alpha'])
 out=nt.nodes.new('CompositorNodeOutputFile');out.base_path=OUT;out.format.file_format='PNG';out.format.color_mode='RGBA';out.format.color_depth='8'
 name='base-'+kind+'-'+str(variant);out.file_slots[0].path=name+'-front';nt.links.new(alpha.outputs['Image'],out.inputs[0])
 batch(name,[new_model(kind,variant,lv) for lv in range(7)],1,1536,17.5,3)
 front=Path(OUT,name+'-front0001.png')
 if front.exists():front.replace(Path(OUT,name+'-front.png'))
 Path(OUT,name+'-front.json').write_text(Path(OUT,name+'.json').read_text());Path(OUT,name+'-clearance.json').write_text(json.dumps(CLEARANCE,indent=2))
else:
                                                                              
                                                                              
 raw_finish=finish
 def finish(name):
  if 'gun' in name.lower() or 'defense' in name.lower():
   ring('Exposed machined traverse bearing',(0,0,.47),.83,.055,TITANIUM)
   for j in range(16):
    a=j*pi/8;cyl('Traverse ring fastener',(cos(a)*.89,sin(a)*.89,.42),.030,.065,STEEL,12)
   for sy in [-1,1]:
    cube('External protected servo housing',(-.45,sy*.68,.83),(.65,.22,.44),BLUESTEEL,.035)
    for k in range(5):cube('Servo heat exchanger slot',(-.68+k*.11,sy*.80,.86),(.045,.025,.25),BLACK,.002)
    rod('Hydraulic elevation actuator',(-.7,sy*.53,.62),(.35,sy*.53,1.12),.065,ARMOR)
    rod('Polished hydraulic piston',(-.12,sy*.53,.87),(.42,sy*.53,1.16),.032,TITANIUM)
    cube('Recessed maintenance panel',(-.64,sy*.78,1.04),(.35,.035,.20),GUNMETAL,.008)
   if name.startswith('Gun '):cube('Armored director support stalk',(-.65,-.42,1.30),(.23,.22,.56),BLUESTEEL,.018)
   cube('Independent optical director',(-.65,-.42,1.68),(.48,.32,.29),BLUESTEEL,.035)
   cyl('Director recessed primary lens',(-.39,-.42,1.68),.10,.035,LENS,32,'X')
   for x in [-.82,-.50]:cyl('Director access bolt',(x,-.59,1.68),.022,.025,STEEL,12,'Y')
  return raw_finish(name)
 if mode=='gun':
  index=int(sys.argv[sys.argv.index('--index')+1]);level=int(sys.argv[sys.argv.index('--level')+1]);batch('guns-'+str(index*3+level-1),[merge_detail(gun_mount(index,level),'V14 detailed gun '+str(index)+' tier '+str(level),gun_detail,index,level) if index<3 else new_gun(index,level)],16,1024,10)
 else:
  batch('counter-systems',[counter_system(i) for i in range(3)],8,1024,9)
  batch('counter-advanced',[advanced_defense(i) for i in [3,4,5]],8,1024,9)
print('V14_READY',mode,flush=True)
