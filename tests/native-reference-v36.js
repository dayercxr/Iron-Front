                                                                                 
function baselineOrientedSprite(c,key,base,a,x,y,w,pivotY=0,owner=0){
 const physical=artCell(key,base),m=ART_META[physical.key],angles=m?.angles||16;if(!ART[physical.key]){requestAtlas(physical.key).catch(()=>{});return}
 const heading=a/(Math.PI*2)*angles,lo=Math.floor(heading),fraction=heading-lo;
                                                                            
                                                                  
 const u=clamp((fraction-.20)/.60,0,1),mix=u*u*(3-2*u),frame=mix===1?lo+1:lo;
 const paint=(target,index,alpha)=>{const residual=a-index*Math.PI*2/angles,co=Math.cos(residual),si=Math.sin(residual);target.save();target.globalAlpha=alpha;target.translate(0,pivotY);target.transform(co,si*Math.sqrt(.75),-si/Math.sqrt(.75),co,0,0);sprite(target,key,base+((index%angles)+angles)%angles,0,-pivotY,w,w,owner);target.restore()};
 if(mix===0||mix===1){c.save();c.translate(x,y);const alpha=c.globalAlpha;paint(c,frame,alpha);c.restore();return}
 const tr=c.getTransform(),native=m.cell/w,required=Math.min(native,Math.max(Math.hypot(tr.a,tr.b),Math.hypot(tr.c,tr.d))),extent=w*.78+Math.abs(pivotY)*2,density=stableViewDensity(required,native),side=Math.ceil((extent*2*density+6)/16)*16;
 const box=orientedViewBounds(key,base,a,w,pivotY,angles,lo,mix,density),code=[key,base,renderAngleKey(a),w,pivotY,owner,armyTint(owner),RASTER_STATE.get(physical.key)?.revision||0,density,box.left,box.top,box.width,box.height].join(':'),off=cachedOrientedView(code,box.width,t=>{t.imageSmoothingEnabled=true;t.imageSmoothingQuality='high';t.setTransform(density,0,0,density,-box.left,-box.top);t.unitRasterScale=required/density;
                                                                               
                                                                                
                                                                       
  t.globalCompositeOperation='source-over';if(mix<1)paint(t,lo,1-mix);t.globalCompositeOperation='lighter';if(mix>0)paint(t,lo+1,mix);t.globalCompositeOperation='source-over';t.globalAlpha=1;
 },box.height);VIEW_BLEND.surface=off;VIEW_BLEND.side=Math.max(box.width,box.height);c.drawImage(off,0,0,box.width,box.height,x+box.left/density,y+box.top/density,box.width/density,box.height/density);VIEW_BLEND.draws++;

}
