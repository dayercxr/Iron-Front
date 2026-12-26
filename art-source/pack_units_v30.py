                                                                       
from pathlib import Path
from PIL import Image
import json,hashlib
OUT=Path(__file__).resolve().parents[1]/'rendered-assets/units-v30'
manifest={'version':30,'physical':{}}
for key in ['hulls-13','turrets-13','hulls-14','turrets-14','airframes-16','airframes-17','airframes-18']:
 frames=[];images=[];x=y=rowh=8;maxx=0
 for i in range(16):
  im=Image.open(OUT/f'{key}-{i:02}.png').convert('RGBA');bounds=im.getchannel('A').getbbox();assert bounds and min(bounds[:2])>3 and max(bounds[2:])<1277,(key,i,bounds)
  a,b,c,d=bounds;crop=im.crop(bounds);w,h=crop.size
  if x+w+8>3072:x=8;y+=rowh+16;rowh=0
  frames.append({'x':x,'y':y,'w':w,'h':h,'ox':a,'oy':b});images.append(crop);maxx=max(maxx,x+w+8);x+=w+16;rowh=max(rowh,h)
 atlas=Image.new('RGBA',(maxx,y+rowh+8))
 for f,im in zip(frames,images):atlas.paste(im,(f['x'],f['y']))
 path=OUT/f'{key}.webp';atlas.save(path,'WEBP',lossless=True,method=6)
 manifest['physical'][key]={'cell':1280,'cols':1,'count':16,'angles':16,'units':17,'width':atlas.width,'height':atlas.height,'frames':frames,'teamTint':True,'sourceOwner':1,'nativeV30':True,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n');print('PACKED',len(manifest['physical']),'native sheets')
