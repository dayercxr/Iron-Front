                                                                                  
                                                                                 
                                                                               
                                                                               
                                                                          
function restoreTankStencil(c,meta,model,part){
 if(part!=='turret'||model>10)return 0;const light=model===1,z=model<3?(light?2.14:2.59)+.355:2.94,x=model<3?-.8:-.30,half=model<3?.41:.24,high=model<3?.29:.21,rx=c.canvas.width/meta.width,ry=c.canvas.height/meta.height,k=meta.cell/17;let repaired=0;
 for(let index=0;index<meta.count;index++){
  const f=meta.frames[index],a=index*Math.PI*2/(meta.angles||16),theta=-Math.atan2(Math.sin(a)/Math.sqrt(.75),Math.cos(a)),co=Math.cos(theta),si=Math.sin(theta),project=(px,py)=>[(f.x-f.ox+meta.cell/2+(co*px-si*py)*k)*rx,(f.y-f.oy+meta.cell/2+(-(si*px+co*py)*Math.sqrt(.75)-z*.5)*k)*ry],quad=[[x-half,-.08],[x+half,-.08],[x+half,high],[x-half,high]].map(p=>project(...p)),inside=(px,py)=>{let sign=0;for(let j=0;j<4;j++){const a=quad[j],b=quad[(j+1)%4],cross=(b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]);if(Math.abs(cross)<.001)continue;const next=Math.sign(cross);if(sign&&next!==sign)return false;sign=next}return true};
  const left=Math.max(Math.floor(f.x*rx),Math.floor(Math.min(...quad.map(p=>p[0])))-12),top=Math.max(Math.floor(f.y*ry),Math.floor(Math.min(...quad.map(p=>p[1])))-12),right=Math.min(Math.ceil((f.x+f.w)*rx),Math.ceil(Math.max(...quad.map(p=>p[0])))+12),bottom=Math.min(Math.ceil((f.y+f.h)*ry),Math.ceil(Math.max(...quad.map(p=>p[1])))+12),w=right-left,h=bottom-top;if(w<2||h<2)continue;
  const data=c.getImageData(left,top,w,h),p=data.data,luma=i=>p[i]*.2126+p[i+1]*.7152+p[i+2]*.0722,values=[];for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const i=(yy*w+xx)*4;if(p[i+3]>220&&inside(left+xx+.5,top+yy+.5))values.push(luma(i))}if(values.length<6)continue;values.sort((a,b)=>a-b);const median=values[Math.floor(values.length*.5)],contrast=Math.max(6,17*rx),mask=new Uint8Array(w*h);
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const at=yy*w+xx,i=at*4;if(p[i+3]>220&&inside(left+xx+.5,top+yy+.5)&&luma(i)>median+contrast&&Math.max(p[i],p[i+1],p[i+2])-Math.min(p[i],p[i+1],p[i+2])<45)mask[at]=1}
  const expanded=mask.slice();for(let yy=1;yy<h-1;yy++)for(let xx=1;xx<w-1;xx++)if(mask[yy*w+xx])for(let dy=-Math.max(1,Math.ceil(3*ry));dy<=Math.max(1,Math.ceil(3*ry));dy++)for(let dx=-Math.max(1,Math.ceil(3*rx));dx<=Math.max(1,Math.ceil(3*rx));dx++){const xx2=xx+dx,yy2=yy+dy;if(xx2>=0&&yy2>=0&&xx2<w&&yy2<h&&inside(left+xx2+.5,top+yy2+.5))expanded[yy2*w+xx2]=1}
                                                                        
                                                                              
                                                                                
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++)if(mask[yy*w+xx])for(let dy=0;dy<=Math.max(1,Math.ceil(9*ry));dy++)for(let dx=0;dx<=Math.max(1,Math.ceil(9*rx));dx++){const sx=xx+dx,sy=yy+dy;if(sx>=w||sy>=h)continue;const j=(sy*w+sx)*4,light=luma(j);if(p[j+3]>220&&light<median-7&&light>median*.35&&p[j]>=p[j+1]*.95&&p[j+2]<p[j]*.98)expanded[sy*w+sx]=1}
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const at=yy*w+xx;if(!expanded[at])continue;const sums=[0,0,0];let weight=0;for(let radius=1;radius<=9&&!weight;radius++)for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const sx=xx+dx*radius,sy=yy+dy*radius;if(sx<0||sy<0||sx>=w||sy>=h)continue;const j=(sy*w+sx)*4;if(expanded[sy*w+sx]||p[j+3]<220||Math.abs(luma(j)-median)>18)continue;for(let ch=0;ch<3;ch++)sums[ch]+=p[j+ch];weight++}if(weight){const i=at*4;for(let ch=0;ch<3;ch++)p[i+ch]=Math.round(sums[ch]/weight);repaired++}}
  c.putImageData(data,left,top);
 }return repaired;
}
                                                                             
                                                                                 
const TANK_PREP={worker:null,pending:new Map(),next:1,failed:false,jobs:0,errors:0};
function tankPreparationSource(){return `const TANK_DETAIL_MESHES=new Map(),TANK_DETAIL_STATS={sheets:0,faces:0,repairedPixels:0};const document={createElement:()=>new OffscreenCanvas(1,1)};${restoreTankStencil.toString()}\n${tankDetailMesh.toString()}\n${enhanceTankSheet.toString()}\nonmessage=e=>{const j=e.data;try{const before={...TANK_DETAIL_STATS},out=enhanceTankSheet(j.key,j.image,j.meta,j.factor),image=out===j.image?out:out.transferToImageBitmap();if(out!==j.image)j.image.close();postMessage({id:j.id,image,stats:{sheets:TANK_DETAIL_STATS.sheets-before.sheets,faces:TANK_DETAIL_STATS.faces-before.faces,repairedPixels:TANK_DETAIL_STATS.repairedPixels-before.repairedPixels}},[image])}catch(error){postMessage({id:j.id,error:String(error)})}}`}
async function decodeTankFallback(job){
 const m=job.meta,options={resizeWidth:Math.ceil(m.width/job.factor),resizeHeight:Math.ceil(m.height/job.factor),resizeQuality:'high',premultiplyAlpha:'premultiply'};if(typeof window.createImageBitmap==='function'&&typeof fetch==='function')try{return await window.createImageBitmap(await(await fetch(ART_PACK[job.key])).blob(),options)}catch{}
 const source=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Could not restore '+job.key));im.src=ART_PACK[job.key]});if(job.factor===1)return source;const c=document.createElement('canvas');c.width=options.resizeWidth;c.height=options.resizeHeight;const t=c.getContext('2d');t.imageSmoothingQuality='high';t.drawImage(source,0,0,c.width,c.height);return c;
}
async function tankPreparationFallback(job){let source=job.image,decoded=false;try{if(!source?.width){source=await decodeTankFallback(job);decoded=true}const out=enhanceTankSheet(job.key,source,job.meta,job.factor);if(decoded&&out!==source)source.close?.();job.resolve(out)}catch(error){if(decoded)source?.close?.();job.reject(error)}}
function failTankPreparation(){TANK_PREP.failed=true;TANK_PREP.errors++;TANK_PREP.worker?.terminate();TANK_PREP.worker=null;const jobs=[...TANK_PREP.pending.values()];TANK_PREP.pending.clear();for(const job of jobs)tankPreparationFallback(job)}
function prepareTankTexture(key,image,meta,factor){
 if(!/^(hulls|turrets)-(\d+)$/.test(key)||Number(key.split('-')[1])>10||typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||typeof image.close!=='function'||TANK_PREP.failed)return Promise.resolve(enhanceTankSheet(key,image,meta,factor));
 if(!TANK_PREP.worker){try{const url=URL.createObjectURL(new Blob([tankPreparationSource()],{type:'text/javascript'})),worker=new Worker(url);URL.revokeObjectURL(url);TANK_PREP.worker=worker;worker.onmessage=e=>{const job=TANK_PREP.pending.get(e.data.id);if(!job){e.data.image?.close?.();return}if(e.data.error){failTankPreparation();return}TANK_PREP.pending.delete(e.data.id);for(const [k,v]of Object.entries(e.data.stats))TANK_DETAIL_STATS[k]=(TANK_DETAIL_STATS[k]||0)+v;TANK_PREP.jobs++;job.resolve(e.data.image)};worker.onerror=failTankPreparation}catch{TANK_PREP.failed=true;return Promise.resolve(enhanceTankSheet(key,image,meta,factor))}}
 return new Promise((resolve,reject)=>{const id=TANK_PREP.next++;TANK_PREP.pending.set(id,{key,image,meta,factor,resolve,reject});try{
                                                                             
                                                                               
                                                     
  TANK_PREP.worker.postMessage({id,key,image,meta,factor},[image]);
 }catch{failTankPreparation()}});
}
