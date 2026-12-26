                                                                                   
function referenceUncroppedSprite(c,key,base,a,x,y,w,pivotY=0,owner=0){
 const physical=artCell(key,base),m=ART_META[physical.key],angles=m?.angles||16;if(!ART[physical.key]){requestAtlas(physical.key).catch(()=>{});return}
 const heading=a/(Math.PI*2)*angles,lo=Math.floor(heading),fraction=heading-lo,u=clamp((fraction-.20)/.60,0,1),mix=u*u*(3-2*u),unit=['hulls','turrets','airframes'].includes(key),plan=unit?unitViewPlan(c,key,base,a,angles):mix===0?[{index:lo,weight:1}]:mix===1?[{index:lo+1,weight:1}]:[{index:lo,weight:1-mix},{index:lo+1,weight:mix}];
                                                                            
                                                                             
                                                       
 const tankUnit=(key==='hulls'||key==='turrets')&&!!(c.unitViewToken||c.unitViewOverride),tm=tankUnit?c.getTransform():null,pp=tm?tm.a*tm.a+tm.b*tm.b:0,qq=tm?tm.c*tm.c+tm.d*tm.d:0,rr=tm?tm.a*tm.c+tm.b*tm.d:0,filterPixels=tankUnit?w*Math.sqrt((pp+qq+Math.hypot(pp-qq,2*rr))/2)*Math.sqrt(13/12):0;
 const paint=(target,index,alpha)=>{const residual=a-index*Math.PI*2/angles,co=Math.cos(residual),si=Math.sin(residual),oldDemand=target.unitFilterPixels;target.save();if(tankUnit)target.unitFilterPixels=filterPixels;try{target.globalAlpha=alpha;target.translate(0,pivotY);target.transform(co,si*Math.sqrt(.75),-si/Math.sqrt(.75),co,0,0);sprite(target,key,base+((index%angles)+angles)%angles,0,-pivotY,w,w,owner)}finally{target.restore();target.unitFilterPixels=oldDemand}};
 if((key==='hulls'||key==='turrets')&&(c.unitViewToken||c.unitViewOverride)&&(plan.length>1||c.globalAlpha<1)){
  const off=document.createElement('canvas'),frame=document.createElement('canvas');off.width=frame.width=c.canvas.width;off.height=frame.height=c.canvas.height;const t=off.getContext('2d'),g=frame.getContext('2d'),m=c.getTransform();t.imageSmoothingEnabled=false;for(let i=0;i<plan.length;i++){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,frame.width,frame.height);g.imageSmoothingEnabled=c.imageSmoothingEnabled;g.imageSmoothingQuality=c.imageSmoothingQuality;g.unitRasterScale=c.unitRasterScale;g.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);g.translate(x,y);paint(g,plan[i].index,1);t.globalCompositeOperation=i?'lighter':'source-over';t.globalAlpha=plan[i].weight;t.drawImage(frame,0,0)}c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.drawImage(off,0,0);c.restore();return;
 }
 if(plan.length===1){c.save();c.translate(x,y);paint(c,plan[0].index,c.globalAlpha);c.restore();return}
 const tr=c.getTransform(),native=m.cell/w,required=Math.min(native,Math.max(Math.hypot(tr.a,tr.b),Math.hypot(tr.c,tr.d))),density=stableViewDensity(required,native);
 const boxes=plan.map(f=>orientedViewBounds(key,base,a,w,pivotY,angles,f.index,0,density)),left=Math.min(...boxes.map(b=>b.left)),top=Math.min(...boxes.map(b=>b.top)),box={left,top,width:Math.ceil((Math.max(...boxes.map(b=>b.left+b.width))-left)/16)*16,height:Math.ceil((Math.max(...boxes.map(b=>b.top+b.height))-top)/16)*16};
 const code=[key,base,renderAngleKey(a),viewPlanKey(plan),w,pivotY,owner,armyTint(owner),RASTER_STATE.get(physical.key)?.revision||0,density,box.left,box.top,box.width,box.height].join(':'),off=cachedOrientedView(code,box.width,t=>{t.imageSmoothingEnabled=true;t.imageSmoothingQuality='high';t.setTransform(density,0,0,density,-box.left,-box.top);t.unitRasterScale=required/density;
                                                                         
                                                                               
  for(let i=0;i<plan.length;i++){t.globalCompositeOperation=i?'lighter':'source-over';paint(t,plan[i].index,plan[i].weight)}t.globalCompositeOperation='source-over';t.globalAlpha=1;
 },box.height);VIEW_BLEND.surface=off;VIEW_BLEND.side=Math.max(box.width,box.height);c.drawImage(off,0,0,box.width,box.height,x+box.left/density,y+box.top/density,box.width/density,box.height/density);VIEW_BLEND.draws++;

}