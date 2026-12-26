                                                                  
function baselineOrientedSpriteV38(c,key,base,a,x,y,w,pivotY=0,owner=0){
 const physical=artCell(key,base),m=ART_META[physical.key],angles=m?.angles||16;if(!ART[physical.key]){requestAtlas(physical.key).catch(()=>{});return}
 const heading=a/(Math.PI*2)*angles,lo=Math.floor(heading),fraction=heading-lo,u=clamp((fraction-.20)/.60,0,1),mix=u*u*(3-2*u),unit=['hulls','turrets','airframes'].includes(key),plan=unit?unitViewPlan(c,key,base,a,angles):mix===0?[{index:lo,weight:1}]:mix===1?[{index:lo+1,weight:1}]:[{index:lo,weight:1-mix},{index:lo+1,weight:mix}];
 const paint=(target,index,alpha)=>{const residual=a-index*Math.PI*2/angles,co=Math.cos(residual),si=Math.sin(residual);target.save();target.globalAlpha=alpha;target.translate(0,pivotY);target.transform(co,si*Math.sqrt(.75),-si/Math.sqrt(.75),co,0,0);sprite(target,key,base+((index%angles)+angles)%angles,0,-pivotY,w,w,owner);target.restore()};
 if((key==='hulls'||key==='turrets')&&(c.unitViewToken||c.unitViewOverride)&&(plan.length>1||c.globalAlpha<1)){
                                                                           
                                                                           
                                                    
  const tr=c.getTransform(),boxes=plan.map(f=>orientedViewBounds(key,base,a,w,pivotY,angles,f.index,0,1)),points=[];
  for(const box of boxes)for(const bx of [box.left,box.left+box.width])for(const by of [box.top,box.top+box.height])points.push({x:tr.a*(x+bx)+tr.c*(y+by)+tr.e,y:tr.b*(x+bx)+tr.d*(y+by)+tr.f});
  const left=Math.max(0,Math.floor((Math.min(...points.map(p=>p.x))-2)/8)*8),top=Math.max(0,Math.floor((Math.min(...points.map(p=>p.y))-2)/8)*8),right=Math.min(c.canvas.width,Math.ceil(Math.max(...points.map(p=>p.x))+2)),bottom=Math.min(c.canvas.height,Math.ceil(Math.max(...points.map(p=>p.y))+2));if(right<=left||bottom<=top)return;
  const width=Math.ceil((right-left)/64)*64,height=Math.ceil((bottom-top)/64)*64,keys=VIEW_BLEND.screenKeys||(VIEW_BLEND.screenKeys=new WeakMap()),token=c.unitViewToken||c.unitViewOverride;let codes=keys.get(token);if(!codes){codes=new Map();keys.set(token,codes)}const name=[key,base,width,height].join(':');let code=codes.get(name);if(!code){code={screenLayer:name,frame:{screenFrame:name}};codes.set(name,code)}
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