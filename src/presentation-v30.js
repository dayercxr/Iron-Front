                                                                                     
                                                                             
                                                                                 
function stableViewDensity(required,native){return Math.min(native,Math.max(1,1.5**Math.ceil(Math.log(Math.max(1,required))/Math.log(1.5))))}
const VIEW_BLEND={surface:null,side:0,draws:0};
function orientedSprite(c,key,base,a,x,y,w,pivotY=0,owner=0){
 const physical=artCell(key,base),m=ART_META[physical.key],angles=m?.angles||16;if(!ART[physical.key]){requestAtlas(physical.key).catch(()=>{});return}
 const heading=a/(Math.PI*2)*angles,lo=Math.floor(heading),fraction=heading-lo,u=clamp((fraction-.20)/.60,0,1),mix=u*u*(3-2*u),unit=['hulls','turrets','airframes'].includes(key),plan=unit?unitViewPlan(c,key,base,a,angles):mix===0?[{index:lo,weight:1}]:mix===1?[{index:lo+1,weight:1}]:[{index:lo,weight:1-mix},{index:lo+1,weight:mix}];
                                                                            
                                                                         
                                                                       
 const tankUnit=(key==='hulls'||key==='turrets')&&!!(c.unitViewToken||c.unitViewOverride),tm=tankUnit?c.getTransform():null,pp=tm?tm.a*tm.a+tm.b*tm.b:0,qq=tm?tm.c*tm.c+tm.d*tm.d:0,rr=tm?tm.a*tm.c+tm.b*tm.d:0,filterPixels=tankUnit?w*Math.sqrt((pp+qq+Math.hypot(pp-qq,2*rr))/2)*Math.sqrt(13/12):0;
                                                                              
                                                                                       
 if(tankUnit)pivotY=(TANK_VIEW_PIVOTS[physical.key]??pivotY*112/w)*w/112;
 const paint=(target,index,alpha)=>{const residual=a-index*Math.PI*2/angles,co=Math.cos(residual),si=Math.sin(residual),oldDemand=target.unitFilterPixels;target.save();if(tankUnit)target.unitFilterPixels=filterPixels;try{target.globalAlpha=alpha;if(tankUnit){target.transform(co,si*Math.sqrt(.75),-si/Math.sqrt(.75),co,si*pivotY/Math.sqrt(.75),pivotY*(1-co));sprite(target,key,base+((index%angles)+angles)%angles,0,0,w,w,owner)}else{target.translate(0,pivotY);target.transform(co,si*Math.sqrt(.75),-si/Math.sqrt(.75),co,0,0);sprite(target,key,base+((index%angles)+angles)%angles,0,-pivotY,w,w,owner)}}finally{target.restore();target.unitFilterPixels=oldDemand}};
 if((key==='hulls'||key==='turrets')&&(c.unitViewToken||c.unitViewOverride)&&(plan.length>1||c.globalAlpha<1)){
                                                                           
                                                                           
                                                    
  const tr=c.getTransform(),boxes=plan.map(f=>orientedViewBounds(key,base,a,w,pivotY,angles,f.index,0,1)),points=[];
  for(const box of boxes)for(const bx of [box.left,box.left+box.width])for(const by of [box.top,box.top+box.height])points.push({x:tr.a*(x+bx)+tr.c*(y+by)+tr.e,y:tr.b*(x+bx)+tr.d*(y+by)+tr.f});
  const left=Math.max(0,Math.floor((Math.min(...points.map(p=>p.x))-2)/8)*8),top=Math.max(0,Math.floor((Math.min(...points.map(p=>p.y))-2)/8)*8),right=Math.min(c.canvas.width,Math.ceil(Math.max(...points.map(p=>p.x))+2)),bottom=Math.min(c.canvas.height,Math.ceil(Math.max(...points.map(p=>p.y))+2));if(right<=left||bottom<=top)return;
                                                                            
                                                                             
                                                                              
  const width=Math.ceil((right-left)/64)*64,height=Math.ceil((bottom-top)/64)*64,keys=VIEW_BLEND.screenScratch||(VIEW_BLEND.screenScratch=new Map()),name=width+':'+height;let code=keys.get(name);if(!code)code={screenLayer:'scratch:'+name,frame:{screenFrame:'scratch:'+name}};keys.delete(name);keys.set(name,code);while(keys.size>64)keys.delete(keys.keys().next().value);
  const frame=cachedOrientedView(code.frame,width,()=>{},height);let off=frame;
  if(plan.length>1){
                                                                         
                                                                            
   const pool=RENDER_SURFACES,area=frame.width*frame.height;pool.views.delete(code.frame);pool.viewPixels-=area;
   try{off=cachedOrientedView(code,width,()=>{},height)}finally{pool.views.set(code.frame,frame);pool.viewPixels+=area}
   for(const [entry,image] of pool.views){if(pool.viewPixels<=pool.viewBudget)break;if(image===frame||image===off)continue;pool.views.delete(entry);pool.viewPixels-=image.width*image.height;image.width=image.height=1}
  }
  const t=off.getContext('2d'),g=frame.getContext('2d');t.setTransform(1,0,0,1,0,0);t.globalAlpha=1;t.globalCompositeOperation='source-over';t.clearRect(0,0,width,height);t.imageSmoothingEnabled=false;
  for(let i=0;i<plan.length;i++){
   g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,width,height);g.imageSmoothingEnabled=c.imageSmoothingEnabled;g.imageSmoothingQuality=c.imageSmoothingQuality;g.unitRasterScale=c.unitRasterScale;
   g.setTransform(tr.a,tr.b,tr.c,tr.d,tr.e-left,tr.f-top);g.translate(x,y);paint(g,plan[i].index,1);
                                                                           
                                                                            
   if(plan.length>1){t.globalCompositeOperation=i?'lighter':'source-over';t.globalAlpha=plan[i].weight;t.drawImage(frame,0,0)}
  }t.globalAlpha=1;t.globalCompositeOperation='source-over';
  c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.drawImage(off,left,top);c.restore();VIEW_BLEND.surface=off;VIEW_BLEND.side=Math.max(width,height);VIEW_BLEND.draws++;return;
 }
 if(plan.length===1){c.save();c.translate(x,y);paint(c,plan[0].index,c.globalAlpha);c.restore();return}
 const tr=c.getTransform(),native=m.cell/w,required=Math.min(native,Math.max(Math.hypot(tr.a,tr.b),Math.hypot(tr.c,tr.d))),density=stableViewDensity(required,native);
 const boxes=plan.map(f=>orientedViewBounds(key,base,a,w,pivotY,angles,f.index,0,density)),left=Math.min(...boxes.map(b=>b.left)),top=Math.min(...boxes.map(b=>b.top)),box={left,top,width:Math.ceil((Math.max(...boxes.map(b=>b.left+b.width))-left)/16)*16,height:Math.ceil((Math.max(...boxes.map(b=>b.top+b.height))-top)/16)*16};
 const code=[key,base,renderAngleKey(a),viewPlanKey(plan),w,pivotY,owner,armyTint(owner),RASTER_STATE.get(physical.key)?.revision||0,density,box.left,box.top,box.width,box.height].join(':'),off=cachedOrientedView(code,box.width,t=>{t.imageSmoothingEnabled=true;t.imageSmoothingQuality='high';t.setTransform(density,0,0,density,-box.left,-box.top);t.unitRasterScale=required/density;
                                                                         
                                                                               
  for(let i=0;i<plan.length;i++){t.globalCompositeOperation=i?'lighter':'source-over';paint(t,plan[i].index,plan[i].weight)}t.globalCompositeOperation='source-over';t.globalAlpha=1;
 },box.height);VIEW_BLEND.surface=off;VIEW_BLEND.side=Math.max(box.width,box.height);c.drawImage(off,0,0,box.width,box.height,x+box.left/density,y+box.top/density,box.width/density,box.height/density);VIEW_BLEND.draws++;

}
function orientedAircraftShadow(c,v,a,x,y,w,alpha){
                                                                              
 const plan=unitViewPlan(c,'airframes',v.art*16,a,16),off=cachedAircraftShade(v,a,plan);if(!off)return;c.save();c.globalAlpha*=alpha;c.drawImage(off,x-w/.85/2,y-w/.85/2,w/.85,w/.85);c.restore();
}
function zoomCamera(factor,x,y){
 if(!Number.isFinite(factor)||factor<=0||!Number.isFinite(x+y))return;const rect=battlefieldRect(),fit=Math.min(rect.width/WORLD.w,rect.height/WORLD.h),s=fit*camera.zoom;clampCamera(rect,s);const tx=(rect.width-WORLD.w*s)/2+camera.panX,ty=(rect.height-WORLD.h*s)/2+camera.panY,wx=(x-tx)/s,wy=(y-ty)/s;
 const zoom=clamp((camera.focus?.kind==='zoom'?camera.focus.zoom:camera.zoom)*factor,1,3),next=fit*zoom;camera.focus={kind:'zoom',zoom,panX:x-wx*next-(rect.width-WORLD.w*next)/2,panY:y-wy*next-(rect.height-WORLD.h*next)/2,anchor:{x,y,wx,wy}};
}
function fitCamera(){camera.focus={kind:'fit',zoom:1,panX:0,panY:0};camera.drag=null}
function updateInterfaceMotion(dt){
 const f=camera.focus;if(!f||home)return;const k=1-Math.exp(-Math.max(0,dt)*(f.kind==='zoom'?18:9));camera.zoom+=(f.zoom-camera.zoom)*k;if(Math.abs(camera.zoom-f.zoom)<.00002)camera.zoom=f.zoom;
 if(f.kind==='zoom'){const r=battlefieldRect(),s=Math.min(r.width/WORLD.w,r.height/WORLD.h)*camera.zoom,a=f.anchor;camera.panX=a.x-a.wx*s-(r.width-WORLD.w*s)/2;camera.panY=a.y-a.wy*s-(r.height-WORLD.h*s)/2;clampCamera(r,s)}else for(const name of ['panX','panY'])camera[name]+=(f[name]-camera[name])*k;
 if(Math.abs(camera.zoom-f.zoom)<.00002&&(f.kind==='zoom'||Math.hypot(camera.panX-f.panX,camera.panY-f.panY)<.05)){camera.zoom=f.zoom;if(f.kind!=='zoom'){camera.panX=f.panX;camera.panY=f.panY}camera.focus=null}
}
const BACKDROP_TILES={source:null,tiles:new Map(),pixels:0,budget:48*1024*1024,builds:0};
                                                                           
                                                                              
function drawTerrainBackground(dpr,shakeX){
 if(!terrain||!Number.isFinite(transform.s)||transform.s<=0)return;
 const state=BACKDROP_TILES,t=transform,r=canvas.getBoundingClientRect(),v=battlefieldRect(),fit=Math.min(v.width/WORLD.w,v.height/WORLD.h),ratio=terrain.pixelRatio||1,margin=64/fit;
 const needed={left:Math.floor(Math.min(0,(WORLD.w-r.width/fit)/2)-margin),top:Math.floor(Math.min(0,(WORLD.h-v.height/fit)/2)-margin),right:Math.ceil(Math.max(WORLD.w,(WORLD.w+r.width/fit)/2)+margin),bottom:Math.ceil(Math.max(WORLD.h,(WORLD.h-v.height/fit)/2+r.height/fit)+margin)};
 const revision=RASTER_STATE.get('props')?.revision||0,prior=state.nativeBounds,contains=state.source===terrain&&state.nativeImage&&state.propsRevision===revision&&state.nativeRatio===ratio&&prior&&prior.left<=needed.left&&prior.top<=needed.top&&prior.right>=needed.right&&prior.bottom>=needed.bottom;
 if(!contains){let bounds=needed;for(const pad of [16,8]){const candidate={left:needed.left-pad,top:needed.top-pad,right:needed.right+pad,bottom:needed.bottom+pad};if((candidate.right-candidate.left)*(candidate.bottom-candidate.top)*ratio*ratio<=state.budget){bounds=candidate;break}};const {left,top,right,bottom}=bounds,w=Math.ceil((right-left)*ratio),h=Math.ceil((bottom-top)*ratio);
  if(w*h>state.budget||w>16384||h>16384){if(state.nativeImage){releaseBackdropImage(state.nativeImage);state.nativeImage=null;state.nativeKey='';state.flatKey='';state.pixels=0}drawTerrainDirect(dpr,shakeX);return}
  const key=[left,top,w,h,ratio,revision].join(':');state.tiles.clear();state.pixels=0;state.flatKey='';state.lastViewKey='';if(state.nativeImage)releaseBackdropImage(state.nativeImage);
  const image=document.createElement('canvas');image.width=w;image.height=h;const c=image.getContext('2d',{alpha:false});c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.setTransform(ratio,0,0,ratio,-left*ratio,-top*ratio);c.fillStyle='#a5936b';c.fillRect(left,top,right-left,bottom-top);
  if(terrain.groundTile){c.fillStyle=groundPattern(c,terrain.groundTile,ratio);c.fillRect(left,top,right-left,bottom-top);paintTerrainContinuation(c,terrain.surroundSeed,terrain.surroundBiome,left,top,right,bottom)}
  c.drawImage(terrain,-(terrain.padX||0),-(terrain.padY||0),terrain.width/ratio,terrain.height/ratio);if(terrain.groundTile)paintSurroundScenery(c,terrain.surroundSeed,terrain.surroundBiome,left-140,top-140,right+140,bottom+140);
  state.source=terrain;state.nativeBounds=bounds;state.nativeRatio=ratio;state.propsRevision=revision;state.nativeKey=key;state.nativeImage=image;state.pixels=w*h;state.builds++;sealBackdropImage(state,image,key);
 }
 const {left,top}=state.nativeBounds;const viewKey=[t.x,t.y,t.s,dpr,shakeX,canvas.width,canvas.height].join(':'),stationary=state.lastViewKey===viewKey;state.lastViewKey=viewKey;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(state.flatKey===viewKey&&state.flatImage)ctx.drawImage(state.flatImage,0,0);
 else{ctx.drawImage(state.nativeImage,(-(t.x+shakeX)/t.s-left)*ratio,(-t.y/t.s-top)*ratio,canvas.width/(dpr*t.s)*ratio,canvas.height/(dpr*t.s)*ratio,0,0,canvas.width,canvas.height);
  if(stationary&&!camera.focus&&!camera.drag){const image=state.flatImage||(state.flatImage=document.createElement('canvas'));if(image.width!==canvas.width||image.height!==canvas.height){image.width=canvas.width;image.height=canvas.height}const c=image.getContext('2d',{alpha:false});c.setTransform(1,0,0,1,0,0);c.drawImage(canvas,0,0);state.flatKey=viewKey}
 }ctx.restore();
}
function drawTerrainDirect(dpr,shakeX){
 const state=BACKDROP_TILES,t=transform,ratio=terrain.pixelRatio||1;if(state.source!==terrain){state.source=terrain;state.flatKey='';state.lastViewKey='';state.pixels=0;state.nativeKey=''}const viewKey=[t.x,t.y,t.s,dpr,shakeX,canvas.width,canvas.height].join(':'),stationary=state.lastViewKey===viewKey;state.lastViewKey=viewKey;
 if(state.flatKey===viewKey&&state.flatImage){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(state.flatImage,0,0);ctx.restore();return}
 const left=-(t.x+shakeX)/t.s,top=-t.y/t.s,right=left+canvas.width/(dpr*t.s),bottom=top+canvas.height/(dpr*t.s);
 ctx.save();ctx.setTransform(dpr*t.s,0,0,dpr*t.s,dpr*(t.x+shakeX),dpr*t.y);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(terrain.groundTile){ctx.fillStyle=groundPattern(ctx,terrain.groundTile,ratio);ctx.fillRect(left,top,right-left,bottom-top);paintTerrainContinuation(ctx,terrain.surroundSeed,terrain.surroundBiome,left,top,right,bottom)}ctx.drawImage(terrain,-(terrain.padX||0),-(terrain.padY||0),terrain.width/ratio,terrain.height/ratio);if(terrain.groundTile)paintSurroundScenery(ctx,terrain.surroundSeed,terrain.surroundBiome,left-140,top-140,right+140,bottom+140);ctx.restore();
 if(stationary&&!camera.focus&&!camera.drag){const image=state.flatImage||(state.flatImage=document.createElement('canvas'));if(image.width!==canvas.width||image.height!==canvas.height){image.width=canvas.width;image.height=canvas.height}image.getContext('2d',{alpha:false}).drawImage(canvas,0,0);state.flatKey=viewKey}
}

function releaseBackdropImage(image){if(typeof image.close==='function')image.close();else image.width=image.height=1}
function sealBackdropImage(state,image,key){if(typeof window.createImageBitmap!=='function')return;state.sealing=window.createImageBitmap(image).then(bitmap=>{if(state.nativeImage===image&&state.nativeKey===key){state.nativeImage=bitmap;image.width=image.height=1;state.bitmapPromotions=(state.bitmapPromotions||0)+1}else bitmap.close()}).catch(()=>{})}
