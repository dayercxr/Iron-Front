from pathlib import Path
from PIL import Image
import json,hashlib
r=Path(__file__).resolve().parents[1];sha=lambda b:hashlib.sha256(b).hexdigest();results=[]
guns=json.loads((r/'rendered-assets/guns-v49/manifest.json').read_text());assert guns['nativeResolution']==1024 and guns['resampling'] is False and guns['lossless'] is True
seen=set()
for key,m in guns['physical'].items():
 p=r/'rendered-assets/guns-v49'/f'{key}.webp';assert sha(p.read_bytes())==m['sha256'];im=Image.open(p).convert('RGBA');assert im.size==(m['width'],m['height']);assert m['count']==m['angles']==16
 for f in m['frames']:
  assert f['ox']>=8 and f['oy']>=8 and f['ox']+f['w']<=1016 and f['oy']+f['h']<=1016
  crop=im.crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h']));assert crop.getchannel('A').getbbox();seen.add(sha(crop.tobytes()))
assert len(seen)==288
results.append({'name':'all conventional gun models, tiers and angles have distinct native 1024px frames with safe margins and lossless packing','status':'passed','views':288,'priorAtlasPixels':guns['priorDecodedPixels'],'currentAtlasPixels':guns['decodedPixels']})
p=r/'rendered-assets/research-previews-v49';m=json.loads((p/'manifest.json').read_text());assert m['version']==49;assert m['sourceGunManifestSha256']==sha((r/'rendered-assets/guns-v49/manifest.json').read_bytes());assert set(m['entries'])=={'gun:coyote','gun:argus','gun:vulcan'}
for e in m['entries'].values():
 im=Image.open(p/e['file']).convert('RGBA');assert im.size==(e['width'],e['height']);assert sha(im.tobytes())==e['pixelSha256'];assert sha((p/e['file']).read_bytes())==e['sha256']
results.append({'name':'all three affected research portraits have updated lossless native composites','status':'passed','images':3})
(r/'tests/assets-1.0.0-results.json').write_text(json.dumps({'version':'1.0.0','bundleSha256':sha((r/'Iron-Front.html').read_bytes()),'passed':len(results),'results':results},indent=2)+'\n');print(json.dumps(results))
