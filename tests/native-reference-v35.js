                                                                               
function baselineSprite(c,key,index,x,y,w,h=w,owner=0){
 const resolved=artCell(key,index);key=resolved.key;index=resolved.index;ART.frameUse.add(key);let im=ART[key],m=ART_META[key];if(!m||index<0||index>=m.count)return;
 const tr=c.getTransform(),pixels=Math.max(w*Math.hypot(tr.a,tr.b),h*Math.hypot(tr.c,tr.d)),wanted=rasterFactor(m,pixels),state=RASTER_STATE.get(key);
 if(!im){requestRetinaAtlas(key,wanted).catch(()=>{});return}if(state&&state.factor>wanted*1.01)requestRetinaAtlas(key,wanted).catch(()=>{});
 ART.touched.delete(key);ART.touched.set(key,performance.now());const f=m.frames[index],ratioX=im.width/m.width,ratioY=im.height/m.height,dx=x-w/2+f.ox/m.cell*w,dy=y-h/2+f.oy/m.cell*h,dw=f.w/m.cell*w,dh=f.h/m.cell*h;let sx=f.x*ratioX,sy=f.y*ratioY,sw=f.w*ratioX,sh=f.h*ratioY,lod=1/ratioX;
 const baseFinish=key.startsWith('base-')||key.startsWith('front-base-')||key.startsWith('mounts-')||key.startsWith('detail-base-');
 if(baseFinish){const prepared=requestMaterial(key,index,im,m,f,owner,state?.revision||0,sx,sy,sw,sh,lod).image;if(prepared){im=prepared;sx=sy=0;sw=im.width;sh=im.height}}else if(m.teamTint&&(owner!==1||armyTint(1)!=='#91c9f5')||owner>2){
  const code=key+':'+index+':'+(state?.revision||0)+':'+owner+':'+armyTint(owner);let tint=ART.tints?.get(code);
  if(tint){ART.tints.delete(code);ART.tints.set(code,tint)}
  if(!tint){tint=document.createElement('canvas');tint.width=Math.ceil(sw);tint.height=Math.ceil(sh);const t=tint.getContext('2d');t.imageSmoothingQuality='high';t.drawImage(im,sx,sy,sw,sh,0,0,tint.width,tint.height);
   {t.globalCompositeOperation=owner===0?'saturation':'hue';t.fillStyle=owner===0?'#888888':armyTint(owner);t.fillRect(0,0,tint.width,tint.height);if(owner===1){const rgb=[1,3,5].map(i=>parseInt(armyTint(1).slice(i,i+2),16));if(Math.max(...rgb)-Math.min(...rgb)<18){t.globalCompositeOperation='saturation';t.fillStyle='#808080';t.fillRect(0,0,tint.width,tint.height);t.globalCompositeOperation=rgb[0]<110?'multiply':'screen';t.globalAlpha=rgb[0]<110?.35:.12;t.fillStyle=armyTint(1);t.fillRect(0,0,tint.width,tint.height)}}t.globalAlpha=1;t.globalCompositeOperation='destination-in';t.drawImage(im,sx,sy,sw,sh,0,0,tint.width,tint.height)}
   boundedSurfaceCache('tints',code,tint,16*1024*1024);
  }im=tint;sx=sy=0;sw=tint.width;sh=tint.height;
 }
 c.drawImage(im,sx,sy,sw,sh,dx,dy,dw,dh);
}
function baselineOrientedSprite(c,key,base,a,x,y,w,pivotY=0,owner=0){
 const physical=artCell(key,base),m=ART_META[physical.key],angles=m?.angles||16;if(!ART[physical.key]){requestAtlas(physical.key).catch(()=>{});return}
 const heading=a/(Math.PI*2)*angles,lo=Math.floor(heading),fraction=heading-lo;
                                                                                 
 const u=clamp((fraction-.20)/.60,0,1),mix=u*u*(3-2*u),frame=mix===1?lo+1:lo;
 const paint=(target,index,alpha)=>{const residual=a-index*Math.PI*2/angles,co=Math.cos(residual),si=Math.sin(residual);target.save();target.globalAlpha=alpha;target.translate(0,pivotY);target.transform(co,si*Math.sqrt(.75),-si/Math.sqrt(.75),co,0,0);baselineSprite(target,key,base+((index%angles)+angles)%angles,0,-pivotY,w,w,owner);target.restore()};
 if(mix===0||mix===1){c.save();c.translate(x,y);const alpha=c.globalAlpha;paint(c,frame,alpha);c.restore();return}
 const tr=c.getTransform(),native=m.cell/w,required=Math.min(native,Math.max(Math.hypot(tr.a,tr.b),Math.hypot(tr.c,tr.d))),extent=w*.78+Math.abs(pivotY)*2,side=Math.ceil((extent*2*required+6)/16)*16,density=Math.min(native,(side-6)/(extent*2));
 const code=['v35-oracle',key,base,renderAngleKey(a),w,pivotY,owner,armyTint(owner),RASTER_STATE.get(physical.key)?.revision||0,side].join(':'),off=cachedOrientedView(code,side,t=>{t.imageSmoothingEnabled=true;t.imageSmoothingQuality='high';t.setTransform(density,0,0,density,side/2,side/2);
                                                                               
                                                                                
                                                                       
  t.globalCompositeOperation='source-over';paint(t,lo,1-mix);t.globalCompositeOperation='lighter';paint(t,lo+1,mix);t.globalCompositeOperation='source-over';t.globalAlpha=1;
 });VIEW_BLEND.surface=off;VIEW_BLEND.side=side;c.drawImage(off,0,0,side,side,x-side/(2*density),y-side/(2*density),side/density,side/density);VIEW_BLEND.draws++;

}
