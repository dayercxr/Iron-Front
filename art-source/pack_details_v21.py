from pathlib import Path
from PIL import Image
import json,hashlib
R=Path(__file__).resolve().parents[1];D=R/'rendered-assets/details-v21';physical={};files={}
for group in range(3):
 for tier in [0,2,4,6]:
  key=f'detail-base-{group}-{tier}';im=Image.open(D/(key+'.png')).convert('RGBA');assert im.size==(2048,2048);alpha=im.getchannel('A');box=alpha.point(lambda x:255 if x>5 else 0).getbbox();assert box;box=(max(0,box[0]-3),max(0,box[1]-3),min(2048,box[2]+3),min(2048,box[3]+3));crop=im.crop(box);path=D/(key+'-crop.png');crop.save(path,optimize=True)
  w,h=crop.size;physical[key]={'width':w,'height':h,'cell':2048,'count':1,'teamTint':True,'frames':[{'x':0,'y':0,'w':w,'h':h,'ox':box[0],'oy':box[1]}]};files[key]={'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'bytes':path.stat().st_size}
(D/'manifest.json').write_text(json.dumps({'version':21,'nativeCell':2048,'samples':64,'physical':physical,'files':files,'placements':{'0':[[-1.75,-3.25],[1.75,-3.25]],'1':[[-3,-2.92],[3,-2.92]],'2':[[-1.23,-3.17],[1.23,-3.17]]}},indent=2)+'\n');print('Packed',len(physical),'original detail overlays')
