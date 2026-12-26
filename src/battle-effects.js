let combatFrames=[],dustSprite=null;
function makeCombatArt(){
 const off=document.createElement('canvas');off.width=256;off.height=256;const c=off.getContext('2d');c.scale(2,2);const g=c.createRadialGradient(64,64,1,64,64,62);g.addColorStop(0,'#fff9d0ff');g.addColorStop(.14,'#fff0b2ef');g.addColorStop(.38,'#ffb04bb0');g.addColorStop(.67,'#a34e282a');g.addColorStop(1,'#6a463000');c.fillStyle=g;c.fillRect(0,0,128,128);ART.fire=off;
 ART.smoke=[];for(let i=0;i<6;i++){const im=document.createElement('canvas');im.width=256;im.height=256;const t=im.getContext('2d');t.scale(2,2);const rand=rng(91+i*59);for(let j=0;j<12;j++){const x=28+rand()*72,y=25+rand()*76,r=17+rand()*23,g=t.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#31352ed0');g.addColorStop(.45,'#3d403c6a');g.addColorStop(1,'#3b3b3500');t.fillStyle=g;t.fillRect(x-r,y-r,r*2,r*2)}ART.smoke.push(im)}
 dustSprite=document.createElement('canvas');dustSprite.width=dustSprite.height=256;const t=dustSprite.getContext('2d');t.scale(2,2);const d=t.createRadialGradient(64,64,0,64,64,63);d.addColorStop(0,'#b6a17d55');d.addColorStop(.60,'#a99c772e');d.addColorStop(1,'#9e916c00');t.fillStyle=d;t.fillRect(0,0,128,128);
}
function addEffect(x,y,type='hit',owner=1){if(type==='missileHit')playSound('missileImpact',x,y,.85);else if(['destroy','strike','heavyHit'].includes(type))playSound('explosion',x,y,type==='destroy'?1:.65);else if(type==='airburst')playSound('intercept',x,y);else if(type==='hit'||type==='spark')playSound('impact',x,y,.65);if(effects.length>=160)effects.splice(0,20);const node=type==='capture'?battle?.nodes.find(n=>Math.hypot(n.x-x,n.y-y)<2):null;effects.push({x,y,type,t:0,life:type==='park'?.65:type==='capture'?1.85:type==='destroy'?3:type==='strike'?2.1:type==='missileHit'?1.6:type==='spark'?.45:.85,owner,baseType:node?.type,seed:Math.random()*10000})}
function decalImage(d){if(!ART.decalArt)ART.decalArt=new Map();const key=d.kind+':'+d.seed%12;let im=ART.decalArt.get(key);if(im)return im;im=document.createElement('canvas');im.width=im.height=256;const c=im.getContext('2d');c.scale(2,2);const rand=rng(d.seed%12+71);let g=c.createRadialGradient(64,64,5,64,64,58);g.addColorStop(0,'#171c1ac0');g.addColorStop(.35,'#24272190');g.addColorStop(.72,'#26282045');g.addColorStop(1,'#24282000');c.fillStyle=g;c.fillRect(0,0,128,128);
 for(let j=0;j<24;j++){const a=rand()*Math.PI*2,r=10+rand()*42,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;c.fillStyle='#19201a25';c.beginPath();c.ellipse(x,y,4+rand()*13,2+rand()*8,a,0,Math.PI*2);c.fill()}
 if(d.kind==='crater'){ellipse(c,64,65,25,15,'#070908cf');c.strokeStyle='#c0ad824d';c.lineWidth=2;c.beginPath();c.ellipse(65,67,25,14,0,.15,Math.PI);c.stroke()}if(d.kind==='wreck'){c.save();c.translate(64,64);c.rotate(rand()*3);c.fillStyle='#171d1e73';c.fillRect(-14,-7,28,14);c.fillRect(0,-2,21,3);c.restore()}
 ART.decalArt.set(key,im);return im;
}
function drawScars(){for(const d of battle?.decals||[]){const im=decalImage(d),size=d.size*2.7;ctx.save();ctx.globalAlpha=d.intensity||.85;ctx.translate(d.x,d.y);ctx.scale(1,.72);ctx.drawImage(im,-size/2,-size/2,size,size);ctx.restore()}}
function renderEffects(dt){
 for(const e of effects){e.t+=dt;const p=clamp(e.t/e.life,0,1),rand=rng(e.seed),color=FACTIONS[e.owner]?.color||'#e0ba7a';ctx.save();
  if(e.type==='park'){ctx.globalAlpha=(1-p)*.6;ctx.strokeStyle=FACTIONS[e.owner].color;ctx.lineWidth=1.7;ctx.beginPath();ctx.ellipse(e.x,e.y+25,20+p*25,10+p*12,0,0,Math.PI*2);ctx.stroke();ctx.restore();continue}
  if(e.type==='capture'){
   ctx.globalAlpha=(1-p)*.8;ctx.strokeStyle=color;ctx.lineWidth=2.3;const r=85+p*24;if(e.baseType==='air'){ctx.beginPath();ctx.ellipse(e.x,e.y,r,r*.77,0,0,Math.PI*2);ctx.stroke()}else if(e.baseType==='missile'){ctx.beginPath();ctx.moveTo(e.x,e.y-r);ctx.lineTo(e.x+r*.9,e.y+r*.58);ctx.lineTo(e.x-r*.9,e.y+r*.58);ctx.closePath();ctx.stroke()}else{hexPath(ctx,e.x,e.y,r,.77);ctx.stroke()}
   for(let i=0;i<3;i++){const y=e.y-55-p*75+i*12;ctx.beginPath();ctx.moveTo(e.x-10,y+6);ctx.lineTo(e.x,y);ctx.lineTo(e.x+10,y+6);ctx.stroke()}
   for(let j=0;j<14;j++){const a=j*Math.PI*2/14,rr=52+p*50;ellipse(ctx,e.x+Math.cos(a)*rr,e.y+Math.sin(a)*rr*.7-p*20,1.5,1.5,color)}
   ctx.globalAlpha=Math.sin(p*Math.PI)*.9;ctx.font='700 '+Math.max(22,12/(transform?.s||1))+'px UIDisplay';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#122b33';ctx.strokeText('SECURED',e.x,e.y-110-p*17);ctx.fillStyle=color;ctx.fillText('SECURED',e.x,e.y-110-p*17);ctx.restore();continue;
  }
  if(e.type==='spark'){ctx.globalAlpha=1-p;ctx.strokeStyle=p<.3?'#fff8d5':'#dfaa68';ctx.lineWidth=1.3;for(let j=0;j<7;j++){const a=rand()*6.28,r=10+p*30;ctx.beginPath();ctx.moveTo(e.x+Math.cos(a)*r*.7,e.y+Math.sin(a)*r*.7);ctx.lineTo(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r-p*9);ctx.stroke()}ctx.restore();continue}
  const big=e.type==='destroy'||e.type==='strike',scale=e.type==='destroy'?1.4:e.type==='strike'?1.8:e.type==='missileHit'?1.1:.65;
  if(p<.52&&ART.fire){ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.pow(1-p/.52,1.4);const size=(45+Math.sin(Math.min(1,p*3)*Math.PI*.65)*85)*scale;ctx.drawImage(ART.fire,e.x-size/2,e.y-size/2-p*17,size,size);for(let j=0;j<5;j++){const a=j*2.4+e.seed,r=p*35*scale,z=(20+rand()*22)*(1-p);ctx.drawImage(ART.fire,e.x+Math.cos(a)*r-z/2,e.y+Math.sin(a)*r*.7-z/2-p*25,z,z)}}
  ctx.globalCompositeOperation='source-over';if(p>.08&&ART.smoke?.length){for(let j=0;j<(big?5:2);j++){const start=j*.035,q=clamp((p-start)/(.95-start),0,1),size=(32+q*72)*scale;ctx.globalAlpha=Math.sin(q*Math.PI)*.52;ctx.drawImage(ART.smoke[(Math.floor(e.seed)+j)%6],e.x+(j-2)*10*scale+q*15-size/2,e.y-25*q*scale-j*8-size/2,size,size)}}
  if(p<.7){ctx.globalAlpha=(1-p/.7)*.8;ctx.strokeStyle=p<.2?'#fff4bc':'#ad7950';ctx.lineWidth=1.5;for(let j=0;j<(big?18:7);j++){const a=rand()*6.28,speed=25+rand()*65,xx=e.x+Math.cos(a)*p*speed*scale,yy=e.y+Math.sin(a)*p*speed*.7*scale-p*(1-p)*48;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx-Math.cos(a)*(3+rand()*5),yy-Math.sin(a)*3);ctx.stroke()}}
  if(big&&p<.55){ctx.globalAlpha=(1-p/.55)*.24;ctx.strokeStyle='#d9c9a6';ctx.lineWidth=5*(1-p);ctx.beginPath();ctx.ellipse(e.x,e.y,15+p*120*scale,9+p*62*scale,0,0,Math.PI*2);ctx.stroke()}
  ctx.restore();
 }
 effects=effects.filter(e=>e.t<e.life);
}
