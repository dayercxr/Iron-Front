function pointSegmentDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)}
function edgeGeometry(a,b,seed){
 const key=seed+a.id*613+b.id*131;
 if(hasRiver(seed)){const sa=Math.sign(a.x-riverX(a.y,seed)),sb=Math.sign(b.x-riverX(b.y,seed));if(sa!==sb){let best=null,value=Infinity;for(const y of bridgeYs()){const path=bridgeRoad(a,b,seed,y),length=totalLength(path);if(length<value){value=length;best=path}}return best}return bankRoad(a,b,sa,seed,key)}
 return roadArc(a,b,key);
}
function buildRoadGraph(nodes,seed){
  const candidates=[];for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
    const a=nodes[i],b=nodes[j];if(a.type==='entry'&&b.type==='entry')continue;
    const original=edgeGeometry(a,b,seed),blocked=nodes.some(n=>n!==a&&n!==b&&original.slice(1).some((p,k)=>pointSegmentDistance(n,original[k],p)<112)),path=original;
    candidates.push({a:a.id,b:b.id,path,length:totalLength(path),blocked});
  }
  candidates.sort((a,b)=>(a.blocked-b.blocked)||a.length-b.length);const parents=nodes.map((_,i)=>i),degree=nodes.map(()=>0),edges=[];
  const root=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i]}return i};
  function add(e){const path=e.blocked?avoidOtherBases(e.path,nodes,nodes[e.a],nodes[e.b],seed):e.path;edges.push({a:e.a,b:e.b,path,length:totalLength(path)});degree[e.a]++;degree[e.b]++}
  for(const e of candidates){if(fieldBase(nodes[e.a])&&fieldBase(nodes[e.b])&&root(e.a)!==root(e.b)){parents[root(e.a)]=root(e.b);add(e)}}
  for(const n of nodes.filter(n=>n.type==='entry'||n.type==='missile')){const e=candidates.find(e=>(e.a===n.id&&fieldBase(nodes[e.b]))||(e.b===n.id&&fieldBase(nodes[e.a])));if(e)add(e)}
  function crossing(a,b,c,d){function cross(p,q,r){return(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x)}return cross(a,b,c)*cross(a,b,d)<-.01&&cross(c,d,a)*cross(c,d,b)<-.01}
  for(const e of candidates){if(e.blocked||e.length>680||degree[e.a]>=3||degree[e.b]>=3||!fieldBase(nodes[e.a])||!fieldBase(nodes[e.b])||edges.some(v=>v.a===e.a&&v.b===e.b))continue;
    const cross=edges.some(v=>v.a!==e.a&&v.a!==e.b&&v.b!==e.a&&v.b!==e.b&&e.path.slice(1).some((p,i)=>v.path.slice(1).some((q,j)=>crossing(e.path[i],p,v.path[j],q))));if(!cross)add(e);
  }
  for(const n of nodes.filter(n=>n.type!=='entry'))if(!degree[n.id]){const e=candidates.find(e=>(e.a===n.id&&nodes[e.b].type!=='entry')||(e.b===n.id&&nodes[e.a].type!=='entry'));if(e)add(e)}
  return{edges};
}
function graphFor(nodes,seed){const key=WORLD.w+'x'+WORLD.h+':'+seed+':'+nodes.map(n=>`${n.id},${n.type},${n.x.toFixed(2)},${n.y.toFixed(2)}`).join(';');if(!GRAPH_CACHE.has(key)){if(GRAPH_CACHE.size>12)GRAPH_CACHE.clear();GRAPH_CACHE.set(key,buildRoadGraph(nodes,seed))}return GRAPH_CACHE.get(key)}
function planRoute(aId,bId,owner,b=battle,allowAll=false){
  if(!b||!b.nodes[aId]||!b.nodes[bId]||aId===bId)return null;
  const graph=b.roadGraph||graphFor(b.nodes,b.seed),cost=b.nodes.map(()=>Infinity),prev=b.nodes.map(()=>null),done=new Set();cost[aId]=0;
  for(let k=0;k<b.nodes.length;k++){let u=-1;for(let i=0;i<cost.length;i++)if(!done.has(i)&&(u<0||cost[i]<cost[u]))u=i;if(u<0||cost[u]===Infinity)break;if(u===bId)break;done.add(u);
    for(const e of graph.edges){const v=e.a===u?e.b:e.b===u?e.a:-1;if(v<0||done.has(v)||(!allowAll&&v!==bId&&b.nodes[v].owner!==owner))continue;if(cost[u]+e.length<cost[v]){cost[v]=cost[u]+e.length;prev[v]={u,e}}}
  }
  if(!Number.isFinite(cost[bId]))return null;const steps=[];let u=bId;while(u!==aId){if(!prev[u])return null;steps.unshift({from:prev[u].u,to:u,edge:prev[u].e});u=prev[u].u}
  const path=[],route=[aId],stops=[];let length=0;
  for(const step of steps){let pts=step.edge.a===step.from?step.edge.path:[...step.edge.path].reverse();if(path.length)pts=pts.slice(1);for(const p of pts){if(path.length)length+=dist(path.at(-1),p);path.push({x:p.x,y:p.y})}route.push(step.to);stops.push({id:step.to,d:length})}
  return{path,route,stops,length};
}
function tankOrder(a,b,owner=a.owner,context=battle){if(!context||a.id===b.id)return null;const graph=context.roadGraph||graphFor(context.nodes,context.seed);let cache=ORDER_ROUTES.get(graph);if(!cache){cache=new Map();ORDER_ROUTES.set(graph,cache)}const key=a.id*64+b.id;let leg=cache.get(key);if(!leg){const direct=routeFromIds([a.id,b.id],context),route=direct||planRoute(a.id,b.id,owner,context,true);if(!route)return null;const first=route.route[1],segment=direct||routeFromIds([a.id,first],context);if(!segment)return null;leg={...segment,targetId:first,requestedTarget:b.id};cache.set(key,leg)}if(context.nodes[leg.targetId].type==='missile'&&context.nodes[leg.targetId].owner===owner)return null;return leg}
function pathFor(a,b,kind,seed){if(kind==='heli')return[{x:a.x,y:a.y},{x:b.x,y:b.y}];const context=battle&&battle.seed===seed?battle:{nodes:mapNodes,seed,roadGraph:graphFor(mapNodes,seed)};return routeFromIds([a.id,b.id],context)?.path||null}
function parkNextSavedLeg(g,b){
 if(g.kind!=='tank'||g.route.length<=2)return;const distance=g.p*g.length,stops=[{id:g.route[0],d:0},...g.stops],next=stops.findIndex((s,i)=>i>0&&s.d>=distance-.001);if(next<1)return;const previous=stops[next-1],to=stops[next],leg=routeFromIds([previous.id,to.id],b);if(!leg)return;const length=leg.length;Object.assign(g,leg,{source:previous.id,target:to.id,p:clamp((distance-previous.d)/length,0,1),turnAt:null});
}
function totalLength(path){if(!Array.isArray(path))return Infinity;let len=0;for(let i=1;i<path.length;i++)len+=dist(path[i-1],path[i]);return len}
function projectProgress(point,path){let best=Infinity,along=0,at=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y,len=dist(a,b),t=clamp(((point.x-a.x)*dx+(point.y-a.y)*dy)/(len*len||1),0,1),d=Math.hypot(point.x-a.x-t*dx,point.y-a.y-t*dy);if(d<best){best=d;along=at+t*len}at+=len}return along/(at||1)}
function enemyTechnologies(b=battle){const tier=b?.mode==='survival'?Math.floor((b.wave-1)/3):campaignTier(b);const base=tier>=4?['logistics','m1a2','m1a3','composite','apache','hellfire','flak','guncrew','radar']:tier>=2?['logistics','m1a2','apache','flak']:[];return base.concat(tier>=5?['interceptor2']:[],tier>=4?['pointdefense','counterradar']:[],tier>=7?['lasergrid']:[],tier>=4?['warhead1','warhead2','booster1','booster2','magazines']:tier>=2?['warhead1','booster1']:[])}
function teamHas(owner,id,b=battle,p=profile){return owner===1?p.tech.includes(id):owner>1?enemyTechnologies(b).includes(id):false}
function defaultVehicle(kind,owner=1,b=battle,p=profile){if(owner===1)return p.equipped?.[kind]||(kind==='heli'?'huey':'abrams');const tier=b?.mode==='survival'?Math.floor((b.wave-1)/3):campaignTier(b);return kind==='heli'?(tier>=12?'wraith':tier>=9?'valkyrie':tier>=7?'kestrel':tier>=5?'comanche':tier>=3?'apache':tier>=1?'cobra':'huey'):(tier>=12?'obsidian':tier>=9?'bastion':tier>=7?'aegis':tier>=5?'vanguard':tier>=2?'sep':tier>=1?'lancer':'abrams')}
function baseVehicle(n,b=battle,p=profile){const kind=n.type==='air'?'heli':'tank';return n.vehicle&&VEHICLES[n.vehicle]?.kind===kind?n.vehicle:defaultVehicle(kind,n.owner,b,p)}
function vehicleStats(owner,id,b=battle,p=profile){
  const v=VEHICLES[id]||VEHICLES.abrams,s={...v};const h=t=>teamHas(owner,t,b,p);
  if(v.kind==='tank'){if(h('sabot')){s.damage*=1.12;s.capture*=1.12}if(h('composite'))s.armor*=1.12;if(h('hardkill')){s.armor*=1.12;s.range+=10}if(h('autoloader'))s.reload*=.85;if(h('stabilizer'))s.turn*=1.5}
  else{if(h('rotors'))s.speed*=1.18;if(h('hellfire')){s.damage*=1.25;s.capture*=1.25}if(h('flares'))s.armor*=1.15;if(h('shrouded')){s.armor*=1.12;s.speed*=1.05}if(h('datalink')){s.range+=20;s.turn*=1.2}}
  s.yaw=s.yaw||(v.kind==='tank'?1.35:2);s.accel=s.accel||(v.kind==='tank'?28:48);if(h('ceramics')&&v.kind==='tank'){s.armor*=1.10;s.accel*=1.08}if(h('flybywire')&&v.kind==='heli'){s.yaw*=1.20;s.accel*=1.20}
  if(owner>1&&b?.mode==='survival'){const pressure=survivalPressure(b.wave,b.nodes.filter(n=>n.type!=='entry').length);s.damage*=pressure.damage;s.armor*=pressure.armor;s.speed*=Math.min(1.18,1+(b.wave-1)*.008)}return applyVehicleModules(s,owner,b,p);
}
function unitPower(owner,kind,id){return vehicleStats(owner,id||defaultVehicle(kind,owner)).capture}
function capacity(n){if(n.type==='entry')return 0;if(n.type==='missile')return missileStats(n.owner).capacity+n.level*2;return upgradeValue('base','capacity',TYPES[n.type].cap+n.level*25+(n.owner===1&&has('arsenal')?20:0),n.owner)}
function garrisonProtection(n,kind,attacker){let bonus=n.level*(.15+(teamHas(n.owner,'emplacements')?.05:0)),fort=1+bonus+(n.type==='fort'?.2:0);if(kind==='heli'&&teamHas(attacker,'avionics'))fort=1;return upgradeValue('base','defense',fort*(n.type==='fort'&&kind==='heli'?1.2:1)*(teamHas(n.owner,'reactivedefense')?1.12:1),n.owner)}
function defense(n,kind,attacker){return garrisonProtection(n,kind,attacker)*capturePenalty(n,kind)}
function baseSocketPosition(n,side){const p=baseGroundSocket(n,side);return{x:p.x,y:p.y-mountHeight(n)*p.k*.5*baseMountScale(n)}}
function gunPosition(n){return baseSocketPosition(n,1)}
function gunStats(n,b=battle,p=profile){if(!GUNS[n.gun])return null;const def=GUNS[n.gun],lv=clamp(n.gunLevel||1,1,3),h=id=>teamHas(n.owner,id,b,p);return applyWeaponModules({...def,level:lv,range:(def.range+(lv-1)*13)*(h('radar')?1.15:1),damage:def.damage*(1+(lv-1)*.25)*(h('guncrew')?1.15:1),reload:def.reload*Math.pow(.93,lv-1)*(h('gunbarrels')?.82:1),turn:def.turn*(h('guncrew')?1.25:1)},'gun',n.owner,b,p)}
function prepareBattle(b,p=profile){
  const savedGraph=b.roadGraph,legacy=!b.schema||b.schema<3;Object.assign(WORLD,b.world||{w:1600,h:950});b.roadGraph=null;b.shots=Array.isArray(b.shots)?b.shots:[];b.nextShot=Number.isFinite(b.nextShot)?b.nextShot:1;b.enemySupply=Number.isFinite(b.enemySupply)?b.enemySupply:130;
  retireStaging(b);
  for(const n of b.nodes){if(legacy&&n.type==='fort'&&n.gun===undefined)n.gun='cannon';n.gun=GUNS[n.gun]?n.gun:null;n.gunLevel=n.gun?clamp(Math.floor(n.gunLevel||1),1,3):0;n.gunAngle=Number.isFinite(n.gunAngle)?n.gunAngle:(n.owner===2?Math.PI:0);n.gunCooldown=Math.max(0,Number(n.gunCooldown)||0);n.disabledUntil=Math.max(0,Number(n.disabledUntil)||0);n.vehicle=VEHICLES[n.vehicle]?n.vehicle:null}
  b.roadGraph=restoreRoadLayout(b,graphFor(b.nodes,b.seed),savedGraph);
  for(const g of b.groups){
    const id=VEHICLES[g.vehicle]?.kind===g.kind?g.vehicle:defaultVehicle(g.kind,g.owner,b,p),stats=internDeployedStats(g.stats||vehicleStats(g.owner,id,b,p),b);g.vehicle=id;g.stats=stats;g.power=Number.isFinite(g.power)?g.power:stats.capture;g.speed=stats.speed;g.hp=g.n*stats.armor;g.initialN=Number.isFinite(g.initialN)&&g.initialN>=g.n?g.initialN:g.n;g.fireClock=Number.isFinite(g.fireClock)?g.fireClock:.15;g.turretAngle=Number.isFinite(g.turretAngle)?g.turretAngle:onPath(g,g.p).angle;g.hullAngle=Number.isFinite(g.hullAngle)?g.hullAngle:onPath(g,g.p).angle;g.recoil=0;g.flash=0;
    if(g.kind==='tank'){
      if(legacy||!Array.isArray(g.route)){
        const old=onPath(g,g.p),source=b.nodes[g.source]||b.nodes.filter(n=>n.type==='entry').sort((a,c)=>dist(a,old)-dist(c,old))[0]||b.nodes.slice().sort((a,c)=>dist(a,old)-dist(c,old))[0];g.source=source.id;const plan=planRoute(source.id,g.target,g.owner,b,true);
        if(plan){Object.assign(g,plan,{p:clamp(projectProgress(old,plan.path),0,.999)})}else{const edge=b.roadGraph.edges.find(e=>e.a===source.id||e.b===source.id);if(!edge)throw Error('No road exists for the saved convoy.');const neighbor=edge.a===source.id?edge.b:edge.a;Object.assign(g,routeFromIds([source.id,neighbor,source.id],b),{p:1,target:source.id})}
      }else{if(g.route.some(id=>!Number.isInteger(id)||!b.nodes[id]))throw Error('A saved convoy contains an invalid road route.');const plan=routeFromIds(g.route,b);if(!plan)recoverSavedRoad(g,b,onPath(g,g.p));else Object.assign(g,plan)}
      parkNextSavedLeg(g,b);
    }
  }
  return prepareTheater(b,p);
}
function routeFromIds(route,b=battle){if(!Array.isArray(route)||route.length<2)return null;const path=[],stops=[];let length=0;for(let i=1;i<route.length;i++){const a=route[i-1],z=route[i],e=b.roadGraph.edges.find(e=>(e.a===a&&e.b===z)||(e.a===z&&e.b===a));if(!e)return null;let pts=e.a===a?e.path:[...e.path].reverse();if(path.length)pts=pts.slice(1);for(const pt of pts){if(path.length)length+=dist(path.at(-1),pt);path.push({x:pt.x,y:pt.y})}stops.push({id:z,d:length})}return{route:[...route],path,stops,length}}
function force(source,target,count,owner=source.owner,options={}){
  if(!battle||!target||target.type==='entry'||source.type==='missile'||battle.groups.length>=800||count<=0||source.id===target.id)return null;
  if(typeof options==='boolean')options={};const kind=options.kind||(source.type==='air'?'heli':'tank'),vehicle=options.vehicle||((source.type==='entry'||options.kind)?defaultVehicle(kind,owner):baseVehicle(source)),stats=internDeployedStats(vehicleStats(owner,vehicle),battle);
  const plan=kind==='heli'?flightPlan(source,target):tankOrder(source,target,owner);if(kind==='tank'&&plan)target=battle.nodes[plan.targetId];if(target.type==='missile'&&target.owner===owner)return null;
  if(!plan||!Number.isFinite(plan.length)||plan.length<=0)return null;
  const g={id:battle.nextId++,owner,kind,vehicle,stats,n:count,initialN:count,hp:count*stats.armor,p:0,source:source.id,target:target.id,originId:source.id,...plan,speed:stats.speed,power:stats.capture,currentSpeed:0,bank:0,fireClock:.25,turretAngle:Math.atan2(plan.path[1].y-source.y,plan.path[1].x-source.x),hullAngle:Math.atan2(plan.path[1].y-source.y,plan.path[1].x-source.x),recoil:0,flash:0};battle.groups.push(g);return g;
}
function dispatch(ids,targetId,ratio=fraction){
  if(!battle||battle.result||paused||modalOpen||home)return false;const target=battle.nodes[targetId];if(!target)return false;if(ids.length===1&&battle.nodes[ids[0]]?.type==='missile')return target.owner!==1&&launchMissile(ids[0],target.x,target.y,1,ratio);if(target.type==='entry'){toast('Enemy staging areas cannot be captured. Defend the connected road approaches.');return false}
  let sent=0,blocked=0;const destinations=new Set();for(const id of ids){const n=battle.nodes[id];if(!n||n.owner!==1||['entry','missile'].includes(n.type)||n.id===targetId)continue;const count=Math.floor(n.units*ratio);if(count<1)continue;const g=force(n,target,count);if(g){n.units-=count;sent+=count;destinations.add(g.target)}else blocked++}
  if(sent){tone('order');tutorial=3;toast(`${sent} units dispatched to ${[...destinations].map(id=>battle.nodes[id].name).join(', ')}${destinations.size!==1||!destinations.has(target.id)?' · tanks park at the next base; issue a new order to continue.':''}${blocked?' · some bases cannot dispatch':''}`);save();updateHUD();return true}
  if(blocked)toast('No clear road route. Capture the intervening strongpoints, or use helicopters.');return false;
}
function incoming(nodeId,owner){return battle.groups.filter(g=>g.target===nodeId&&g.owner===owner).reduce((s,g)=>s+g.n*g.power,0)}
function turnToward(a,b,amount){const delta=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+clamp(delta,-amount,amount)}
function angularError(a,b){return Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))}
function groupPoint(g){const p=onPath(g,g.p);return{x:p.x,y:p.y-(g.kind==='heli'?28:6),angle:p.angle}}
function queueVolley(source,target,targetType,stats,from,angle,owner,sourceType='group'){
  if(targetType!=='group')return;
  const n=sourceType==='group'?source.n:0,totalDamage=sourceType==='group'?n*.115*stats.damage:stats.damage,targetPoint=targetType==='group'?groupPoint(target):{x:target.x,y:target.y-5};
  const burst=stats.burst||1,flightSpeed=stats.style==='rail'||stats.style==='lance'?7000:stats.style==='coil'?2200:stats.style==='pulse'?1800:stats.style==='plasma'?430:stats.style==='swarm'?500:stats.style==='missile'?330:stats.style==='rocket'?430:stats.style==='tracer'||stats.style==='precision'?1500:stats.style==='sabot'?1400:stats.style==='heavy'?780:900,interval=stats.style==='tracer'?.055:stats.style==='coil'?.12:stats.style==='pulse'?.07:.10;
  for(let i=0;i<burst;i++){
    const offset=burst>1?(i%2?1:-1)*(sourceType==='base'?4:stats.style==='precision'?0:source.kind==='heli'?10:0):0,sx=from.x-Math.sin(angle)*offset*(sourceType==='base'?baseMountScale(source):1),sy=from.y+Math.cos(angle)*offset*(sourceType==='base'?baseMountScale(source):1);
    battle.shots.push({id:battle.nextShot++,owner,sourceType,sourceId:source.id,targetType,targetId:target.id,style:stats.style,damage:totalDamage/burst,x:sx,y:sy,tx:targetPoint.x,ty:targetPoint.y,t:-i*interval,duration:clamp(Math.hypot(targetPoint.x-sx,targetPoint.y-sy)/flightSpeed,.08,.85),flightSpeed,sideOffset:offset,kind:sourceType==='group'?source.kind:'tank'});
  }
  source.recoil=stats.style==='burst'?3.7:stats.style==='tracer'?.6:stats.style==='sabot'?1.3:2.3;source.flash=.10;source.flashOffset=burst>1?(sourceType==='base'?-4:stats.style==='precision'?0:source.kind==='heli'?-10:0):0;source.lastFireAngle=angle;weaponSound(stats.style,from.x,from.y);source.salvoUntil=battle.time+(burst-1)*interval+.025;source.salvoTargetId=target.id;source.salvoTargetType=targetType;
}
function updateWeapons(dt){
  const live=battle.groups.filter(g=>g.n>.01),positions=new Map(live.map(g=>[g.id,groupPoint(g)])),grid=combatGrid(live,positions),liveById=new Map(live.map(g=>[g.id,g]));
  for(const g of live){g.fireClock-=dt;g.recoil=Math.max(0,g.recoil-dt*16);g.flash=Math.max(0,g.flash-dt);const pos=positions.get(g.id),stats=g.stats;
    let target=null,targetType='group',best=Infinity;
    for(const e of nearbyGroups(grid,pos.x,pos.y,stats.range)){if(e.owner===g.owner)continue;const d=dist(pos,positions.get(e.id));if(d<=stats.range&&d<best){target=e;best=d}}
    if(g.salvoUntil>battle.time&&g.salvoTargetType==='group'){const locked=liveById.get(g.salvoTargetId);if(locked&&locked.owner!==g.owner&&locked.n>0)target=locked}
    const goal=target?(targetType==='group'?positions.get(target.id):target):onPath(g,Math.min(1,g.p+.005));let angle=target?Math.atan2(goal.y-pos.y,goal.x-pos.x):pos.angle;
    g.turretAngle=turnToward(g.turretAngle,angle,stats.turn*dt);
    if(target&&g.fireClock<=0&&angularError(g.turretAngle,angle)<.17){const muzzle={x:pos.x+Math.cos(g.turretAngle)*stats.muzzle,y:pos.y+Math.sin(g.turretAngle)*stats.muzzle-(g.kind==='tank'?3:0)};queueVolley(g,target,targetType,stats,muzzle,g.turretAngle,g.owner);g.fireClock=stats.reload}
  }
  for(const n of battle.nodes){if(!n.gun||n.type==='entry')continue;n.gunCooldown-=dt;n.recoil=Math.max(0,(n.recoil||0)-dt*17);n.flash=Math.max(0,(n.flash||0)-dt);if(n.disabledUntil>battle.time)continue;
    const stats=gunStats(n),pos=gunPosition(n);let target=null,best=-Infinity;
    for(const g of nearbyGroups(grid,pos.x,pos.y,stats.range)){if(g.owner===n.owner||(!n.owner&&g.target!==n.id))continue;const multiplier=g.kind==='heli'?stats.air:stats.ground;if(multiplier<=0)continue;const d=dist(pos,positions.get(g.id));if(d>stats.range)continue;const score=multiplier*220-d+(g.target===n.id?50:0);if(score>best){target=g;best=score}}
    if(n.salvoUntil>battle.time){const locked=liveById.get(n.salvoTargetId);if(locked&&locked.owner!==n.owner)target=locked}if(!target)continue;const p=positions.get(target.id),a=Math.atan2(p.y-pos.y,p.x-pos.x);n.gunAngle=turnToward(n.gunAngle,a,stats.turn*dt);
    if(n.gunCooldown<=0&&angularError(n.gunAngle,a)<.17){const damageMultiplier=target.kind==='heli'?stats.air:stats.ground;queueVolley(n,target,'group',{...stats,damage:stats.damage*damageMultiplier}, baseGunMuzzle(n,a,0),a,n.owner,'base');n.gunCooldown=stats.reload}
  }
}
function damageGroup(g,damage,owner){if(!g||g.owner===owner||g.n<=0||damage<=0)return 0;const before=g.n;g.hp=Math.max(0,g.hp-damage);g.n=g.hp/g.stats.armor;const lost=before-g.n;if(owner===1)battle.kills+=lost;if(before>0&&g.n<=.001){markDestroyed(g);if(owner===1&&has('salvage'))battle.supply=Math.min(500,battle.supply+upgradeValue('economy','salvage',3,1))}return lost}
function updateProjectiles(dt){
  const impacts=new Map(),groupById=new Map(battle.groups.map(g=>[g.id,g]));for(const s of battle.shots){if(s.targetType!=='group'){s.cancelled=true;continue}const waiting=s.t<0;s.t+=dt;if(waiting){const source=s.sourceType==='group'?groupById.get(s.sourceId):battle.nodes[s.sourceId];if(!source||source.owner!==s.owner||(s.sourceType==='group'&&source.n<=.001)||(s.sourceType==='base'&&source.disabledUntil>battle.time)){s.cancelled=true;continue}if(s.t>=0){const target=s.targetType==='group'?groupById.get(s.targetId):battle.nodes[s.targetId];if(!target||target.owner===s.owner||(s.targetType==='group'&&target.n<=0)){s.cancelled=true;continue}const pos=s.sourceType==='group'?groupPoint(source):gunPosition(source),a=s.sourceType==='group'?source.turretAngle:source.gunAngle,muzzle=s.sourceType==='group'?source.stats.muzzle:24;s.x=pos.x+Math.cos(a)*muzzle-Math.sin(a)*(s.sideOffset||0);s.y=pos.y+Math.sin(a)*muzzle+Math.cos(a)*(s.sideOffset||0)-(s.sourceType==='base'?6:source.kind==='tank'?3:0);if(s.sourceType==='base'){const muzzlePoint=baseGunMuzzle(source,a,s.sideOffset||0);s.x=muzzlePoint.x;s.y=muzzlePoint.y}source.flash=.10;source.flashOffset=s.sideOffset||0;source.recoil=s.style==='burst'?3.7:s.style==='tracer'?.6:2.3;const end=s.targetType==='group'?groupPoint(target):target;s.duration=clamp(dist({x:s.x,y:s.y},end)/(s.flightSpeed||900),.08,.85)}}if(s.t<0)continue;const target=s.targetType==='group'?groupById.get(s.targetId):battle.nodes[s.targetId];if(target){const p=s.targetType==='group'?groupPoint(target):target;s.tx=p.x;s.ty=p.y-(s.targetType==='base'?5:0)}if(s.t<s.duration)continue;
    if(target&&target.owner!==s.owner&&target.type!=='entry'&&(s.targetType==='base'||target.n>0)){const key=s.targetType+':'+s.targetId+':'+s.owner+':'+s.kind;let hit=impacts.get(key);if(!hit){hit={type:s.targetType,target,damage:0,owner:s.owner,kind:s.kind,style:s.style};impacts.set(key,hit)}hit.damage+=s.damage}
  }
  battle.shots=battle.shots.filter(s=>!s.cancelled&&s.t<s.duration);
  for(const hit of impacts.values()){
    const p=hit.type==='group'?groupPoint(hit.target):hit.target;
    if(hit.type==='group')damageGroup(hit.target,hit.damage,hit.owner);else{const amount=hit.damage/defense(hit.target,hit.kind,hit.owner),lost=Math.min(hit.target.units,amount);hit.target.units-=lost;if(hit.owner===1)battle.kills+=lost}
    addEffect(p.x,p.y,hit.style==='tracer'||hit.style==='precision'||hit.style==='sabot'?'spark':hit.style==='heavy'||hit.style==='burst'?'heavyHit':'hit',hit.owner);
  }
}
function arrive(g){
 const n=battle.nodes[g.target];if(!n||n.type==='entry')return;
 if(n.owner===g.owner){if(!acceptsConvoy(n,g))returnFromSite(g,n);else{n.units+=g.n;beginArrivalVisual(g,n);addEffect(n.x,n.y,'park',g.owner)}return}
 const old=n.owner,def=defense(n,g.kind,g.owner),damage=g.n*g.power/def,defenders=n.units;
 if(defenders<=damage+1e-9){const remaining=Math.max(0,g.n-defenders*def/g.power),mustReturn=n.type==='missile'||!acceptsConvoy(n,g);if(g.owner===1)battle.kills+=defenders;n.owner=g.owner;n.units=mustReturn?0:remaining;n.level=Math.max(0,n.level-1);n.vehicle=null;n.missileModel=null;n.gunCooldown=.8;n.disabledUntil=0;
  addEffect(n.x,n.y,'capture',g.owner);if(g.owner===1)tone('capture');else if(old===1)tone('warning');if(g.owner===1){battle.captures++;if(!n.captured){battle.supply+=has('recovery')?50:35;n.captured=true}signal(n.name+' secured'+(mustReturn?' · survivors returning home.':'.'))}else if(old===1){selected=selected.filter(id=>id!==n.id);toast(factionName(g.owner)+' captured '+n.name+'.')}
  revealGarrison(g.owner,n);if(old)revealGarrison(old,n);if(!mustReturn&&remaining>.001)beginArrivalVisual(g,n,remaining);if(mustReturn&&remaining>.001){g.n=remaining;g.hp=remaining*g.stats.armor;returnFromSite(g,n)}else if(remaining<=.001)markDestroyed(g);
 }else{if(g.owner===1)battle.kills+=damage;n.units=Math.max(0,n.units-damage);markDestroyed(g);revealGarrison(g.owner,n);if(old)revealGarrison(old,n)}
}
function installCost(n,kind){if(!GUNS[kind])return Infinity;const upgrade=n.gun===kind,base=upgrade?Math.floor(GUNS[kind].cost*(.65+n.gunLevel*.35)):GUNS[kind].cost;return Math.floor(base*(has('sentry')?.85:1))}
function installGun(kind){const n=battle?.nodes[selected[0]];if(!n||n.owner!==1||n.type==='entry'||battle.result)return false;const def=GUNS[kind];if(!def||(def.unlock&&!has(def.unlock)))return false;const max=has('hardpoint')?3:2;if(n.gun===kind&&n.gunLevel>=max)return false;const cost=installCost(n,kind);if(battle.supply<cost)return false;battle.supply-=cost;n.gunLevel=n.gun===kind?n.gunLevel+1:1;n.gun=kind;n.gunCooldown=.5;n.gunAngle=n.gunAngle||0;if(has('reactivedefense')&&n.type!=='missile')n.units+=8;save();tone('upgrade');updateHUD();return true}
function aiTurn(owner=2){
 const D=DIFF[battle.difficulty],state=factionState(owner),own=battle.nodes.filter(n=>n.owner===owner&&fieldBase(n)),rand=rng(battle.seed+Math.floor(battle.time)*47+battle.wave*13+owner*997);aiMissile(owner);aiCountermeasure(owner);if(!own.length)return;
 const hostileIncoming=id=>battle.groups.filter(g=>g.target===id&&g.owner!==owner).reduce((a,g)=>a+g.n*g.power,0);
 for(const n of own){const threat=hostileIncoming(n.id)-incoming(n.id,owner);if(threat>n.units*1.1){const donor=own.filter(a=>a!==n&&baseKind(a)===baseKind(n)&&a.units>20&&hostileIncoming(a.id)<a.units*.4&&pathFor(a,n,a.type==='air'?'heli':'tank',battle.seed)).sort((a,b)=>dist(a,n)-dist(b,n))[0];if(donor){const count=Math.min(Math.floor(donor.units*.6),Math.ceil(threat-n.units+10));if(count>1&&force(donor,n,count))donor.units-=count;return}}}
 const targets=battle.nodes.filter(n=>n.owner!==owner&&n.type!=='entry'),plans=[];
 for(const from of own){if(from.units<13)continue;const kind=from.type==='air'?'heli':'tank',v=vehicleStats(owner,baseVehicle(from));
  for(const to of targets){const path=pathFor(from,to,kind,battle.seed);if(!path)continue;const length=totalLength(path),eta=length/v.speed,power=v.capture/defense(to,kind,owner),gun=gunStats(to),attrition=gun?(kind==='heli'?gun.air:gun.ground)*gun.damage/gun.reload*Math.min(6,gun.range/v.speed)/v.armor:0,estimate=planningCount(owner,to),growth=to.owner?Math.min(eta*TYPES[to.type].rate*.4,15):0,need=(estimate+growth+attrition+(to.type==='missile'?1:3))*D.risk/power-incoming(to.id,owner)/power;
   if(need<1||need>from.units-5)continue;plans.push({from,to,need,score:(to.owner?29:26)+(to.type==='missile'?12:to.type==='air'?10:to.type==='relay'?7:0)-length*.022-need*.23+rand()*6})}
 }
 plans.sort((a,b)=>b.score-a.score);if(plans.length){const a=plans[0],amount=Math.min(Math.floor(a.from.units-5),Math.ceil(Math.max(a.need,a.from.units*.56)));if(force(a.from,a.to,amount))a.from.units-=amount;return}
 for(const target of targets.slice().sort((a,b)=>planningCount(owner,a)-planningCount(owner,b))){const donors=own.filter(a=>a.units>24&&pathFor(a,target,a.type==='air'?'heli':'tank',battle.seed)).sort((a,b)=>dist(a,target)-dist(b,target)).slice(0,5),sum=donors.reduce((a,n)=>a+n.units*.68*unitPower(owner,n.type==='air'?'heli':'tank',baseVehicle(n))/defense(target,n.type==='air'?'heli':'tank',owner),0),need=(planningCount(owner,target)+20)*D.risk-incoming(target.id,owner);if(sum>need&&need>0){for(const n of donors){const count=Math.floor(n.units*.68);if(force(n,target,count))n.units-=count}return}}
 if(battle.time-state.lastScout>15){const target=targets.filter(n=>n.owner&&!countVisible(owner,n)).sort((a,b)=>Math.min(...own.map(n=>dist(n,a)))-Math.min(...own.map(n=>dist(n,b))))[0],source=target&&own.filter(n=>n.units>35&&pathFor(n,target,n.type==='air'?'heli':'tank',battle.seed)).sort((a,b)=>dist(a,target)-dist(b,target))[0];if(source&&force(source,target,8)){source.units-=8;state.lastScout=battle.time;return}}
 const logistics=[];for(const from of own){if(from.type==='air'||from.units<Math.max(30,capacity(from)*.60))continue;const near=own.filter(to=>to!==from&&baseKind(to)==='tank'&&to.units+incoming(to.id,owner)<capacity(to)*.88&&pathFor(from,to,'tank',battle.seed));const front=n=>Math.min(...targets.map(t=>dist(n,t)));for(const to of near){const gain=front(from)-front(to);if(gain>65)logistics.push({from,to,gain})}}
 logistics.sort((a,b)=>b.gain-a.gain);if(logistics.length){const {from,to}=logistics[0],count=Math.floor(Math.min(from.units*.55,capacity(to)-to.units-incoming(to.id,owner)));if(count>8&&force(from,to,count)){from.units-=count;return}}
 if(battle.time>35&&state.supply>100&&battle.time-state.lastBuild>16){const n=battle.nodes.filter(n=>n.owner===owner&&n.type!=='entry').sort((a,b)=>hostileIncoming(b.id)-hostileIncoming(a.id))[0];if(!n.gun){const kind=battle.allowed?.every(t=>['air','missile'].includes(t))?'flak':'cannon';if(state.supply<GUNS[kind].cost)return;n.gun=kind;n.gunLevel=1;state.supply-=GUNS[kind].cost;state.lastBuild=battle.time}else if(n.level<2){n.level++;state.supply-=70;state.lastBuild=battle.time}}
}
function spawnWave(){
 if(battle.waveCleared){advanceSurvivalTheater();return}
 const b=battle,pressure=survivalPressure(b.wave,b.nodes.length),rand=rng(b.seed+b.wave*171+(b.reserveRounds||0)*71);b.reserveRounds=(b.reserveRounds||0)+1;b.nextWave=pressure.interval;
 let delivered=0;for(const owner of b.factions.filter(i=>i>1)){const bases=b.nodes.filter(n=>n.owner===owner&&fieldBase(n));if(!bases.length)continue;const count=Math.round(pressure.units*(1+Math.min(1,b.reserveRounds*.08))),each=Math.ceil(count/Math.min(3,bases.length));for(const n of bases.slice().sort((a,c)=>c.x-a.x).slice(0,3)){n.units+=each;delivered+=each;addEffect(n.x,n.y,'spark',owner)}factionState(owner).aiClock=Math.min(factionState(owner).aiClock,.2)}
 toast(delivered?'Rival reserves delivered to their occupied bases. Capture their production to stop them.':'No rival production remains. Secure the theater.');save();
}
function advanceSurvivalTheater(){
 const old=battle,nation=old.nation,commandNations=old.commandNations,level=old.wave+1,runSeed=old.runSeed||old.seed,carry=Math.min(650,Math.max(150,old.supply*.65)),cleared=old.clearedWaves,next=makeBattle('survival',0,{seed:runSeed+level*7919});
 Object.assign(old,next,{nation,commandNations,wave:level,runSeed,clearedWaves:cleared,supply:carry,nextWave:survivalPressure(level,next.nodes.length).interval,reserveRounds:0});battle=old;profile.bestWave=Math.max(profile.bestWave,level);
 const pressure=survivalPressure(level,old.nodes.length);for(const n of old.nodes){if(n.owner===1&&fieldBase(n))n.units+=Math.min(90,(level-1)*5);else if(n.owner>1&&fieldBase(n))n.units+=Math.round(pressure.units*.25)}
 activateBattle(old);toast('SURVIVAL LEVEL '+level+' · '+old.nodes.length+' bases · '+(old.factions.length-1)+' rival armies · '+old.biome.toUpperCase());tone('warning');save();
}
                                                                          
                                                                               
                                                                       
function simulate(dt){
 if(!Number.isFinite(dt)||dt<=0||!battle||paused||modalOpen||home||battle.result)return;
 let remaining=dt;
 while(remaining>1e-10){
  let step=remaining;
  for(const m of battle.missiles){if(m.hp<=0)continue;const until=m.duration-m.t;if(until<step)step=Math.max(1e-9,until)}
  simulateStep(step);remaining-=step;
  if(!battle||paused||modalOpen||home||battle.result||battle.waveCleared)break;
 }
}
function simulateStep(dt){
 if(!battle||paused||modalOpen||home||battle.result)return;tickArrivalVisuals(dt);ARRIVAL_CLOCK.set(battle,true);battle.time+=dt;battle.coolStrike=Math.max(0,battle.coolStrike-dt);battle.coolReinforce=Math.max(0,battle.coolReinforce-dt);const D=DIFF[battle.difficulty],own=battle.nodes.filter(n=>n.owner===1&&fieldBase(n));
 for(const n of battle.nodes){if(!n.owner||n.type==='entry'||TRAINING.active&&n.owner>1)continue;if(n.type==='missile'){if(n.units<capacity(n))n.units=Math.min(capacity(n),n.units+dt*productionRate(n));continue;}if(n.units<capacity(n))n.units=Math.min(capacity(n),n.units+dt*productionRate(n))}
 battle.supply=Math.min(500,battle.supply+dt*fieldIncome(1));
 for(const owner of battle.factions.filter(i=>i>1)){const state=factionState(owner),nodes=battle.nodes.filter(n=>n.owner===owner&&fieldBase(n));state.supply=Math.min(500,state.supply+dt*fieldIncome(owner));state.aiClock-=dt;if(state.aiClock<=0){state.aiClock=D.think*(battle.mode==='survival'?survivalPressure(battle.wave).think:1);aiTurn(owner)}}
 for(const g of battle.groups){const oldDistance=g.p*g.length;observeArrival(g,dt);if(g.kind==='tank')for(const stop of g.stops||[]){if(stop.d<oldDistance-.001)continue;if(stop.d>g.p*g.length+.001)break;const n=battle.nodes[stop.id];if(n.owner!==g.owner&&n.id!==g.target){const end=g.path.findIndex(pt=>Math.hypot(pt.x-n.x,pt.y-n.y)<.01);g.path=g.path.slice(0,end+1);g.length=stop.d;g.target=n.id;g.route=g.route.slice(0,g.route.indexOf(n.id)+1);g.stops=g.stops.filter(v=>v.d<=stop.d);g.p=1;break}}}
 updateWeapons(dt);updateProjectiles(dt);updateMissiles(dt);
 resolveArrivals(dt);
 if(TRAINING.active){tickTutorial();return}
 resolveTheaterOutcome(dt);
}
