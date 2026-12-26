                                                                               
function addFieldSupply(owner,amount,b=battle){
 if(!b||!Number.isFinite(amount)||amount<=0||![1,2,3,4].includes(owner))return 0;
 const state=factionState(owner,b),before=owner===1?b.supply:state.supply,after=Math.min(500,before+amount);state.supply=after;if(owner===1)b.supply=after;return after-before;
}
function liveUnitCount(n){return n<=.001?0:Math.ceil(n-1e-9)}
function damageGroup(g,damage,owner){
 if(!g||g.owner===owner||g.n<=.001||!Number.isFinite(damage)||damage<=0)return 0;
 const before=g.n;g.hp=Math.max(0,g.hp-damage);g.n=g.hp/g.stats.armor;if(g.n<=.001)g.n=g.hp=0;
 const lost=before-g.n;if(owner===1)battle.kills+=lost;
 addFieldSupply(owner,Math.max(0,liveUnitCount(before)-liveUnitCount(g.n)));
 if(!g.n){markDestroyed(g);if(owner===1&&has('salvage'))addFieldSupply(owner,upgradeValue('economy','salvage',3,1))}return lost;
}
function damageMissile(m,damage,owner){
 if(!m||m.owner===owner||m.hp<=0||!Number.isFinite(damage)||damage<=0)return;
 m.hp=Math.max(0,m.hp-damage);if(m.hp<=0){const p=missilePoint(m);addEffect(p.x,p.y,'airburst',owner);addFieldSupply(owner,1);if(owner===1)battle.interceptions=(battle.interceptions||0)+1}
}
function completionReward(credits,intel,b=battle){
 const difficulty=b?.difficulty||'balanced',factor=difficulty==='relaxed'?.85:difficulty==='veteran'?1.25:1;
 return{credits:Math.round(credits*factor),intel:difficulty==='relaxed'?Math.max(1,intel-1):difficulty==='veteran'?intel+Math.max(1,Math.ceil(intel*.25)):intel};
}
function endBattle(win){
 if(!battle||battle.settled)return;if(win&&battle.mode==='survival'){resolveTheaterOutcome(0);return}
 battle.settled=true;battle.result=win?'victory':'defeat';paused=true;let reward=0,intelReward=0;
 if(win){const m=MISSIONS[battle.mission],first=!profile.completed.includes(battle.mission),payout=completionReward(first?m.reward:Math.floor(m.reward*.45),first?m.intel:Math.max(1,Math.floor(m.intel*.4)));reward=payout.credits;intelReward=payout.intel;if(first)profile.completed.push(battle.mission);profile.credits+=reward;profile.intel+=intelReward;profile.wins++}
 else if(battle.mode==='campaign'){reward=25+Math.min(70,battle.captures*8);intelReward=battle.captures>2?1:0;profile.credits+=reward;profile.intel+=intelReward}
 battle.reward={credits:reward,intel:intelReward};clearOperation(battle.mode);save();updateWallet();tone(win?'victory':'defeat');report(win,reward,intelReward);
}
function clearBaseArrivals(id){for(let i=ARRIVAL_VISUALS.length-1;i>=0;i--)if(ARRIVAL_VISUALS[i].baseId===id)ARRIVAL_VISUALS.splice(i,1)}
function transferBase(n,owner,mustReturn=false){
 const old=n.owner;clearBaseArrivals(n.id);n.owner=owner;n.units=0;n.vehicle=null;n.missileModel=null;n.gunCooldown=.8;n.disabledUntil=0;addEffect(n.x,n.y,'capture',owner);
 if(owner===1){tone('capture');battle.captures++;if(!n.captured){addFieldSupply(1,has('recovery')?FIELD_ECONOMY.recovery:FIELD_ECONOMY.capture);n.captured=true}signal(n.name+' secured'+(mustReturn?' · survivors returning.':'.'))}
 else if(old===1){tone('warning');selected=selected.filter(id=>id!==n.id);toast(factionName(owner)+' captured '+n.name)}
 revealGarrison(owner,n);if(old)revealGarrison(old,n);
}
function arrive(g){
 const n=battle.nodes[g.target];if(!n||n.type==='entry'||g.n<=.001)return;
 if(n.owner===g.owner){if(!acceptsConvoy(n,g))returnFromSite(g,n);else admitConvoy(g,n);return}
 const old=n.owner,def=defense(n,g.kind,g.owner),defenders=Math.floor(n.units+1e-6),damage=g.n*g.power/def,remaining=Math.max(0,g.n-defenders*def/g.power);
 if(damage>=defenders-1e-9&&remaining>.001){const mustReturn=n.type==='missile'||!acceptsConvoy(n,g);if(g.owner===1)battle.kills+=defenders;transferBase(n,g.owner,mustReturn);g.n=remaining;g.hp=remaining*g.stats.armor;if(mustReturn)returnFromSite(g,n);else admitConvoy(g,n)}
 else{if(g.owner===1)battle.kills+=Math.min(defenders,damage);n.units=Math.max(0,n.units-damage);markDestroyed(g);g.n=g.hp=0;revealGarrison(g.owner,n);if(old)revealGarrison(old,n)}
}
                                                                            
                                                                            
function resolveArrivalCohort(n,groups){
 groups=groups.slice().sort((a,b)=>a.owner-b.owner||a.id-b.id);
 if(groups.length===1){arrive(groups[0]);return}
 if(groups.every(g=>g.owner===n.owner)){for(const g of groups)arrive(g);return}
 const incumbent=n.owner,pools=new Map(),friendly=[],attackers=[];let raw=n.units;
 for(const g of groups){if(g.owner===incumbent){if(acceptsConvoy(n,g)){friendly.push(g);raw+=g.n}else returnFromSite(g,n)}else attackers.push(g)}
 const defenders=Math.floor(raw+1e-6);pools.set(incumbent,defenders);
 for(const g of attackers){const strength=g.n*g.power/defense(n,g.kind,g.owner);pools.set(g.owner,(pools.get(g.owner)||0)+strength)}
 const total=[...pools.values()].reduce((s,x)=>s+x,0);let winner=null,margin=0;
 for(const [owner,strength]of pools)if(strength-(total-strength)>1e-9){winner=owner;margin=strength-(total-strength);break}
 if(incumbent!==1){const player=pools.get(1)||0;if(player)battle.kills+=Math.min(defenders,player)}
 if(winner!==null&&winner!==incumbent){
  const ratio=margin/pools.get(winner),winning=attackers.filter(g=>g.owner===winner);transferBase(n,winner,winning.every(g=>!acceptsConvoy(n,g)));
  for(const g of [...friendly,...attackers]){if(g.owner!==winner){markDestroyed(g);g.n=g.hp=0;continue}g.n*=ratio;g.hp=g.n*g.stats.armor;if(g.n>.001){if(acceptsConvoy(n,g))admitConvoy(g,n);else returnFromSite(g,n)}else{markDestroyed(g);g.n=g.hp=0}}
 }else{
  const surviving=winner===incumbent?Math.max(0,raw-(total-defenders)):Math.max(0,raw-defenders);n.units=surviving;const ratio=raw>0?Math.min(1,surviving/raw):0;
  for(const g of friendly){const amount=g.n*ratio;if(amount>.001)beginArrivalVisual(g,n,amount);else markDestroyed(g);g.n=g.hp=0}
  for(const g of attackers){markDestroyed(g);g.n=g.hp=0;revealGarrison(g.owner,n)}if(incumbent)revealGarrison(incumbent,n);
 }
}
const ARRIVAL_TIMINGS=new WeakMap();
function observeArrival(g,dt){
 const n=battle.nodes[g.target],distance=assaultPerimeterProgress(g,n)*g.length;
 if(g.p*g.length+Math.max(g.speed,g.currentSpeed||0)*dt+1<distance){advanceMotion(g,dt);return}
 let event=ARRIVAL_TIMINGS.get(g);if(!event){event={};ARRIVAL_TIMINGS.set(g,event)}
 event.perimeter=distance;event.perimeterAt=g.p*g.length>=distance-1e-9?0:Infinity;event.centerAt=g.p>=1?0:Infinity;advanceMotion(g,dt,event);
}
function resolveArrivals(dt){
 const buckets=new Map();battle.groups=battle.groups.filter(g=>g.n>.001);
 for(const g of battle.groups){const n=battle.nodes[g.target];if(!n||n.type==='entry'||g.p<assaultPerimeterProgress(g,n)-1e-9)continue;let list=buckets.get(n.id);if(!list){list=[];buckets.set(n.id,list)}list.push(g)}
 for(const id of [...buckets.keys()].sort((a,b)=>a-b)){
  const n=battle.nodes[id];let pending=buckets.get(id),clock=0;
  while(pending.length){let earliest=Infinity;const times=new Map();for(const g of pending){if(!convoyHasArrived(g))continue;const record=ARRIVAL_TIMINGS.get(g),at=record?(n.owner===g.owner?record.centerAt:record.perimeterAt):dt;if(!Number.isFinite(at))continue;const t=Math.max(clock,at);times.set(g,t);earliest=Math.min(earliest,t)}if(!Number.isFinite(earliest))break;
   const cohort=pending.filter(g=>Math.abs((times.get(g)??Infinity)-earliest)<=1e-6),removed=new Set(cohort);pending=pending.filter(g=>!removed.has(g));battle.groups=battle.groups.filter(g=>!removed.has(g));clock=earliest;resolveArrivalCohort(n,cohort);
  }
 }
}
function internDeployedStats(stats,b=battle){
 const cache=internDeployedStats.cache||(internDeployedStats.cache=new WeakMap());let table=cache.get(b);if(!table){table=new Map();cache.set(b,table)}const key=JSON.stringify(stats),known=table.get(key);if(known)return known;const value=Object.freeze({...stats});table.set(key,value);if(table.size>256)table.delete(table.keys().next().value);return value;
}
                                                                               
                                                                            
                                                         
function profileSaveSnapshot(p=profile){
 const out={...p,saves:{...p.saves}};
 for(const mode of ['campaign','survival']){const b=p.saves[mode];if(!b)continue;const deployedStats=[],references=new Map();out.saves[mode]={...b,deployedStats,groups:b.groups.map(g=>{
  const row={...g};if(g.kind==='tank'&&Array.isArray(g.route)&&g.route.length>=2){delete row.path;delete row.stops}
  if(g.stats){let index=references.get(g.stats);if(index===undefined){index=deployedStats.length;references.set(g.stats,index);deployedStats.push(g.stats)}delete row.stats;row.statsRef=index}return row;
 })}}return out;
}
