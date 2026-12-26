                                                                           
                                                                       
const ART = {ready:false};
function preloadArt() {
  const jobs=Object.entries(ART_PACK).map(([key,src])=>new Promise((resolve,reject)=>{
    const img=new Image(); img.onload=()=>{ART[key]=img;resolve()};img.onerror=reject;img.src=src;
  }));
  return Promise.all(jobs).then(()=>{ART.ready=true;makeCombatArt();return true});
}
function sprite(c,key,index,x,y,w,h=w) {
  const img=ART[key];if(!img)return;
  c.drawImage(img,(index%8)*224,Math.floor(index/8)*224,224,224,x-w/2,y-h/2,w,h);
}
function facing(a){return ((Math.round(a/(Math.PI*2)*16)%16)+16)%16}
function tank(c,x,y,a,owner,scale=1,model=0){sprite(c,'tanks',(owner===2?48:0)+model*16+facing(a),x,y,112*scale)}
function helicopter(c,x,y,a,owner,scale=1,time=0,model=0,shadow=false){
  if(shadow){c.save();c.globalAlpha=.20;ellipse(c,x+15,y+17,45*scale,17*scale,'#22281c');c.restore();return}
  sprite(c,'helicopters',(owner===2?32:0)+model*16+facing(a),x,y,130*scale);
  const mx=x-Math.cos(a)*5.7*scale,my=y-14*scale+Math.sin(a)*-4*scale,r=58*scale;
  c.save();c.translate(mx,my);c.strokeStyle='#262b2466';c.lineWidth=1.1;c.beginPath();c.ellipse(0,0,r,r*.866,0,0,Math.PI*2);c.stroke();
  ellipse(c,0,0,r,r*.866,'#b7b7a00e');
  for(let j=0;j<4;j++){const angle=time*47+j*Math.PI/2;c.strokeStyle=j%2?'#d0cfb864':'#2a302b99';c.lineWidth=3*scale;c.beginPath();c.moveTo(Math.cos(angle)*5,Math.sin(angle)*4.33);c.lineTo(Math.cos(angle)*r,Math.sin(angle)*r*.866);c.stroke()}
  ellipse(c,0,0,3.4*scale,3*scale,'#424d3d');c.restore();
}
function hasRiver(seed){return seed%4===1}
function generateTerrain(seed,biome,nodes){
  const rand=rng(seed+97),off=document.createElement('canvas');off.width=WORLD.w;off.height=WORLD.h;
  const c=off.getContext('2d',{alpha:false});
  const colors=biome==='snow'?{base:[196,200,190],road:'#a69d86',dark:'#75796a',grass:'#666f5048'}:biome==='green'?{base:[139,142,91],road:'#a99b74',dark:'#75745c',grass:'#6c783943'}:{base:[184,163,117],road:'#cbb688',dark:'#8e8263',grass:'#82744535'};
                                                                                        
  const tw=400,th=238,small=document.createElement('canvas');small.width=tw;small.height=th;const sc=small.getContext('2d'),data=sc.createImageData(tw,th);
  for(let yy=0;yy<th;yy++)for(let xx=0;xx<tw;xx++){
    const x=xx*4,y=yy*4,n=fbm(x/230,y/230,seed),sand=noise(x/36,y/36,seed+3),i=(yy*tw+xx)*4;
    let patch=(n-.48)*29+(sand-.5)*8,grit=(rand()-.5)*9;
    for(let k=0;k<3;k++)data.data[i+k]=colors.base[k]+patch+grit+(k===2?(n-.5)*-13:0);
    data.data[i+3]=255;
  }
  sc.putImageData(data,0,0);c.drawImage(small,0,0,WORLD.w,WORLD.h);
  for(let i=0;i<58000;i++){const x=rand()*1600,y=rand()*950,r=rand();c.fillStyle=r<.45?'#382e1c19':r<.80?'#fff5d51c':'#796c4520';c.fillRect(x,y,r<.05?2.4:1,.7+rand()*1.1)}
                                                                                        
  for(let j=0;j<85;j++){
    let x=rand()*1600,y=rand()*950;c.beginPath();c.moveTo(x,y);
    for(let k=0;k<7;k++){x+=8+rand()*15;y+=rand()*12-5;c.lineTo(x,y)}
    c.lineWidth=.5+rand()*1.3;c.strokeStyle=biome==='snow'?'#77756113':'#8a774815';c.stroke();
  }
  if(hasRiver(seed)){
    let pts=[];for(let y=-40;y<1000;y+=7)pts.push({x:riverX(y,seed),y});
    pathLine(c,pts,'#636c4a66',67);pathLine(c,pts,'#777958',43);pathLine(c,pts,'#526e65',30);pathLine(c,pts,'#729183',23);
    for(let i=0;i<220;i++){const y=rand()*950,x=riverX(y,seed)+(rand()-.5)*22;c.strokeStyle='#d5dfb92f';c.lineWidth=.7;c.beginPath();c.moveTo(x,y);c.lineTo(x-2,y+5+rand()*14);c.stroke()}
  }
                                                                                     
  roads=[];const used=new Set();
  for(const a of nodes)for(const b of nodes.filter(n=>n!==a).sort((b,d)=>dist(a,b)-dist(a,d)).slice(0,3)){
    const key=[a.id,b.id].sort((a,b)=>a-b).join('-');if(used.has(key))continue;used.add(key);roads.push(pathFor(a,b,'tank',seed));
  }
  for(const pts of roads){pathLine(c,pts,'#504c3021',25);pathLine(c,pts,colors.road+'ab',19);pathLine(c,pts,'#ebd5a02a',12);pathLine(c,pts,'#72634424',2,[3,7]);
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],angle=Math.atan2(b.y-a.y,b.x-a.x);for(const side of [-5,5]){const x=-Math.sin(angle)*side,y=Math.cos(angle)*side;pathLine(c,[{x:a.x+x,y:a.y+y},{x:b.x+x,y:b.y+y}],'#88774f2b',1.3)}}
  }
  if(hasRiver(seed))for(const y of [235,480,735]){const x=riverX(y,seed);c.save();c.translate(x,y);c.fillStyle='#222f2766';c.fillRect(-49,5,98,18);c.fillStyle='#8e8e77';c.fillRect(-47,-10,94,20);c.fillStyle='#d0c29d';c.fillRect(-48,-11,96,3);c.fillRect(-48,9,96,3);for(let i=-44;i<48;i+=6){c.fillStyle='#3e4a3f33';c.fillRect(i,-7,1,15)}c.restore()}
  function roadDist(x,y){let d=1e9;for(const p of roads)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);d=Math.min(d,Math.hypot(x-a.x-t*dx,y-a.y-t*dy))}return d}
  const objects=[];
  for(let i=0;i<195;i++){
    const x=rand()*1600,y=rand()*950;if(nodes.some(n=>Math.hypot(x-n.x,y-n.y)<135)||roadDist(x,y)<57||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<35))continue;
    const h=fbm(x/260,y/260,seed+11);
    if(h>.52){objects.push({x,y,index:Math.floor(rand()*5),size:110+rand()*116})}
    else if((biome==='green'||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<150)||rand()<.23)&&rand()<.7){objects.push({x,y,index:5+Math.floor(rand()*3),size:112+rand()*45})}
  }
  for(let i=0;i<8;i++){
    const x=100+rand()*1400,y=110+rand()*730;
    if(nodes.some(n=>Math.hypot(x-n.x,y-n.y)<150)||roadDist(x,y)<50||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<100))continue;
    objects.push({x,y,index:8+Math.floor(rand()*4),size:150+rand()*70});
  }
  objects.sort((a,b)=>a.y-b.y);
  if(ART.ready)for(const o of objects){
    sprite(c,'props',biome==='snow'&&o.index>=5&&o.index<=7?12+(Math.floor(o.x)%2):o.index,o.x,o.y,o.size);
  }
  for(const n of nodes){
    const g=c.createRadialGradient(n.x,n.y,25,n.x,n.y,113);g.addColorStop(0,'#b9a47428');g.addColorStop(1,'#b9a47400');c.fillStyle=g;c.fillRect(n.x-114,n.y-114,228,228);
    for(let i=0;i<9;i++){const a=rand()*Math.PI*2,r=85+rand()*24;c.fillStyle='#cabc9873';ellipse(c,n.x+Math.cos(a)*r,n.y+Math.sin(a)*r*.7,1+rand()*3,1+rand()*2,'#756d4c3b')}
  }
  return off;
}
function hexPath(c,x,y,r,flat=.78){c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*flat;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.closePath()}
function drawFlag(n,time){
  if(!n.owner)return;const x=n.x-64,y=n.y-35,w=29,h=17,top=y-55,wave=Math.sin(time*5+n.id)*2;
  ctx.strokeStyle='#252c2499';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(x+2,y+2);ctx.lineTo(x+2,top+2);ctx.stroke();ctx.strokeStyle='#bdbfb0';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,top);ctx.stroke();
  ctx.save();ctx.beginPath();ctx.moveTo(x,top);ctx.quadraticCurveTo(x+w*.5,top+wave,x+w,top+2);ctx.lineTo(x+w,top+h+2);ctx.quadraticCurveTo(x+w*.5,top+h+wave,x,top+h);ctx.clip();
  ctx.fillStyle='#e7e2cb';ctx.fillRect(x,top,w,h+3);
  if(n.owner===1){ctx.fillStyle='#a24c3d';for(let i=0;i<7;i++)ctx.fillRect(x,top+i*2.6,w,1.3);ctx.fillStyle='#284d72';ctx.fillRect(x,top,13,9);ctx.fillStyle='#eee8d3';for(let row=0;row<3;row++)for(let col=0;col<4;col++)ctx.fillRect(x+2+col*2.7,top+1.2+row*2.6,.8,.8)}else{ctx.fillStyle='#416591';ctx.fillRect(x,top+6,w,6);ctx.fillStyle='#b14e3b';ctx.fillRect(x,top+12,w,8)}ctx.restore();
}
function drawBase(n,time){
  const active=!home&&selected.includes(n.id),lit=!home&&hover===n.id,scale=currentNodes().length>12?.94:1;
  if(active||lit){ctx.save();ctx.strokeStyle=active?'#e9dc67':'#f0e7c399';ctx.lineWidth=active?3:1.5;hexPath(ctx,n.x,n.y+2,96*scale,.76);ctx.stroke();if(active){ctx.globalAlpha=.16+.09*Math.sin(time*4);ctx.fillStyle='#f5ed8b';ctx.fill()}ctx.restore()}
  const index=n.owner*5+['hq','armor','air','relay','fort'].indexOf(n.type);
  sprite(ctx,'bases',index,n.x,n.y,270*scale);
  drawFlag(n,time);
  if(n.type==='armor'||n.type==='hq')tank(ctx,n.x+14,n.y+29,-.1,n.owner,.49,n.owner===1?(has('m1a3')?2:has('m1a2')?1:0):0);
  ctx.save();ctx.textAlign='center';ctx.font='bold 29px Arial, sans-serif';ctx.lineJoin='round';ctx.lineWidth=4.5;ctx.strokeStyle='#1d241fe6';ctx.strokeText(Math.floor(n.units),n.x+4,n.y-75);ctx.fillStyle=n.owner===0?'#e5e1ce':n.owner===1?'#d8eeff':'#ffe2d9';ctx.fillText(Math.floor(n.units),n.x+4,n.y-75);ctx.restore();
  if(n.level){ctx.fillStyle='#efe59a';for(let i=0;i<n.level;i++){ctx.strokeStyle='#4f4a32';ctx.lineWidth=1.1;ctx.fillRect(n.x-13+i*11,n.y-65,7,5);ctx.strokeRect(n.x-13+i*11,n.y-65,7,5)}}
  if(active||lit){ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#232a22';ctx.strokeText(n.name+' / '+TYPES[n.type].short,n.x,n.y+91);ctx.fillStyle='#ede6cc';ctx.fillText(n.name+' / '+TYPES[n.type].short,n.x,n.y+91)}
}
let combatFrames=[],dustSprite=null;
function makeCombatArt(){
  combatFrames=[];for(let f=0;f<14;f++){
    const p=f/13,off=document.createElement('canvas');off.width=96;off.height=96;const c=off.getContext('2d'),im=c.createImageData(96,96),rad=19+p*22;
    for(let y=0;y<96;y++)for(let x=0;x<96;x++){
      const dx=x-48,dy=y-51+p*11,d=Math.hypot(dx,dy*.91)/rad,n=fbm(x*.10,y*.10,713+f*.2),v=clamp(1-d+(n-.48)*.80,0,1),heat=clamp(1.02-p*1.7-d*.4+(n-.5)*.40,0,1),i=(y*96+x)*4;
      im.data[i]=Math.min(255,47+heat*330);im.data[i+1]=46+Math.pow(heat,2.2)*205;im.data[i+2]=39+Math.pow(heat,5)*133;im.data[i+3]=Math.min(255,v*620*(1-p*.88));
    }c.putImageData(im,0,0);combatFrames.push(off);
  }
  dustSprite=document.createElement('canvas');dustSprite.width=64;dustSprite.height=64;const c=dustSprite.getContext('2d'),g=c.createRadialGradient(30,31,2,32,32,29);g.addColorStop(0,'#d6c29975');g.addColorStop(.4,'#c5ad7560');g.addColorStop(1,'#bda16d00');c.fillStyle=g;c.fillRect(0,0,64,64);
}
function addEffect(x,y,type='hit',owner=1){if(effects.length>140)effects.splice(0,25);effects.push({x,y,type,t:0,life:type==='capture'?1.7:type==='strike'?2.0:.95,owner,seed:Math.random()*100})}
function renderEffects(dt){
  for(const e of effects){e.t+=dt;const p=e.t/e.life;
    if(e.type==='capture'){ctx.save();ctx.globalAlpha=(1-p)*.75;ctx.strokeStyle=TEAM[e.owner].ui;ctx.lineWidth=3;hexPath(ctx,e.x,e.y,55+p*75);ctx.stroke();ctx.restore()}
    else if(combatFrames.length){const im=combatFrames[Math.min(13,Math.floor(p*14))],size=e.type==='strike'?220:104;ctx.save();ctx.globalAlpha=clamp((1-p)*3,0,1);ctx.drawImage(im,e.x-size/2,e.y-size/2-p*14,size,size);ctx.restore();
      if(p<.55){ctx.fillStyle=p<.18?'#fff1ab':'#d8b878';for(let j=0;j<5;j++){const a=e.seed+j*2.4,r=p*73*(e.type==='strike'?1.5:1);ctx.fillRect(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r-p*22,2.0,1.4)}}
    }
  }effects=effects.filter(e=>e.t<e.life);
}
function draw(dt,time){
  const rect=canvas.getBoundingClientRect(),DPR=clamp(window.devicePixelRatio||1,1,profile.settings.quality==='high'?2:profile.settings.quality==='balanced'?1.5:1),w=Math.round(rect.width*DPR),h=Math.round(rect.height*DPR);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#ab976c';ctx.fillRect(0,0,rect.width,rect.height);
  const aspect=rect.width/rect.height,fill=aspect>=1.35&&aspect<=2.15;
  const s=fill?Math.max(rect.width/WORLD.w,rect.height/WORLD.h):Math.min(rect.width/WORLD.w,rect.height/WORLD.h);transform={x:(rect.width-WORLD.w*s)/2,y:(rect.height-WORLD.h*s)/2,s};
  ctx.save();let shake=strikeShake>0?(Math.random()-.5)*strikeShake:0;ctx.translate(transform.x+shake,transform.y);ctx.scale(s,s);strikeShake=Math.max(0,strikeShake-dt*20);if(terrain)ctx.drawImage(terrain,0,0);
  const nodes=currentNodes(),groups=battle&&!home?battle.groups:[];
                                                                   
  for(const t of trails){t.t+=dt;let p=t.t/t.life;if(dustSprite){ctx.globalAlpha=(1-p)*.23;let z=23+p*44;ctx.drawImage(dustSprite,t.x-z/2-p*7,t.y-z/2-p*5,z,z)}}ctx.globalAlpha=1;trails=trails.filter(t=>t.t<t.life);if(trails.length>330)trails.splice(0,trails.length-330);
  if(!home&&selected.length&&hover!==null&&!selected.includes(hover)){
    const target=nodes[hover];for(const id of selected){const n=nodes[id];if(!n||n.owner!==1)continue;const path=pathFor(n,target,n.type==='air'?'heli':'tank',battle.seed);pathLine(ctx,path,'#29311a88',5);pathLine(ctx,path,target.owner===1?'#93b86bc9':'#d9d466df',2.7,[12,8]);const a=path[path.length-2],ang=Math.atan2(target.y-a.y,target.x-a.x);ctx.save();ctx.translate(target.x-Math.cos(ang)*104,target.y-Math.sin(ang)*104);ctx.rotate(ang);poly(ctx,[[0,0],[-23,-10],[-17,0],[-23,10]],'#e1db6d','#343b25');ctx.restore()}
  }
  const ground=nodes.map(n=>({y:n.y,type:'base',n})),air=[];
  for(const g of groups){
    const count=Math.min(profile.settings.quality==='low'?2:4,Math.max(1,Math.ceil(g.n/(g.kind==='heli'?15:12)))),ranks=g.kind==='heli'?2:4;
    for(let i=count-1;i>=0;i--){const p=g.p-(i%ranks)*(g.kind==='heli'?102:80)/g.length;if(p<0)continue;const q=onPath(g,p),side=g.kind==='heli'&&i>=ranks?64:0;const obj={y:q.y+Math.cos(q.angle)*side,x:q.x-Math.sin(q.angle)*side,angle:q.angle,g,i};if(g.kind==='heli')air.push(obj);else ground.push({...obj,type:'tank'})}
  }
  ground.sort((a,b)=>a.y-b.y);
  for(const item of ground){if(item.type==='base'){drawBase(item.n,time);continue}const {g}=item,model=g.owner===1?(has('m1a3')?2:has('m1a2')?1:0):0;let kick=g.p>.82&&((time*2.7+g.id*.37)%1)<.08?2.2:0;tank(ctx,item.x-Math.cos(item.angle)*kick,item.y-Math.sin(item.angle)*kick,item.angle,g.owner,.91,model);if(profile.settings.quality!=='low'&&frame%6===0)trails.push({x:item.x-Math.cos(item.angle)*28,y:item.y-Math.sin(item.angle)*28,t:0,life:1.6})}
  for(const item of air)helicopter(ctx,item.x,item.y,item.angle,item.g.owner,.91,time,0,true);
  for(const item of air)helicopter(ctx,item.x,item.y-28+Math.sin(time*3+item.i)*1.1,item.angle,item.g.owner,.91,time+item.i,item.g.owner===1&&has('apache')?1:0);
  for(const g of groups){const q=onPath(g,g.p),yy=q.y-(g.kind==='heli'?88:55);ctx.save();ctx.textAlign='center';ctx.font='bold 17px Arial';ctx.lineWidth=3.7;ctx.strokeStyle='#20281fea';ctx.strokeText(Math.ceil(g.n),q.x,yy);ctx.fillStyle=TEAM[g.owner].ui;ctx.fillText(Math.ceil(g.n),q.x,yy);ctx.restore();
    const n=nodes[g.target],phase=(time*2.7+g.id*.37)%1;if(n&&n.owner!==g.owner&&g.p>.80&&phase<.18){const a=Math.atan2(n.y-q.y,n.x-q.x),mx=q.x+Math.cos(a)*39,my=q.y+Math.sin(a)*39-(g.kind==='heli'?28:7);ctx.strokeStyle='#ffeab0';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(mx+(n.x-mx)*clamp(phase*7,0,1),my+(n.y-my)*clamp(phase*7,0,1));ctx.stroke();if(phase<.06){ctx.save();ctx.translate(mx,my);ctx.rotate(a);poly(ctx,[[0,-2],[10,-5],[6,0],[15,3],[4,3]],'#ffe9a2');ctx.restore()}if(frame%18===0)addEffect(n.x+(Math.random()-.5)*46,n.y+(Math.random()-.5)*25,'hit',g.owner)}
  }
  renderEffects(dt);
  if(!home&&focusBase>=0&&nodes[focusBase]){let n=nodes[focusBase];ctx.strokeStyle='#f4e29f';ctx.lineWidth=1;hexPath(ctx,n.x,n.y,100);ctx.stroke()}
  if(!home&&hover!==null&&selected.length&&nodes[hover]&&!selected.includes(hover)){
    const n=nodes[hover],count=selected.reduce((s,id)=>s+(nodes[id]?.owner===1?Math.floor(nodes[id].units*fraction):0),0),text=`${n.owner===1?'REINFORCE':'ATTACK'}: ${count}`;ctx.font='bold 13px Arial';const tw=ctx.measureText(text).width;ctx.fillStyle='#20281feb';ctx.fillRect(n.x-tw/2-12,n.y-132,tw+24,26);ctx.strokeStyle='#b4aa78';ctx.lineWidth=1;ctx.strokeRect(n.x-tw/2-12,n.y-132,tw+24,26);ctx.fillStyle='#f0e29b';ctx.textAlign='center';ctx.fillText(text,n.x,n.y-114);
  }
  if(targeting){ctx.strokeStyle='#ebd477';ctx.lineWidth=2;ctx.beginPath();ctx.arc(pointer.worldX,pointer.worldY,66,0,7);ctx.moveTo(pointer.worldX-82,pointer.worldY);ctx.lineTo(pointer.worldX+82,pointer.worldY);ctx.moveTo(pointer.worldX,pointer.worldY-82);ctx.lineTo(pointer.worldX,pointer.worldY+82);ctx.stroke()}
  ctx.restore();
  const edge=ctx.createLinearGradient(0,0,0,rect.height);edge.addColorStop(0,'#26291e30');edge.addColorStop(.14,'#26291e00');edge.addColorStop(.87,'#26291e00');edge.addColorStop(1,'#26291e44');ctx.fillStyle=edge;ctx.fillRect(0,0,rect.width,rect.height);
}
