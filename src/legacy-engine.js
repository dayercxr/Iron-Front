
'use strict';
(()=>{
const $=id=>document.getElementById(id), canvas=$('field'), ctx=canvas.getContext('2d',{alpha:false});
const WORLD={w:1600,h:950}, KEY='ironfront.reclamation.v1';
const TEAM=[{main:'#b7b6a0',dark:'#777b66',light:'#d5d2b8',ui:'#c2c6a6'},{main:'#8d9e6e',dark:'#455d45',light:'#c1c7a0',ui:'#a6d1ff'},{main:'#a58d72',dark:'#665d4a',light:'#c8b591',ui:'#ffc0aa'}];
const TYPES={hq:{name:'Command post',rate:1.2,cap:110,short:'HQ'},armor:{name:'Armor depot',rate:1.0,cap:85,short:'ARMOR'},air:{name:'Airfield',rate:.72,cap:70,short:'AIR'},relay:{name:'Supply relay',rate:.65,cap:65,short:'RELAY'},fort:{name:'Fortified outpost',rate:.78,cap:95,short:'FORT'}};
const MISSIONS=[
 {name:'First foothold',region:'Kestrel Valley',biome:'desert',seed:410,n:9,enemy:2,start:58,opp:30,reward:160,intel:4,desc:'Secure the valley crossing and reclaim the opposition bases.',brief:'Your armored column has reached the western valley. Neutral depots are lightly defended. Secure them early, build your force, then cross the river. An abandoned airfield offers a faster route to the far bank.'},
 {name:'Broken arrow',region:'Saffron Basin',biome:'desert',seed:834,n:11,enemy:3,start:57,opp:35,reward:210,intel:5,desc:'Reopen a contested supply corridor.',brief:'Opposition armor holds the eastern approaches. The supply relays generate additional field supply. Capture one to fund air support, and keep reserves at your forward bases.'},
 {name:'High ground',region:'Verdant Reach',biome:'green',seed:221,n:12,enemy:3,start:60,opp:40,reward:260,intel:6,desc:'Dislodge an entrenched force in the highlands.',brief:'Fortified outposts absorb more damage. Use overwhelming numbers or an airstrike before the assault. Helicopters can bypass the river but are vulnerable to fortified anti-air defenses.'},
 {name:'White silence',region:'Orison Pass',biome:'snow',seed:591,n:13,enemy:4,start:66,opp:40,reward:310,intel:7,desc:'Secure the northern airfields.',brief:'Two opposition airfields threaten your supply line. Maintain depth in your defense: reinforcements sent between friendly bases arrive intact, and research improves your entire force.'},
 {name:'Iron horizon',region:'Ashen Frontier',biome:'desert',seed:997,n:14,enemy:4,start:68,opp:46,reward:370,intel:8,desc:'Break a coordinated armored front.',brief:'Enemy commanders now coordinate their assaults. Watch the incoming convoys and reinforce their destination. Your base production follows the same rules as the opposition.'},
 {name:'Reclamation',region:'Kestrel Heartland',biome:'green',seed:1738,n:15,enemy:5,start:75,opp:48,reward:450,intel:10,desc:'Bring the Kestrel theater home.',brief:'The final stronghold is protected by a network of depots and airfields. Expand carefully, invest your field supply, and combine aviation with armored thrusts. Capture every hostile base to end the campaign.'}
];
const TECH=[
 {id:'logistics',branch:0,title:'Integrated logistics',desc:'+15% production at every allied base.',cr:100,int:1,pre:null},
 {id:'m1a2',branch:0,title:'M1A2 · Abrams',desc:'New tank model. +12% armor attack; visible turret upgrade.',cr:180,int:3,pre:'logistics'},
 {id:'composite',branch:0,title:'Composite armor',desc:'+12% combat strength for armor convoys.',cr:260,int:4,pre:'m1a2'},
 {id:'m1a3',branch:0,title:'M1A3 · Vanguard',desc:'Advanced tank model. +18% armor attack, +10% speed.',cr:400,int:6,pre:'composite'},
 {id:'rotors',branch:1,title:'Composite rotors',desc:'+18% helicopter travel speed.',cr:100,int:1,pre:null},
 {id:'apache',branch:1,title:'AH-64 · Longbow',desc:'New gunship model. +15% helicopter combat strength.',cr:180,int:3,pre:'rotors'},
 {id:'avionics',branch:1,title:'Targeting avionics',desc:'Helicopters negate the base fortification bonus.',cr:260,int:4,pre:'apache'},
 {id:'hellfire',branch:1,title:'Hellfire integration',desc:'+25% helicopter combat strength.',cr:400,int:6,pre:'avionics'},
 {id:'engineering',branch:2,title:'Combat engineering',desc:'Start with +50 supply. Fortifying costs 20% less.',cr:100,int:1,pre:null},
 {id:'network',branch:2,title:'Supply network',desc:'+25% passive field supply income.',cr:180,int:3,pre:'engineering'},
 {id:'precision',branch:2,title:'Precision strike',desc:'Air support damage increases from 25 to 38 units.',cr:260,int:4,pre:'network'},
 {id:'reserves',branch:2,title:'Strategic reserves',desc:'+15 starting garrison; reinforcements deliver 35 units.',cr:400,int:6,pre:'precision'}
];
const DIFF={relaxed:{rate:.88,think:6.5,risk:1.22},balanced:{rate:1,think:5,risk:1.10},veteran:{rate:1.10,think:3.8,risk:1.02}};
const DEFAULT=()=>({version:1,credits:240,intel:6,tech:[],completed:[],bestWave:0,wins:0,settings:{difficulty:'balanced',quality:'high',sound:false,volume:.35},battle:null});
let profile=DEFAULT(), battle=null, home=true, modalOpen=false, lastFocus=null, selected=[], focusBase=-1, fraction=.5, speed=1, paused=false, targeting=false;
let terrain=null, mapNodes=[], roads=[], pointer={x:-100,y:-100,worldX:0,worldY:0,down:false,start:null,drag:false}, hover=null;
let transform={x:0,y:0,s:1}, effects=[], trails=[], frame=0, lastFrame=0, uiTimer=0, saveTimer=0, toastTimer, soundCtx=null, audioMaster=null;
let perf={sum:0,n:0,fps:60}, resumeBeforeModal=false, lastSaveFailed=false, strikeShake=0, tutorial=0, starTime=0;
function rng(seed){let a=seed|0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),fmt=t=>`${Math.floor(t/60).toString().padStart(2,'0')}:${Math.floor(t%60).toString().padStart(2,'0')}`,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const has=id=>profile.tech.includes(id), friendly=()=>battle?battle.nodes.filter(n=>n.owner===1):[], currentNodes=()=>battle?battle.nodes:mapNodes;
function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3300)}
function signal(text){$('announcer').textContent=text}
function validProfile(p){
 if(!p||p.version!==1||!Array.isArray(p.tech)||!Array.isArray(p.completed))throw Error('This is not an Iron Front save.');
 for(const k of ['credits','intel','bestWave','wins'])if(!Number.isFinite(p[k])||p[k]<0)throw Error('Invalid campaign data.');
 p.tech=[...new Set(p.tech.filter(t=>TECH.some(v=>v.id===t)))];p.completed=[...new Set(p.completed.filter(i=>Number.isInteger(i)&&i>=0&&i<MISSIONS.length))];
 p.settings={...DEFAULT().settings,...p.settings};if(!Object.hasOwn(DIFF,p.settings.difficulty))p.settings.difficulty='balanced';if(!['high','balanced','low'].includes(p.settings.quality))p.settings.quality='high';p.settings.sound=!!p.settings.sound;p.settings.volume=clamp(Number.isFinite(Number(p.settings.volume))?Number(p.settings.volume):.35,0,1);
 if(p.battle){const b=p.battle;if(!Array.isArray(b.nodes)||b.nodes.length<2||b.nodes.length>32||!Array.isArray(b.groups)||b.groups.length>1200||!['campaign','survival'].includes(b.mode)||!Object.hasOwn(DIFF,b.difficulty)||!['desert','green','snow'].includes(b.biome)||!Number.isInteger(b.mission)||b.mission<0||b.mission>5)throw Error('Invalid battle data.');
 for(const k of ['time','supply','wave','nextWave','aiClock','seed','coolStrike','coolReinforce','captures','kills','nextId'])if(!Number.isFinite(b[k])||b[k]<0)throw Error('Invalid battle values.');
 for(let i=0;i<b.nodes.length;i++){const n=b.nodes[i];if(n.id!==i||!Object.hasOwn(TYPES,n.type)||![0,1,2].includes(n.owner)||!Number.isFinite(n.x)||!Number.isFinite(n.y)||!Number.isFinite(n.units)||n.units<0||n.units>1e7||n.x<0||n.x>WORLD.w||n.y<0||n.y>WORLD.h||![0,1,2,3].includes(n.level))throw Error('Invalid outpost data.');n.name=String(n.name).slice(0,40)}
 for(const g of b.groups){if(![1,2].includes(g.owner)||!['tank','heli'].includes(g.kind)||!Number.isFinite(g.n)||g.n<=0||!Number.isFinite(g.p)||g.p<0||g.p>1||!Number.isFinite(g.power)||g.power<=0||!Number.isFinite(g.speed)||g.speed<=0||!Number.isInteger(g.target)||!b.nodes[g.target]||!Array.isArray(g.path)||g.path.length<2||g.path.length>10||g.path.some(pt=>!Number.isFinite(pt.x)||!Number.isFinite(pt.y))||!Number.isFinite(g.length)||g.length<=0)throw Error('Invalid convoy data.')}
 if(b.result||b.settled)p.battle=null;
 }return p;
}
try{const raw=localStorage.getItem(KEY);if(raw)profile=validProfile(JSON.parse(raw))}catch(e){setTimeout(()=>toast('A previous save could not be read. Import a backup in Settings.'),700)}
function save(){if(battle&&!battle.result&&!home)profile.battle=battle;else if(battle?.result)profile.battle=null;try{localStorage.setItem(KEY,JSON.stringify(profile));lastSaveFailed=false;$('saveStatus').textContent='✓ PROGRESS SAVED ON THIS BROWSER'}catch(e){if(!lastSaveFailed)toast('Browser storage is unavailable. Export a backup in Settings.');lastSaveFailed=true;$('saveStatus').textContent='STORAGE UNAVAILABLE · EXPORT A BACKUP'}}
function updateWallet(){$('credits').textContent=Math.floor(profile.credits).toLocaleString();$('intel').textContent=Math.floor(profile.intel);$('soundBtn').classList.toggle('on',profile.settings.sound);$('soundBtn').title=profile.settings.sound?'Mute sound':'Enable sound';$('continueBtn').classList.toggle('hidden',!profile.battle)}
function riverX(y,seed){return 805+Math.sin(y/195+seed*.01)*60+Math.sin(y/91)*20}
function makeNodes(m){
 const random=rng(m.seed), names=['FOXTROT','JUNCTION','KESTREL','SIERRA','ORION','WAYPOINT','CITADEL','NOMAD','ECHO','SUMMIT','MESA','HAVEN','RAVEN','DELTA','SENTINEL'];
 let arr=[],n=m.n;
                                                                          
 const columns=n<=9?3:4,rows=Math.ceil(n/columns);
 for(let i=0;i<n;i++){let col=i%columns,row=Math.floor(i/columns),x=180+col*(1240/(columns-1))+(random()-.5)*75,y=175+row*(590/Math.max(1,rows-1))+(random()-.5)*55;
 if(Math.abs(x-riverX(y,m.seed))<90)x+=x<800?-85:85;
 arr.push({id:i,x,y,name:names[i],type:i===0?'hq':i===n-1?'hq':i===Math.min(n-2,4)||i===n-3?'air':i%5===3?'relay':i%6===5?'fort':'armor',owner:0,units:9+Math.floor(random()*8),level:0,captured:false});}
 const ranked=[...arr].sort((a,b)=>a.x-b.x||a.y-b.y);ranked[0].owner=1;ranked[0].type='hq';ranked[0].units=m.start+(has('reserves')?15:0);if(ranked[0].id!==0)arr[0].name='VIGIL';ranked[0].name='FOXTROT';
 if(n>=10){ranked[1].owner=1;ranked[1].units=24;ranked[1].type='armor'}
 const enemies=[...arr].filter(x=>!x.owner).sort((a,b)=>b.x-a.x||b.y-a.y).slice(0,m.enemy);
 enemies.forEach((b,i)=>{b.owner=2;b.units=m.opp+(i===0?8:0);if(i===0)b.type='hq'});
                                                                       
 const nearAir=arr.filter(b=>b.owner===0).sort((a,b)=>a.x-b.x)[1];if(nearAir)nearAir.type='air';
 return arr;
}
function biomeColors(b){return b==='green'?{base:[112,124,77],light:[159,160,100],rock:[116,117,91],water:'#476a69',road:'#b2a17b',tree:'#4a6039'}:b==='snow'?{base:[180,190,183],light:[224,228,211],rock:[125,139,135],water:'#4f797e',road:'#afb1a4',tree:'#566f59'}:{base:[174,157,115],light:[201,181,128],rock:[138,133,106],water:'#4c7270',road:'#cbb889',tree:'#737d49'}}
function hash(x,y,seed){let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,144269);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295}
function noise(x,y,seed){let xi=Math.floor(x),yi=Math.floor(y),u=x-xi,v=y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);let a=hash(xi,yi,seed),b=hash(xi+1,yi,seed),c=hash(xi,yi+1,seed),d=hash(xi+1,yi+1,seed);return(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v}
function fbm(x,y,seed){return noise(x,y,seed)*.55+noise(x*2.1,y*2.1,seed+1)*.26+noise(x*4.3,y*4.3,seed+2)*.13+noise(x*8.7,y*8.7,seed+3)*.06}
function poly(c,pts,fill,stroke){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function pathLine(c,pts,color,width,dash){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash||[]);c.lineCap='round';c.lineJoin='round';c.stroke();c.setLineDash([])}
function pathFor(a,b,kind,seed){if(kind==='heli'||(a.x-riverX(a.y,seed))*(b.x-riverX(b.y,seed))>=0)return[{x:a.x,y:a.y},{x:b.x,y:b.y}];let ys=[235,480,735],best=ys[0],d=Infinity;for(const y of ys){let v=Math.hypot(a.x-riverX(y,seed),a.y-y)+Math.hypot(b.x-riverX(y,seed),b.y-y);if(v<d){d=v;best=y}}let x=riverX(best,seed),sign=a.x<x?-1:1;return[{x:a.x,y:a.y},{x:x+sign*48,y:best},{x:x-sign*48,y:best},{x:b.x,y:b.y}]}
function totalLength(path){let len=0;for(let i=1;i<path.length;i++)len+=dist(path[i-1],path[i]);return len}
function onPath(g,p){let d=clamp(p,0,1)*g.length;for(let i=1;i<g.path.length;i++){let a=g.path[i-1],b=g.path[i],l=dist(a,b);if(d<=l||i===g.path.length-1){let t=l?clamp(d/l,0,1):0;return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,angle:Math.atan2(b.y-a.y,b.x-a.x)}}d-=l}return{...g.path[0],angle:0}}
                                                                           
                                                                       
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

function capacity(n){return TYPES[n.type].cap+n.level*25}
function unitPower(owner,kind){if(owner!==1)return kind==='heli'?1.14:1;return kind==='heli'?1.14*(has('apache')?1.15:1)*(has('hellfire')?1.25:1):(has('m1a2')?1.12:1)*(has('composite')?1.12:1)*(has('m1a3')?1.18:1)}
function defense(n,kind,attacker){let fort=1+n.level*.15+(n.type==='fort'?.2:0);if(kind==='heli'&&attacker===1&&has('avionics'))fort=1;return fort*(n.type==='fort'&&kind==='heli'?1.2:1)}
function force(source,target,count,owner=source.owner,offmap=false){
 const kind=source.type==='air'?'heli':'tank',path=pathFor(source,target,kind,battle.seed);let g={id:battle.nextId++,owner,kind,n:count,p:0,source:offmap?-1:source.id,target:target.id,path,length:totalLength(path),speed:kind==='heli'?117*(owner===1&&has('rotors')?1.18:1):66*(owner===1&&has('m1a3')?1.1:1),power:unitPower(owner,kind)};
 if(g.length<1){target.units+=count;return}battle.groups.push(g);
}
function dispatch(ids,targetId,ratio=fraction){if(!battle||battle.result||paused||modalOpen||home)return false;let target=battle.nodes[targetId],sent=0;if(!target)return false;
 for(const id of ids){const n=battle.nodes[id];if(!n||n.owner!==1||n.id===targetId)continue;let count=Math.floor(n.units*ratio);if(count<1)continue;n.units-=count;force(n,target,count);sent+=count}
 if(sent){tone('order');toast(`${sent} units dispatched to ${target.name}${target.owner===1?' · reinforcement':' · assault'}`);tutorial=3;save();updateHUD();return true}return false;
}
function arrive(g){const n=battle.nodes[g.target];if(!n)return;if(n.owner===g.owner){n.units+=g.n;return}
 const def=defense(n,g.kind,g.owner),damage=g.n*g.power/def;
 if(n.units<damage){let remaining=Math.max(.25,(damage-n.units)*def/g.power);const oldOwner=n.owner;battle.kills+=g.owner===1?n.units:0;n.owner=g.owner;n.units=remaining;n.level=Math.max(0,n.level-1);addEffect(n.x,n.y,'capture',g.owner);tone(g.owner===1?'capture':'warning');
  if(g.owner===1){battle.captures++;if(!n.captured){battle.supply+=35;n.captured=true}signal(`${n.name} secured.`);if(oldOwner===2)toast(`${n.name} secured · opposition displaced`)}else if(oldOwner===1){selected=selected.filter(id=>id!==n.id);toast(`We lost ${n.name}. Reinforce the front.`)}
 }else{if(g.owner===1)battle.kills+=damage;n.units=Math.max(0,n.units-damage);addEffect(n.x,n.y,'hit',g.owner)}
}
function incoming(nodeId,owner){return battle.groups.filter(g=>g.target===nodeId&&g.owner===owner).reduce((s,g)=>s+g.n*g.power,0)}
function aiTurn(){const D=DIFF[battle.difficulty],enemy=battle.nodes.filter(n=>n.owner===2);if(!enemy.length)return;const rand=rng(battle.seed+Math.floor(battle.time)*47+battle.wave*13),shuffled=[...enemy].sort((a,b)=>a.units-b.units);
                                                                            
 for(const n of shuffled){const threat=incoming(n.id,1),support=incoming(n.id,2);if(threat>n.units*1.05+support){const donor=enemy.filter(d=>d.id!==n.id&&d.units>18&&incoming(d.id,1)<d.units*.5).sort((a,b)=>dist(a,n)-dist(b,n))[0];if(donor){let send=Math.min(Math.floor(donor.units*.55),Math.ceil(threat-n.units-support+8));if(send>4){donor.units-=send;force(donor,n,send);return}}}}
                                                                              
 const candidates=[];for(const from of enemy){if(from.units<15)continue;for(const to of battle.nodes){if(to.owner===2)continue;const kind=from.type==='air'?'heli':'tank',power=unitPower(2,kind)/defense(to,kind,2),len=totalLength(pathFor(from,to,kind,battle.seed)),eta=len/(kind==='heli'?117:66),growth=to.owner?Math.min(eta*TYPES[to.type].rate*.55,18):0,need=(to.units+growth+3)*D.risk/power-incoming(to.id,2)/power+incoming(to.id,1)*.6/power,reserve=to.owner===0?6:9;
  if(need>from.units-reserve||need<1)continue;const score=(to.owner===1?34:22)+(to.type==='air'?12:to.type==='relay'?9:0)+TYPES[to.type].rate*8-len*.025-need*.23+rand()*7;candidates.push({from,to,need,score,reserve})}}
 candidates.sort((a,b)=>b.score-a.score);if(candidates.length){let v=candidates[0],amount=Math.min(Math.floor(v.from.units-v.reserve),Math.ceil(Math.max(v.need,v.from.units*.56)));if(amount>0){v.from.units-=amount;force(v.from,v.to,amount)}return}
                                                             
 if(enemy.length>1){let target=battle.nodes.filter(n=>n.owner===1).sort((a,b)=>a.units-b.units)[0];if(target){let donors=enemy.filter(n=>n.units>24).sort((a,b)=>dist(a,target)-dist(b,target)).slice(0,5),sum=donors.reduce((s,n)=>s+n.units*.63*unitPower(2,n.type==='air'?'heli':'tank')/defense(target,n.type==='air'?'heli':'tank',2),0),required=(target.units+20)*D.risk-incoming(target.id,2);if(sum>required&&required>0)for(const n of donors){let count=Math.floor(n.units*.63);n.units-=count;force(n,target,count)}}}
}
function spawnWave(){battle.wave++;profile.bestWave=Math.max(profile.bestWave,battle.wave);battle.nextWave=Math.max(54,83-battle.wave*1.7);battle.waveCleared=false;const random=rng(battle.seed+battle.wave*171),targets=battle.nodes.filter(n=>n.owner!==2),fallback=battle.nodes[0];let packs=2+Math.floor(battle.wave/3),total=0;
 for(let i=0;i<packs;i++){const n=targets[Math.floor(random()*targets.length)]||fallback,edge=random(),x=edge<.34?1560:edge<.67?80:1500*random()+50,y=edge<.67?110+random()*730:(random()>.5?40:910),units=Math.floor(20+battle.wave*5.5+random()*9),source={id:-1,x,y,type:i%3===2?'air':'armor',owner:2};force(source,n,units,2,true);total+=units}
 toast(`WAVE ${String(battle.wave).padStart(2,'0')} · ${total} opposition units approaching`);tone('warning');addEffect(1480,470,'capture',2);save();
}
function simulate(dt){if(!battle||paused||modalOpen||home||battle.result)return;
 battle.time+=dt;battle.coolStrike=Math.max(0,battle.coolStrike-dt);battle.coolReinforce=Math.max(0,battle.coolReinforce-dt);const D=DIFF[battle.difficulty];
 for(const n of battle.nodes){if(n.owner===0)continue;const boost=n.owner===1?(has('logistics')?1.15:1):D.rate*(battle.mode==='survival'?Math.min(2.1,1+(battle.wave-1)*.025):1);n.units=Math.min(Math.max(n.units,capacity(n)),n.units+dt*TYPES[n.type].rate*(1+n.level*.25)*boost)}
 const own=friendly(),relay=own.filter(n=>n.type==='relay').length;battle.supply=Math.min(9999,battle.supply+dt*(.85+own.length*.14+relay*.7)*(has('network')?1.25:1));
 battle.aiClock-=dt;if(battle.aiClock<=0){battle.aiClock=D.think;aiTurn()}
 for(const g of battle.groups)g.p=Math.min(1,g.p+dt*g.speed/g.length);
                                                                    
 const positions=battle.groups.map(g=>onPath(g,g.p));for(let i=0;i<battle.groups.length;i++){let a=battle.groups[i];if(a.n<=0||a.kind!=='tank')continue;for(let j=i+1;j<battle.groups.length;j++){let b=battle.groups[j];if(a.owner===b.owner||b.n<=0||b.kind!=='tank')continue;if(Math.abs(positions[i].x-positions[j].x)>24||Math.abs(positions[i].y-positions[j].y)>24)continue;const loss=Math.min(a.n*a.power,b.n*b.power,dt*11);a.n=Math.max(0,a.n-loss/a.power);b.n=Math.max(0,b.n-loss/b.power);if(a.owner===1||b.owner===1)battle.kills+=loss;if(frame%8===0)addEffect((positions[i].x+positions[j].x)/2,(positions[i].y+positions[j].y)/2);}}
 const arrived=battle.groups.filter(g=>g.p>=1&&g.n>.1);battle.groups=battle.groups.filter(g=>g.p<1&&g.n>.1);for(const g of arrived)arrive(g);
 if(battle.mode==='survival'){
  battle.nextWave-=dt;const hostile=battle.nodes.some(n=>n.owner===2)||battle.groups.some(g=>g.owner===2);
  if(!hostile&&!battle.waveCleared){battle.waveCleared=true;let reward=55+battle.wave*10;profile.credits+=reward;profile.intel+=battle.wave%2===0?2:1;battle.supply+=55;toast(`Wave ${battle.wave} cleared · +${reward} credits · regroup before the next incursion`);tone('capture');save();updateWallet()}
  if(battle.nextWave<=0)spawnWave();
 }
 if(!battle.nodes.some(n=>n.owner===1)&&!battle.groups.some(g=>g.owner===1)){endBattle(false);return}
 if(battle.mode==='campaign'&&!battle.nodes.some(n=>n.owner===2)&&!battle.groups.some(g=>g.owner===2))endBattle(true);
}
function makeBattle(mode,mission=0){const m=MISSIONS[mission],seed=mode==='survival'?Math.floor(Math.random()*99999)+100:m.seed,config=mode==='survival'?{...m,seed,n:13,enemy:2,start:72,opp:22}:m;
 return{version:1,mode,mission,seed,biome:mode==='survival'?['desert','green','snow'][seed%3]:m.biome,nodes:makeNodes(config),groups:[],time:0,supply:180+(has('engineering')?50:0),wave:1,nextWave:80,aiClock:DIFF[profile.settings.difficulty].think+4,difficulty:profile.settings.difficulty,coolStrike:0,coolReinforce:0,nextId:1,captures:0,kills:0,waveCleared:false,result:null,settled:false};
}
function activateBattle(b){battle=b;home=false;paused=false;modalOpen=false;selected=[];speed=1;targeting=false;effects=[];trails=[];tutorial=b.time<12?0:3;terrain=generateTerrain(b.seed,b.biome,b.nodes);$('modal').classList.add('hidden');setHomeUI(false);$('speedBtn').textContent='1×';$('pauseBtn').textContent='Ⅱ';$('pauseFlag').classList.add('hidden');$('crosshair').style.display='none';$('missionCode').textContent=b.mode==='survival'?'SURVIVAL / ENDLESS THEATER':`OPERATION ${String(b.mission+1).padStart(2,'0')} / KESTREL CAMPAIGN`;$('missionTitle').textContent=b.mode==='survival'?'Against the horizon':MISSIONS[b.mission].name;$('missionObjective').textContent=b.mode==='survival'?'HOLD YOUR BASES · SURVIVE THE INCURSIONS':'CAPTURE ALL HOSTILE BASES AND CONVOYS';$('weatherLabel').textContent=`${b.mode==='survival'?'FRONTIER':MISSIONS[b.mission].region.toUpperCase()} · ${b.biome==='snow'?'−8':b.biome==='green'?'21':'34'}° C`;$('waveHud').classList.toggle('hidden',b.mode!=='survival');save();updateHUD();canvas.focus({preventScroll:true});tone('order')}
function loadBattle(b){openModal('<section class="panel report" data-loading="true"><div class="eyebrow">ESTABLISHING COMMAND LINK</div><h2 id="modalTitle">Loading battlefield</h2><p>Stand by. Your forces are taking their positions.</p><div class="mono gold" style="letter-spacing:8px;margin-top:24px">· · ·</div></section>');artReady.then(()=>artReady.then(()=>artReady.then(()=>artReady.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>activateBattle(b)))))))}
function setHomeUI(on){$('app').classList.toggle('in-operation',!on);COMMAND_UI.bottom=0;requestAnimationFrame(measureCommandDock);for(const id of ['homeScreen','homeShade','homeCoords','homeMapLabel'])$(id).classList.toggle('hidden',!on);$('battleHud').classList.toggle('hidden',on);$('selectionHint').classList.toggle('hidden',on);$('waveHud').classList.toggle('hidden',on||battle?.mode!=='survival');$('commandBar').classList.toggle('hidden',on);$('missionHud').classList.toggle('hidden',on);$('speedBtn').disabled=on;$('pauseBtn').disabled=on;$('sendControls').querySelectorAll('button').forEach(b=>b.disabled=on)}
function goHome(){if(battle&&!battle.result)save();home=true;modalOpen=false;paused=false;selected=[];hover=null;targeting=false;$('crosshair').style.display='none';$('modal').classList.add('hidden');$('pauseFlag').classList.add('hidden');setHomeUI(true);$('selectedName').textContent='Theater command';$('selectedDetail').textContent='AWAITING DEPLOYMENT';$('supplyCount').textContent='—';['upgradeBtn','strikeBtn','reinforceBtn'].forEach(id=>$(id).disabled=true);updateWallet()}
function fortify(){if(!battle||home||paused||modalOpen)return;const n=battle.nodes[selected[0]],cost=fortifyCost(n);if(!n||n.owner!==1||n.level>=3||battle.supply<cost)return;battle.supply-=cost;n.level++;addEffect(n.x,n.y,'capture');tone('upgrade');toast(`${n.name} fortified · production and defenses improved`);save();updateHUD()}
function fortifyCost(n){return n?Math.floor((65+n.level*45)*(has('engineering')?.8:1)):0}
function armStrike(){if(!battle||home||paused||modalOpen||battle.coolStrike>0||battle.supply<90)return;targeting=!targeting;$('crosshair').style.display=targeting?'block':'none';$('strikeBtn').classList.toggle('armed',targeting);if(targeting)toast('Select a hostile base for air support. Escape cancels.')}
function doStrike(n){if(!targeting||!n||n.owner!==2)return;targeting=false;$('crosshair').style.display='none';$('strikeBtn').classList.remove('armed');battle.supply-=90;battle.coolStrike=38;let damage=has('precision')?38:25;const killed=Math.min(n.units,damage);n.units=Math.max(0,n.units-damage);battle.kills+=killed;addEffect(n.x,n.y,'strike');strikeShake=7;tone('strike');toast(`Air support on ${n.name} · ${Math.floor(killed)} hostile units destroyed`);save();updateHUD()}
function reinforce(){if(!battle||home||paused||modalOpen||battle.coolReinforce>0||battle.supply<70)return;let n=battle.nodes[selected[0]];if(!n||n.owner!==1){toast('Select an allied base to receive reinforcements.');return}battle.supply-=70;battle.coolReinforce=45;n.units+=has('reserves')?35:25;addEffect(n.x,n.y,'capture');tone('order');toast(`Reserves arrived at ${n.name}`);save();updateHUD()}
function endBattle(win){if(!battle||battle.settled)return;battle.settled=true;battle.result=win?'victory':'defeat';paused=true;let reward=0,intelReward=0;if(win){let m=MISSIONS[battle.mission],first=!profile.completed.includes(battle.mission);reward=first?m.reward:Math.floor(m.reward*.45);intelReward=first?m.intel:Math.max(1,Math.floor(m.intel*.4));if(first)profile.completed.push(battle.mission);profile.credits+=reward;profile.intel+=intelReward;profile.wins++}else if(battle.mode==='campaign'){reward=25+Math.min(70,battle.captures*8);intelReward=battle.captures>2?1:0;profile.credits+=reward;profile.intel+=intelReward}
 battle.reward={credits:reward,intel:intelReward};profile.bestWave=Math.max(profile.bestWave,battle.mode==='survival'?battle.wave:0);clearOperation(battle.mode);save();updateWallet();tone(win?'capture':'warning');report(win,reward,intelReward);
}
function updateHUD(){updateWallet();if(!battle||home)return;let own=battle.nodes.filter(n=>n.owner===1),enemy=battle.nodes.filter(n=>n.owner===2),a=own.reduce((s,n)=>s+n.units,0)+battle.groups.filter(g=>g.owner===1).reduce((s,g)=>s+g.n,0),b=enemy.reduce((s,n)=>s+n.units,0)+battle.groups.filter(g=>g.owner===2).reduce((s,g)=>s+g.n,0);$('friendlyCount').textContent=Math.floor(a);$('enemyCount').textContent=Math.floor(b);$('friendlyBases').textContent=`COALITION · ${own.length}`;$('enemyBases').textContent=`OPPOSITION · ${enemy.length}`;$('controlBar').style.width=(a/(a+b||1)*100)+'%';$('clock').textContent=fmt(battle.time);$('supplyCount').textContent=Math.floor(battle.supply);$('waveTitle').textContent=`WAVE ${String(battle.wave).padStart(2,'0')} · RECORD ${profile.bestWave}`;$('waveTime').textContent=`NEXT INCURSION · ${fmt(Math.max(0,battle.nextWave))}`;
 selected=selected.filter(id=>battle.nodes[id]?.owner===1);const n=battle.nodes[selected[0]];
 $('selectedName').textContent=n?(selected.length>1?`${selected.length} bases selected`:n.name):'Theater command';const model=n?.type==='air'?(has('apache')?'AH-64':'GUNSHIP'):(has('m1a3')?'M1A3':has('m1a2')?'M1A2':'M1 ABRAMS');$('selectedDetail').textContent=n?`${TYPES[n.type].short} / ${model} · ${Math.floor(n.units)} · F${n.level}`:'SELECT AN ALLIED BASE';
 const cost=fortifyCost(n);$('upgradeBtn').disabled=!n||n.level>=3||battle.supply<cost||paused;$('upgradeCost').textContent=n?(n.level>=3?'MAXIMUM FORTIFICATION':`${cost} SUPPLY · [1]`):'SELECT AN ALLIED BASE';$('strikeBtn').disabled=battle.supply<90||battle.coolStrike>0||paused;$('strikeCost').textContent=battle.coolStrike>0?`READY IN ${Math.ceil(battle.coolStrike)}s`:'90 SUPPLY · [2]';$('reinforceBtn').disabled=!n||battle.supply<70||battle.coolReinforce>0||paused;$('reinforceCost').textContent=battle.coolReinforce>0?`READY IN ${Math.ceil(battle.coolReinforce)}s`:'70 SUPPLY · [3]';
 const hint=$('selectionHint');hint.textContent=targeting?'Air support armed · select a hostile base':paused?'Paused · press Space to resume':selected.length?`Click a destination · ${Math.round(fraction*100)}% of selected garrisons will deploy · Shift-click to select more`:tutorial<3?'Select a blue-marked allied base, then click a neutral or hostile base':'Select a coalition base · A selects all · Shift-click adds bases';
}
function openModal(html){if(!modalOpen){resumeBeforeModal=paused;lastFocus=document.activeElement}modalOpen=true;paused=true;targeting=false;$('crosshair').style.display='none';$('strikeBtn').classList.remove('armed');$('modal').innerHTML=html;$('modal').classList.remove('hidden');$('modal').querySelector('button,select,input')?.focus({preventScroll:true});updateHUD()}
function closeModal(){if($('modal').querySelector('[data-report]')){goHome();return}if(battle?.result&&!home){report(battle.result==='victory',battle.reward?.credits||0,battle.reward?.intel||0);return}modalOpen=false;paused=resumeBeforeModal;$('modal').classList.add('hidden');$('pauseFlag').classList.toggle('hidden',!paused||home);$('pauseBtn').textContent=paused?'▶':'Ⅱ';updateHUD();lastFocus?.focus({preventScroll:true})}
function panelHead(kicker,title,extra=''){return`<div class="panel-head"><div><div class="eyebrow">${kicker}</div><h2 id="modalTitle">${title}</h2></div><span class="spacer"></span>${extra}<button class="close" data-act="close" aria-label="Close dialog">×</button></div>`}
function showOperations(){setMainTab('operations');openModal(`<section class="panel operations-panel">${panelHead('KESTREL THEATER / CAMPAIGN COMMAND','Choose your operation',`<span class="operations-progress">${profile.completed.length} / 6 secured</span>`)}<div class="operations-intro"><p>Capture territory. Build your force. Each operation opens the next front.</p><label>Difficulty <select id="difficultySelect" aria-label="Difficulty">${Object.keys(DIFF).map(k=>`<option value="${k}" ${k===profile.settings.difficulty?'selected':''}>${k[0].toUpperCase()+k.slice(1)}</option>`).join('')}</select></label></div><div class="ops-grid">${MISSIONS.map((m,i)=>{const done=profile.completed.includes(i),locked=i>0&&!profile.completed.includes(i-1),rule=CAMPAIGN_RULES[i];return`<button class="op-card ${locked?'locked':''} ${done?'secured':''} biome-${rule.biome}" data-act="brief" data-id="${i}" ${locked?'disabled':''}><div class="op-top"><span class="op-number">${String(i+1).padStart(2,'0')}</span><span class="op-state">${done?'✓ SECURED':locked?'LOCKED':'READY TO DEPLOY'}</span></div><h3>${m.name}</h3><p>${m.desc}</p><div class="operation-intel"><span>${rule.bases} bases</span><span>${rule.rivals} ${rule.rivals===1?'rival':'rivals'}</span><span>${rule.biome}</span></div><div class="op-foot"><span>${m.region.toUpperCase()}</span><b>${done?'Replay operation':m.reward+' CR · '+m.intel+' INT'} →</b></div></button>`}).join('')}</div><button class="survival-operation" data-act="survival"><span class="survival-emblem">∞</span><div><small>ENDLESS SURVIVAL</small><strong>Against the horizon</strong><p>Generated battlefields. A new frontier after every victory.</p></div><span class="survival-record">${String(profile.bestWave).padStart(2,'0')}<small>BEST LEVEL</small></span><b>Deploy →</b></button><p class="operations-footnote">Research, equipment and earned currency carry between operations.</p></section>`)}
function showBrief(mode,mission=0){const m=MISSIONS[mission],r=CAMPAIGN_RULES[mission],survival=mode==='survival';openModal(`<section class="panel briefing game-briefing">${panelHead(survival?'ENDLESS FRONTIER':`OPERATION ${String(mission+1).padStart(2,'0')} / ${m.region.toUpperCase()}`,survival?'Against the horizon':m.name)}<div class="briefing-lead"><span class="briefing-seal">${survival?'∞':String(mission+1).padStart(2,'0')}</span><p>${survival?'Secure the theater, recover, then advance into a new generated battlefield. Your run ends when you are defeated or choose to retire.':m.brief}</p></div><div class="mission-details"><span>STRONGPOINTS<b>${survival?'7–40':r.bases}</b></span><span>RIVAL ARMIES<b>${survival?'1–3':r.rivals}</b></span><span>ENVIRONMENT<b>${survival?'SIX BIOMES':r.biome.toUpperCase()}</b></span></div><div class="briefing-columns"><article><h3>Mission orders</h3><p>${survival?'Clear every rival position and remaining hostile threat. Each victory pays research currency and opens a recovery debrief. Difficulty rises gradually across the run.':'Capture every rival base and eliminate remaining hostile forces. Neutral sites may remain once the theater is secure.'}</p></article><article><h3>Know your battlefield</h3><p>${survival?'The first level draws 7–22 bases; the range gradually widens to 7–40. Rivals, architecture and starting defenses are generated within restrained budgets.':r.types.map(t=>TYPES[t].name).join(' · ')+'. Starting positions and architecture are fixed for this operation.'}</p></article></div><button class="briefing-identity secondary" data-act="identity">${NATIONS[profile.command?.nation||'usa'].name} · Command identity</button>${profile.battle?'<p class="briefing-save-note">Deployment replaces your unfinished battlefield. Research, records and earned currency are retained.</p>':''}<div class="briefing-actions"><button class="secondary" data-act="operations">Back to operations</button><button class="primary" data-act="start" data-mode="${mode}" data-id="${mission}">Deploy forces <span>→</span></button></div></section>`)}
function showResearch(){let armor=has('m1a3')?'M1A3 Vanguard':has('m1a2')?'M1A2 Abrams':'M1 Abrams';openModal(`<section class="panel">${panelHead('RESEARCH & DEVELOPMENT','Technology',`<span class="mono gold" style="font-size:11px">${profile.credits} CR &nbsp; / &nbsp; ${profile.intel} INT</span>`)}<div class="stat-pills"><span>ARMOR: ${armor.toUpperCase()}</span><span>AVIATION: ${has('apache')?'AH-64 LONGBOW':'UTILITY GUNSHIP'}</span><span>${profile.tech.length} / ${TECH.length} TECHNOLOGIES</span></div><div class="tech-columns">${['01 / ARMORED WARFARE','02 / AIR SUPERIORITY','03 / THEATER COMMAND'].map((branch,i)=>`<div class="tech-branch"><h3>${branch}</h3>${TECH.filter(t=>t.branch===i).map(t=>{let done=has(t.id),locked=t.pre&&!has(t.pre),afford=profile.credits>=t.cr&&profile.intel>=t.int;return`<div class="tech-card ${done?'unlocked':locked?'locked':''}"><h4>${t.title}</h4><p>${t.desc}</p><button data-act="research" data-tech="${t.id}" ${done||locked||!afford?'disabled':''}>${done?'✓ OPERATIONAL':locked?'↑ REQUIRES PREVIOUS TECH':`${t.cr} CR + ${t.int} INT · RESEARCH ↗`}</button></div>`}).join('')}</div>`).join('')}</div><p style="margin-bottom:0">Credits and intelligence are earned through operations and survival waves. Upgrades persist across defeats. Vehicle combat upgrades apply to new dispatches; production upgrades apply immediately.</p></section>`)}
function research(id){let t=TECH.find(t=>t.id===id);if(!t||has(id)||(t.pre&&!has(t.pre))||profile.credits<t.cr||profile.intel<t.int)return;profile.credits-=t.cr;profile.intel-=t.int;profile.tech.push(id);tone('upgrade');save();updateWallet();showResearch();toast(`${t.title} researched · operational across your forces`)}
function showManual(){openModal(`<section class="panel">${panelHead('COALITION FIELD MANUAL','Field manual')}<div class="manual-grid"><article><h3>01 / Dispatch your force</h3><p>Your bases have blue trim; hostile bases have red trim. Tap a selected base again to switch between half and all of its garrison. Click an allied base, then another base to dispatch the selected share of its garrison. Dragging between two bases works too. Hold <kbd>Shift</kbd> while clicking allied bases to group them, or press <kbd>A</kbd> to select all. Keep reserves: an empty base is easy to capture.</p></article><article><h3>02 / Own the network</h3><p>Bases replenish units automatically up to their capacity. Reinforcements can exceed that capacity; production resumes when the garrison drops below it. Neutral bases never produce. Armor depots produce faster than airfields. Supply relays increase your field supply income. Capturing a base for the first time awards 35 field supply.</p></article><article><h3>03 / Combined arms</h3><p>Armor follows direct routes and crosses the river at bridges. Helicopters travel faster and fly direct. Opposing ground convoys exchange fire when they meet; aircraft bypass them. Airfield garrisons dispatch helicopters, and other bases dispatch tanks. A fortified outpost has +20% base defense and an additional +20% defense against helicopters.</p></article><article><h3>04 / Tilt the odds</h3><p>Fortifying an allied base raises production by 25%, capacity by 25, and defense by 15% per level, up to three levels. Air support damages a hostile garrison without capturing the base. Reinforcements add 25 units to the selected allied base. Abilities consume field supply and have visible cooldowns. Enemy bases follow the same production and garrison rules; difficulty modifiers are listed in Settings.</p></article><article><h3>05 / The long game</h3><p>Operations award credits and intelligence, which unlock permanent research. Replays award 45% credits and reduced intelligence. Survival maps are seeded anew on each deployment. Visible waves become larger and more frequent; occupied hostile bases gain up to 2.1× production. Wave rewards are paid once the entire opposition is cleared. Your best wave is the highest incursion reached.</p></article><article><h3>06 / Your command console</h3><p><kbd>Space</kbd> Pause &nbsp; <kbd>X</kbd> 1× / 2× speed &nbsp; <kbd>F</kbd> Fullscreen<br><kbd>1</kbd> Fortify &nbsp; <kbd>2</kbd> Air support &nbsp; <kbd>3</kbd> Reinforcements<br><kbd>Q</kbd> Cycle 25% / 50% / 100% &nbsp; <kbd>Esc</kbd> Cancel / deselect<br>On the battlefield, arrow keys move focus between bases; <kbd>Enter</kbd> selects or dispatches. Shift-Enter adds a base. Battles pause when dialogs open or the tab is hidden.</p></article></div><p>Your campaign and live battlefield save automatically in this browser every few seconds and after orders. Use Settings to export a portable save. This independent game uses original code and procedural artwork, inspired by the base-capture strategy genre.</p></section>`)}
function showSettings(){openModal(`<section class="panel" style="max-width:680px">${panelHead('COMMAND PREFERENCES','Options')}<div class="setting"><div><h3>Render quality</h3><p>High uses up to 2× pixel density. Balanced reduces GPU work.</p></div><select id="qualitySelect" aria-label="Render quality">${['high','balanced','low'].map(q=>`<option value="${q}" ${profile.settings.quality===q?'selected':''}>${q[0].toUpperCase()+q.slice(1)}</option>`).join('')}</select></div><div class="setting"><div><h3>Soundscape</h3><p>Radio cues, engine hum, and combat sounds.</p></div><button class="secondary small" data-act="sound">${profile.settings.sound?'SOUND ON':'SOUND OFF'}</button></div><div class="setting"><div><h3>Effects volume</h3><p>Audio begins after your first interaction.</p></div><input type="range" id="volumeRange" min="0" max="1" step="0.05" value="${profile.settings.volume}" aria-label="Audio volume" style="width:120px;accent-color:#dcb66d"></div><div class="setting"><div><h3>Enemy balance</h3><p>Relaxed: 0.8× production / 5.4s decisions.<br>Balanced: 1× production / 3.5s decisions.<br>Veteran: 1.12× production / 2.4s decisions.<br>Choose when deploying. Current operation: ${battle&&!home?battle.difficulty:'none'}.</p></div><span class="mono gold" style="font-size:10px">VISIBLE ECONOMY</span></div><div class="setting"><div><h3>Campaign backup</h3><p>Research, credits, records, and your unfinished battle.<br>${lastSaveFailed?'Automatic storage unavailable. Please export a backup.':'Automatic saves stay in this browser on this device.'}</p></div><span class="mono" style="color:#9bc0a9;font-size:9px">VERSION 1.0</span></div><div class="settings-actions"><button class="primary small" data-act="export">↓ Export save</button><button class="secondary small" data-act="import">↑ Import save</button><button class="secondary small" data-act="manual">Field manual</button></div><p>Open the downloaded HTML in Chrome, Edge, or Safari. Fullscreen availability depends on the browser and preview permissions. No network connection or account is required.</p></section>`)}
function report(win,reward,intelReward){const survival=battle.mode==='survival';openModal(`<section class="panel report" data-report="true"><div class="eyebrow">${survival?'ENDLESS SURVIVAL / AFTER-ACTION REPORT':`OPERATION ${String(battle.mission+1).padStart(2,'0')} / AFTER-ACTION REPORT`}</div><h2 id="modalTitle">${win?'Mission complete':survival?'Survival over':'Mission failed'}</h2><p>${win?'The opposition has been cleared from the theater. Your research rewards are ready.':survival?`You held the theater through wave ${battle.wave}. Earned wave rewards and research remain with your campaign.`:'Your force has been overrun. Refit, research, and return. A small recovery grant has been credited.'}</p><div class="report-stats"><div><strong>${fmt(battle.time)}</strong><small>TIME IN THEATER</small></div><div><strong>${battle.captures}</strong><small>BASES SECURED</small></div><div><strong>${Math.floor(battle.kills)}</strong><small>UNITS NEUTRALIZED</small></div></div>${!survival?`<p class="mono gold">+${reward} CREDITS &nbsp; / &nbsp; +${intelReward} INTELLIGENCE</p>`:`<p class="mono gold">PERSONAL RECORD · WAVE ${profile.bestWave}</p>`}<div class="row" style="margin-top:25px"><button class="primary" data-act="${win&&battle.mission<MISSIONS.length-1?'next':'operations'}" data-id="${battle.mission+1}">${win&&battle.mission<MISSIONS.length-1?'Next operation':'Operations'} <span>↗</span></button><button class="secondary" data-act="research">Research</button><button class="secondary small" data-act="home">Home</button></div></section>`)}
function togglePause(){if(home||modalOpen||battle?.result)return;paused=!paused;targeting=false;$('crosshair').style.display='none';$('strikeBtn').classList.remove('armed');$('pauseFlag').classList.toggle('hidden',!paused);$('pauseBtn').textContent=paused?'▶':'Ⅱ';$('pauseBtn').setAttribute('aria-label',paused?'Resume game':'Pause game');save();updateHUD()}
async function toggleFullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast('Use your browser’s fullscreen command (Control-Command-F on Mac).')}catch(e){toast('Fullscreen is blocked in this preview. Open the HTML in a browser tab and press F.')}}
function initAudio(){if(!profile.settings.sound)return;try{if(!soundCtx){soundCtx=new(window.AudioContext||window.webkitAudioContext)();audioMaster=soundCtx.createGain();audioMaster.gain.value=profile.settings.volume*.35;audioMaster.connect(soundCtx.destination);const drone=soundCtx.createOscillator(),gain=soundCtx.createGain(),filter=soundCtx.createBiquadFilter();drone.type='sawtooth';drone.frequency.value=43;filter.type='lowpass';filter.frequency.value=90;gain.gain.value=.018;drone.connect(filter);filter.connect(gain);gain.connect(audioMaster);drone.start()}if(soundCtx.state==='suspended')soundCtx.resume();audioMaster.gain.setTargetAtTime(profile.settings.volume*.35,soundCtx.currentTime,.1)}catch(e){}}
function tone(kind){if(!profile.settings.sound)return;initAudio();if(!soundCtx||!audioMaster)return;try{const at=soundCtx.currentTime,osc=soundCtx.createOscillator(),gain=soundCtx.createGain();osc.connect(gain);gain.connect(audioMaster);const settings={order:[640,430,.13,'sine'],capture:[390,780,.35,'sine'],warning:[220,140,.3,'triangle'],upgrade:[500,1000,.3,'sine'],strike:[85,25,.65,'sawtooth']},s=settings[kind]||settings.order;osc.type=s[3];osc.frequency.setValueAtTime(s[0],at);osc.frequency.exponentialRampToValueAtTime(s[1],at+s[2]);gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(kind==='strike'?.32:.13,at+.012);gain.gain.exponentialRampToValueAtTime(.0001,at+s[2]);osc.start(at);osc.stop(at+s[2]+.02)}catch(e){}}
function toggleSound(){profile.settings.sound=!profile.settings.sound;if(profile.settings.sound){initAudio();tone('order')}else if(audioMaster)audioMaster.gain.setTargetAtTime(0,soundCtx.currentTime,.06);save();updateWallet()}
function exportSave(){save();const data=JSON.stringify(profile,null,2),blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`Iron-Front-save-${new Date().toISOString().slice(0,10)}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Campaign backup exported.')}
function setFraction(value){fraction=value;document.querySelectorAll('[data-fraction]').forEach(b=>b.classList.toggle('active',Number(b.dataset.fraction)===value));updateHUD()}
function point(e){const r=canvas.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;pointer.worldX=(pointer.x-transform.x)/transform.s;pointer.worldY=(pointer.y-transform.y)/transform.s;hover=null;if(home)return;let best=95;for(const n of currentNodes()){let d=Math.hypot(pointer.worldX-n.x,pointer.worldY-(n.y+5));if(d<best){best=d;hover=n.id}}canvas.style.cursor=targeting?'crosshair':hover!==null?'pointer':'default'}
function selectAt(id,add=false){if(home||paused||modalOpen||!battle||battle.result)return;const n=battle.nodes[id];if(targeting){if(n?.owner===2)doStrike(n);else toast('Air support requires a hostile base.');return}
 if(!n){selected=[];focusBase=-1;updateHUD();return}focusBase=n.id;if(add&&n.owner===1){if(selected.includes(id))selected=selected.filter(v=>v!==id);else selected.push(id);tone('order')}else if(selected.length&&!selected.includes(id)){dispatch([...selected],id)}else if(n.owner===1){if(selected.length===1&&selected[0]===id){setFraction(fraction===1?.5:1)}else{selected=[id];setFraction(.5)}tutorial=Math.max(tutorial,1);tone('order')}else{toast(`${n.name} · ${TYPES[n.type].name} · ${Math.floor(n.units)} defenders. Select an allied base first.`)}updateHUD()}
canvas.addEventListener('pointermove',e=>{point(e);if(pointer.down&&pointer.start&&Math.hypot(e.clientX-pointer.start.x,e.clientY-pointer.start.y)>7)pointer.drag=true});
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;initAudio();point(e);pointer.down=true;pointer.drag=false;pointer.start={x:e.clientX,y:e.clientY,id:hover};canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true})});
canvas.addEventListener('pointerup',e=>{if(!pointer.down)return;point(e);if(pointer.drag&&pointer.start?.id!==null&&hover!==null&&pointer.start.id!==hover&&!targeting){let from=battle?.nodes[pointer.start.id];if(from?.owner===1){if(!selected.includes(from.id))selected=[from.id];dispatch([...selected],hover)}}else if(!pointer.drag)selectAt(hover,e.shiftKey);pointer.down=false;pointer.start=null;pointer.drag=false;updateHUD()});
canvas.addEventListener('pointercancel',()=>{pointer.down=false;pointer.start=null;pointer.drag=false});canvas.addEventListener('pointerleave',()=>{if(!pointer.down)hover=null});
$('deployBtn').onclick=showOperations;$('opsNav').onclick=showOperations;$('researchNav').onclick=showResearch;$('manualNav').onclick=showManual;$('settingsBtn').onclick=showSettings;$('homeBtn').onclick=goHome;$('survivalBtn').onclick=()=>showBrief('survival');$('continueBtn').onclick=()=>{if(profile.battle)loadBattle(structuredClone(profile.battle))};$('soundBtn').onclick=toggleSound;$('fullBtn').onclick=toggleFullscreen;$('upgradeBtn').onclick=fortify;$('strikeBtn').onclick=armStrike;$('reinforceBtn').onclick=reinforce;$('pauseBtn').onclick=togglePause;$('speedBtn').onclick=()=>{speed=speed===1?2:1;$('speedBtn').textContent=`${speed}×`};
document.querySelectorAll('[data-fraction]').forEach(b=>b.onclick=()=>setFraction(Number(b.dataset.fraction)));
$('modal').addEventListener('click',e=>{if($('modal').querySelector('[data-loading]'))return;if(e.target===$('modal')){if(!$('modal').querySelector('[data-report]'))closeModal();return}const b=e.target.closest('[data-act]');if(!b||b.disabled)return;initAudio();const act=b.dataset.act;if(act==='close')closeModal();else if(act==='home')goHome();else if(act==='operations')showOperations();else if(act==='research'&&b.dataset.tech)research(b.dataset.tech);else if(act==='research')showResearch();else if(act==='brief')showBrief('campaign',Number(b.dataset.id));else if(act==='survival')showBrief('survival');else if(act==='start')loadBattle(makeBattle(b.dataset.mode,Number(b.dataset.id)));else if(act==='next')showBrief('campaign',Number(b.dataset.id));else if(act==='sound'){toggleSound();showSettings()}else if(act==='manual')showManual();else if(act==='export')exportSave();else if(act==='import')$('importInput').click()});
$('modal').addEventListener('change',e=>{if(e.target.id==='difficultySelect'){profile.settings.difficulty=e.target.value;save()}if(e.target.id==='qualitySelect'){profile.settings.quality=e.target.value;save();toast(`Render quality set to ${e.target.value}`)}});
$('modal').addEventListener('input',e=>{if(e.target.id==='volumeRange'){profile.settings.volume=Number(e.target.value);if(audioMaster&&profile.settings.sound)audioMaster.gain.setTargetAtTime(profile.settings.volume*.35,soundCtx.currentTime,.03);save()}});
$('importInput').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;if(f.size>3e6){toast('Save file is too large.');return}try{const p=validProfile(JSON.parse(await f.text()));battle=null;profile=p;applyInterfaceScale();applyCommandIdentity();goHome();save();toast('Campaign restored. Continue your operation from the main menu.')}catch(err){toast(`Could not import: ${err.message}`)}e.target.value=''});
document.addEventListener('keydown',e=>{
 if(modalOpen){if($('modal').querySelector('[data-loading]'))return;if(e.key==='Escape'){e.preventDefault();closeModal()}else if(e.key==='Tab'){let els=[...$('modal').querySelectorAll('button:not(:disabled),select,input')];if(!els.length)return;const first=els[0],last=els[els.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}return}
 if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();if(k==='f'){e.preventDefault();toggleFullscreen();return}if(home)return;
 if(e.code==='Space'){e.preventDefault();togglePause()}else if(k==='escape'){targeting=false;$('crosshair').style.display='none';$('strikeBtn').classList.remove('armed');selected=[];focusBase=-1;updateHUD()}else if(k==='a'){e.preventDefault();selected=friendly().map(n=>n.id);updateHUD()}else if(k==='q'){setFraction(fraction===.25?.5:fraction===.5?1:.25)}else if(k==='x')$('speedBtn').click();else if(k==='1')fortify();else if(k==='2')armStrike();else if(k==='3')reinforce();else if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();const dir=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;focusBase=(focusBase+dir+battle.nodes.length)%battle.nodes.length;hover=focusBase;const n=battle.nodes[focusBase];signal(`${n.name}, ${n.owner===1?'allied':n.owner===2?'hostile':'neutral'}, ${Math.floor(n.units)} units. Enter to select or dispatch.`)}else if(e.key==='Enter'&&document.activeElement===canvas&&focusBase>=0){e.preventDefault();selectAt(focusBase,e.shiftKey)}
});
document.addEventListener('fullscreenchange',()=>{$('fullBtn').textContent=document.fullscreenElement?'⊡':'⛶'});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(battle&&!home&&!battle.result){if(!modalOpen){paused=true;$('pauseFlag').classList.remove('hidden');$('pauseBtn').textContent='▶';updateHUD()}save()}if(soundCtx?.state==='running')soundCtx.suspend()}else{lastFrame=performance.now();if(profile.settings.sound)initAudio()}});
window.addEventListener('pagehide',save);window.addEventListener('beforeunload',save);
function loop(timestamp){frame++;const realDt=Math.min(.12,Math.max(0,(timestamp-lastFrame)/1000||0));lastFrame=timestamp;if(!document.hidden){if(!home&&!modalOpen&&!paused&&!battle?.result){let remain=realDt*speed;while(remain>0){const step=Math.min(.05,remain);simulate(step);remain-=step;if(battle.result)break}}starTime+=realDt;draw(realDt,starTime);uiTimer+=realDt;saveTimer+=realDt;if(uiTimer>.2){uiTimer=0;updateHUD()}if(saveTimer>4){saveTimer=0;if(!home&&battle&&!battle.result)save()}if(realDt>0&&realDt<.1){perf.sum+=realDt;perf.n++;if(perf.sum>1){perf.fps=Math.round(perf.n/perf.sum);perf.sum=0;perf.n=0;$('fps').textContent=`${perf.fps} FPS · ${profile.settings.quality.toUpperCase()}`}}}requestAnimationFrame(loop)}
mapNodes=makeNodes({...MISSIONS[0],n:12,enemy:4,seed:410});updateWallet();setHomeUI(true);
['deployBtn','continueBtn','survivalBtn'].forEach(id=>$(id).disabled=true);
const artReady=preloadArt().then(()=>{
  terrain=generateTerrain(battle?battle.seed:410,battle?battle.biome:'desert',currentNodes());
  $('homePortrait').style.backgroundImage='url('+ART_PACK.tanks+')';
  ['deployBtn','continueBtn','survivalBtn'].forEach(id=>$(id).disabled=false);
  requestAnimationFrame(loop);
}).catch(()=>toast('Artwork could not be decoded. Please reopen the downloaded HTML in Chrome.'));
$('field').setAttribute('aria-label','Tactical battlefield. Click an allied base, then a destination to dispatch. Arrow keys cycle bases; Enter selects or dispatches.');
window.IronFront=Object.freeze({version:'2.0.0',ready:artReady,inspect:()=>structuredClone({profile,battle,home,paused,selected,performance:perf.fps})});
})();
