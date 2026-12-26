                                                                                             
from pathlib import Path
from PIL import Image
import json,shutil,hashlib,sys
helper=Path(__file__).with_name('pack_v8.py');exec(compile(helper.read_text().split('\nfor key,count in')[0],str(helper),'exec'))
D=R/'rendered-assets/v10-source';O=R/'rendered-assets/runtime-v10';O.mkdir(exist_ok=True);base=R/'rendered-assets/runtime-v9';base=base if (base/'manifest.json').exists() else O
old=json.loads((base/'manifest.json').read_text());physical={k:v for k,v in old['physical'].items() if not(k.startswith(('base-','airframes-','missile-')))};files={k:old['files'][k] for k in physical};logical=dict(old['logical']);fallbacks=[];preview='--preview' in sys.argv
for key in physical:
 if base!=O:shutil.copy2(base/(key+'.webp'),O/(key+'.webp'))
logical['airframes']={**logical['airframes'],'count':256};logical['guns']={**logical['guns'],'count':288};logical['missile-models']={**logical['missile-models'],'count':10};logical['counter-systems']={**logical['counter-systems'],'count':48}
for key in ['ground-sites','air-sites','missile-forts']:logical[key]={**logical[key],'cell':1536}
def source(name):
 if (D/(name+'.json')).exists():return read(name)
 if not preview:raise FileNotFoundError('Missing native batch '+name)
 fallbacks.append(name);return None
for kind in ['hq','armor','relay','fort','air','missile']:
 for variant in range(3):
  data=source('base-'+kind+'-'+str(variant))
  if data:
   m,frames=data
   for level,frame in enumerate(frames):pack('base-'+kind+'-'+str(variant)+'-'+str(level),[frame],{**m,'angles':1})
  else:
   for level in range(4):
    key='base-'+kind+'-'+str(variant)+'-'+str(level);fallback='base-'+kind+'-'+str(level);physical[key]=dict(old['physical'][fallback]);shutil.copy2(base/(fallback+'.webp'),O/(key+'.webp'));files[key]={'bytes':(O/(key+'.webp')).stat().st_size,'sha256':hashlib.sha256((O/(key+'.webp')).read_bytes()).hexdigest()}
for index in range(16):
 name='airframes-'+str(index);data=source(name)
 if data:pack(name,data[1],data[0])
 else:
  fallback='airframes-'+str(min(index,10));physical[name]=dict(old['physical'][fallback]);shutil.copy2(base/(fallback+'.webp'),O/(name+'.webp'));files[name]={'bytes':(O/(name+'.webp')).stat().st_size,'sha256':hashlib.sha256((O/(name+'.webp')).read_bytes()).hexdigest()}
for index in range(9,18):
 name='guns-'+str(index);data=source(name)
 if data:pack(name,data[1],data[0])
 else:
  fallback='guns-'+str(index%9);physical[name]=dict(old['physical'][fallback]);shutil.copy2(base/(fallback+'.webp'),O/(name+'.webp'));files[name]={'bytes':(O/(name+'.webp')).stat().st_size,'sha256':hashlib.sha256((O/(name+'.webp')).read_bytes()).hexdigest()}
for batch_name,key,fallback in [('missiles-v10','missile-models','missile-models'),('counter-advanced','counter-advanced','counter-systems')]:
 data=source(batch_name)
 if data:pack(key,data[1],data[0])
 else:
  physical[key]=dict(old['physical'][fallback]);shutil.copy2(base/(fallback+'.webp'),O/(key+'.webp'));files[key]={'bytes':(O/(key+'.webp')).stat().st_size,'sha256':hashlib.sha256((O/(key+'.webp')).read_bytes()).hexdigest()}
m={'version':10,'provisional':bool(fallbacks),'fallbacks':fallbacks,'logical':logical,'physical':physical,'files':files,'sourcePixels':sum(v['cell']**2*v['count'] for v in physical.values()),'packedPixels':sum(v['width']*v['height'] for v in physical.values()),'sourceResampling':False,'webpQuality':97,'alphaLossless':True,'baseVariants':3}
(O/'manifest.json').write_text(json.dumps(m,indent=2)+'\n');print('V10_PACK_READY',len(physical),sum(v['count'] for v in physical.values()),'provisional',bool(fallbacks))
