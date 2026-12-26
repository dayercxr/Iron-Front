                                                                             
from pathlib import Path
from PIL import Image
import json,hashlib,math
root=Path(__file__).resolve().parents[1];out=root/'rendered-assets/defenses-v46';physical={};proof=[]
for key,models in [('counter-systems',range(3)),('counter-advanced',range(3,6))]:
 frames=[];images=[];x=y=8;row=0;maxx=0
 for i in models:
  for j in range(8):
   im=Image.open(out/f'counter-{i}-{j}.png').convert('RGBA');assert im.size==(1024,1024)
   bb=im.getchannel('A').getbbox();assert bb and min(bb[0],bb[1],1024-bb[2],1024-bb[3])>=8,(i,j,bb)
   a,b,c,d=bb;crop=im.crop(bb);w,h=crop.size
   if x+w+8>2048:x=8;y+=row+16;row=0
   frames.append(dict(x=x,y=y,w=w,h=h,ox=a,oy=b));images.append(crop);maxx=max(maxx,x+w+8);x+=w+16;row=max(row,h)
   proof.append({'model':i,'angle':j,'bounds':bb})
 atlas=Image.new('RGBA',(maxx,y+row+8))
 for f,im in zip(frames,images):atlas.paste(im,(f['x'],f['y']))
 path=out/(key+'.webp');atlas.save(path,'WEBP',lossless=True,method=6,exact=True)
 decoded=Image.open(path).convert('RGBA');assert decoded.tobytes()==atlas.tobytes()
 physical[key]={'cell':1024,'cols':1,'count':24,'angles':8,'units':9,'width':atlas.width,'height':atlas.height,'frames':frames,'teamTint':True,'sourceOwner':1,'nativeV46':True,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
old=json.loads((root/'rendered-assets/runtime-v17/manifest.json').read_text())['physical']
manifest={'version':46,'physical':physical,'nativeResolution':1024,'resampling':False,'lossless':True,'frameBounds':proof,'priorDecodedPixels':sum(old[k]['width']*old[k]['height'] for k in physical),'decodedPixels':sum(m['width']*m['height'] for m in physical.values())}
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n');print(json.dumps({k:manifest[k] for k in ['priorDecodedPixels','decodedPixels']}))
