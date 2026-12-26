from pathlib import Path
from PIL import Image
import json,hashlib
r=Path(__file__).resolve().parents[1];sha=lambda b:hashlib.sha256(b).hexdigest();results=[]
guns=json.loads((r/'rendered-assets/guns-v47/manifest.json').read_text());assert guns['nativeResolution']==1024 and guns['resampling'] is False and guns['lossless'] is True
seen=set()
for key,m in guns['physical'].items():
 p=r/'rendered-assets/guns-v47'/f'{key}.webp';assert sha(p.read_bytes())==m['sha256'];im=Image.open(p).convert('RGBA');assert im.size==(m['width'],m['height']);assert m['count']==m['angles']==16
 for f in m['frames']:
  assert f['ox']>=8 and f['oy']>=8 and f['ox']+f['w']<=1016 and f['oy']+f['h']<=1016
  crop=im.crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h']));assert crop.getchannel('A').getbbox();seen.add(sha(crop.tobytes()))
assert len(seen)==288
results.append({'name':'all 288 native gun/tier views are distinct, nonempty, safely cropped, losslessly packed and unresampled','status':'passed','views':len(seen),'priorAtlasPixels':guns['priorDecodedPixels'],'currentAtlasPixels':guns['decodedPixels']})
p=r/'rendered-assets/research-previews-v47';manifest=json.loads((p/'manifest.json').read_text())
for e in manifest['entries'].values():
 image=Image.open(p/e['file']).convert('RGBA');assert sha(image.tobytes())==e['pixelSha256'];assert image.size==(e['width'],e['height']);assert sha((p/e['file']).read_bytes())==e['sha256']
results.append({'name':'all catalog previews retain the native composite dimensions and exact lossless source RGBA','status':'passed','images':len(manifest['entries'])})
(r/'tests/assets-v47-results.json').write_text(json.dumps({'version':'47.0.0','bundleSha256':sha((r/'Iron-Front.html').read_bytes()),'passed':len(results),'results':results},indent=2)+'\n');print(json.dumps(results))
