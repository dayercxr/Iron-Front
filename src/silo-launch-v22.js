                                                                              
                                                                              
const SILO_PORTS=new WeakMap();let siloWellArt=null;
function siloLaunchPorts(n){
 const variant=baseAppearance(n),key=baseArtKey(n.type,n.owner,n.level,variant),cached=SILO_PORTS.get(n);if(cached&&cached.x===n.x&&cached.y===n.y&&cached.key===key)return cached.ports;
 const k=285/17.5,meta=ART_META[key];let ports;
 if(meta?.launchPorts?.length)ports=meta.launchPorts.map(p=>({x:n.x+p.x*k,y:n.y-p.y*k*Math.sqrt(3)/2-p.z*k*.5,rx:p.radius*k,ry:p.radius*k*Math.sqrt(3)/2}));
 else{const fit=variant===2?.7871830546575563:.99,tubes=variant===0?[[0,.85,1.10]]:variant===1?[[-1.25,.25,1.02],[1.25,.25,1.02]]:[[-1.12,-.47,.38],[0,-.47,.38],[1.12,-.47,.38],[-1.12,.65,.38],[0,.65,.38],[1.12,.65,.38],[-1.12,1.77,.38],[0,1.77,.38],[1.12,1.77,.38]];ports=tubes.map(([x,y,r])=>({x:n.x+x*fit*k,y:n.y-(y-.40)*fit*k*Math.sqrt(3)/2-(variant===2?.83:.51)*k*.5,rx:r*fit*k*.80,ry:r*fit*k*.80*Math.sqrt(3)/2}))}
 SILO_PORTS.set(n,{x:n.x,y:n.y,key,ports});return ports;
}
function drawSiloLaunchWells(n){
 const ports=siloLaunchPorts(n),firing=(battle?.missiles||[]).filter(m=>m.source===n.id&&m.t>=0&&m.t<.85/(m.launchTimeScale||1));
 if(!firing.length){for(const m of battle?.missiles||[])if(m.source===n.id&&m.launchVersion===1)drawSiloGroundExhaust(m);return}
 if(!siloWellArt){siloWellArt=document.createElement('canvas');siloWellArt.width=siloWellArt.height=192;const c=siloWellArt.getContext('2d'),g=c.createRadialGradient(93,102,8,96,96,94);g.addColorStop(0,'#080f11');g.addColorStop(.8,'#101a1c');g.addColorStop(1,'#273230');c.fillStyle=g;c.beginPath();c.arc(96,96,96,0,Math.PI*2);c.fill()}
 for(const port of ports){const shot=firing.find(m=>Math.hypot(m.x-port.x,m.y-port.y)<1);if(!shot)continue;ctx.save();ctx.globalAlpha=clamp((.85-shot.t*(shot.launchTimeScale||1))/.20,0,1);ctx.drawImage(siloWellArt,port.x-port.rx,port.y-port.ry,port.rx*2,port.ry*2);ctx.restore()}
 for(const m of battle?.missiles||[])if(m.source===n.id&&m.launchVersion===1)drawSiloGroundExhaust(m);
}
function missilePoint(m){
 const q=clamp(m.t/m.duration,0,1),v=MISSILE_MODELS[m.model]||MISSILE_MODELS.trident,groundX=m.x+(m.tx-m.x)*q,groundY=m.y+(m.ty-m.y)*q;
 if(m.launchVersion!==1)return{x:groundX,y:groundY-Math.sin(q*Math.PI)*v.arc,groundX,groundY,q,angle:Math.atan2(m.ty-m.y-Math.cos(q*Math.PI)*Math.PI*v.arc,m.tx-m.x)};
 const lift=Math.min(.38/(m.launchTimeScale||1),m.duration*.30),t=Math.max(0,m.t);
 if(t<lift){const u=t/lift;return{x:m.x,y:m.y+24*(1-u)-44*u*u,groundX,groundY,q,angle:-Math.PI/2,emerging:true,emergence:u}}
 const u=clamp((t-lift)/(m.duration-lift),0,1),a=1-u,y0=m.y-44,control=Math.min(240,Math.max(v.arc,112*(m.duration-lift)/lift/3)),y1=y0-control,y2=m.ty-v.arc*.65;
 return{x:a*a*a*m.x+3*a*a*u*m.x+3*a*u*u*m.tx+u*u*u*m.tx,y:a*a*a*y0+3*a*a*u*y1+3*a*u*u*y2+u*u*u*m.ty,groundX,groundY,q,angle:Math.atan2(3*a*a*(y1-y0)+6*a*u*(y2-y1)+3*u*u*(m.ty-y2),6*a*u*(m.tx-m.x))};
}
function drawTheaterMissiles(){
 for(const m of battle?.missiles||[]){
  if(m.t<0||m.hp<=0)continue;const p=missilePoint(m),v=MISSILE_MODELS[m.model]||MISSILE_MODELS.trident;
  drawMissileWake(m);
  ctx.save();if(p.emerging){ctx.beginPath();ctx.rect(m.x-62,m.y-250,124,250);ctx.ellipse(m.x,m.y,m.portRx||10,m.portRy||8,0,0,Math.PI*2);ctx.clip()}
  ctx.translate(p.x,p.y);ctx.rotate(p.angle);if(m.launchVersion!==1)for(let i=1;i<9;i++){ctx.globalAlpha=(1-i/9)*.20;ellipse(ctx,-i*5,0,2+i*.35,1+i*.28,'#c6cabd')}ctx.globalAlpha=1;
                                                                              
                                                                           
  const meta=ART_META['missile-models'],f=meta.frames[v.art],size=38*meta.cell/Math.max(f.w,f.h);ctx.save();if(f.h>f.w)ctx.rotate(Math.PI/2);sprite(ctx,'missile-models',v.art,(meta.cell/2-f.ox-f.w/2)/meta.cell*size,(meta.cell/2-f.oy-f.h/2)/meta.cell*size,size);ctx.restore();
  drawMissileMotor(m,p);ctx.restore();
 }
}

                                                                                
                                                                                  
let SILO_EXHAUST_ART=null;
function siloExhaustArt(){
 if(SILO_EXHAUST_ART)return SILO_EXHAUST_ART;
 SILO_EXHAUST_ART=[0,1,2].map(i=>{const off=document.createElement('canvas');off.width=off.height=192;const c=off.getContext('2d'),random=rng(18031+i*7919);
  for(let j=0;j<14;j++){const x=51+random()*90,y=56+random()*80,r=21+random()*30,g=c.createRadialGradient(x-r*.15,y-r*.2,1,x,y,r);g.addColorStop(0,i===0?'#d1cebd88':i===1?'#aeb3ab76':'#858e855f');g.addColorStop(.48,i===0?'#bbbfb36b':'#929d9158');g.addColorStop(1,'#8b948900');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}return off});return SILO_EXHAUST_ART;
}
function drawSiloGroundExhaust(m){
 const age=m.t*(m.launchTimeScale||1);if(age<0||age>1.15||m.hp<=0)return;
 const u=clamp(age/1.15,0,1),fade=Math.sin(Math.PI*u)**.7,art=siloExhaustArt(),radius=m.portRx||10;
 ctx.save();
                                                                       
 if(age<.32){ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.sin(Math.PI*age/.32)*.72;const rx=radius*(1.05+age),ry=(m.portRy||8)*(1.05+age);if(ART.fire)ctx.drawImage(ART.fire,m.x-rx,m.y-ry,rx*2,ry*2)}
 ctx.globalCompositeOperation='source-over';
 for(let i=0;i<5;i++){const delay=i*.035,t=age-delay;if(t<=0)continue;const q=clamp(t/1.15,0,1),a=m.id*1.71+i*Math.PI*2/5,spread=radius*.35+q*25,size=radius*.9+9+q*32,x=m.x+Math.cos(a)*spread,y=m.y+Math.sin(a)*spread*.56;ctx.globalAlpha=fade*(.29-i*.024);ctx.drawImage(art[(m.id+i)%3],x-size*.5,y-size*.27,size,size*.54)}
 ctx.restore();
}
function drawMissileMotor(m,p){
 const age=m.t*(m.launchTimeScale||1),throttle=p.emerging?clamp((age-.015)/.085,0,1):1;if(!throttle)return;
 const flicker=1+Math.sin(m.t*91+m.id)*.12+Math.sin(m.t*157+m.id*.7)*.06,length=(p.emerging?12+22*p.emergence:26)*flicker*throttle,width=(p.emerging?2.1:2.5)*throttle;
 ctx.save();ctx.globalCompositeOperation='screen';
 const g=ctx.createLinearGradient(-17,0,-19-length,0);g.addColorStop(0,'#f4fff5f0');g.addColorStop(.18,'#fff2b7e0');g.addColorStop(.48,'#f5a453a8');g.addColorStop(1,'#e06c2400');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-17,-width);ctx.bezierCurveTo(-24,-width*1.3,-24-length*.55,-width*.45,-19-length,0);ctx.bezierCurveTo(-24-length*.55,width*.45,-24,width*1.3,-17,width);ctx.closePath();ctx.fill();
 poly(ctx,[[-17,-width*.46],[-26-length*.28,0],[-17,width*.46]],'#fff9dfdc');ctx.restore();
}
function drawMissileWake(m){
 if(m.launchVersion!==1||m.t<.12)return;const art=siloExhaustArt();
 for(let i=8;i>=1;i--){const age=i*.038,t=m.t-age;if(t<.06)continue;const sample=missilePoint({...m,t}),r=3+age*17;if(sample.emerging)continue;ctx.save();ctx.globalAlpha=(1-i/9)*.22;ctx.drawImage(art[(m.id+i)%3],sample.x-r,sample.y-r*.70,r*2,r*1.4);ctx.restore()}
}
