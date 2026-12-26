from pathlib import Path
from PIL import Image
import hashlib,json,math
R=Path(__file__).resolve().parents[1];D=R/'rendered-assets/runtime-v17';m=json.loads((D/'manifest.json').read_text());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();frames=0
assert not m['provisional']
for key,meta in m['physical'].items():
 p=D/(key+'.webp');assert sha(p)==m['files'][key]['sha256'],key
 with Image.open(p) as im:assert im.size==(meta['width'],meta['height'])
 assert len(meta['frames'])==meta['count'];frames+=meta['count']
 for f in meta['frames']:
  assert min(f['x'],f['y'],f['ox'],f['oy'])>=0
  assert f['x']+f['w']<=meta['width'] and f['y']+f['h']<=meta['height']
  assert f['ox']+f['w']<=meta['cell'] and f['oy']+f['h']<=meta['cell']
assert frames==1234 and len(m['physical'])==314
for kind in ['hq','armor','air','relay','fort','missile']:
 for family in range(3):
  keys=[f'base-{kind}-{family}-{level}' for level in range(7)]
  assert len({m['files'][k]['sha256'] for k in keys})==7
  assert all(m['physical'][k]['cell']==2048 and 'front-'+k in m['physical'] for k in keys)
d=R/'rendered-assets/details-v21';details=json.loads((d/'manifest.json').read_text());assert not details.get('provisional') and len(details['physical'])==12
for key,meta in details['physical'].items():
 p=d/(key+'-crop.png');assert sha(p)==details['files'][key]['sha256'];assert meta['cell']==2048
 with Image.open(p) as im:
  assert im.mode=='RGBA' and im.size==(meta['width'],meta['height']);assert im.getchannel('A').getextrema()[1]>240
 f=meta['frames'][0];assert f['ox']+f['w']<=2048 and f['oy']+f['h']<=2048
report={'version':'22.0.0','bundleSha256':sha(R/'Iron-Front.html'),'passed':True,'originalFrames':frames,'originalAtlases':314,'originalAtlasBytesUnchanged':True,'newOverlays':12,'newCellResolution':2048,'newCyclesSamples':64,'totalFrames':1246,'baseFamilies':18,'originalDistinctStagesPerFamily':7,'note':'Original production geometry was missing from supplied source. Original native atlases remain exact; the 12 new service/telemetry overlays have original reproducible Blender geometry in art-source/render_details_v21.py.'}
(R/'tests/art-v22-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
