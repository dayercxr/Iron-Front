const MISSILE_MODELS={
 trident:{id:'trident',kind:'missile',art:0,name:'M-30 Trident',role:'Ballistic missile',unlock:null,damage:1,speed:1,hp:1,radius:1,penetration:0,arc:150,desc:'A rugged conventional ballistic round. The starting missile model.'},
 lance:{id:'lance',kind:'missile',art:1,name:'M-62 Lance',role:'Advanced cruise missile',unlock:'cruise',damage:1.18,speed:1.18,hp:1.6,radius:.92,penetration:.10,arc:95,desc:'Canard-guided cruise body, lower trajectory and a reinforced airframe. Partially penetrates blast protection.'},
 specter:{id:'specter',kind:'missile',art:2,name:'M-90 Specter',role:'Boost-glide vehicle',unlock:'glide',damage:1.42,speed:1.42,hp:2.2,radius:1.05,penetration:.22,arc:190,desc:'A faceted thermal-protected glider. Faster, harder to intercept, with improved fortification penetration.'},
 tempest:{id:'tempest',kind:'missile',art:3,name:'M-120 Tempest',role:'Hypersonic ramjet',unlock:'ramjet',damage:1.70,speed:1.70,hp:3.1,radius:1.10,penetration:.34,arc:120,desc:'Twin ramjet intakes and an advanced payload. Highest speed and resilience, while fortifications still reduce its damage.'}
};
const COUNTER_SYSTEMS={
 1:{name:'Sentinel CIWS',unlock:'pointdefense',cost:140,range:310,reload:1.55,damage:1,speed:1250,style:'ciws'},
 2:{name:'Aegis interceptor',unlock:'interceptor2',cost:190,range:400,reload:1.15,damage:1.6,speed:850,style:'sam'},
 3:{name:'Helios laser grid',unlock:'lasergrid',cost:270,range:480,reload:.72,damage:2.3,speed:0,style:'laser'}
};
Object.assign(VEHICLES,{
 aegis:{id:'aegis',kind:'tank',art:4,name:'XM-220 Aegis',role:'Electromagnetic assault tank',unlock:'railgun',weapon:'Twin-rail accelerator',damage:2.65,armor:1.85,speed:55,range:222,reload:2.25,burst:1,style:'rail',capture:1.75,size:1.02,turn:2.5,muzzle:43,blades:0,yaw:1.25,accel:27,desc:'Four track pods, insulated rails and a capacitor bustle. High-velocity penetrator with a sharp electric muzzle discharge.'},
 bastion:{id:'bastion',kind:'tank',art:5,name:'MX-340 Bastion',role:'Heavy coilgun platform',unlock:'coilgun',weapon:'Three-stage coil cannon',damage:3.15,armor:2.35,speed:45,range:204,reload:2.65,burst:3,style:'coil',capture:2.05,size:1.06,turn:2.1,muzzle:41,blades:0,yaw:1.02,accel:21,desc:'A broad armored chassis with triple coil accelerators. Delivers three sequential kinetic pulses; trades speed for protection.'},
 obsidian:{id:'obsidian',kind:'tank',art:6,name:'X-510 Obsidian',role:'Advanced plasma siege tank',unlock:'plasma',weapon:'Magnetically contained plasma',damage:4.05,armor:2.80,speed:48,range:238,reload:2.90,burst:1,style:'plasma',capture:2.40,size:1.04,turn:2.2,muzzle:38,blades:0,yaw:1.10,accel:23,desc:'A low ceramic-composite hull, heat exchangers and containment coils. Fires a slower, powerful luminous plasma packet.'},
 kestrel:{id:'kestrel',kind:'heli',art:4,name:'AV-72 Kestrel',role:'Armed tiltrotor',unlock:'tiltrotor',weapon:'Four smart micro-missiles',damage:2.05,armor:1.45,speed:156,range:207,reload:1.70,burst:4,style:'swarm',capture:1.55,size:1.02,turn:4.6,muzzle:29,blades:3,yaw:1.9,accel:48,rotors:[{x:-3.7,y:-20.8,r:32,blades:3,lift:-3.8},{x:-3.7,y:20.8,r:32,blades:3,lift:-3.8}],desc:'Twin tilting engine nacelles and wing-mounted smart ordnance. Fast reinforced lift with four-round guided salvos.'},
 valkyrie:{id:'valkyrie',kind:'heli',art:5,name:'AH-95 Valkyrie',role:'Coaxial heavy gunship',unlock:'coaxial',weapon:'Paired particle lances',damage:2.75,armor:1.85,speed:134,range:232,reload:2.25,burst:2,style:'lance',capture:1.85,size:1.04,turn:4.0,muzzle:30,blades:4,yaw:1.7,accel:42,rotors:[{x:-4.6,y:0,r:55,blades:4,lift:-1.1},{x:-4.6,y:0,r:53,blades:4,reverse:true,lift:-2.9}],desc:'Counter-rotating coaxial rotors, armored engines and paired directed pulses. Heavy airborne firepower with stable hover control.'},
 wraith:{id:'wraith',kind:'heli',art:6,name:'RA-110 Wraith',role:'Autonomous ducted-fan aircraft',unlock:'wraith',weapon:'Three precision energy pulses',damage:3.25,armor:2.10,speed:179,range:248,reload:1.90,burst:3,style:'pulse',capture:2.10,size:1.01,turn:5.6,muzzle:27,blades:5,yaw:2.3,accel:59,rotors:[{x:-12.6,y:-15.1,r:6.2,blades:5,lift:-9},{x:-12.6,y:15.1,r:6.2,blades:5,lift:-9},{x:8.8,y:-15.1,r:6.2,blades:5,lift:-9},{x:8.8,y:15.1,r:6.2,blades:5,lift:-9}],desc:'A faceted unmanned airframe with four protected lift fans and internal weapon bays. Agile flight and tightly grouped precision pulses.'}
});
TECH.push(
 {id:'railgun',branch:0,title:'XM-220 Aegis chassis',desc:'Unlock an electromagnetic tank with a split-rail accelerator.',cr:680,int:9,pre:['m1a3','autoloader'],vehicle:'aegis'},
 {id:'ceramics',branch:0,title:'Ceramic nanolaminates',desc:'+10% protection and +8% acceleration for tank convoys.',cr:540,int:7,pre:['hardkill']},
 {id:'coilgun',branch:0,title:'MX-340 Bastion chassis',desc:'Unlock heavy armor with a triple coil-cannon burst.',cr:940,int:12,pre:['railgun','ceramics'],vehicle:'bastion'},
 {id:'plasma',branch:0,title:'X-510 Obsidian chassis',desc:'Unlock the ceramic-composite plasma siege tank.',cr:1380,int:17,pre:['coilgun'],vehicle:'obsidian'},
 {id:'tiltrotor',branch:1,title:'AV-72 Kestrel airframe',desc:'Unlock a twin-proprotor aircraft with smart missile salvos.',cr:650,int:9,pre:['comanche','datalink'],vehicle:'kestrel'},
 {id:'flybywire',branch:1,title:'Predictive flight control',desc:'+20% aircraft yaw control and acceleration.',cr:520,int:7,pre:['shrouded','datalink']},
 {id:'coaxial',branch:1,title:'AH-95 Valkyrie airframe',desc:'Unlock a coaxial heavy gunship with paired energy lances.',cr:910,int:12,pre:['tiltrotor','flybywire'],vehicle:'valkyrie'},
 {id:'wraith',branch:1,title:'RA-110 Wraith airframe',desc:'Unlock a ducted-fan autonomous precision aircraft.',cr:1320,int:17,pre:['coaxial'],vehicle:'wraith'},
 {id:'cruise',branch:4,title:'M-62 Lance missile',desc:'Unlock a reinforced cruise missile: faster flight and +18% damage.',cr:440,int:6,pre:['booster2','warhead2'],missile:'lance'},
 {id:'glide',branch:4,title:'M-90 Specter missile',desc:'Unlock a resilient boost-glide vehicle with partial blast-armor penetration.',cr:720,int:9,pre:['cruise','terminal'],missile:'specter'},
 {id:'evasivebus',branch:4,title:'Hardened guidance bus',desc:'+0.4 interception resilience for all new missiles.',cr:510,int:7,pre:['cruise','hardensilos']},
 {id:'ramjet',branch:4,title:'M-120 Tempest missile',desc:'Unlock the advanced ramjet: +70% damage and flight speed before modules.',cr:1100,int:14,pre:['glide','evasivebus'],missile:'tempest'},
 {id:'pointdefense',branch:5,title:'Sentinel point defense',desc:'Unlock a separate CIWS missile-interception mount at bases.',cr:240,int:3,pre:['radar','emplacements']},
 {id:'blastarmor',branch:5,title:'Blast-hardened structures',desc:'+25% blast-protection factor at every allied base.',cr:250,int:3,pre:['emplacements']},
 {id:'interceptor2',branch:5,title:'Aegis interceptor batteries',desc:'Unlock level II missile-defense systems with longer range and heavier interceptors.',cr:380,int:5,pre:['pointdefense','datalink']},
 {id:'counterradar',branch:5,title:'Predictive acquisition radar',desc:'+15% missile-defense engagement range.',cr:300,int:4,pre:['pointdefense']},
 {id:'lasergrid',branch:5,title:'Helios laser grid',desc:'Unlock level III directed-energy missile defense.',cr:620,int:8,pre:['interceptor2','terminal']},
 {id:'capacitors',branch:5,title:'Rapid recharge capacitors',desc:'Missile-defense reload times reduced by 20%.',cr:420,int:6,pre:['lasergrid','counterradar']},
 {id:'redundancy',branch:5,title:'Distributed interception',desc:'+20% interception damage and +40 engagement range.',cr:480,int:7,pre:['capacitors','hardensilos']}
);
function defaultMissile(owner=1,b=battle,p=profile){if(owner===1)return p.equipped?.missile||'trident';const tier=b?.mode==='survival'?Math.floor((b.wave-1)/3):b?.mission||0;return tier>=10?'tempest':tier>=7?'specter':tier>=4?'lance':'trident'}
function baseMissile(n,b=battle,p=profile){return MISSILE_MODELS[n.missileModel]?n.missileModel:defaultMissile(n.owner,b,p)}
function missileProtection(n,penetration=0,b=battle,p=profile){const h=id=>teamHas(n.owner,id,b,p),armor=n.level*(.30+(h('emplacements')?.10:0))+(n.type==='fort'?.20:0)+(h('blastarmor')?.25:0)+(h('reactivedefense')?.12:0);return 1+upgradeValue('base','blast',armor,n.owner,b,p)*(1-clamp(penetration,0,.8))}
function counterPosition(n){return baseSocketPosition(n,-1)}
function counterStats(n,b=battle,p=profile){const v=COUNTER_SYSTEMS[n.counterLevel];if(!v)return null;const h=id=>teamHas(n.owner,id,b,p);return{...v,range:v.range*(h('counterradar')?1.15:1)+(h('redundancy')?40:0),damage:v.damage*(h('redundancy')?1.20:1),reload:v.reload*(h('capacitors')?.8:1)}}
function counterCost(n){const v=COUNTER_SYSTEMS[(n.counterLevel||0)+1];return v?Math.floor(v.cost*(teamHas(n.owner,'sentry')?.85:1)):Infinity}
function installCountermeasure(){const n=battle?.nodes[selected[0]],next=COUNTER_SYSTEMS[(n?.counterLevel||0)+1];if(!n||n.owner!==1||n.type==='entry'||!next||!has(next.unlock)||battle.result||battle.supply<counterCost(n))return false;battle.supply-=counterCost(n);n.counterLevel=(n.counterLevel||0)+1;n.counterCooldown=.3;n.counterAngle=0;save();tone('upgrade');updateHUD();return true}
function missilePoint(m){const q=clamp(m.t/m.duration,0,1),v=MISSILE_MODELS[m.model]||MISSILE_MODELS.trident,groundX=m.x+(m.tx-m.x)*q,groundY=m.y+(m.ty-m.y)*q;return{x:groundX,y:groundY-Math.sin(q*Math.PI)*v.arc,groundX,groundY,q}}
function damageMissile(m,damage,owner){if(m.owner===owner||m.hp<=0)return;m.hp=Math.max(0,m.hp-damage);if(m.hp<=0){const p=missilePoint(m);addEffect(p.x,p.y,'airburst',owner);if(owner===1)battle.interceptions=(battle.interceptions||0)+1}}
function updateCountermeasures(dt){
 const committed=new Map();for(const s of battle.interceptors)if(!s.spent)committed.set(s.target,(committed.get(s.target)||0)+s.damage);
 for(const n of battle.nodes){n.counterCooldown=Math.max(0,(n.counterCooldown||0)-dt);if(!n.owner||!n.counterLevel||n.disabledUntil>battle.time||n.counterCooldown>0)continue;const stats=counterStats(n),pos=counterPosition(n);let target=null,best=Infinity;
  for(const m of battle.missiles){if(m.owner===n.owner||m.hp<=0||m.t<0||m.t>=m.duration)continue;const pending=committed.get(m.id)||0;if(pending>=m.hp)continue;const p=missilePoint(m);if(Math.hypot(p.groundX-n.x,p.groundY-n.y)>stats.range)continue;const eta=m.duration-m.t;if(eta<best){target=m;best=eta}}
  if(!target||battle.interceptors.length>=256)continue;const p=missilePoint(target);n.counterAngle=Math.atan2(p.y-pos.y,p.x-pos.x);n.counterCooldown=stats.reload;
  const shot={id:battle.nextInterceptor++,owner:n.owner,source:n.id,target:target.id,x:pos.x,y:pos.y-15,tx:p.x,ty:p.y,t:0,life:stats.style==='laser'?.16:3,style:stats.style,speed:stats.speed,damage:stats.damage,spent:stats.style==='laser'};
  if(shot.spent)damageMissile(target,shot.damage,shot.owner);else committed.set(target.id,(committed.get(target.id)||0)+shot.damage);battle.interceptors.push(shot);
 }
}
function updateInterceptors(dt){
 const targets=new Map(battle.missiles.filter(m=>m.hp>0&&m.t<m.duration).map(m=>[m.id,m]));
 for(const s of battle.interceptors){s.t+=dt;if(s.spent)continue;const m=targets.get(s.target);if(!m||m.hp<=0){s.expired=true;continue}const p=missilePoint(m),d=Math.hypot(p.x-s.x,p.y-s.y);s.tx=p.x;s.ty=p.y;if(d<=s.speed*dt){damageMissile(m,s.damage,s.owner);s.expired=true}else{s.x+=(p.x-s.x)/d*s.speed*dt;s.y+=(p.y-s.y)/d*s.speed*dt}}
 battle.interceptors=battle.interceptors.filter(s=>!s.expired&&s.t<s.life);
}
function aiCountermeasure(owner){if(battle.time<45||!teamHas(owner,'pointdefense'))return;const state=factionState(owner);if(battle.time-(state.lastCounterBuild||0)<18)return;const candidates=battle.nodes.filter(n=>n.owner===owner&&n.type!=='entry'&&(n.counterLevel||0)<3&&teamHas(owner,COUNTER_SYSTEMS[(n.counterLevel||0)+1].unlock));candidates.sort((a,b)=>(a.counterLevel||0)-(b.counterLevel||0)||b.level-a.level);const n=candidates[0];if(!n||state.supply<counterCost(n)+70)return;state.supply-=counterCost(n);n.counterLevel=(n.counterLevel||0)+1;n.counterModel=null;n.counterCooldown=.4;n.counterAngle=0;state.lastCounterBuild=battle.time}
