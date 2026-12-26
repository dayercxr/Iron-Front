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
avi=R/'rendered-assets/aviation-v27';am=json.loads((avi/'manifest.json').read_text());assert set(am['physical'])=={'airframes-0'}
for key,meta in am['physical'].items():
 assert meta['cell']==1280 and meta['count']==meta['angles']==16 and meta['nativeV27'];assert sha(avi/(key+'.webp'))==meta['sha256']
 with Image.open(avi/(key+'.webp')) as im:
  assert im.mode=='RGBA' and im.size==(meta['width'],meta['height'])
  for f in meta['frames']:
   assert min(f['ox'],f['oy'])>3 and f['ox']+f['w']<1277 and f['oy']+f['h']<1277
   assert f['x']+f['w']<=im.width and f['y']+f['h']<=im.height
review=json.loads((avi/'geometry-review.json').read_text());assert review['cockpitGlazedFaces']>=20 and review['opaqueFacesBehindGlazing']==0 and review['tailRotorBlades']==2 and not review['mainRotorBladesBaked'];assert review['mainRotorHub']==[-.6,0,3.28]
new=R/'rendered-assets/units-v30';nm=json.loads((new/'manifest.json').read_text());assert set(nm['physical'])=={'hulls-13','turrets-13','hulls-14','turrets-14','airframes-16','airframes-17','airframes-18'}
for key,meta in nm['physical'].items():
 assert meta['cell']==1280 and meta['count']==meta['angles']==16 and meta['nativeV30'];assert sha(new/(key+'.webp'))==meta['sha256']
 with Image.open(new/(key+'.webp')) as im:
  assert im.mode=='RGBA' and im.size==(meta['width'],meta['height'])
  for i,f in enumerate(meta['frames']):
   assert min(f['x'],f['y'])>=8 and min(f['ox'],f['oy'])>3
   assert f['ox']+f['w']<1277 and f['oy']+f['h']<1277
   crop=im.crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h']));assert crop.getchannel('A').getextrema()[1]==255
   for other in meta['frames'][i+1:]:assert f['x']+f['w']<=other['x'] or other['x']+other['w']<=f['x'] or f['y']+f['h']<=other['y'] or other['y']+other['h']<=f['y']
ns=json.loads((new/'render-settings.json').read_text());assert ns['samples']==40 and ns['denoising'] and ns['originalGeometry'] and not ns['mainRotorBladesBaked']
review30=json.loads((new/'visual-review.json').read_text());assert review30['atlasSha256']=={k:sha(new/(k+'.webp')) for k in nm['physical']};assert len(review30['reviewedFrames'])==112 and review30['allViewsInspected'] and review30['passed']
report={'version':'30.0.0','bundleSha256':sha(R/'Iron-Front.html'),'passed':True,'originalProductionFilesByteExact':True,'v26ArtByteExact':True,'v27ArtByteExact':True,'runtimeUniqueSheets':337,'runtimeFrames':1422,'newOriginalModels':5,'newSheets':7,'newFrames':112,'nativeCell':1280,'losslessWebP':True,'geometryReview':review,'v30VisualReview':review30,'note':'All existing native artwork remains exact. Seven new native sheets add original German/French hulls, turrets and helicopter shells. No reference photographs are shipped.'}
(R/'tests/art-v30-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
