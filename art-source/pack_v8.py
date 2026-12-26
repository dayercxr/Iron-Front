                                                                                  
                                                                            
   
from pathlib import Path
from PIL import Image
import json,math,hashlib,sys
R=Path(__file__).resolve().parents[1];D=R/'rendered-assets/v8-source';O=R/'rendered-assets/runtime-v8';O.mkdir(exist_ok=True)
logical={k:{'cell':cell,'count':count,'cols':8,'angles':angles} for k,cell,count,angles in [('hulls',1024,112,16),('turrets',1024,112,16),('airframes',1024,112,16),('guns',768,144,16),('ground-sites',1536,48,1),('air-sites',1280,12,1),('missile-forts',1536,12,1),('props',1024,14,1),('missile-models',1024,4,1),('counter-systems',768,24,8)]}
physical={};files={};total_source=0;total_packed=0;fallbacks=[];preview='--preview' in sys.argv

def pack(name,frames,meta):
 global total_source,total_packed
 pad=8;items=[]
 for i,frame in enumerate(frames):
  bbox=frame.getchannel('A').getbbox();assert bbox,(name,i,'empty frame')
  assert min(bbox[0],bbox[1],frame.width-bbox[2],frame.height-bbox[3])>=4,(name,i,'touching frame edge',bbox)
  x0,y0,x1,y1=bbox;items.append({'index':i,'image':frame.crop(bbox),'ox':x0,'oy':y0,'w':x1-x0,'h':y1-y0})
 area=sum((x['w']+2*pad)*(x['h']+2*pad) for x in items);target=min(4096,max(max(x['w']+2*pad for x in items),math.ceil(math.sqrt(area)*1.05/64)*64))
 x=y=row=0;rects={}
 for item in sorted(items,key=lambda q:-q['h']):
  w,h=item['w']+pad*2,item['h']+pad*2
  if x+w>target:x=0;y+=row;row=0
  rects[item['index']]={k:item[k] for k in ['w','h','ox','oy']};rects[item['index']].update(x=x+pad,y=y+pad);x+=w;row=max(row,h)
 width=math.ceil(max(v['x']+v['w']+pad for v in rects.values())/4)*4;height=math.ceil((y+row)/4)*4
 sheet=Image.new('RGBA',(width,height))
 for item in items:rect=rects[item['index']];sheet.paste(item['image'],(rect['x'],rect['y']))
 out=O/(name+'.webp');sheet.save(out,'WEBP',quality=90 if preview else 97,method=0 if preview else 4,exact=True,alpha_quality=100)
 decoded=Image.open(out).convert('RGBA');assert decoded.getchannel('A').tobytes()==sheet.getchannel('A').tobytes()
 physical[name]={**meta,'cols':1,'count':len(frames),'width':width,'height':height,'frames':[rects[i] for i in range(len(frames))],'teamTint':name.startswith(('hulls','turrets','airframes','guns','counter','base'))}
 physical[name]['sourceOwner']=1;files[name]={'bytes':out.stat().st_size,'sha256':hashlib.sha256(out.read_bytes()).hexdigest()};total_source+=len(frames)*meta['cell']**2;total_packed+=width*height
 print('PACKED',name,width,height,out.stat().st_size,flush=True)

def read(name):
 if preview and not ((D/(name+'.png')).exists() and (D/(name+'.json')).exists()):
  fallbacks.append(name);key=name;indices=None
  if name.startswith(('hulls-','turrets-','airframes-','guns-')):
   key,model=name.rsplit('-',1);indices=list(range(int(model)*16,(int(model)+1)*16))
  elif name.startswith('base-'):
   _,kind,owner=name.split('-');key='air-sites' if kind=='air' else 'missile-forts' if kind=='missile' else 'ground-sites';start=4 if kind in ['air','missile'] else 16+['hq','armor','relay','fort'].index(kind)*4;indices=list(range(start,start+4))
  folder=R/'rendered-assets/hd';m=json.loads((folder/(key+'.json')).read_text());im=Image.open(folder/(key+'.webp')).convert('RGBA');cell=m['cell'];indices=indices or list(range(m['count']));return {**m,'count':len(indices)},[im.crop((i%m['cols']*cell,i//m['cols']*cell,(i%m['cols']+1)*cell,(i//m['cols']+1)*cell)) for i in indices]
 m=json.loads((D/(name+'.json')).read_text());im=Image.open(D/(name+'.png')).convert('RGBA');cell=m['cell'];return m,[im.crop((i%m['cols']*cell,i//m['cols']*cell,(i%m['cols']+1)*cell,(i//m['cols']+1)*cell)) for i in range(m['count'])]
for key,count in [('hulls',7),('turrets',7),('airframes',7),('guns',9)]:
 for i in range(count):
  name=key+'-'+str(i);m,frames=read(name);pack(name,frames,m)
for owner in [1]:
 for kind in ['hq','armor','relay','fort','air','missile']:
  name='base-'+kind+'-'+str(owner);m,frames=read(name)
  for level,frame in enumerate(frames):pack('base-'+kind+'-'+str(level),[frame],{**m,'angles':1})
for name in ['props','missile-models','counter-systems']:
 m,frames=read(name);pack(name,frames,m)
manifest={'version':8,'provisional':bool(fallbacks),'fallbacks':fallbacks,'logical':logical,'physical':physical,'files':files,'sourcePixels':total_source,'packedPixels':total_packed,'sourceResampling':False,'webpQuality':97,'alphaLossless':True}
(O/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n');print('V8_PACK_READY',len(physical),'sheets; transparent area removed',round(100*(1-total_packed/total_source),1),'%',flush=True)
