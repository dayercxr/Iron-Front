                                                                                
function baselineOrientedSprite(c,key,base,a,x,y,w,pivotY=0,owner=0){
 const physical=artCell(key,base),m=ART_META[physical.key],angles=m?.angles||16;if(!ART[physical.key]){requestAtlas(physical.key).catch(()=>{});return}
 const heading=a/(Math.PI*2)*angles,lo=Math.floor(heading),fraction=heading-lo,u=clamp((fraction-.20)/.60,0,1),mix=u*u*(3-2*u),unit=['hulls','turrets','airframes'].includes(key),plan=unit?unitViewPlan(c,key,base,a,angles):mix===0?[{index:lo,weight:1}]:mix===1?[{index:lo+1,weight:1}]:[{index:lo,weight:1-mix},{index:lo+1,weight:mix}];
 const paint=(target,index,alpha)=>{const residual=a-index*Math.PI*2/angles,co=Math.cos(residual),si=Math.sin(residual);target.save();target.globalAlpha=alpha;target.translate(0,pivotY);target.transform(co,si*Math.sqrt(.75),-si/Math.sqrt(.75),co,0,0);sprite(target,key,base+((index%angles)+angles)%angles,0,-pivotY,w,w,owner);target.restore()};
 if(plan.length===1){c.save();c.translate(x,y);paint(c,plan[0].index,c.globalAlpha);c.restore();return}
 const tr=c.getTransform(),native=m.cell/w,required=Math.min(native,Math.max(Math.hypot(tr.a,tr.b),Math.hypot(tr.c,tr.d))),density=stableViewDensity(required,native);
 const boxes=plan.map(f=>orientedViewBounds(key,base,a,w,pivotY,angles,f.index,0,density)),left=Math.min(...boxes.map(b=>b.left)),top=Math.min(...boxes.map(b=>b.top)),box={left,top,width:Math.ceil((Math.max(...boxes.map(b=>b.left+b.width))-left)/16)*16,height:Math.ceil((Math.max(...boxes.map(b=>b.top+b.height))-top)/16)*16};
 const code=[key,base,renderAngleKey(a),viewPlanKey(plan),w,pivotY,owner,armyTint(owner),RASTER_STATE.get(physical.key)?.revision||0,density,box.left,box.top,box.width,box.height].join(':'),off=cachedOrientedView(code,box.width,t=>{t.imageSmoothingEnabled=true;t.imageSmoothingQuality='high';t.setTransform(density,0,0,density,-box.left,-box.top);t.unitRasterScale=required/density;
                                                                         
                                                                               
  for(let i=0;i<plan.length;i++){t.globalCompositeOperation=i?'lighter':'source-over';paint(t,plan[i].index,plan[i].weight)}t.globalCompositeOperation='source-over';t.globalAlpha=1;
 },box.height);VIEW_BLEND.surface=off;VIEW_BLEND.side=Math.max(box.width,box.height);c.drawImage(off,0,0,box.width,box.height,x+box.left/density,y+box.top/density,box.width/density,box.height/density);VIEW_BLEND.draws++;

}
