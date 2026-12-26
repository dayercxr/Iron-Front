const BIOMES=['desert','green','snow','ash','urban','coast'];
                                                                                        
const CAMPAIGN_NAMES=['First foothold','Broken arrow','High ground','White silence','Iron horizon','Reclamation','Crosswind','Stone corridor','Forward line','Steel resolve','Shifting sands','Long crossing','Silent ridge','Northern watch','Counterweight','Deep frontier','Cold iron','Fault line','River guard','Turning tide','Distant thunder','Eastern shield','Hard passage','Grey sentinel','Open flank','Iron bridge','Winter spear','Ground control','Broken siege','New horizon','Coastal watch','Steel curtain','Redoubt','Heavy weather','Last crossing','Forward shield','Iron resolve','Storm front','High command','Northern spear','Deep bastion','Silent thunder','Final approach','Steel horizon','Enduring front','Last redoubt','Iron tide','Command authority','Decisive ground','Frontline victory'];
const COMPOSITIONS=[['armor'],['air'],['armor','air'],['armor','missile'],['air','missile'],['hq','armor','air','relay','fort','missile']];
const CAMPAIGN_RULES=CAMPAIGN_NAMES.map((name,i)=>({bases:12+Math.floor(i*20/49),rivals:i<15?1:i<35?2:3,types:i<3?['armor']:i<8?['armor','air']:i<15?['armor','air','missile']:COMPOSITIONS[5],biome:BIOMES[Math.floor(i/5)%BIOMES.length],pressure:1+i*.20/49,tier:Math.floor(i*8/49),fortMax:i<8?0:i<23?1:i<40?2:3,gunChance:i===0?0:.04+i*.16/49,think:1-i*.15/49}));
MISSIONS.splice(0,MISSIONS.length,...CAMPAIGN_NAMES.map((name,i)=>({name,region:['Kestrel valley','Verdant reach','Northern frontier','Ashland corridor','Iron district','Coastal theater'][Math.floor(i/5)%6],biome:CAMPAIGN_RULES[i].biome,seed:410+i*7919,n:CAMPAIGN_RULES[i].bases,start:60,opp:26,reward:175+Math.round(i*5),intel:4+Math.floor(i/10),desc:'Secure the theater.',brief:'Capture opposing positions and clear the theater.'})));
function campaignRule(b=battle){return CAMPAIGN_RULES[clamp(b?.mission||0,0,MISSIONS.length-1)]}
function campaignTier(b=battle){return campaignRule(b).tier}
TYPES.missile={name:'Missile battery',rate:1/50,cap:3,short:'MISSILE'};
function baseKind(n){return n.type==='air'?'heli':n.type==='missile'?'missile':n.type==='entry'?null:'tank'}
function acceptsConvoy(n,g){return baseKind(n)===g.kind}
function capturePenalty(n,kind){return n.type==='missile'?12:baseKind(n)!==kind?2:1}
function missileStats(owner,b=battle,p=profile,modelId=null){const h=id=>teamHas(owner,id,b,p),v=MISSILE_MODELS[modelId||defaultMissile(owner,b,p)]||MISSILE_MODELS.trident;return applyMissileModules({model:v.id,damage:(10+(h('warhead1')?3:0)+(h('warhead2')?4:0)+(h('terminal')?3:0))*v.damage,capacity:10+(h('magazines')?6:0)+(h('hardensilos')?4:0),production:(1/30)*(h('fabrication')?1.30:1)*(h('terminal')?1.15:1),flightSpeed:v.speed*(h('booster1')?1.25:1)*(h('booster2')?1.30:1)*(h('terminal')?1.12:1),radius:(75+(h('blastcontrol')?20:0))*v.radius,hp:v.hp+(h('evasivebus')?.4:0),penetration:v.penetration},owner,b,p)}
function isBaseFull(n){return n.owner>0&&n.type!=='entry'&&n.units>=capacity(n)-1e-6}
function flagState(n,time){const full=isBaseFull(n),top=n.y-91,hoist=full?0:27;return{full,poleTop:top,flagY:top+hoist,unfurled:full,width:full?29:5.5,height:full?17:23,wave:Math.sin(time*(full?5.3:2.0)+n.id)*(full?3.6:.18)}}
function survivalPressure(wave,n=24){return{units:Math.round((15+wave*5+Math.pow(Math.max(0,wave-1),1.18)*1.8)*Math.sqrt(n/20)),groups:3+Math.floor((wave-1)/2),production:Math.min(2.4,1+(wave-1)*.07),damage:Math.min(1.8,1+(wave-1)*.025),armor:Math.min(1.65,1+(wave-1)*.018),think:Math.max(.60,1-(wave-1)*.025),interval:Math.max(72,140-wave*3)}}
function scarAt(x,y,kind='burn',size=24){if(!battle)return;battle.decals=battle.decals||[];const old=battle.decals.find(d=>d.kind===kind&&Math.hypot(d.x-x,d.y-y)<size*.45);if(old){old.size=Math.min(48,Math.max(old.size,size)+1.5);old.intensity=Math.min(1,(old.intensity||.75)+.05);return}if(battle.decals.length>=240)battle.decals.splice(0,24);battle.decals.push({id:battle.nextDecal++,x:clamp(x,0,WORLD.w),y:clamp(y,0,WORLD.h),kind,size,seed:(battle.seed+Math.floor(x*13+y*7)+battle.nextDecal*97)%10000})}
function markDestroyed(g){if(g.destroyedEffect)return;g.destroyedEffect=true;beginWreck(g);const p=onPath(g,g.p);scarAt(p.x,p.y,g.kind==='heli'?'wreck':'burn',g.kind==='heli'?31:24);addEffect(p.x,p.y,'destroy',g.owner)}
function applyComposition(nodes,allowed,seed){
 const rand=rng(seed+509),mobile=allowed.filter(t=>!['missile','relay','fort'].includes(t));for(const n of nodes){if(n.type==='entry')continue;if(n.type==='missile'&&allowed.includes('missile')){n.units=1+Math.floor(rand()*5);continue}if(!allowed.includes(n.type)||n.type==='missile')n.type=allowed.filter(t=>t!=='missile')[Math.floor(rand()*allowed.filter(t=>t!=='missile').length)];if(n.owner){const options=mobile.length?mobile:['armor'];n.type=options.includes(n.type)?n.type:options.includes('armor')?'armor':options[0]}}
 if(allowed.includes('missile')){const sites=nodes.filter(n=>n.type==='missile');if(!sites.length){const n=nodes.filter(n=>!n.owner)[Math.floor(rand()*nodes.filter(n=>!n.owner).length)];if(n){n.type='missile';n.units=1+Math.floor(rand()*5);n.name='TRIDENT 01'}}}
                                                                                          
 for(const type of allowed){if(type==='missile'||nodes.some(n=>n.type===type))continue;const n=nodes.find(n=>!n.owner&&n.type!== 'missile');if(n)n.type=type}
 for(const n of nodes)if(n.type==='missile'){n.level=0;n.gun=null;n.gunLevel=0;n.missileNextFire=0}
 return nodes;
}

function retireStaging(b){
 if(!b.nodes.some(n=>n.type==='entry'))return;const old=b.nodes,map=new Map(),fields=old.filter(n=>n.type!=='entry');fields.forEach((n,id)=>{map.set(n.id,id);n.id=id});
 const fallback=(g)=>fields.filter(n=>baseKind(n)===g.kind).sort((a,c)=>(a.owner===g.owner?-1:0)-(c.owner===g.owner?-1:0)||dist(a,onPath(g,g.p))-dist(c,onPath(g,g.p)))[0]||fields[0];
 for(const g of b.groups){const rebase=!map.has(g.source)||(g.route||[]).some(id=>!map.has(id)),home=map.has(g.originId)?map.get(g.originId):fallback(g).id;g.source=map.has(g.source)?map.get(g.source):fallback(g).id;g.target=map.has(g.target)?map.get(g.target):home;g.originId=home;if(g.route)g.route=g.route.map(id=>map.get(id)).filter(id=>id!==undefined);if(rebase&&g.kind==='tank')delete g.route}
 for(const st of Object.values(b.states||{})){const intel={};for(const [id,v] of Object.entries(st.intel||{}))if(map.has(Number(id)))intel[map.get(Number(id))]=v;st.intel=intel}
 for(const m of b.missiles||[])m.source=map.get(m.source);b.nodes=fields;b.roadGraph=null;
}
