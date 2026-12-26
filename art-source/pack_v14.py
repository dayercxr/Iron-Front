                                                                                                 
from pathlib import Path
from PIL import Image
import json,hashlib,shutil
helper=Path(__file__).with_name('pack_v8.py');exec(compile(helper.read_text().split('\nfor key,count in')[0],str(helper),'exec'))
D=R/'rendered-assets/v14-source';O=R/'rendered-assets/runtime-v14';O.mkdir(exist_ok=True);base=R/'rendered-assets/runtime-v13';base=base if (base/'manifest.json').exists() else O;old=json.loads((base/'manifest.json').read_text())
replace=lambda k:k.startswith(('base-','front-base-','guns-','counter-'))
physical={k:v for k,v in old['physical'].items() if not replace(k)};files={k:old['files'][k] for k in physical};logical=dict(old['logical']);clearance=[]
for key in physical:
 if base!=O:shutil.copy2(base/(key+'.webp'),O/(key+'.webp'))
logical['ground-sites']={**logical['ground-sites'],'cell':1536,'count':72};logical['air-sites']={**logical['air-sites'],'cell':1536,'count':18};logical['missile-forts']={**logical['missile-forts'],'cell':1536,'count':18}
logical['guns']={**logical['guns'],'cell':1024};logical['counter-systems']={**logical['counter-systems'],'cell':1024}
for kind in ['hq','armor','relay','fort','air','missile']:
 for variant in range(3):
  name='base-'+kind+'-'+str(variant);m,frames=read(name);assert len(frames)==7
  for lv,frame in enumerate(frames):pack(name+'-'+str(lv),[frame],{**m,'angles':1})
  m,frames=read(name+'-front');assert len(frames)==7
  for lv,frame in enumerate(frames):
   key='front-'+name+'-'+str(lv)
   if frame.getchannel('A').getbbox():pack(key,[frame],{**m,'angles':1});physical[key]['teamTint']=True
   else:
    empty=Image.new('RGBA',(4,4));p=O/(key+'.webp');empty.save(p,'WEBP',lossless=True,exact=True);physical[key]={'cell':1536,'cols':1,'count':1,'angles':1,'width':4,'height':4,'frames':[{'x':0,'y':0,'w':4,'h':4,'ox':0,'oy':0}],'teamTint':False,'sourceOwner':1};files[key]={'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
  clearance+=json.loads((D/(name+'-clearance.json')).read_text())
for i in range(18):
 name='guns-'+str(i);m,frames=read(name);assert m['cell']==1024;pack(name,frames,m)
for name in ['counter-systems','counter-advanced']:
 m,frames=read(name);assert m['cell']==1024;pack(name,frames,m)
source=sum(v['count']*v['cell']**2 for v in physical.values());packed=sum(v['width']*v['height'] for v in physical.values())
manifest={'version':14,'provisional':False,'fallbacks':[],'logical':logical,'physical':physical,'files':files,'sourcePixels':source,'packedPixels':packed,'sourceResampling':False,'webpQuality':97,'alphaLossless':True,'fortificationTiers':7,'nativeBaseCell':1536,'nativeHardwareCell':1024,'cyclesSamples':64,'clearance':clearance,'provenance':'Original Blender geometry; reserved perimeter corridor, architecture footprint fit, shared beauty / foreground shadow geometry. New Tier VI acquisition arrays and command crowns; enhanced weapon servos, hydraulics, thermal exchangers and directors.'}
(O/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n');print('V14_PACK_READY',len(physical),'sheets',flush=True)
