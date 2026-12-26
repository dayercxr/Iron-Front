const ART={ready:false,shadows:new Map(),loading:new Map(),touched:new Map(),textureBytes:0,frameUse:new Set(),blends:new Map(),blendPixels:0,tintPixels:0,mipPixels:0};
function baseArtKey(type,owner,level,appearance=0){return 'base-'+type+'-'+appearance+'-'+level}
function artCell(key,index){if(key==='counter-systems'&&index>=24)return{key:'counter-advanced',index:index-24};if(['hulls','turrets','airframes','guns'].includes(key))return{key:key+'-'+Math.floor(index/16),index:index%16};if(key==='ground-sites')return{key:baseArtKey(['hq','armor','relay','fort'][Math.floor(index%24/6)],Math.floor(index/24),index%6),index:0};if(key==='air-sites'||key==='missile-forts')return{key:baseArtKey(key==='air-sites'?'air':'missile',Math.floor(index/6),index%6),index:0};return{key,index}}
function requestAtlas(key){return requestRetinaAtlas(key)}
function vehicleArtKeys(id){const v=VEHICLES[id];return v?(v.kind==='tank'?['hulls-'+v.art,'turrets-'+v.art]:['airframes-'+v.art]):[]}
function ensureVehicleArt(id){return Promise.all(vehicleArtKeys(id).map(key=>requestRetinaAtlas(key,1)))}
function battleArtKeys(b){const keys=new Set(['props','missile-models','counter-systems','mounts-0','mounts-1']);for(const n of b.nodes){if(n.type==='entry')continue;if(ART_META[baseDetailKey(n)])keys.add(baseDetailKey(n));if(defenseModel(n)?.art>=3)keys.add('counter-advanced');for(const level of [n.level])keys.add(baseArtKey(n.type,n.owner,level,baseAppearance(n,b)));if(n.owner===1&&n.level<6&&ART_META[baseDetailKey({...n,level:n.level+1})])keys.add(baseDetailKey({...n,level:n.level+1}));if(n.owner===1&&n.level<6)keys.add(baseArtKey(n.type,1,n.level+1,baseAppearance(n,b)));keys.add('front-'+baseArtKey(n.type,n.owner,n.level,baseAppearance(n,b)));if(n.owner===1&&n.level<6)keys.add('front-'+baseArtKey(n.type,1,n.level+1,baseAppearance(n,b)));if(fieldBase(n))for(const k of vehicleArtKeys(baseVehicle(n,b)))keys.add(k);if(n.gun)keys.add('guns-'+(GUNS[n.gun].art*3+(n.gunLevel||1)-1))}for(const g of b.groups)for(const k of vehicleArtKeys(g.vehicle))keys.add(k);return [...keys]}
function ensureBattleArt(b){return Promise.all(battleArtKeys(b).map(key=>key==='props'||/^(hulls|turrets|airframes)-/.test(key)?requestRetinaAtlas(key,battleUnitRasterFactor(key,b)):requestAtlas(key))).then(()=>warmBaseMaterials(b)).then(()=>true)}
function ensureAllArt(){return Promise.all(Object.keys(ART_PACK).map(requestAtlas))}
function preloadArt(){makeCombatArt();ART.ready=true;return Promise.resolve(true)}
function trimArt(){if(ART.textureBytes<=384*1024*1024)return;const pins=new Set(['props',...ART.frameUse,...(ART.armoryPins||[]),...(!home&&battle?battleArtKeys(battle):[]),...(ART.preparingBattle?battleArtKeys(ART.preparingBattle):[])]);if(ART.textureBytes>384*1024*1024)for(const [key] of ART.touched){if(pins.has(key)||!ART[key])continue;ART.textureBytes-=ART[key].width*ART[key].height*4;ART[key].close?.();delete ART[key];ART.touched.delete(key);if(ART.textureBytes<=384*1024*1024)break}}
function boundedSurfaceCache(name,key,value,budget){if(!ART[name])ART[name]=new Map();const cache=ART[name],counter=name==='tints'?'tintPixels':'mipPixels';cache.set(key,value);ART[counter]+=value.width*value.height;while(ART[counter]>budget&&cache.size>1){const old=cache.keys().next().value,im=cache.get(old);ART[counter]-=im.width*im.height;cache.delete(old);if(typeof im.close==='function')im.close();else im.width=im.height=1}}
function sprite(c,key,index,x,y,w,h=w,owner=0){
 const resolved=artCell(key,index);key=resolved.key;index=resolved.index;ART.frameUse.add(key);let im=ART[key],m=ART_META[key];if(!m||index<0||index>=m.count)return;
 const tr=c.getTransform(),pixels=Math.max(w*Math.hypot(tr.a,tr.b),h*Math.hypot(tr.c,tr.d)),wanted=rasterFactor(m,pixels*(/^(hulls|turrets|airframes)-/.test(key)?c.unitRasterScale||1:1)),state=RASTER_STATE.get(key);
 if(!im){requestRetinaAtlas(key,wanted).catch(()=>{});return}if(state&&state.factor>wanted*1.01)requestRetinaAtlas(key,wanted).catch(()=>{});
 ART.touched.delete(key);ART.touched.set(key,performance.now());const f=m.frames[index],ratioX=im.width/m.width,ratioY=im.height/m.height;let dx=x-w/2+f.ox/m.cell*w,dy=y-h/2+f.oy/m.cell*h,dw=f.w/m.cell*w,dh=f.h/m.cell*h;let sx=f.x*ratioX,sy=f.y*ratioY,sw=f.w*ratioX,sh=f.h*ratioY,lod=1/ratioX;
 const baseFinish=key.startsWith('base-')||key.startsWith('front-base-')||key.startsWith('mounts-')||key.startsWith('detail-base-');
 if(baseFinish){const prepared=requestMaterial(key,index,im,m,f,owner,state?.revision||0,sx,sy,sw,sh,lod).image;if(prepared){im=prepared;sx=sy=0;sw=im.width;sh=im.height}}else if(/^(hulls|turrets|airframes)-/.test(key)){const sample=unitFrameSample(key,index,im,m,f,owner,state?.revision||0,sx,sy,sw,sh,m.cell*ratioX,c.unitFilterPixels||pixels,!!c.unitFilterPixels);if(sample){const layout=UNIT_SAMPLING.layouts.get(sample);if(layout){dx=x-w/2+layout.left*w;dy=y-h/2+layout.top*h;dw=layout.width*w;dh=layout.height*h}im=sample;sx=sy=0;sw=im.width;sh=im.height}}else if(m.teamTint&&(owner!==1||armyTint(1)!=='#91c9f5')||owner>2){
  const code=key+':'+index+':'+(state?.revision||0)+':'+owner+':'+armyTint(owner);let tint=ART.tints?.get(code);
  if(tint){ART.tints.delete(code);ART.tints.set(code,tint)}
  if(!tint){tint=document.createElement('canvas');tint.width=Math.ceil(sw);tint.height=Math.ceil(sh);const t=tint.getContext('2d');t.imageSmoothingQuality='high';t.drawImage(im,sx,sy,sw,sh,0,0,tint.width,tint.height);
   {t.globalCompositeOperation=owner===0?'saturation':'hue';t.fillStyle=owner===0?'#888888':armyTint(owner);t.fillRect(0,0,tint.width,tint.height);if(owner===1){const rgb=[1,3,5].map(i=>parseInt(armyTint(1).slice(i,i+2),16));if(Math.max(...rgb)-Math.min(...rgb)<18){t.globalCompositeOperation='saturation';t.fillStyle='#808080';t.fillRect(0,0,tint.width,tint.height);t.globalCompositeOperation=rgb[0]<110?'multiply':'screen';t.globalAlpha=rgb[0]<110?.35:.12;t.fillStyle=armyTint(1);t.fillRect(0,0,tint.width,tint.height)}}t.globalAlpha=1;t.globalCompositeOperation='destination-in';t.drawImage(im,sx,sy,sw,sh,0,0,tint.width,tint.height)}
   boundedSurfaceCache('tints',code,tint,16*1024*1024);
  }im=tint;sx=sy=0;sw=tint.width;sh=tint.height;
 }
 c.drawImage(im,sx,sy,sw,sh,dx,dy,dw,dh);
}
function facing(a){return((Math.round(a/(Math.PI*2)*16)%16)+16)%16}
function shadowSprite(c,key,index,x,y,w,alpha=.25){
  const physical=artCell(key,index);if(!ART[physical.key]){requestAtlas(physical.key).catch(()=>{});return}const code=key+':'+index;let im=ART.shadows.get(code);if(!im){const m=ART_META[key];im=document.createElement('canvas');const size=Math.min(144,m.cell);im.width=size;im.height=size;const t=im.getContext('2d');sprite(t,key,index,size/2,size/2,size,size,1);t.globalCompositeOperation='source-in';t.fillStyle='#13201b';t.fillRect(0,0,im.width,im.height);if(ART.shadows.size>=256)for(const k of [...ART.shadows.keys()].slice(0,64))ART.shadows.delete(k);ART.shadows.set(code,im)}c.save();c.globalAlpha*=alpha;c.drawImage(im,x-w/2,y-w/2,w,w);c.restore();
}
function orientedSprite(c,key,base,a,x,y,w,pivotY=0,owner=0){
 const physical=artCell(key,base),m=ART_META[physical.key],angles=m?.angles||16;if(!ART[physical.key]){requestAtlas(physical.key).catch(()=>{});return}
 const frame=Math.round(a/(Math.PI*2)*angles),residual=a-frame*Math.PI*2/angles,co=Math.cos(residual),si=Math.sin(residual);
 c.save();c.translate(x,y+pivotY);c.transform(co,si*Math.sqrt(.75),-si/Math.sqrt(.75),co,0,0);sprite(c,key,base+((frame%angles)+angles)%angles,0,-pivotY,w,w,owner);c.restore();
}

function drawTankModel(c,x,y,hullAngle,turretAngle,owner,scale,v,recoil=0){
  if(typeof v==='string')v=VEHICLES[v];v=v||VEHICLES.abrams;const base=v.art*16,w=112*scale*v.size;
  drawContactShade(c,x,y+3*scale,56*scale*v.size,25*scale*v.size,.32,hullAngle);orientedSprite(c,'hulls',base,hullAngle,x,y,w,0,owner);
  const tx=x-Math.cos(turretAngle)*recoil,ty=y-Math.sin(turretAngle)*recoil;orientedSprite(c,'turrets',base,turretAngle,tx,ty,w,-6.2*scale*v.size,owner);
}
function tank(c,x,y,a,owner,scale=1,model=0){const ids=['abrams','lancer','sep','vanguard'];drawTankModel(c,x,y,a,a,owner,scale,VEHICLES[ids[model]||'abrams'])}
function drawAircraftModel(c,x,y,a,owner,scale,time,v,shadow=false,parked=false){
  if(typeof v==='string')v=VEHICLES[v];v=v||VEHICLES.huey;const base=v.art*16,w=130*scale*v.size;
  if(shadow){c.save();c.translate(x+13*scale,y+19*scale);c.scale(1,.48);orientedAircraftShadow(c,v,a,0,0,w,.19);c.restore();return}
  orientedSprite(c,'airframes',base,a,x,y,w,0,owner);const opacity=c.globalAlpha;
 for(const rotor of nativeRotors(v)){const p=projectedRotor(v,rotor,a,scale);c.save();c.translate(x+p.x,y+p.y);c.scale(1,Math.sqrt(.75));
  for(let j=0;j<rotor.blades;j++){const angle=(parked?.32:time*(rotor.reverse?-43:43))+j*Math.PI*2/rotor.blades;for(let ghost=parked?0:2;ghost>=0;ghost--){c.save();c.rotate(angle-ghost*.16);c.globalAlpha=opacity*(ghost?.065:.67);poly(c,[[2,-.55],[p.r*.82,-1.4],[p.r,-.65],[p.r,.65],[p.r*.72,1.1],[2,.55]],'#26372f');c.fillStyle='#c3b891';c.fillRect(p.r-3,-.65,1.5,1.3);c.restore()}}ellipse(c,0,0,2.2*scale,2.2*scale,'#879481');c.restore()}

}

function helicopter(c,x,y,a,owner,scale=1,time=0,model=0,shadow=false){drawAircraftModel(c,x,y,a,owner,scale,time,VEHICLES[['huey','cobra','apache','comanche'][model]||'huey'],shadow)}
function drawGunModel(c,kind,level,x,y,a,scale=1,recoil=0,owner=1){const base=(GUNS[kind].art*3+clamp(level,1,3)-1)*16,w=112*scale;orientedSprite(c,'guns',base,a,x-Math.cos(a)*recoil,y-Math.sin(a)*recoil,w,-3.2*scale,owner)}
function muzzleFlash(c,x,y,a,style,amount=1){
  c.save();c.translate(x,y);c.rotate(a);const big=['burst','heavy','plasma'].includes(style),length=(big?20:style==='tracer'||style==='precision'||style==='sabot'?8:14)*amount;c.globalCompositeOperation='screen';poly(c,[[0,-2],[length*.6,-length*.28],[length*.42,0],[length,length*.12],[length*.3,length*.2]],['rail','lance','pulse'].includes(style)?'#d9fff4':big?'#ffe7a0':'#fff0c0');ellipse(c,2,0,3.4*amount,2.5*amount,'#fff8d7');c.restore();
}
                                                                              
function drawBaseCaption(n){
 const scale=transform?.s||1,rect=canvas.getBoundingClientRect(),font=Math.max(16,12/scale),maxWidth=Math.max(1,(rect.width-24)/scale),text=n.name+' / '+TYPES[n.type].short+(n.gun?' / '+GUNS[n.gun].name.toUpperCase():''),lines=[];ctx.save();ctx.font='700 '+font+'px UIBody,Arial';let line='';
 for(const word of text.split(' ')){const next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>maxWidth){lines.push(line);line=word}else line=next}if(line)lines.push(line);
 const widest=Math.min(maxWidth,Math.max(...lines.map(v=>ctx.measureText(v).width))),left=(12-transform.x)/scale+widest/2,right=(rect.width-12-transform.x)/scale-widest/2,x=clamp(n.x,left,Math.max(left,right)),last=(rect.height-commandSafeArea(rect.width)-12-transform.y)/scale-(lines.length-1)*font*1.2,y=clamp(n.y+94,(12-transform.y)/scale+font,Math.max((12-transform.y)/scale+font,last));ctx.textAlign='center';ctx.lineWidth=3;for(let i=0;i<lines.length;i++){ctx.strokeStyle='#13252e';ctx.strokeText(lines[i],x,y+i*font*1.2,maxWidth);ctx.fillStyle='#f0e7cf';ctx.fillText(lines[i],x,y+i*font*1.2,maxWidth)}ctx.restore();
}
function drawBaseLabel(n){const badge=baseBadgeColors(n.owner),count=baseCountText(n),font=Math.max(30,16/(transform?.s||1));ctx.save();ctx.font='700 '+font+'px UIDisplay,Arial';ctx.textAlign='center';ctx.textBaseline='middle';const width=Math.max(font*1.5,ctx.measureText(count).width+font*.75),height=font+9,meta=ART_META[baseArtKey(n.type,n.owner,n.level,baseAppearance(n))],size=n.type==='missile'?285:270*(currentNodes().length>14?.94:1),top=n.y-size/2+(meta?.frames?.[0]?.oy||0)/(meta?.cell||2048)*size,y=Math.min(n.y-80,top-18);ctx.fillStyle=badge.fill;ctx.strokeStyle=badge.stroke;ctx.lineWidth=1/(transform?.s||1);ctx.beginPath();ctx.roundRect(n.x-width/2,y-height/2,width,height,5);ctx.fill();ctx.stroke();ctx.fillStyle=badge.ink;ctx.fillText(count,n.x,y+1);if(n.level){ctx.fillStyle='#d6bd85';for(let i=0;i<n.level;i++)ctx.fillRect(n.x-n.level*4+i*8,y+height/2+5,5,3)}ctx.restore()}
function parkedTankPose(n){const scale=currentNodes().length>14?.94:1;return{x:n.x,y:n.y+(1.9*Math.sqrt(3)/2-.12*.5)*270/17.5*scale,scale:.58*scale,angle:-Math.PI/2}}
function drawBase(n,time){
  if(n.type==='missile'){const active=!home&&selected.includes(n.id);const key=baseArtKey(n.type,n.owner,n.level,baseAppearance(n));sprite(ctx,key,0,n.x,n.y,285,285,n.owner);drawBaseDetails(n,285);drawSiloLaunchWells(n);sprite(ctx,'front-'+key,0,n.x,n.y,285,285,n.owner);drawFoundationEdge(n,1);drawFlag(n,time);drawBaseGun(n);drawBaseCounter(n);ctx.save();if(active){ctx.strokeStyle='#efc47c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(n.x,n.y-103);ctx.lineTo(n.x+100,n.y+65);ctx.lineTo(n.x-100,n.y+65);ctx.closePath();ctx.stroke()}ctx.restore();return}
  const active=!home&&selected.includes(n.id),lit=!home&&hover===n.id,scale=currentNodes().length>14?.94:1,key=baseArtKey(n.type,n.owner,n.level,baseAppearance(n)),index=0;
  if(active||lit){ctx.save();ctx.strokeStyle=active?'#efc47c':'#ebe4c4ac';ctx.lineWidth=active?2.5:1.3;if(n.type==='air'){ctx.beginPath();ctx.ellipse(n.x,n.y+2,(96+n.level*3)*scale,(96+n.level*3)*scale*.80,0,0,Math.PI*2)}else hexPath(ctx,n.x,n.y+2,(96+n.level*3)*scale,.76);ctx.stroke();if(active){ctx.globalAlpha=.09;ctx.fillStyle='#f4c47b';ctx.fill()}ctx.restore()}
  sprite(ctx,key,index,n.x,n.y,270*scale,270*scale,n.owner);drawBaseDetails(n,270*scale);drawFlag(n,time);
  if(n.type==='armor'||n.type==='hq')drawPermanentGarrison(n);

  sprite(ctx,'front-'+key,0,n.x,n.y,270*scale,270*scale,n.owner);drawFoundationEdge(n,scale);
  drawBaseGun(n);drawBaseCounter(n);
  
  if(active||lit)drawBaseCaption(n);
}
function drawBaseGun(n){if(n.gun){drawBaseSupport(n,1);const p=gunPosition(n);ctx.save();if(n.disabledUntil>(battle?.time||0))ctx.globalAlpha=.48;drawGunModel(ctx,n.gun,n.gunLevel,p.x,p.y,n.gunAngle||0,.9*baseMountScale(n),n.recoil||0,n.owner);ctx.restore();if(n.flash>0){const muzzle=baseGunMuzzle(n);muzzleFlash(ctx,muzzle.x,muzzle.y,n.gunAngle,GUNS[n.gun].style,baseMountScale(n))}if(n.disabledUntil>(battle?.time||0)){ctx.textAlign='center';ctx.font='700 '+Math.max(16,12/(transform?.s||1))+'px UIBody,Arial';ctx.fillStyle='#ffd08b';ctx.fillText('SUPPRESSED',n.x,n.y+70)}}}
function drawProjectiles(){
  drawTheaterMissiles();
  for(const shot of battle?.shots||[]){
    if(shot.t<0)continue;
    const p=clamp(shot.t/shot.duration,0,1),dx=shot.tx-shot.x,dy=shot.ty-shot.y,a=Math.atan2(dy,dx),guided=shot.style==='missile'||shot.style==='swarm',rocket=shot.style==='rocket',arc=guided?Math.sin(p*Math.PI)*4:rocket?Math.sin(p*Math.PI)*14:0,x=shot.x+dx*p,y=shot.y+dy*p-arc;
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    if(guided||rocket){
      const count=guided?10:4;
      for(let i=1;i<=count;i++){ctx.globalAlpha=(1-i/(count+1))*(guided?.21:.16);ellipse(ctx,-i*(guided?3.5:4),0,2+i*.28,1.5+i*.28,guided?'#bcc2b9':'#665b49')}
      ctx.globalAlpha=1;ctx.fillStyle=guided?'#d5d3b9':'#38473c';ctx.fillRect(guided?-8:-5,-1.5,guided?11:8,3);
      if(guided){poly(ctx,[[-6,-1],[-9,-4],[-4,-1]],'#a1aba1');poly(ctx,[[-6,1],[-9,4],[-4,1]],'#a1aba1');ctx.fillStyle='#233e3d';ctx.fillRect(2,-1,2,2)}
      ctx.fillStyle=guided?'#c1e8df':'#ffb44f';ctx.fillRect(guided?-12:-9,-1,guided?4:5,2);ctx.fillStyle='#fff1b0';ctx.fillRect(guided?-10:-6,-.65,2,1.3);
    }else{
      if(shot.style==='plasma'){ellipse(ctx,0,0,5,3,'#ffbd79');ellipse(ctx,0,0,2.7,1.8,'#fffbe2')}const tracer=['tracer','precision','pulse'].includes(shot.style),needle=['sabot','rail','lance','coil'].includes(shot.style),heavy=shot.style==='heavy'||shot.style==='burst',length=needle?21:tracer?(shot.style==='precision'?14:9):heavy?19:14;
      ctx.strokeStyle=shot.style==='pulse'?'#b8f0e3':needle?'#d5eef4':shot.style==='precision'?'#c6f3e8':tracer?'#fff3a9':heavy?'#ffc27b':'#ffedb2';ctx.lineWidth=needle?1.1:tracer?1.25:heavy?2.7:1.8;ctx.beginPath();ctx.moveTo(-Math.min(length,p*Math.hypot(dx,dy)),0);ctx.lineTo(2,0);ctx.stroke();
      if(!tracer&&!needle){ctx.fillStyle='#fff7dc';ctx.fillRect(0,-1,3,2)}
      if(shot.style==='burst'){ctx.globalAlpha=.65;ctx.fillStyle='#e28b4a';ctx.fillRect(-13,-1,2,1);ctx.fillRect(-20,-.5,1,1)}
    }
    ctx.restore();
  }
}
function drawTerrainBackground(dpr,shakeX){
 if(!terrain)return;const pad=80,w=canvas.width,h=canvas.height,t=transform;let cache=ART.background;
 if(!Number.isFinite(t.s)||t.s<=0)return;const dx=cache?(t.x-cache.x)*dpr:0,dy=cache?(t.y-cache.y)*dpr:0;
 if(!cache||cache.source!==terrain||cache.w!==w||cache.h!==h||cache.s!==t.s||Math.abs(dx)>pad-12||Math.abs(dy)>pad-12||cache.dpr!==dpr){
  const off=cache?.image||document.createElement('canvas');if(off.width!==w+pad*2||off.height!==h+pad*2){off.width=w+pad*2;off.height=h+pad*2}const c=off.getContext('2d',{alpha:false});c.setTransform(1,0,0,1,0,0);c.fillStyle='#a5936b';c.fillRect(0,0,off.width,off.height);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.setTransform(dpr*t.s,0,0,dpr*t.s,dpr*t.x+pad,dpr*t.y+pad);if(terrain.groundTile){const left=-(t.x+pad/dpr)/t.s,top=-(t.y+pad/dpr)/t.s,right=left+off.width/(dpr*t.s),bottom=top+off.height/(dpr*t.s);c.fillStyle=groundPattern(c,terrain.groundTile,terrain.pixelRatio||1);c.fillRect(left,top,right-left,bottom-top);paintTerrainContinuation(c,terrain.surroundSeed,terrain.surroundBiome,left,top,right,bottom)}c.drawImage(terrain,-(terrain.padX||0),-(terrain.padY||0),terrain.width/(terrain.pixelRatio||1),terrain.height/(terrain.pixelRatio||1));if(terrain.groundTile)paintSurroundScenery(c,terrain.surroundSeed,terrain.surroundBiome,-(t.x+pad/dpr)/t.s,-(t.y+pad/dpr)/t.s,(off.width/dpr-t.x-pad/dpr)/t.s,(off.height/dpr-t.y-pad/dpr)/t.s);
  cache=ART.background={source:terrain,w,h,s:t.s,x:t.x,y:t.y,dpr,image:off};
 }
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(cache.image,-pad+Math.round((t.x-cache.x+shakeX)*dpr),-pad+Math.round((t.y-cache.y)*dpr));ctx.restore();
}
function draw(dt,time){
  if(home){if(!modalOpen&&!MATERIALS.pending.size){ART.frameUse.clear();trimArt()}const r=canvas.getBoundingClientRect(),d=clamp(window.devicePixelRatio||1,1,2);if(canvas.width!==Math.round(r.width*d)||canvas.height!==Math.round(r.height*d)){canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d)}ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#10191d';ctx.fillRect(0,0,canvas.width,canvas.height);return}
  const finishing=!!(battle?.result||battle?.waveCleared);if(!paused&&!modalOpen||finishing)UNIT_VIEWS.clock+=Math.max(0,dt);drawTacticalOverview();updateInterfaceMotion(dt);tickWrecks((paused||modalOpen)&&!finishing?0:dt);if(finishing&&!ARRIVAL_CLOCK.get(battle))tickArrivalVisuals(dt*speed);if(battle)ARRIVAL_CLOCK.delete(battle);ART.frameUse.clear();const rect=canvas.getBoundingClientRect(),DPR=clamp(window.devicePixelRatio||1,1,profile.settings.quality==='high'?2:profile.settings.quality==='balanced'?1.5:1),w=Math.round(rect.width*DPR),h=Math.round(rect.height*DPR);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#a5936b';ctx.fillRect(0,0,rect.width,rect.height);const view=battlefieldRect(),s=Math.min(view.width/WORLD.w,view.height/WORLD.h)*(home?1:camera.zoom);if(!home)clampCamera(view,s);transform={x:(view.width-WORLD.w*s)/2+(home?0:camera.panX),y:(view.height-WORLD.h*s)/2+(home?0:camera.panY),s};
  const shakeX=strikeShake>0?(Math.random()-.5)*strikeShake:0;drawTerrainBackground(DPR,shakeX);ctx.save();ctx.translate(transform.x+shakeX,transform.y);ctx.scale(s,s);strikeShake=Math.max(0,strikeShake-dt*20);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';const nodes=currentNodes(),groups=battle&&!home?battle.groups:[];if(!home)drawScars();
  for(const t of trails){t.t+=dt;const p=t.t/t.life;if(dustSprite){ctx.globalAlpha=(1-p)*.19;const z=22+p*38;ctx.drawImage(dustSprite,t.x-z/2-p*6,t.y-z/2-p*5,z,z)}}ctx.globalAlpha=1;trails=trails.filter(t=>t.t<t.life);if(trails.length>260)trails.splice(0,trails.length-260);
  const inspected=!home&&nodes[hover!==null?hover:selected[0]];if(inspected?.gun){const p=gunPosition(inspected),r=gunStats(inspected).range;ctx.save();ctx.strokeStyle=inspected.owner===1?'#a7d9eb80':'#f3b29370';ctx.lineWidth=1.1;ctx.setLineDash([7,8]);ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.stroke();ctx.restore()}
  if(!home&&selected.length&&hover!==null&&nodes[hover]&&!selected.includes(hover)&&nodes[hover].type!=='entry'){
    const target=nodes[hover];for(const id of selected){const n=nodes[id];if(!n||n.owner!==1)continue;const path=n.type==='missile'?[n,target]:n.type==='air'?pathFor(n,target,'heli',battle.seed):tankOrder(n,target)?.path;if(!path)continue;pathLine(ctx,path,'#24342f88',5);pathLine(ctx,path,target.owner===1?'#a4d8ceca':'#ebc782e5',2.5,[12,8])}
  }
  const visible=(x,y,r=175)=>x*transform.s+transform.x>-r*transform.s&&x*transform.s+transform.x<rect.width+r*transform.s&&y*transform.s+transform.y>-r*transform.s&&y*transform.s+transform.y<rect.height+r*transform.s;const ground=nodes.filter(n=>visible(n.x,n.y)).map(n=>({type:'base',y:n.y,n})),air=[];
  for(const g of groups){const count=convoyFigureCount(g),depthRanks=convoyDepthState(g),depthYs=depthRanks?convoyDepthCoordinates(depthRanks,g):null,v=VEHICLES[g.vehicle],radius=g.kind==='tank'?(112*.8+20)*v.size+8:130*.8*v.size+48;for(let i=count-1;i>=0;i--){const q=depthRanks?depthRanks.poses[i]:convoyPose(g,i);if(!q)continue;if(!visible(q.x,q.y))continue;const item={g,i,sortId:g.id,depthY:depthYs?.[i]??q.y,depthIndex:depthRanks?.[i]??i*unitViewTokens(g).depthSign,token:unitViewTokens(g)[i],x:q.x,y:q.y,angle:q.angle,type:'tank',paint:visible(q.x,q.y,radius)};if(g.kind==='heli')air.push(item);else ground.push(item)}}
  for(const v of ARRIVAL_VISUALS){const retained=ARRIVAL_RENDER.get(v),depthRanks=retained?.views?.depthRanks,depthYs=depthRanks?convoyDepthCoordinates(depthRanks,v,true):null;for(let i=v.drawCount-1;i>=0;i--){const p=depthRanks?depthRanks.poses[i]:arrivalPose(v,i);if(p.alpha<=0||!visible(p.x,p.y))continue;const item={type:'arrival',v,i,p,y:p.y,depthY:depthYs?.[i]??p.y,sortId:retained?.sortId||0,depthIndex:depthRanks?.[i]??i*(retained?.views?.depthSign||-1)};(v.kind==='heli'?air:ground).push(item)}}
  for(const v of WRECK_VISUALS)if(visible(v.x,v.y))ground.push({type:'wreck',y:v.y,v});
  ground.sort(sceneDepthOrder);air.sort(sceneDepthOrder);
  for(const item of ground){if(item.type==='wreck'){drawWreck(item.v,time);continue}if(item.type==='arrival'){drawArrivalFigure(item.v,item.i,time,item.p);continue}if(item.type==='base'){drawBase(item.n,time);continue}const {g}=item,v=VEHICLES[g.vehicle],pose=item.paint?unitHeadingPose(item.token,item.i===0?convoyHullBearing(g):item.angle,g.turretAngle||0,item.i===0?g.hullAngle:item.angle):null,a=pose?.turret??g.turretAngle??0;if(item.paint)withUnitView(ctx,item.token,()=>drawTankModel(ctx,item.x,item.y,pose.hull,a,g.owner,1,v,g.recoil||0));if(item.paint&&item.i===0&&g.flash>0)muzzleFlash(ctx,item.x+Math.cos(a)*g.stats.muzzle-Math.sin(a)*(g.flashOffset||0),item.y+Math.sin(a)*g.stats.muzzle+Math.cos(a)*(g.flashOffset||0)-(g.vehicle==='lancer'?6:9),a,g.stats.style);if(profile.settings.quality!=='low'&&frame%6===0&&!paused&&!modalOpen)trails.push({x:item.x-Math.cos(item.angle)*27,y:item.y-Math.sin(item.angle)*27,t:0,life:1.6})}
  for(const item of air){if(item.type==='arrival'){drawArrivalFigure(item.v,item.i,time,item.p,true);continue}if(item.paint)withUnitView(ctx,item.token,()=>drawAircraftModel(ctx,item.x,item.y,item.i===0?item.g.hullAngle:item.angle,item.g.owner,1,time,VEHICLES[item.g.vehicle],true))}
  for(const item of air){if(item.type==='arrival'){drawArrivalFigure(item.v,item.i,time,item.p);continue}if(!item.paint)continue;const g=item.g,v=VEHICLES[g.vehicle],a=item.i===0?g.hullAngle:item.angle;withUnitView(ctx,item.token,()=>{ctx.save();ctx.translate(item.x,item.y-28+Math.sin(time*3+item.i)*1.1);ctx.rotate((g.bank||0)*.22);ctx.scale(1,1-Math.abs(g.bank||0)*.10);drawAircraftModel(ctx,0,0,a,g.owner,1,time+item.i,v);ctx.restore()});if(item.i===0&&g.flash>0)muzzleFlash(ctx,item.x+Math.cos(g.turretAngle)*g.stats.muzzle-Math.sin(g.turretAngle)*(g.flashOffset||0),item.y-34+Math.sin(g.turretAngle)*g.stats.muzzle+Math.cos(g.turretAngle)*(g.flashOffset||0),g.turretAngle,v.style,.8)}
  for(const g of groups){const p=onPath(g,g.p),y=p.y-(g.kind==='heli'?91:59),label=String(Math.ceil(g.n)),fontSize=Math.max(24,15/transform.s);if(!visible(p.x,y,Math.max(fontSize*1.5,fontSize*label.length)+6))continue;ctx.save();ctx.textAlign='center';ctx.font='700 '+fontSize+'px UIDisplay,Arial';ctx.lineWidth=3.5;ctx.strokeStyle='#132630';ctx.strokeText(label,p.x,y);ctx.fillStyle=TEAM[g.owner].ui;ctx.fillText(label,p.x,y);ctx.fillStyle='#17303ad9';ctx.fillRect(p.x-17,y+5,34,3);ctx.fillStyle=TEAM[g.owner].ui;ctx.fillRect(p.x-17,y+5,34*clamp(g.n/(g.initialN||g.n),0,1),3);ctx.restore()}
  drawProjectiles();drawInterceptors();renderEffects(dt);for(const n of nodes)if(visible(n.x,n.y))drawBaseLabel(n);
  if(!home&&focusBase>=0&&nodes[focusBase]){const n=nodes[focusBase];ctx.strokeStyle='#f1cf94';ctx.lineWidth=1;hexPath(ctx,n.x,n.y,104);ctx.stroke()}
  if(!home&&hover!==null&&selected.length&&nodes[hover]&&!selected.includes(hover)){
    const n=nodes[hover];let count=0;for(const id of selected){const source=nodes[id];if(source?.owner===1&&(source.type==='air'||tankOrder(source,n)))count+=Math.floor(source.units*fraction)}const launcher=nodes[selected[0]],salvo=launcher?.type==='missile',rounds=salvo?Math.max(1,Math.floor(Math.floor(launcher.units)*fraction)):0;const firstStop=launcher&&launcher.type!=='air'&&launcher.type!=='missile'?tankOrder(launcher,n)?.targetId:null,via=firstStop!==null&&firstStop!==undefined&&firstStop!==n.id;const text=salvo?(Math.floor(launcher.units)?'FIRE / '+rounds+' MISSILES':'NO MISSILES READY'):count?`${via?'PARK AT '+nodes[firstStop].name:n.owner===1?'REINFORCE':'ATTACK'} / ${count} UNITS`:'NO CLEAR ROAD ROUTE';const orderFont=Math.max(18,14/(transform?.s||1)),orderHeight=orderFont+14,orderTop=n.y-107-orderHeight;ctx.font='700 '+orderFont+'px UIBody,Arial';const tw=ctx.measureText(text).width;ctx.fillStyle='#142933ee';ctx.fillRect(n.x-tw/2-12,orderTop,tw+24,orderHeight);ctx.strokeStyle='#b2986a';ctx.lineWidth=1;ctx.strokeRect(n.x-tw/2-12,orderTop,tw+24,orderHeight);ctx.fillStyle='#edcf98';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,n.x,orderTop+orderHeight/2);
  }
  const selectedSite=nodes[selected[0]];if(targeting||!home&&selectedSite?.type==='missile'){ctx.strokeStyle='#ebc185';ctx.lineWidth=2;ctx.beginPath();ctx.arc(pointer.worldX,pointer.worldY,targeting==='missile'||selectedSite?.type==='missile'?missileStats(1).radius:65,0,Math.PI*2);ctx.moveTo(pointer.worldX-80,pointer.worldY);ctx.lineTo(pointer.worldX+80,pointer.worldY);ctx.moveTo(pointer.worldX,pointer.worldY-80);ctx.lineTo(pointer.worldX,pointer.worldY+80);ctx.stroke()}
  ctx.restore();const edge=ctx.createLinearGradient(0,0,0,rect.height);edge.addColorStop(0,'#102d3b30');edge.addColorStop(.16,'#102d3b00');edge.addColorStop(.86,'#102d3b00');edge.addColorStop(1,'#102d3b44');ctx.fillStyle=edge;ctx.fillRect(0,0,rect.width,rect.height);trimArt();drawSelectionBox();
}

function drawTheaterMissiles(){for(const m of battle?.missiles||[]){if(m.t<0||m.hp<=0)continue;const p=missilePoint(m),v=MISSILE_MODELS[m.model]||MISSILE_MODELS.trident,dx=m.tx-m.x,dy=m.ty-m.y-Math.cos(p.q*Math.PI)*Math.PI*v.arc,a=Math.atan2(dy,dx);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);for(let i=1;i<10;i++){ctx.globalAlpha=(1-i/10)*.19;ellipse(ctx,-i*5,0,2+i*.35,1+i*.28,'#b8c2b7')}ctx.globalAlpha=1;sprite(ctx,'missile-models',v.art,0,0,68);poly(ctx,[[-19,-1.5],[-36,0],[-19,1.5]],m.model==='tempest'?'#c5f1e4':'#ffc17a');ctx.restore()}}
function drawInterceptors(){for(const s of battle?.interceptors||[]){ctx.save();ctx.strokeStyle=s.style==='laser'?'#d6fff1':'#ffe0a6';ctx.lineWidth=s.style==='laser'?2.1:1.4;ctx.globalAlpha=s.style==='laser'?Math.max(0,1-s.t/s.life):.95;ctx.beginPath();if(s.spent){ctx.moveTo(s.x,s.y);ctx.lineTo(s.tx,s.ty)}else{const a=Math.atan2(s.ty-s.y,s.tx-s.x);ctx.moveTo(s.x-Math.cos(a)*14,s.y-Math.sin(a)*14);ctx.lineTo(s.x,s.y)}ctx.stroke();ctx.restore()}}
function drawBaseCounter(n){if(!n.counterLevel)return;drawBaseSupport(n,-1);const p=counterPosition(n),base=defenseModel(n).art*8;ctx.save();if(n.disabledUntil>(battle?.time||0))ctx.globalAlpha=.45;orientedSprite(ctx,'counter-systems',base,n.counterAngle||0,p.x,p.y,103*baseMountScale(n),0,n.owner);ctx.restore()}

function drawFactionFlag(n,time){drawFlag(n,time)}
function drawFlag(n,time){
 if(!n.owner)return;const f=flagState(n,time),x=n.x-64,y=f.flagY;ctx.save();ctx.strokeStyle='#bfc5b4';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,n.y-35);ctx.lineTo(x,f.poleTop);ctx.stroke();
 if(!f.unfurled){ctx.fillStyle=FACTIONS[n.owner].color;ctx.beginPath();ctx.moveTo(x+1,y);ctx.bezierCurveTo(x+7,y+4,x+3,y+9,x+5,y+14);ctx.lineTo(x+2,y+23);ctx.lineTo(x-1,y+18);ctx.lineTo(x,y);ctx.closePath();ctx.fill();ctx.strokeStyle='#253c3799';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x+2,y+2);ctx.quadraticCurveTo(x+4,y+12,x+2,y+20);ctx.stroke();ctx.restore();return}
 const w=f.width,h=f.height,wave=f.wave;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+w*.5,y+wave,x+w,y+2);ctx.lineTo(x+w,y+h+2);ctx.quadraticCurveTo(x+w*.5,y+h+wave,x,y+h);ctx.closePath();ctx.clip();ctx.fillStyle=FACTIONS[n.owner].color;ctx.fillRect(x,y-4,w,h+10);
 drawNationalFlag(ctx,baseFlagNation(n.owner),x,y,w,h);ctx.restore();
}
