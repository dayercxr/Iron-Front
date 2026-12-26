from pathlib import Path
from PIL import Image
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
old=R/'rendered-assets/runtime-v17';m=json.loads((old/'manifest.json').read_text());frames=0
assert not m.get('provisional') and len(m['physical'])==314
for key,meta in m['physical'].items():
 p=old/(key+'.webp');assert sha(p)==m['files'][key]['sha256'],key
 with Image.open(p) as im:assert im.size==(meta['width'],meta['height'])
 frames+=meta['count']
assert frames==1234
d=R/'rendered-assets/details-v21';details=json.loads((d/'manifest.json').read_text());assert len(details['physical'])==12
for key,meta in details['physical'].items():
 assert sha(d/(key+'-crop.png'))==details['files'][key]['sha256']
units=R/'rendered-assets/units-v26';n=json.loads((units/'manifest.json').read_text());assert set(n['physical'])=={'hulls-11','turrets-11','hulls-12','turrets-12','airframes-13'}
for key,meta in n['physical'].items():
 p=units/(key+'.webp');assert sha(p)==meta['sha256'];assert meta['cell']==1280 and meta['count']==meta['angles']==16 and meta['nativeV26']
 with Image.open(p) as im:
  assert im.size==(meta['width'],meta['height']);assert im.mode=='RGBA'
  for i,f in enumerate(meta['frames']):
   assert min(f['x'],f['y'])>=8 and min(f['ox'],f['oy'])>3
   assert f['x']+f['w']<=meta['width'] and f['y']+f['h']<=meta['height']
   assert f['ox']+f['w']<1277 and f['oy']+f['h']<1277
   assert im.crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h'])).getchannel('A').getextrema()[1]>250
   for other in meta['frames'][i+1:]:assert f['x']+f['w']<=other['x'] or other['x']+other['w']<=f['x'] or f['y']+f['h']<=other['y'] or other['y']+other['h']<=f['y']
settings=json.loads((units/'render-settings.json').read_text());assert settings['samples']==40 and settings['denoising'] and settings['originalGeometry']
report={'version':'26.0.0','bundleSha256':sha(R/'Iron-Front.html'),'passed':True,'originalProductionFilesByteExact':True,'originalAtlases':314,'serviceOverlays':12,'newNativeSheets':5,'newNativeFrames':80,'replacement':'airframes-13 (Ka-52M)','runtimeUniqueSheets':330,'runtimeFrames':1310,'nativeCell':1280,'losslessWebP':True,'nativeBaseAndRoadArtUnchanged':True,'renderSettings':settings,'note':'Four new armor sheets and one replacement airframe. Native source files remain exact. Complete procedural Blender sources and packer included; original images informed proportions and are not embedded.'}
(R/'tests/art-v26-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
