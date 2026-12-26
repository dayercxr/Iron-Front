                                                                                  
from pathlib import Path
from PIL import Image
import json,hashlib,shutil,sys
helper=Path(__file__).with_name('pack_v8.py');exec(compile(helper.read_text().split('\nfor key,count in')[0],str(helper),'exec'))
D=R/'rendered-assets/v11-source';O=R/'rendered-assets/runtime-v11';O.mkdir(exist_ok=True);base=R/'rendered-assets/runtime-v10';base=base if (base/'manifest.json').exists() else O;old=json.loads((base/'manifest.json').read_text());preview='--preview' in sys.argv;fallbacks=[]
physical={k:v for k,v in old['physical'].items() if not k.startswith(('base-','front-base-'))};files={k:old['files'][k] for k in physical};logical=dict(old['logical'])
for key in physical:
 if base!=O:shutil.copy2(base/(key+'.webp'),O/(key+'.webp'))
for kind in ['hq','armor','relay','fort','air','missile']:
 for variant in range(3):
  name='base-'+kind+'-'+str(variant)
  if (D/(name+'.json')).exists():
   m,frames=read(name)
   for level,frame in enumerate(frames):pack(name+'-'+str(level),[frame],{**m,'angles':1})
   m,frames=read(name+'-front')
   for level,frame in enumerate(frames):
    key='front-'+name+'-'+str(level);pack(key,[frame],{**m,'angles':1});physical[key]['teamTint']=True
  else:
   if not preview:raise FileNotFoundError(name)
   fallbacks.append(name)
   for level in range(4):
    key=name+'-'+str(level);physical[key]=old['physical'][key];files[key]=old['files'][key];shutil.copy2(base/(key+'.webp'),O/(key+'.webp'))
    im=Image.new('RGBA',(1536,1536));im.putpixel((768,768),(0,0,0,1));pack('front-'+key,[im],{'cell':1536,'angles':1})
m={'version':11,'provisional':bool(fallbacks),'fallbacks':fallbacks,'logical':logical,'physical':physical,'files':files,'sourcePixels':sum(v['cell']**2*v['count'] for v in physical.values()),'packedPixels':sum(v['width']*v['height'] for v in physical.values()),'sourceResampling':False,'webpQuality':97,'alphaLossless':True,'baseVariants':3,'architecturalDepthLayers':2}
(O/'manifest.json').write_text(json.dumps(m,indent=2)+'\n');print('V11_PACK_READY',len(physical),sum(v['count'] for v in physical.values()),'provisional',bool(fallbacks))
