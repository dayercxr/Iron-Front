                                                                                      
from pathlib import Path
from PIL import Image
import json,hashlib
root=Path(__file__).resolve().parents[1];out=root/'rendered-assets/guns-v47';physical={};proof=[]
for n in range(18):
 frames=[];images=[];x=y=8;row=0;maxx=0
 for j in range(16):
  im=Image.open(out/f'guns-{n}-{j:02}.png').convert('RGBA');assert im.size==(1024,1024)
  bb=im.getchannel('A').getbbox();assert bb and min(bb[0],bb[1],1024-bb[2],1024-bb[3])>=8,(n,j,bb)
  a,b,c,d=bb;crop=im.crop(bb);w,h=crop.size
  if x+w+8>2048:x=8;y+=row+16;row=0
  frames.append(dict(x=x,y=y,w=w,h=h,ox=a,oy=b));images.append(crop);maxx=max(maxx,x+w+8);x+=w+16;row=max(row,h)
  proof.append({'sheet':n,'angle':j,'bounds':bb})
 atlas=Image.new('RGBA',(maxx,y+row+8))
 for f,im in zip(frames,images):atlas.paste(im,(f['x'],f['y']))
 path=out/f'guns-{n}.webp';atlas.save(path,'WEBP',lossless=True,method=4,exact=True);assert Image.open(path).convert('RGBA').tobytes()==atlas.tobytes()
 physical[f'guns-{n}']={'cell':1024,'cols':1,'count':16,'angles':16,'units':10,'width':atlas.width,'height':atlas.height,'frames':frames,'teamTint':True,'sourceOwner':1,'nativeV47':True,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
old=json.loads((root/'rendered-assets/runtime-v17/manifest.json').read_text())['physical']
m={'version':47,'physical':physical,'nativeResolution':1024,'resampling':False,'lossless':True,'frameBounds':proof,'priorDecodedPixels':sum(old[k]['width']*old[k]['height'] for k in physical),'decodedPixels':sum(v['width']*v['height'] for v in physical.values())};(out/'manifest.json').write_text(json.dumps(m,indent=2)+'\n');print('PACKED',len(physical),'gun sheets',m['priorDecodedPixels'],m['decodedPixels'])
