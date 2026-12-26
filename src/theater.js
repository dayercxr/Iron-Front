const FACTIONS={0:{name:'Unoccupied',color:'#c7c6b4'},1:{name:'Coalition',color:'#91c9f5'},2:{name:'Crimson Directorate',color:'#ee9a83'},3:{name:'Jade Compact',color:'#72d5b7'},4:{name:'Amber Legion',color:'#f1c163'}};
TEAM.push({main:'#467e70',dark:'#234c43',light:'#acd1be',ui:'#91e2c7'},{main:'#a28b43',dark:'#695921',light:'#e5d7a0',ui:'#f7d383'});
const MISSILE={damage:10,radius:75,burstInterval:.14};
const camera={zoom:1,panX:0,panY:0,drag:null};
function fieldBase(n){return n.type!=='entry'&&n.type!=='missile'}
function factionName(owner){return FACTIONS[owner]?.name||'Unknown faction'}
function mapShape(n,seed=0){const random=rng(seed+16016),scale=Math.sqrt(Math.max(0,n-7)/33),spread=.93+random()*.12;return{w:Math.round((1800+1100*scale)*spread),h:Math.round((1120+650*scale)/spread)}}
function bridgeYs(){return [WORLD.h*.25,WORLD.h*.50,WORLD.h*.75]}
function factionState(owner,b=battle){b.states=b.states||{};return b.states[owner]||(b.states[owner]={supply:owner===1?b.supply:60,aiClock:7+owner*.8,lastBuild:0,lastScout:0,intel:{}})}
function countVisible(viewer,n,b=battle){return !b||n.owner===0||n.owner===viewer||(b.states?.[viewer]?.intel?.[n.id]?.until||0)>b.time}
function visibleCount(viewer,n,b=battle){return countVisible(viewer,n,b)?Math.floor(n.units):null}
function revealGarrison(viewer,n,b=battle){if(!viewer)return;const s=factionState(viewer,b);s.intel[n.id]={until:b.time+3,lastCount:n.units,lastSeen:b.time,owner:n.owner};if(viewer!==1)s.aiClock=Math.min(s.aiClock,.65)}
function planningCount(viewer,n,b=battle){if(countVisible(viewer,n,b)){const seen=b.states?.[viewer]?.intel?.[n.id];if(seen){seen.lastCount=n.units;seen.lastSeen=b.time}return n.units}const seen=b.states?.[viewer]?.intel?.[n.id];if(seen&&seen.owner===n.owner)return Math.min(Math.max(seen.lastCount,n.type==='missile'?missileStats(n.owner,b).capacity+n.level*2:TYPES[n.type].cap+n.level*25),seen.lastCount+Math.max(0,b.time-seen.lastSeen)*(n.type==='missile'?missileStats(n.owner,b).production*(1+n.level*.25):TYPES[n.type].rate*(1+n.level*.25)));return n.type==='missile'?3:n.type==='hq'?48:n.type==='fort'?38:n.type==='air'?30:28}
function baseCountText(n,viewer=1){const count=visibleCount(viewer,n);return count===null?'?':String(count)}
function describeBase(n){return `${n.name}, ${factionName(n.owner)}, ${TYPES[n.type].name}, ${countVisible(1,n)?Math.floor(n.units)+(n.type==='missile'?' missiles':' units'):'garrison concealed'}.`}
function prepareTheater(b,p=profile){
  b.nation=Object.hasOwn(NATIONS,b.nation)?b.nation:'usa';b.world=b.world||{w:1600,h:950};Object.assign(WORLD,b.world);b.factions=[...new Set([1,...(b.factions||[]),...b.nodes.filter(n=>n.owner>1).map(n=>n.owner),...b.groups.filter(g=>g.owner>1).map(g=>g.owner)])].sort();
  b.states=b.states||{};for(const owner of b.factions){const s=factionState(owner,b);s.supply=Number.isFinite(s.supply)?s.supply:120;s.aiClock=Number.isFinite(s.aiClock)?s.aiClock:7+owner*.8;s.intel=s.intel||{}}
  b.missiles=Array.isArray(b.missiles)?b.missiles:[];b.nextMissile=Math.max(Number.isInteger(b.nextMissile)?b.nextMissile:1,...b.missiles.map(m=>m.id+1));b.nextId=Math.max(b.nextId,...b.groups.map(g=>g.id+1));b.nextShot=Math.max(b.nextShot,...b.shots.map(s=>s.id+1));
  b.shots=b.shots.filter(s=>s.targetType==='group');
  const migration=!b.schema||b.schema<5;if(migration)for(const m of b.missiles){m.damage=missileStats(m.owner,b,p).damage;m.radius=missileStats(m.owner,b,p).radius}
  for(const n of b.nodes)if(n.type==='missile'){if(migration){n.units=n.owner?Math.max(0,Math.min(1,1-((n.missileReadyAt||0)-b.time)/32)):1+(b.seed+n.id)%5;n.level=0;n.gun=null;n.gunLevel=0}n.missileNextFire=Number.isFinite(n.missileNextFire)?n.missileNextFire:0}
  b.decals=Array.isArray(b.decals)?b.decals:[];b.nextDecal=Math.max(Number.isInteger(b.nextDecal)?b.nextDecal:1,...b.decals.map(d=>d.id+1));b.clearedWaves=Number.isInteger(b.clearedWaves)?b.clearedWaves:Math.max(0,b.wave-1);b.allowed=Array.isArray(b.allowed)?b.allowed:[...new Set(b.nodes.filter(n=>n.type!=='entry').map(n=>n.type))];
  for(const g of b.groups){g.originId=Number.isInteger(g.originId)?g.originId:g.source;if(g.salvoTargetType==='base'){g.salvoUntil=0;g.salvoTargetType=null}}
  b.interceptors=Array.isArray(b.interceptors)?b.interceptors:[];b.nextInterceptor=Math.max(b.nextInterceptor||1,...b.interceptors.map(i=>i.id+1));b.interceptions=b.interceptions||0;for(const n of b.nodes){n.counterLevel=n.counterLevel||0;n.counterCooldown=n.counterCooldown||0;n.counterAngle=n.counterAngle||0}for(const m of b.missiles){m.model=m.model||'trident';m.hp=Number.isFinite(m.hp)?m.hp:1;m.maxHp=m.maxHp||m.hp;m.penetration=m.penetration||0}assignBaseAppearances(b);assignCommandNations(b);migrateBalancedBattle(b,p);settleLegacyReinforcements(b);b.schema=8;return b;
}
function makeNodes(m){
 const random=rng(m.seed),n=m.n,world=m.world||{w:1800,h:1050},names=['NORTHWATCH','JUNCTION','KESTREL','SIERRA','ORION','WAYPOINT','CITADEL','NOMAD','ECHO','SUMMIT','MESA','HAVEN','RAVEN','DELTA','SENTINEL','VIGIL','BASTION','ATLAS','CROSSROADS','RAMPART','EMBER','CASCADE','CROWN','TRIDENT','WARDEN','VECTOR','TALON','OUTLOOK','IRONWOOD','ZENITH','MERIDIAN','SABLE','AURORA','FALCON','RIDGE','GATEWAY','HARBOR','SUMMIT II','ARROW','HORIZON'];
 const nodes=theaterPoints(n,world,m.seed).map((p,i)=>({id:i,...p,name:names[i],type:i%7===3?'air':i%6===4?'relay':i%8===5?'fort':'armor',owner:0,units:9+Math.floor(random()*8),level:0,captured:false}));
 assignFootholds(nodes,{...m,world});
 const neutral=nodes.filter(a=>!a.owner),near=neutral.slice().sort((a,b)=>a.x-b.x);if(near[0])near[0].type='air';
 const siteCount=n>=30?3:n>=20?2:1,candidates=neutral.filter(a=>a!==near[0]).sort((a,b)=>Math.hypot(a.x-world.w*.5,a.y-world.h*.5)-Math.hypot(b.x-world.w*.5,b.y-world.h*.5));
 for(let i=0;i<siteCount&&i<candidates.length;i++){const a=candidates[i];a.type='missile';a.units=1+Math.floor(random()*5);a.name='TRIDENT '+String(i+1).padStart(2,'0');a.missileNextFire=0}
 return nodes;
}
function makeBattle(mode,mission=0,options={}){
 const m=MISSIONS[mission],seed=mode==='survival'?(Number.isInteger(options.seed)?options.seed:Math.floor(Math.random()*999999)+100):m.seed,rule=mode==='survival'?survivalMapRule(seed,options.wave||1):CAMPAIGN_RULES[mission],world=mapShape(rule.bases,seed);
 Object.assign(WORLD,world);const nodes=applyComposition(makeNodes({...m,seed,n:rule.bases,rivals:rule.rivals,world,enemyPerFaction:2,start:mode==='survival'?76:m.start,opp:mode==='survival'?23:m.opp}),rule.types,seed);

                                                                                                   
 if(rule.types.includes('air')&&rule.types.some(t=>!['air','missile'].includes(t)))for(let owner=1;owner<=rule.rivals+1;owner++){const own=nodes.filter(n=>n.owner===owner);if(own.length>=2){if(own[0].type==='air')own[0].type=rule.types.includes('armor')?'armor':rule.types.find(t=>!['air','missile'].includes(t));own[1].type='air'}}
 for(const a of nodes){a.gun=a.type==='fort'||a.owner>1&&mission>=2&&a.type==='hq'?'cannon':a.owner>1&&mission>=3&&a.type==='air'&&a.id%3===0?'flak':null;a.gunLevel=a.gun?1:0}
 const created={schema:8,layoutVersion:16,balanceVersion:BALANCE_VERSION,nation:options.nation||profile.command?.nation||'usa',commandNations:options.commandNations?{...options.commandNations}:undefined,world,allowed:[...rule.types],factions:Array.from({length:rule.rivals+1},(_,i)=>i+1),states:{},mode,mission,seed,runSeed:seed,reserveRounds:0,biome:rule.biome,nodes,groups:[],shots:[],missiles:[],decals:[],nextDecal:1,nextMissile:1,time:0,supply:FIELD_ECONOMY.start+(has('engineering')?10:0)+(has('rapidresponse')?8:0),enemySupply:60,wave:options.wave||1,clearedWaves:0,nextWave:190,aiClock:DIFF[options.difficulty||profile.settings.difficulty].think+6,difficulty:options.difficulty||profile.settings.difficulty,coolStrike:0,coolReinforce:0,nextId:1,nextShot:1,captures:0,kills:0,waveCleared:false,result:null,settled:false};initializeDefenses(created);if(mode==='survival')created.supply=created.startingSupply=survivalStartingSupply(created);created.nextWave=survivalPressure(created.wave,nodes.length).interval;return prepareBattle(created);
}
function returnFromSite(g,site){
  const contact=onPath(g,g.p);let plan;if(g.kind==='heli')plan=flightPlan({...site,x:contact.x,y:contact.y},battle.nodes[g.originId],g.hullAngle);else plan=!g.returning&&g.route[0]===g.originId?routeFromIds([...g.route].reverse()):planRoute(site.id,g.originId,g.owner,battle,true);
  if(g.kind==='tank'&&plan)plan=routeFromIds(plan.route.slice(0,2));if(!plan||plan.length<=0)return;battle.shots=battle.shots.filter(s=>!(s.sourceType==='group'&&s.sourceId===g.id&&s.t<0));Object.assign(g,plan,{p:g.kind==='tank'?projectProgress(contact,plan.path):0,salvoUntil:0,source:site.id,target:g.kind==='tank'?plan.route.at(-1):g.originId,returning:true,parkingTime:0,fireClock:.25,flash:0,recoil:0});g.currentSpeed=0;g.turnAt=null;battle.groups.push(g);
}
function launchMissile(siteId,x,y,owner=1,share=fraction){
 const site=battle?.nodes[siteId];if(!site||site.owner!==owner||site.type!=='missile'||battle.result||Math.floor(site.units)<1||site.missileNextFire>battle.time||site.disabledUntil>battle.time||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>WORLD.w||y<0||y>WORLD.h)return false;
 const stats=missileStats(owner,battle,profile,baseMissile(site)),stock=Math.floor(site.units),count=Math.max(1,Math.min(stock,Math.floor(stock*clamp(share,.01,1))));if(battle.missiles.length+count>128)return false;site.units-=count;site.missileNextFire=battle.time+1.0;const duration=Math.max(.55,(1.7+Math.min(1.3,Math.hypot(x-site.x,y-site.y)/1250))/stats.flightSpeed);
 const ports=siloLaunchPorts(site);for(let i=0;i<count;i++){const id=battle.nextMissile++,port=ports[(id-1)%ports.length];battle.missiles.push({id,owner,source:siteId,x:port.x,y:port.y,portRx:port.rx,portRy:port.ry,launchVersion:1,tx:x,ty:y,t:-i*MISSILE.burstInterval,duration,model:stats.model,hp:stats.hp,maxHp:stats.hp,penetration:stats.penetration,damage:stats.damage,radius:stats.radius})}playSound('missile',site.x,site.y);if(owner===1){targeting=false;$('crosshair').style.display='none';toast(count+' missile'+(count>1?'s':'')+' launched · '+duration.toFixed(1)+' second flight');save();updateHUD()}return true;
}
function updateMissiles(dt){
 for(let remaining=dt;remaining>1e-8;){const step=Math.min(.04,remaining);remaining-=step;for(const m of battle.missiles){if(!Number.isFinite(m.hp))m.hp=1;if(m.t<0&&m.t+step>=0)playSound('missile',m.x,m.y,.7);m.t+=step;}updateCountermeasures(step);updateInterceptors(step);
  for(const m of battle.missiles){if(m.hp<=0||m.t<m.duration)continue;
   for(const g of battle.groups){if(g.owner===m.owner||g.n<=0)continue;const p=onPath(g,g.p),d=Math.hypot(p.x-m.tx,p.y-m.ty);if(d<=m.radius)damageGroup(g,m.damage*(.4+.6*(1-d/m.radius)),m.owner)}
   for(const n of battle.nodes){if(!n.owner||n.owner===m.owner||n.type==='entry')continue;const d=Math.hypot(n.x-m.tx,n.y-m.ty);if(d>m.radius)continue;const damage=m.damage*(.4+.6*(1-d/m.radius))/missileProtection(n,m.penetration||0),lost=Math.min(n.units,damage);n.units-=lost;n.disabledUntil=Math.max(n.disabledUntil||0,battle.time+4);if(m.owner===1)battle.kills+=lost}
   scarAt(m.tx,m.ty,'crater',25);addEffect(m.tx,m.ty,'missileHit',m.owner);strikeShake=4;
  }
  battle.missiles=battle.missiles.filter(m=>m.hp>0&&m.t<m.duration);
 }
}

function aiMissile(owner){
 const site=battle.nodes.find(n=>n.owner===owner&&n.type==='missile'&&Math.floor(n.units)>=1&&n.missileNextFire<=battle.time&&n.disabledUntil<=battle.time);if(!site)return false;const stats=missileStats(owner,battle,profile,baseMissile(site));let best=null,score=1.7;
 for(const g of battle.groups.filter(g=>g.owner!==owner&&g.n>0)){const p=onPath(g,Math.min(1,g.p+2*g.speed/g.length));let value=0;for(const e of battle.groups.filter(e=>e.owner!==owner)){const q=onPath(e,Math.min(1,e.p+2*e.speed/e.length)),d=dist(p,q);if(d<stats.radius)value+=Math.min(e.n,stats.damage/e.stats.armor)*(1-d/stats.radius*.6)}if(value>score){score=value;best=p}}
 for(const n of battle.nodes.filter(n=>n.owner&&n.owner!==owner&&n.type!=='entry')){const value=Math.min(stats.damage*Math.max(1,Math.floor(site.units*.5)),planningCount(owner,n))*.7;if(value>score){score=value;best=n}}
 return best?launchMissile(site.id,best.x,best.y,owner,.5):false;
}
function zoomCamera(factor,x,y){camera.focus=null;const rect=battlefieldRect(),fit=Math.min(rect.width/WORLD.w,rect.height/WORLD.h),old=fit*camera.zoom,wx=(x-transform.x)/old,wy=(y-transform.y)/old;camera.zoom=clamp(camera.zoom*factor,1,3);const s=fit*camera.zoom;camera.panX=x-wx*s-(rect.width-WORLD.w*s)/2;camera.panY=y-wy*s-(rect.height-WORLD.h*s)/2;clampCamera(rect,s)}
function clampCamera(rect,s){const maxX=Math.max(0,(WORLD.w*s-rect.width)/2)+60,maxY=Math.max(0,(WORLD.h*s-rect.height)/2)+60;camera.panX=clamp(camera.panX,-maxX,maxX);camera.panY=clamp(camera.panY,-maxY,maxY)}
function resetCamera(){camera.focus=null;camera.zoom=1;camera.panX=0;camera.panY=0;camera.drag=null}
