                                                                                                    
from pathlib import Path
from PIL import Image
import json,hashlib,shutil,sys
helper=Path(__file__).with_name('pack_v8.py');exec(compile(helper.read_text().split('\nfor key,count in')[0],str(helper),'exec'))
D=R/'rendered-assets/v13-source';O=R/'rendered-assets/runtime-v13';O.mkdir(exist_ok=True)
base=R/'rendered-assets/runtime-v12';base=base if (base/'manifest.json').exists() else O
old=json.loads((base/'manifest.json').read_text());preview='--preview' in sys.argv;fallbacks=[]
physical={k:v for k,v in old['physical'].items() if not k.startswith(('base-','front-base-'))}
files={k:old['files'][k] for k in physical};logical=dict(old['logical'])
for key in physical:
 if base!=O:shutil.copy2(base/(key+'.webp'),O/(key+'.webp'))
logical['ground-sites']={**logical['ground-sites'],'cell':1536,'count':72}
for key in ['air-sites','missile-forts']:logical[key]={**logical[key],'cell':1536,'count':18}
for kind in ['hq','armor','relay','fort','air','missile']:
 for variant in range(3):
  name='base-'+kind+'-'+str(variant)
  if all((D/(name+end)).exists() for end in ['.json','.png','-front.json','-front.png']):
   m,frames=read(name);assert len(frames)==6
   for level,frame in enumerate(frames):pack(name+'-'+str(level),[frame],{**m,'angles':1})
   m,frames=read(name+'-front');assert len(frames)==6
   for level,frame in enumerate(frames):
    key='front-'+name+'-'+str(level);pack(key,[frame],{**m,'angles':1});physical[key]['teamTint']=True
  else:
   if not preview:raise FileNotFoundError(name)
   fallbacks.append(name)
   for level in range(6):
    key=name+'-'+str(level)
    for physical_key in [key,'front-'+key]:
     physical[physical_key]=old['physical'][physical_key];files[physical_key]=old['files'][physical_key]
     if base!=O:shutil.copy2(base/(physical_key+'.webp'),O/(physical_key+'.webp'))
m={'version':13,'provisional':bool(fallbacks),'fallbacks':fallbacks,'logical':logical,'physical':physical,'files':files,'sourcePixels':sum(v['cell']**2*v['count'] for v in physical.values()),'packedPixels':sum(v['width']*v['height'] for v in physical.values()),'sourceResampling':False,'webpQuality':97,'alphaLossless':True,'baseVariants':3,'fortificationTiers':6,'architecturalDepthLayers':2,'renderSamples':64,'sharedCameraElevation':60,'terrainMatchedFoundations':True}
(O/'manifest.json').write_text(json.dumps(m,indent=2)+'\n');print('V13_PACK_READY',len(physical),sum(v['count'] for v in physical.values()),'provisional',bool(fallbacks))
