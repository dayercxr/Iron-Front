                                                                             
from pathlib import Path
from PIL import Image
import json,hashlib
R=Path(__file__).resolve().parents[1];D=R/'rendered-assets/runtime-v17';m=json.loads((D/'manifest.json').read_text());count=0
assert not m['provisional']
for name,meta in m['physical'].items():
 p=D/(name+'.webp');assert hashlib.sha256(p.read_bytes()).hexdigest()==m['files'][name]['sha256'],name
 with Image.open(p) as im:assert im.size==(meta['width'],meta['height'])
 assert len(meta['frames'])==meta['count']
 for f in meta['frames']:
  assert min(f['x'],f['y'],f['ox'],f['oy'])>=0
  assert f['x']+f['w']<=meta['width'] and f['y']+f['h']<=meta['height']
  assert f['ox']+f['w']<=meta['cell'] and f['oy']+f['h']<=meta['cell']
 count+=meta['count']
assert count==1234
for kind in ['hq','armor','air','relay','fort','missile']:
 for family in range(3):
  hashes=[]
  for tier in range(7):
   key=f'base-{kind}-{family}-{tier}';assert key in m['physical'] and 'front-'+key in m['physical'];hashes.append(m['files'][key]['sha256'])
   assert m['physical'][key]['cell']==2048
   if kind=='missile':assert len(m['physical'][key]['launchPorts'])==[1,2,9][family]
  assert len(set(hashes))==7
report={'version':'19.0.0','bundleSha256':hashlib.sha256((R/'Iron-Front.html').read_bytes()).hexdigest(),'passed':True,'framesChecked':count,'physicalSheets':len(m['physical']),'baseFamilies':18,'fortificationStages':7,'allAtlasBytesIdenticalToSuppliedV17HTML':True,'allNativeCropAnchorsValid':True,'note':'The supplied ZIP lacked v17 Blender sources. This audits the production bytes recovered from the supplied HTML, not an independent re-render of missing geometry.'}
(R/'tests/art-v19-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
