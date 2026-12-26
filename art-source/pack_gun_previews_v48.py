                                                                              
from pathlib import Path
from PIL import Image
import json,hashlib
p=Path(__file__).resolve().parents[1]/'rendered-assets/research-previews-v48/manifest.json';m=json.loads(p.read_text())
for entry in m['entries'].values():
 src=p.parent/entry['file'];im=Image.open(src).convert('RGBA');dst=src.with_suffix('.webp');pixels=im.tobytes();im.save(dst,'WEBP',lossless=True,method=4,exact=True);assert Image.open(dst).convert('RGBA').tobytes()==pixels
 entry.update(file=dst.name,sha256=hashlib.sha256(dst.read_bytes()).hexdigest(),pixelSha256=hashlib.sha256(pixels).hexdigest())
m['source']='Native game portrait renderer; lossless WebP, same dimensions and RGBA as the PNG runtime composite';p.write_text(json.dumps(m,indent=2)+'\n')
