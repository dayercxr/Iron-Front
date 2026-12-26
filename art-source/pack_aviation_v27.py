from pathlib import Path
from PIL import Image
import hashlib,json
out=Path(__file__).resolve().parents[1]/'rendered-assets/aviation-v27';key='airframes-0';frames=[];images=[];x=y=row=8;maxx=0
for i in range(16):
 im=Image.open(out/f'{key}-{i:02}.png').convert('RGBA');a,b,c,d=im.getchannel('A').getbbox();assert min(a,b)>3 and max(c,d)<1277
 crop=im.crop((a,b,c,d));w,h=crop.size
 if x+w+8>3072:x=8;y+=row+16;row=0
 frames.append({'x':x,'y':y,'w':w,'h':h,'ox':a,'oy':b});images.append(crop);maxx=max(maxx,x+w+8);x+=w+16;row=max(row,h)
atlas=Image.new('RGBA',(maxx,y+row+8))
for f,im in zip(frames,images):atlas.paste(im,(f['x'],f['y']))
p=out/(key+'.webp');atlas.save(p,'WEBP',lossless=True,method=6)
meta={'cell':1280,'cols':1,'count':16,'angles':16,'units':17,'width':atlas.width,'height':atlas.height,'frames':frames,'teamTint':True,'sourceOwner':1,'nativeV27':True,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
(out/'manifest.json').write_text(json.dumps({'version':27,'physical':{key:meta}},indent=2)+'\n');print('PACKED',key,atlas.size)
