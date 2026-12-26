
'use strict';
(()=>{
const $=id=>document.getElementById(id), canvas=$('field'), ctx=canvas.getContext('2d',{alpha:false});
const WORLD={w:1600,h:950}, KEY='ironfront.reclamation.v1';
const TEAM=[{main:'#b7b6a0',dark:'#777b66',light:'#d5d2b8',ui:'#c2c6a6'},{main:'#8d9e6e',dark:'#455d45',light:'#c1c7a0',ui:'#a6d1ff'},{main:'#a58d72',dark:'#665d4a',light:'#c8b591',ui:'#ffc0aa'}];
const TYPES={hq:{name:'Command post',rate:1.2,cap:110,short:'HQ'},armor:{name:'Armor depot',rate:1.0,cap:85,short:'ARMOR'},air:{name:'Airfield',rate:.72,cap:70,short:'AIR'},relay:{name:'Supply relay',rate:.65,cap:65,short:'RELAY'},fort:{name:'Fortified outpost',rate:.78,cap:95,short:'FORT'}};
TYPES.entry={name:'Enemy staging base',rate:0,cap:0,short:'STAGING'};
const MISSIONS=[
 {name:'First foothold',region:'Kestrel Valley',biome:'desert',seed:410,n:9,enemy:2,start:58,opp:30,reward:160,intel:4,desc:'Secure the valley crossing and reclaim the opposition bases.',brief:'Your armored column has reached the western valley. Neutral depots are lightly defended. Secure them early, build your force, then cross the river. An abandoned airfield offers a faster route to the far bank.'},
 {name:'Broken arrow',region:'Saffron Basin',biome:'desert',seed:834,n:11,enemy:3,start:57,opp:35,reward:210,intel:5,desc:'Reopen a contested supply corridor.',brief:'Opposition armor holds the eastern approaches. The supply relays generate additional field supply. Capture one to fund air support, and keep reserves at your forward bases.'},
 {name:'High ground',region:'Verdant Reach',biome:'green',seed:221,n:12,enemy:3,start:60,opp:40,reward:260,intel:6,desc:'Dislodge an entrenched force in the highlands.',brief:'Fortified outposts absorb more damage. Use overwhelming numbers or an airstrike before the assault. Helicopters can bypass the river but are vulnerable to fortified anti-air defenses.'},
 {name:'White silence',region:'Orison Pass',biome:'snow',seed:591,n:13,enemy:4,start:66,opp:40,reward:310,intel:7,desc:'Secure the northern airfields.',brief:'Two opposition airfields threaten your supply line. Maintain depth in your defense: reinforcements sent between friendly bases arrive intact, and research improves your entire force.'},
 {name:'Iron horizon',region:'Ashen Frontier',biome:'desert',seed:997,n:14,enemy:4,start:68,opp:46,reward:370,intel:8,desc:'Break a coordinated armored front.',brief:'Enemy commanders now coordinate their assaults. Watch the incoming convoys and reinforce their destination. Your base production follows the same rules as the opposition.'},
 {name:'Reclamation',region:'Kestrel Heartland',biome:'green',seed:1738,n:15,enemy:5,start:75,opp:48,reward:450,intel:10,desc:'Bring the Kestrel theater home.',brief:'The final stronghold is protected by a network of depots and airfields. Expand carefully, invest your field supply, and combine aviation with armored thrusts. Capture every hostile base to end the campaign.'}
];
const VEHICLES={
 abrams:{id:'abrams',kind:'tank',art:0,name:'M1A1 Abrams',role:'Main battle tank',unlock:null,weapon:'120 mm smoothbore',damage:1,armor:1,speed:62,range:146,reload:1.65,burst:1,style:'shell',capture:1,size:.94,turn:2.7,muzzle:38,blades:0,desc:'Dependable armor and an accurate single-shot cannon.'},
 lancer:{id:'lancer',kind:'tank',art:1,name:'M8 Lancer',role:'Light assault tank',unlock:'m8',weapon:'105 mm rapid cannon',damage:.66,armor:.74,speed:83,range:136,reload:1.08,burst:1,style:'sabot',capture:.84,size:.87,turn:3.7,muzzle:30,blades:0,desc:'A compact, fast chassis for expansion and flanking. Trades protection for mobility.'},
 sep:{id:'sep',kind:'tank',art:2,name:'M1A2 SEP',role:'Heavy battle tank',unlock:'m1a2',weapon:'120 mm enhanced cannon',damage:1.32,armor:1.27,speed:57,range:166,reload:1.80,burst:1,style:'heavy',capture:1.20,size:.98,turn:2.5,muzzle:40,blades:0,desc:'Reactive side armor, upgraded optics, and a more powerful opening shot.'},
 vanguard:{id:'vanguard',kind:'tank',art:3,name:'XM-140 Vanguard',role:'Experimental siege tank',unlock:'m1a3',weapon:'Twin 140 mm burst cannon',damage:1.97,armor:1.56,speed:49,range:184,reload:2.48,burst:2,style:'burst',capture:1.48,size:1.02,turn:2.1,muzzle:42,blades:0,desc:'An unmanned twin-gun turret with sequential recoil, heavy armor, and long range.'},
 huey:{id:'huey',kind:'heli',art:0,name:'UH-1 Gunship',role:'Utility gunship',unlock:null,weapon:'Door-mounted machine guns',damage:.48,armor:.74,speed:122,range:145,reload:.64,burst:4,style:'tracer',capture:.83,size:.94,turn:5.2,muzzle:20,blades:2,desc:'A broad cabin, landing skids, and rapid tracer bursts. Best used away from anti-air guns.'},
 cobra:{id:'cobra',kind:'heli',art:1,name:'AH-1 Cobra',role:'Rocket attack helicopter',unlock:'cobra',weapon:'Twin rocket pods',damage:1.05,armor:.90,speed:128,range:164,reload:1.48,burst:2,style:'rocket',capture:1.02,size:.95,turn:4.9,muzzle:28,blades:2,desc:'A narrow tandem-seat airframe firing paired unguided rockets.'},
 apache:{id:'apache',kind:'heli',art:2,name:'AH-64 Longbow',role:'Heavy attack helicopter',unlock:'apache',weapon:'Hellfire guided missiles',damage:1.62,armor:1.13,speed:111,range:193,reload:2.04,burst:2,style:'missile',capture:1.22,size:1.01,turn:4.2,muzzle:28,blades:4,desc:'Twin engines, radar dome, stub-wing missiles, and substantial protection.'},
 comanche:{id:'comanche',kind:'heli',art:3,name:'RAH-66 Comanche',role:'Stealth attack helicopter',unlock:'comanche',weapon:'20 mm precision cannon',damage:.76,armor:1.18,speed:151,range:179,reload:.88,burst:3,style:'precision',capture:1.27,size:.96,turn:5.8,muzzle:25,blades:5,desc:'A faceted stealth airframe and shrouded tail rotor. Fast, agile, accurate bursts.'}
};
const GUNS={
 cannon:{name:'Sentinel cannon',art:0,cost:95,unlock:null,range:204,damage:3.5,reload:1.18,turn:2.8,burst:1,style:'shell',ground:1,air:0,desc:'A rotating anti-armor cannon. Strong against road-bound attackers.'},
 flak:{name:'Skyguard autocannon',art:1,cost:115,unlock:'flak',range:222,damage:3.2,reload:.56,turn:5.4,burst:3,style:'tracer',ground:.24,air:1,desc:'Rapid, tracking anti-air fire. Limited damage against armored ground targets.'},
 battery:{name:'Bastion twin battery',art:2,cost:185,unlock:'battery',range:239,damage:6.0,reload:1.72,turn:2.4,burst:2,style:'burst',ground:1,air:.50,desc:'Two heavy barrels with sequential fire. Can engage armor and aircraft.'}
};
const TECH=[
 {id:'logistics',branch:0,title:'Integrated logistics',desc:'+15% tank and helicopter base production.',cr:100,int:1,pre:[]},
 {id:'m8',branch:0,title:'M8 Lancer chassis',desc:'Unlock the light tank: fast hull, 105 mm rapid cannon.',cr:140,int:2,pre:['logistics'],vehicle:'lancer'},
 {id:'m1a2',branch:0,title:'M1A2 SEP chassis',desc:'Unlock the heavy tank: reactive skirts and enhanced cannon.',cr:220,int:3,pre:['logistics'],vehicle:'sep'},
 {id:'stabilizer',branch:0,title:'Digital stabilization',desc:'+50% tank turret rotation speed. Moving shots stay on target sooner.',cr:150,int:2,pre:['logistics']},
 {id:'sabot',branch:0,title:'Depleted-uranium sabot',desc:'+12% tank damage and capture strength.',cr:240,int:3,pre:['m1a2']},
 {id:'composite',branch:0,title:'Composite armor',desc:'+12% armor protection for tank convoys.',cr:240,int:3,pre:['m1a2']},
 {id:'autoloader',branch:0,title:'Assisted autoloader',desc:'Tank weapon reload times reduced by 15%.',cr:300,int:4,pre:['sabot','stabilizer']},
 {id:'hardkill',branch:0,title:'Active protection suite',desc:'+12% tank protection; +10 weapon range.',cr:320,int:4,pre:['composite']},
 {id:'m1a3',branch:0,title:'XM-140 Vanguard chassis',desc:'Unlock the siege tank: an unmanned twin 140 mm turret.',cr:460,int:7,pre:['sabot','composite'],vehicle:'vanguard'},
 {id:'rotors',branch:1,title:'Composite rotors',desc:'+18% helicopter travel speed.',cr:100,int:1,pre:[]},
 {id:'cobra',branch:1,title:'AH-1 Cobra airframe',desc:'Unlock the slender rocket helicopter with paired launches.',cr:140,int:2,pre:['rotors'],vehicle:'cobra'},
 {id:'apache',branch:1,title:'AH-64 Longbow airframe',desc:'Unlock radar-guided heavy missile gunships.',cr:220,int:3,pre:['rotors'],vehicle:'apache'},
 {id:'flares',branch:1,title:'Countermeasure dispensers',desc:'+15% helicopter protection.',cr:180,int:2,pre:['cobra']},
 {id:'avionics',branch:1,title:'Targeting avionics',desc:'Helicopters negate the base fortification multiplier.',cr:240,int:3,pre:['apache']},
 {id:'hellfire',branch:1,title:'Advanced aviation ordnance',desc:'+25% helicopter damage and capture strength.',cr:270,int:4,pre:['apache']},
 {id:'datalink',branch:1,title:'Tactical data link',desc:'+20 helicopter weapon range and +20% aiming speed.',cr:280,int:4,pre:['avionics']},
 {id:'shrouded',branch:1,title:'Airframe composites',desc:'+12% helicopter protection; +5% travel speed.',cr:300,int:4,pre:['flares']},
 {id:'comanche',branch:1,title:'RAH-66 Comanche airframe',desc:'Unlock a faceted stealth scout with precision cannon bursts.',cr:540,int:7,pre:['hellfire','flares'],vehicle:'comanche'},
 {id:'engineering',branch:2,title:'Combat engineering',desc:'Start with +50 supply. Fortifying costs 20% less.',cr:100,int:1,pre:[]},
 {id:'network',branch:2,title:'Supply network',desc:'+25% passive field supply income.',cr:180,int:2,pre:['engineering']},
 {id:'recovery',branch:2,title:'Recovery battalions',desc:'First capture of a base grants +50 supply instead of +35.',cr:160,int:2,pre:['engineering']},
 {id:'precision',branch:2,title:'Precision air support',desc:'Air strikes inflict 38 damage and disable base guns for 8 seconds.',cr:260,int:3,pre:['network']},
 {id:'reserves',branch:2,title:'Strategic reserves',desc:'+15 starting garrison. Reinforcement abilities deliver 35 units.',cr:300,int:4,pre:['network']},
 {id:'salvage',branch:2,title:'Battlefield salvage',desc:'Eliminating hostile convoys recovers 15 field supply.',cr:240,int:3,pre:['recovery']},
 {id:'signals',branch:2,title:'Electronic suppression',desc:'Air support cooldown reduced by 20%. Gun suppression lasts +4 seconds.',cr:300,int:4,pre:['precision']},
 {id:'arsenal',branch:2,title:'Forward arsenals',desc:'+20 capacity at allied tank and helicopter bases.',cr:280,int:4,pre:['reserves']},
 {id:'rapidresponse',branch:2,title:'Rapid response command',desc:'Reinforcement cooldown reduced by 25%. Start with +35 supply.',cr:420,int:6,pre:['signals','reserves']},
 {id:'sentry',branch:3,title:'Sentry fabrication',desc:'Base gun installation and upgrades cost 15% less.',cr:110,int:1,pre:[]},
 {id:'flak',branch:3,title:'Skyguard mounts',desc:'Unlock purchasable twin anti-air autocannons.',cr:160,int:2,pre:['sentry']},
 {id:'guncrew',branch:3,title:'Veteran gun crews',desc:'+15% defensive gun damage and +25% rotation speed.',cr:180,int:2,pre:['sentry']},
 {id:'radar',branch:3,title:'Perimeter radar',desc:'+15% base gun engagement range.',cr:230,int:3,pre:['flak']},
 {id:'emplacements',branch:3,title:'Prepared emplacements',desc:'Fortifications provide +5% additional defense per level.',cr:220,int:3,pre:['sentry']},
 {id:'battery',branch:3,title:'Bastion twin batteries',desc:'Unlock a dual heavy gun mount that engages armor and aircraft.',cr:340,int:4,pre:['guncrew','flak']},
 {id:'hardpoint',branch:3,title:'Level III gun hardpoints',desc:'Unlock level III weapon mounts. Level II mounts are available by default.',cr:310,int:4,pre:['emplacements']},
 {id:'gunbarrels',branch:3,title:'High-pressure barrels',desc:'Defensive gun reload times reduced by 18%.',cr:330,int:4,pre:['radar','guncrew']},
 {id:'reactivedefense',branch:3,title:'Layered base defense',desc:'+12% base defense. Gun work adds 8 garrison units at tank and helicopter bases.',cr:460,int:6,pre:['hardpoint','battery']},
 {id:'warhead1',branch:4,title:'Fragmentation warheads',desc:'Missile base damage rises from 10 to 13 units per missile.',cr:100,int:1,pre:[]},
 {id:'booster1',branch:4,title:'High-impulse booster',desc:'Missiles travel 25% faster.',cr:140,int:2,pre:[]},
 {id:'magazines',branch:4,title:'Deep magazines',desc:'+6 missile capacity per battery.',cr:160,int:2,pre:['warhead1']},
 {id:'fabrication',branch:4,title:'Missile assembly line',desc:'Missile stockpile production increases by 30%.',cr:220,int:3,pre:['magazines']},
 {id:'warhead2',branch:4,title:'Tandem payloads',desc:'+4 more damage per missile, reaching 17 units.',cr:250,int:3,pre:['warhead1']},
 {id:'booster2',branch:4,title:'Sustainer propulsion',desc:'A further 30% missile flight-speed increase.',cr:280,int:4,pre:['booster1']},
 {id:'blastcontrol',branch:4,title:'Controlled fragmentation',desc:'Missile blast radius increases from 75 to 95.',cr:280,int:4,pre:['warhead2']},
 {id:'hardensilos',branch:4,title:'Hardened silos',desc:'+4 missile capacity. Stacks with missile-battery fortification upgrades.',cr:260,int:3,pre:['magazines']},
 {id:'terminal',branch:4,title:'Terminal guidance',desc:'+3 missile damage (20 total), +12% flight speed and +15% production.',cr:400,int:6,pre:['warhead2','booster2']}

];
const GRAPH_CACHE=new Map();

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
function counterPosition(n){return baseSocketPosition(n,-1)}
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
 for(const s of battle.interceptors){s.t+=dt;if(s.spent)continue;const m=battle.missiles.find(m=>m.id===s.target&&m.hp>0&&m.t<m.duration);if(!m){s.expired=true;continue}const p=missilePoint(m),d=Math.hypot(p.x-s.x,p.y-s.y);s.tx=p.x;s.ty=p.y;if(d<=s.speed*dt){damageMissile(m,s.damage,s.owner);s.expired=true}else{s.x+=(p.x-s.x)/d*s.speed*dt;s.y+=(p.y-s.y)/d*s.speed*dt}}
 battle.interceptors=battle.interceptors.filter(s=>!s.expired&&s.t<s.life);
}

                                                                                   
const ROSTER_VERSION=9;
for(const id of ['abrams','lancer','sep','huey','cobra','apache','comanche'])Object.assign(VEHICLES[id],{country:'United States',origin:'USA'});
for(const id of ['vanguard','aegis','bastion','obsidian','kestrel','valkyrie','wraith'])Object.assign(VEHICLES[id],{country:'Coalition prototypes',origin:'R&D'});
Object.assign(VEHICLES.vanguard,{weapon:'140 mm autoloading cannon',desc:'A conventional tracked siege chassis with a low unmanned turret and a two-round autoloader. Heavy firepower at the expense of mobility.'});
Object.assign(VEHICLES.aegis,{muzzle:40,role:'Rail-assisted battle tank',weapon:'Enclosed electromagnetic accelerator',desc:'A continuous-track chassis, low armored turret and an enclosed rail-assisted gun. Service panels, optics and active protection replace exposed science-fiction machinery.'});
Object.assign(VEHICLES.bastion,{muzzle:39,weapon:'Shrouded coil-assisted cannon',desc:'A wide, heavily protected chassis with a single enclosed accelerator and a three-round autoloader. Slow movement and a long reload make positioning important.'});
Object.assign(VEHICLES.obsidian,{role:'Electrothermal siege tank',weapon:'130 mm electrothermal cannon',desc:'A low composite hull with conventional running gear, integrated cooling and a protected electrothermal gun. Strong siege firepower with limited mobility.'});
Object.assign(VEHICLES,{
 leopard:{id:'leopard',kind:'tank',art:7,name:'Leopard 2A7',country:'Germany',origin:'DEU',role:'Mobile fire-support tank',unlock:'leopard',weapon:'120 mm long-barrel cannon',damage:1.34,armor:1.16,speed:69,range:176,reload:1.95,burst:1,style:'sabot',capture:1.15,size:1.01,turn:2.9,muzzle:41,blades:0,yaw:1.45,accel:31,sidegrade:true,tradeoff:'Better reach and mobility; less protection than the heavy tanks.',desc:'A long tracked hull, wedge-shaped turret cheeks, fume extractor and bustle stowage. Flexible fire support for changing fronts.'},
 challenger:{id:'challenger',kind:'tank',art:8,name:'Challenger 3',country:'United Kingdom',origin:'GBR',role:'Heavy defensive tank',unlock:'challenger',weapon:'120 mm heavy cannon',damage:1.58,armor:1.78,speed:45,range:194,reload:2.45,burst:1,style:'heavy',capture:1.26,size:1.05,turn:2.2,muzzle:42,blades:0,yaw:1.05,accel:22,sidegrade:true,tradeoff:'Excellent protection and reach; slow to travel, turn and reload.',desc:'A broad armored turret, heavy side skirts and a substantial bustle. Built to hold difficult approaches rather than rush distant bases.'},
 leclerc:{id:'leclerc',kind:'tank',art:9,name:'Leclerc XLR',country:'France',origin:'FRA',role:'Autoloading maneuver tank',unlock:'leclerc',weapon:'120 mm rapid-loading cannon',damage:.92,armor:1.03,speed:77,range:164,reload:1.08,burst:1,style:'shell',capture:1.06,size:.94,turn:3.3,muzzle:33,blades:0,yaw:1.65,accel:37,sidegrade:true,tradeoff:'Rapid sustained fire and movement; lighter protection and individual hits.',desc:'A compact six-wheel chassis and low autoloader turret. Reaches threatened roads quickly and keeps firing through prolonged convoy engagements.'},
 k2:{id:'k2',kind:'tank',art:10,name:'K2 Black Panther',country:'South Korea',origin:'KOR',role:'Rapid-response battle tank',unlock:'k2',weapon:'120 mm stabilized cannon',damage:1.08,armor:1.10,speed:86,range:166,reload:1.40,burst:1,style:'precision',capture:.99,size:.96,turn:3.4,muzzle:34,blades:0,yaw:1.90,accel:42,sidegrade:true,tradeoff:'Fastest modern battle tank; less capture strength and protection.',desc:'A low six-wheel chassis, angular turret and compact active-protection sensors. A fast choice for reinforcement and flanking.'},
 tiger:{id:'tiger',kind:'heli',art:7,name:'Tiger HAD',country:'France / Germany',origin:'FRA · DEU',role:'Agile standoff helicopter',unlock:'tiger',weapon:'Wing-mounted guided missiles',damage:1.31,armor:.98,speed:146,range:204,reload:2.10,burst:2,style:'missile',capture:1.07,size:.95,turn:5.3,muzzle:28,blades:4,yaw:2.15,accel:54,sidegrade:true,tradeoff:'Long reach and agile flight; limited armor and slower follow-up volleys.',desc:'A narrow tandem cockpit, high-mounted twin engines and slim missile rails. Uses reach and mobility to survive.'},
 rooivalk:{id:'rooivalk',kind:'heli',art:8,name:'AH-2 Rooivalk',country:'South Africa',origin:'ZAF',role:'Armored rocket gunship',unlock:'rooivalk',weapon:'Four-round rocket salvo',damage:1.27,armor:1.38,speed:103,range:168,reload:1.42,burst:4,style:'rocket',capture:1.13,size:1.01,turn:4.2,muzzle:28,blades:5,yaw:1.65,accel:39,sidegrade:true,tradeoff:'Protected airframe and frequent salvos; slower flight and short reach.',desc:'A broad engine deck, tandem canopy, substantial landing gear and multiple rocket pods. An armored convoy escort.'},
 havoc:{id:'havoc',kind:'heli',art:9,name:'Mi-28NM',country:'Russia',origin:'RUS',role:'Heavy assault helicopter',unlock:'havoc',weapon:'Paired guided missiles',damage:1.94,armor:1.53,speed:99,range:185,reload:2.65,burst:2,style:'missile',capture:1.30,size:1.06,turn:3.9,muzzle:30,blades:5,yaw:1.55,accel:36,sidegrade:true,tradeoff:'Heavy protection and opening volleys; slow transit and reload.',desc:'A deep armored fuselage with separated engine nacelles, radar dome and heavy weapon wings. Commits strongly to an assault.'},
 z10:{id:'z10',kind:'heli',art:10,name:'Z-10',country:'China',origin:'CHN',role:'Rapid-fire attack helicopter',unlock:'z10',weapon:'Three-round precision cannon',damage:1.21,armor:1.08,speed:139,range:182,reload:1.23,burst:3,style:'precision',capture:1.12,size:.96,turn:5.1,muzzle:27,blades:5,yaw:2.0,accel:51,sidegrade:true,tradeoff:'Frequent accurate bursts; less armor and punch than heavy gunships.',desc:'A slim angular tandem airframe, compact twin engines and chin-mounted optics. A versatile alternative to heavier missile aircraft.'}
});
Object.assign(MISSILE_MODELS,{
 brahmos:{id:'brahmos',kind:'missile',art:4,name:'BrahMos',country:'India / Russia',origin:'IND · RUS',role:'Fast precision cruise missile',unlock:'brahmos',damage:1.26,speed:1.35,hp:1.85,radius:.72,penetration:.28,arc:65,sidegrade:true,tradeoff:'Fast flight and penetration; a smaller blast demands precise aim.',desc:'A cylindrical ramjet body with long cruise wings. Specializes in concentrated strikes against fortified positions and compact convoys.'},
 stormshadow:{id:'stormshadow',kind:'missile',art:5,name:'Storm Shadow',country:'United Kingdom / France',origin:'GBR · FRA',role:'Resilient area-strike missile',unlock:'stormshadow',damage:1.12,speed:.91,hp:2.65,radius:1.14,penetration:.24,arc:55,sidegrade:true,tradeoff:'Wide blast and strong interception resilience; slow approach and lower direct damage.',desc:'A faceted low-profile cruise body with folding wings and a recessed intake. A useful choice against dispersed targets or defensive coverage.'}
});
for(const id of ['trident','lance','specter','tempest'])Object.assign(MISSILE_MODELS[id],{country:'Coalition systems',origin:'COAL'});
TECH.find(t=>t.id==='m1a3').desc='Unlock a grounded siege chassis with an unmanned 140 mm autoloading turret.';
TECH.find(t=>t.id==='railgun').desc='Unlock a conventional tracked tank with an enclosed rail-assisted weapon.';
TECH.find(t=>t.id==='coilgun').desc='Unlock a heavy protected platform with a shrouded accelerator and sequential autoloader.';
TECH.find(t=>t.id==='plasma').desc='Unlock a low-profile electrothermal siege tank with integrated thermal management.';
TECH.push(
 {id:'leopard',branch:0,title:'Leopard 2A7 program',desc:'Alternative platform: mobile long-range fire support with moderate protection.',cr:180,int:2,pre:['logistics'],vehicle:'leopard',sidegrade:true},
 {id:'challenger',branch:0,title:'Challenger 3 program',desc:'Alternative platform: heavy defense and reach, with slow movement and reload.',cr:260,int:3,pre:['m1a2'],vehicle:'challenger',sidegrade:true},
 {id:'leclerc',branch:0,title:'Leclerc XLR program',desc:'Alternative platform: compact autoloader with rapid sustained fire.',cr:180,int:2,pre:['m8'],vehicle:'leclerc',sidegrade:true},
 {id:'k2',branch:0,title:'K2 Black Panther program',desc:'Alternative platform: exceptional mobility with lighter capture strength.',cr:240,int:3,pre:['stabilizer'],vehicle:'k2',sidegrade:true},
 {id:'tiger',branch:1,title:'Tiger HAD program',desc:'Alternative airframe: long reach and agile flight, with lighter protection.',cr:200,int:2,pre:['rotors'],vehicle:'tiger',sidegrade:true},
 {id:'rooivalk',branch:1,title:'Rooivalk program',desc:'Alternative airframe: armored rocket escort with short engagement range.',cr:190,int:2,pre:['cobra'],vehicle:'rooivalk',sidegrade:true},
 {id:'havoc',branch:1,title:'Mi-28NM program',desc:'Alternative airframe: protected heavy assault helicopter with slower reloads.',cr:260,int:3,pre:['apache'],vehicle:'havoc',sidegrade:true},
 {id:'z10',branch:1,title:'Z-10 program',desc:'Alternative airframe: frequent precision bursts from a balanced attack helicopter.',cr:210,int:2,pre:['cobra'],vehicle:'z10',sidegrade:true},
 {id:'brahmos',branch:4,title:'BrahMos program',desc:'Alternative missile: faster precision strikes and penetration, with a tighter blast.',cr:280,int:3,pre:['booster1'],missile:'brahmos',sidegrade:true},
 {id:'stormshadow',branch:4,title:'Storm Shadow program',desc:'Alternative missile: resilient area strikes, with slower flight and lower direct damage.',cr:330,int:4,pre:['warhead1'],missile:'stormshadow',sidegrade:true}
);

                                                                             
Object.assign(VEHICLES.cobra,{name:'AH-1Z Viper',weapon:'Paired rocket pods',blades:4,desc:'A slender tandem-seat attack helicopter with four-blade rotor mechanics, separated engines, detailed optics and rocket hardpoints.'});
Object.assign(VEHICLES.apache,{name:'AH-64E Apache',desc:'A heavily equipped tandem gunship with a mast radar, shielded engines, detailed landing gear and guided-missile rails.'});
Object.assign(VEHICLES.kestrel,{role:'Autonomous tiltrotor transport',country:'Coalition prototypes',weapon:'Four smart micro-missiles',desc:'An advanced autonomous tiltrotor with articulated nacelles, protected intakes, missile rails and a conventional tail. Designed for rapid reinforced lift.'});
Object.assign(VEHICLES.valkyrie,{role:'Autonomous coaxial gunship',desc:'A low autonomous attack fuselage with coaxial rotor mechanics, integrated sensors and enclosed avionics. Heavy firepower with controlled hover.'});
Object.assign(VEHICLES.wraith,{role:'Stealth VTOL combat drone',weapon:'Three precision energy pulses',blades:0,rotors:[],jets:true,desc:'A cranked-wing autonomous VTOL aircraft with recessed lift systems, vectored exhausts, canted fins and internal weapon bays.'});
for(const v of Object.values(VEHICLES).filter(v=>v.kind==='heli'&&!['kestrel','valkyrie','wraith'].includes(v.id)))v.rotors=[{x:-4.6,y:0,r:v.id==='huey'?60:v.id==='havoc'?57:53,blades:v.blades}];
Object.assign(VEHICLES,{
 prachand:{id:'prachand',kind:'heli',art:11,name:'LCH Prachand',country:'India',origin:'IND',role:'Light rapid-response gunship',unlock:'prachand',weapon:'Three-round precision cannon',damage:.98,armor:.92,speed:158,range:169,reload:1.07,burst:3,style:'precision',capture:1.03,size:.94,turn:5.6,muzzle:26,blades:4,yaw:2.2,accel:57,sidegrade:true,rotors:[{x:-4.6,y:0,r:50,blades:4}],tradeoff:'Fast reinforcement and frequent bursts; lighter armor and payload.',desc:'A compact high-altitude attack helicopter with narrow tandem glazing, detailed engine protection and a light landing undercarriage.'},
 aw249:{id:'aw249',kind:'heli',art:12,name:'AW249 Fenice',country:'Italy',origin:'ITA',role:'Long-range multirole gunship',unlock:'aw249',weapon:'Paired guided missiles',damage:1.48,armor:1.19,speed:128,range:218,reload:2.17,burst:2,style:'missile',capture:1.16,size:1.02,turn:4.7,muzzle:28,blades:5,yaw:1.9,accel:47,sidegrade:true,rotors:[{x:-4.6,y:0,r:55,blades:5}],tradeoff:'Long standoff reach; slower follow-up volleys and moderate mobility.',desc:'A sculpted tandem airframe with separated turboshafts, heavy optical systems and long weapon wings.'},
 ka52:{id:'ka52',kind:'heli',art:13,name:'Ka-52M',country:'Russia',origin:'RUS',role:'Coaxial armored assault helicopter',unlock:'ka52',weapon:'Four-round guided rocket salvo',damage:1.67,armor:1.47,speed:115,range:177,reload:2.12,burst:4,style:'rocket',capture:1.25,size:1.04,turn:4.9,muzzle:29,blades:3,yaw:2.1,accel:44,sidegrade:true,rotors:[{x:-4.6,y:0,r:55,blades:3,lift:-1},{x:-4.6,y:0,r:55,blades:3,reverse:true,lift:-3.1}],tradeoff:'Protected assault airframe and agile yaw; shorter reach and slower volleys.',desc:'A broad side-by-side cockpit, coaxial rotor stack and heavy engine nacelles distinguish this armored assault platform.'},
 peregrine:{id:'peregrine',kind:'heli',art:14,name:'XQ-88 Peregrine',country:'Coalition prototypes',origin:'R&D',role:'Autonomous standoff VTOL',unlock:'peregrine',weapon:'Two electromagnetic penetrators',damage:3.05,armor:1.68,speed:196,range:275,reload:2.55,burst:2,style:'lance',capture:1.85,size:1.08,turn:5.0,muzzle:28,blades:0,rotors:[],jets:true,yaw:2.1,accel:63,sidegrade:true,tradeoff:'Exceptional reach and transit speed; lighter protection and slower firing.',desc:'A wide cranked wing, protected lift-fan covers, buried intakes and vectored nozzles surround an autonomous avionics spine.'},
 archangel:{id:'archangel',kind:'heli',art:15,name:'X-97 Archangel',country:'Coalition prototypes',origin:'R&D',role:'Autonomous heavy attack VTOL',unlock:'archangel',weapon:'Four contained plasma pulses',damage:3.75,armor:2.55,speed:148,range:228,reload:2.65,burst:4,style:'plasma',capture:2.22,size:1.08,turn:4.4,muzzle:29,blades:0,rotors:[],jets:true,yaw:1.85,accel:48,sidegrade:true,tradeoff:'Heavy protection and salvo strength; slower than stealth scouts with less reach.',desc:'A twin-nozzle lifting body with forward control canards, shielded propulsion and internal weapon bays. A heavier autonomous assault choice.'}
});
Object.assign(MISSILE_MODELS.trident,{name:'MGM-140 ATACMS',country:'United States',origin:'USA',role:'Tactical ballistic missile',desc:'A conventional tactical ballistic round with a broad body, compact fins, section joints and a protected seeker. The starting missile model.'});
Object.assign(MISSILE_MODELS.lance,{name:'Tomahawk Block V',country:'United States',origin:'USA',role:'Guided cruise missile',desc:'A long cruise body with folding wings, detailed service bands and a recessed intake. A reinforced alternative to the starting ballistic round.'});
Object.assign(MISSILE_MODELS,{
 prsm:{id:'prsm',kind:'missile',art:6,name:'PrSM',country:'United States',origin:'USA',role:'Fast precision ballistic missile',unlock:'prsm',damage:.84,speed:1.82,hp:1.20,radius:.58,penetration:.16,arc:150,sidegrade:true,tradeoff:'Fast arrival and precise strikes; smaller payload and blast footprint.',desc:'A compact, slender tactical ballistic round with restrained fins and a long tapered seeker.'},
 iskander:{id:'iskander',kind:'missile',art:7,name:'Iskander-M',country:'Russia',origin:'RUS',role:'Heavy tactical ballistic missile',unlock:'iskander',damage:1.50,speed:1.10,hp:1.85,radius:.95,penetration:.16,arc:185,sidegrade:true,tradeoff:'Heavy direct damage; slower flight than precision cruise models.',desc:'A broad airframe, small control fins and a substantial payload section give this round a distinct heavy silhouette.'},
 hyunmoo:{id:'hyunmoo',kind:'missile',art:8,name:'Hyunmoo-4',country:'South Korea',origin:'KOR',role:'Fortification strike missile',unlock:'hyunmoo',damage:1.85,speed:.86,hp:2.0,radius:.70,penetration:.36,arc:205,sidegrade:true,tradeoff:'High direct damage and penetration; slow approach and a concentrated blast.',desc:'A heavy tactical strike body with a protected nose, reinforced airframe rings and compact tail controls.'},
 manta:{id:'manta',kind:'missile',art:9,name:'NG-180 Manta',country:'Coalition prototypes',origin:'R&D',role:'Autonomous resilient glide weapon',unlock:'manta',damage:1.24,speed:1.44,hp:3.60,radius:.84,penetration:.26,arc:175,sidegrade:true,tradeoff:'Strong interception resilience; lower payload and speed than Tempest.',desc:'A thermal-protected lifting body with cranked control wings and an autonomous guidance spine. Designed to survive defensive coverage.'}
});
Object.assign(GUNS,{
 vulcan:{name:'Vulcan rotary mount',art:3,cost:155,unlock:'vulcan',range:211,damage:2.45,reload:.39,turn:5.9,burst:6,style:'tracer',ground:.65,air:1,desc:'A fast rotary cannon against nearby armor and aircraft. Shorter reach and light individual hits.'},
 coyote:{name:'Coyote ATGM turret',art:4,cost:230,unlock:'coyote',range:286,damage:9.0,reload:3.2,turn:2.6,burst:2,style:'missile',ground:1,air:.25,desc:'Long-range guided anti-armor missiles from protected launch canisters. Slow reload and limited anti-air effectiveness.'},
 argus:{name:'Argus rail turret',art:5,cost:290,unlock:'argus',range:302,damage:8.0,reload:2.7,turn:3.3,burst:1,style:'rail',ground:1,air:.7,desc:'A protected electromagnetic gun with strong reach and precise penetrators. Expensive and slower than autocannon mounts.'}
});
const DEFENSE_MODELS={
 sentinel:{id:'sentinel',art:0,level:1,...COUNTER_SYSTEMS[1]},aegis:{id:'aegis',art:1,level:2,...COUNTER_SYSTEMS[2]},helios:{id:'helios',art:2,level:3,...COUNTER_SYSTEMS[3]},
 patriot:{id:'patriot',art:3,level:2,name:'Patriot PAC-3 mount',unlock:'patriot',cost:220,range:525,reload:2.05,damage:2.65,speed:1030,style:'sam',desc:'Wide defensive coverage and heavy interceptors; slower reload makes dense salvos dangerous.'},
 searam:{id:'searam',art:4,level:2,name:'SeaRAM land mount',unlock:'searam',cost:205,range:365,reload:.72,damage:1.15,speed:1150,style:'sam',desc:'Frequent close-range interceptions; shorter reach and lighter hits against hardened weapons.'},
 aegir:{id:'aegir',art:5,level:3,name:'Aegir pulse-defense array',unlock:'aegir',cost:330,range:435,reload:.98,damage:3.50,speed:0,style:'laser',desc:'Heavy directed-energy interceptions; slower firing and less reach than the Helios grid.'}
};
DEFENSE_MODELS.sentinel.desc='A compact rotary point-defense mount. Inexpensive close coverage against conventional missiles.';
DEFENSE_MODELS.aegis.desc='Balanced interceptor coverage with guided rounds and a moderate reload.';
DEFENSE_MODELS.helios.desc='Rapid directed-energy coverage. Hardened rounds and dense salvos can still penetrate.';
TECH.find(t=>t.id==='cobra').title='AH-1Z Viper airframe';TECH.find(t=>t.id==='apache').title='AH-64E Apache airframe';TECH.find(t=>t.id==='cruise').title='Tomahawk cruise-missile program';
TECH.push(
 {id:'prachand',branch:1,title:'LCH Prachand program',desc:'Unlock a fast light gunship with frequent precision bursts and lighter protection.',cr:240,int:3,pre:['cobra'],vehicle:'prachand',sidegrade:true},
 {id:'aw249',branch:1,title:'AW249 Fenice program',desc:'Unlock a standoff gunship with excellent reach and moderate mobility.',cr:330,int:4,pre:['apache','datalink'],vehicle:'aw249',sidegrade:true},
 {id:'ka52',branch:1,title:'Ka-52M program',desc:'Unlock a protected coaxial assault platform with a heavy guided-rocket salvo.',cr:350,int:4,pre:['apache','flares'],vehicle:'ka52',sidegrade:true},
 {id:'peregrine',branch:1,title:'XQ-88 Peregrine program',desc:'Unlock an autonomous VTOL with exceptional speed and reach, but lighter armor.',cr:1420,int:18,pre:['wraith','flybywire'],vehicle:'peregrine',sidegrade:true},
 {id:'archangel',branch:1,title:'X-97 Archangel program',desc:'Unlock a heavy autonomous attack platform with protected propulsion and large salvos.',cr:1500,int:19,pre:['coaxial','wraith'],vehicle:'archangel',sidegrade:true},
 {id:'prsm',branch:4,title:'PrSM program',desc:'Unlock a fast precision missile with a smaller payload and blast.',cr:260,int:3,pre:['booster1'],missile:'prsm',sidegrade:true},
 {id:'iskander',branch:4,title:'Iskander-M program',desc:'Unlock a heavier tactical ballistic missile with slower flight.',cr:300,int:4,pre:['warhead2'],missile:'iskander',sidegrade:true},
 {id:'hyunmoo',branch:4,title:'Hyunmoo-4 program',desc:'Unlock a concentrated fortification-strike weapon with a slower approach.',cr:430,int:6,pre:['warhead2','hardensilos'],missile:'hyunmoo',sidegrade:true},
 {id:'manta',branch:4,title:'NG-180 Manta program',desc:'Unlock a resilient autonomous glider; trades payload and blast for survivability.',cr:1250,int:16,pre:['glide','evasivebus'],missile:'manta',sidegrade:true},
 {id:'vulcan',branch:3,title:'Vulcan rotary mounts',desc:'Unlock a rapid mixed-target cannon mount with shorter reach.',cr:260,int:3,pre:['flak','guncrew'],gun:'vulcan',sidegrade:true},
 {id:'coyote',branch:3,title:'Coyote missile turrets',desc:'Unlock long-range anti-armor missile canisters with slow reload.',cr:440,int:6,pre:['battery','radar'],gun:'coyote',sidegrade:true},
 {id:'argus',branch:3,title:'Argus rail turrets',desc:'Unlock a precise long-range electromagnetic base gun.',cr:620,int:8,pre:['gunbarrels','railgun'],gun:'argus',sidegrade:true},
 {id:'patriot',branch:5,title:'Patriot coverage batteries',desc:'Unlock a level II alternative with wide reach and heavy interceptors.',cr:330,int:4,pre:['interceptor2','counterradar'],counter:'patriot',sidegrade:true},
 {id:'searam',branch:5,title:'SeaRAM close-defense mounts',desc:'Unlock a level II alternative with fast reload and shorter reach.',cr:300,int:4,pre:['interceptor2','flak'],counter:'searam',sidegrade:true},
 {id:'aegir',branch:5,title:'Aegir pulse arrays',desc:'Unlock a level III alternative that hits hardened missiles harder, but fires more slowly.',cr:660,int:9,pre:['lasergrid','capacitors'],counter:'aegir',sidegrade:true}
);
const BASE_STYLES={hq:['Command citadel','Domed command bunker','Command tower campus'],armor:['Protected motor pool','Integrated workshop citadel','Armored logistics court'],air:['Flight command station','Asymmetric hangar station','Twin-pad operations court'],relay:['Generator relay','Dish-array relay','Transformer communications yard'],fort:['Twin bunker position','Domed redoubt','Tower strongpoint'],missile:['Citadel silo','Hinged-door silo complex','Nine-cell vertical-launch field']};
function appearanceHash(n,seed){let x=((seed||410)^Math.imul(n.id+1,0x9e3779b1)^(['hq','armor','air','relay','fort','missile'].indexOf(n.type)+1)*991)>>>0;x=Math.imul(x^(x>>>16),0x45d9f3b);return(x^(x>>>16))>>>0}
function baseAppearance(n,b=battle){return Number.isInteger(n.appearance)?n.appearance:appearanceHash(n,b?.seed||410)%3}
function assignBaseAppearances(b){for(const type of Object.keys(BASE_STYLES)){const nodes=b.nodes.filter(n=>n.type===type);if(nodes.every(n=>n.appearance===undefined)){nodes.slice().sort((a,c)=>appearanceHash(a,b.seed)-appearanceHash(c,b.seed)||a.id-c.id).forEach((n,i)=>n.appearance=(i+((b.seed>>>0)%3))%3)}else for(const n of nodes)if(n.appearance===undefined)n.appearance=baseAppearance(n,b)}return b}
function baseStyleName(n,b=battle){return BASE_STYLES[n.type]?.[baseAppearance(n,b)]||'Field position'}

const NATIONS={
 usa:{name:'United States',short:'USA',doctrine:'Joint command',desc:'Balanced combined-arms command. Standard production and deployment statistics.'},
 russia:{name:'Russia',short:'RUS',doctrine:'Armored formations',desc:'+8% tank protection; tanks travel 5% slower.',armor:1.08,tankSpeed:.95},
 china:{name:'China',short:'CHN',doctrine:'Industrial coordination',desc:'+7% tank and aircraft production; mobile capture strength reduced by 4%.',production:1.07,capture:.96},
 uk:{name:'United Kingdom',short:'GBR',doctrine:'Precision engagement',desc:'+12 mobile weapon range; vehicle reload takes 6% longer.',range:12,reload:1.06},
 northkorea:{name:'North Korea',short:'PRK',doctrine:'Dispersed rocket formations',desc:'+12% missile production and +2 missile capacity; missiles fly 6% slower.',missileProduction:1.12,missileCapacity:2,missileSpeed:.94}
};
const ARMY_PALETTE=['#91c9f5','#e15d53','#e3b64d','#6ec6a2','#ad98e4','#d78e52','#d88dbb','#8ecbd3','#d6d1b4','#788c63','#626b75','#f0f0df'];
function defaultCommand(){return{nation:'usa',color:'#91c9f5'}}
function normalizedCommand(v){return{nation:Object.hasOwn(NATIONS,v?.nation)?v.nation:'usa',color:/^#[0-9a-f]{6}$/i.test(v?.color||'')?v.color.toLowerCase():'#91c9f5'}}
function nationalDoctrine(b=battle,p=profile){return NATIONS[b?.nation||p.command?.nation]||NATIONS.usa}
function armyTint(owner){return owner===1?(profile.command?.color||'#91c9f5'):FACTIONS[owner]?.color||'#888888'}
function readableArmyColor(color){const c=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),l=.2126*c[0]+.7152*c[1]+.0722*c[2];return'#'+c.map(v=>Math.round(l<145?v+(255-v)*.45:v).toString(16).padStart(2,'0')).join('')}
function applyCommandIdentity(){profile.command=normalizedCommand(profile.command);const nation=NATIONS[profile.command.nation],color=readableArmyColor(profile.command.color);FACTIONS[1].name=(!home&&battle&&!battle.result?NATIONS[battle.nation]||nation:nation).short+' Command';FACTIONS[1].color=color;TEAM[1].ui=color;if(!home&&battle?.commandNations)for(const owner of battle.factions.filter(id=>id>1))FACTIONS[owner].name=NATIONS[battle.commandNations[owner]].short+' Command';document.documentElement.style?.setProperty?.('--blue',color);document.documentElement.style?.setProperty?.('--army',profile.command.color);if(ART.commandColor!==profile.command.color){ART.commandColor=profile.command.color;if(ART.tints)ART.tints.clear();ART.tintPixels=0;ART.blends.clear();ART.blendPixels=0;ART.portraits?.clear();ART.gunPortraits?.clear();ART.hardwarePortraits?.clear();WRECK_CACHE.clear();wreckPixels=0;}updateWallet();if(ART.ready)$('homePortrait').style.backgroundImage='url('+vehiclePortrait(profile.equipped.tank)+')';if($('armyCommandBtn'))$('armyCommandBtn').textContent=nation.short+' · COMMAND IDENTITY'}
function assignCommandNations(b){const rivals=Object.keys(NATIONS).filter(id=>id!==b.nation),offset=(b.seed>>>0)%rivals.length,used=new Set([b.nation]);b.commandNations=b.commandNations||{};b.commandNations[1]=b.nation;for(const owner of b.factions.filter(id=>id>1)){let id=b.commandNations[owner];if(!Object.hasOwn(NATIONS,id)||used.has(id))id=Array.from({length:rivals.length},(_,i)=>rivals[(i+owner-2+offset)%rivals.length]).find(key=>!used.has(key));b.commandNations[owner]=id;used.add(id)}return b}
function baseFlagNation(owner){if(!home&&battle)return battle.commandNations?.[owner]||battle.nation||'usa';if(owner===1)return profile.command?.nation||'usa';return Object.keys(NATIONS).filter(id=>id!==(profile.command?.nation||'usa'))[(owner-2)%4]}
function flagStar(c,x,y,r,fill,rotation=-Math.PI/2){c.beginPath();for(let i=0;i<10;i++){const a=rotation+i*Math.PI/5,z=i%2?r*.40:r;i?c.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z):c.moveTo(x+Math.cos(a)*z,y+Math.sin(a)*z)}c.closePath();c.fillStyle=fill;c.fill()}
function drawNationalFlag(c,key,x,y,w,h){c.save();c.translate(x,y);c.scale(w/30,h/20);c.fillStyle=key==='china'?'#cf342c':key==='northkorea'?'#18548b':key==='uk'?'#153f6c':'#f2eee0';c.fillRect(0,0,30,20);
 if(key==='usa'){c.fillStyle='#b95045';for(let i=0;i<7;i++)c.fillRect(0,i*20/13*2,30,20/13);c.fillStyle='#2c4f78';c.fillRect(0,0,13,10.8);for(let row=0;row<5;row++)for(let col=0;col<5;col++)flagStar(c,1.4+col*2.5,1.2+row*2.1,.55,'#eee9d5')}
 else if(key==='russia'){c.fillStyle='#37608b';c.fillRect(0,20/3,30,20/3);c.fillStyle='#bd4b43';c.fillRect(0,40/3,30,20/3)}
 else if(key==='china'){flagStar(c,6,6,3.1,'#f5d269');for(const [xx,yy]of [[11,2.8],[13.3,5.2],[13.3,8.3],[11,10.7]])flagStar(c,xx,yy,.95,'#f5d269')}
 else if(key==='uk'){c.strokeStyle='#eee8d7';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(30,20);c.moveTo(30,0);c.lineTo(0,20);c.stroke();c.strokeStyle='#b84a46';c.lineWidth=1.5;c.stroke();c.fillStyle='#eee8d7';c.fillRect(11.5,0,7,20);c.fillRect(0,6.5,30,7);c.fillStyle='#b84a46';c.fillRect(13,0,4,20);c.fillRect(0,8,30,4)}
 else if(key==='northkorea'){c.fillStyle='#eee8d7';c.fillRect(0,3,30,14);c.fillStyle='#bc4140';c.fillRect(0,4,30,12);c.fillStyle='#eee8d7';c.beginPath();c.arc(8,10,4.5,0,Math.PI*2);c.fill();flagStar(c,8,10,4.2,'#bc4140')}
 c.restore()}
const FLAG_PREVIEWS=new Map();
function flagPreview(key){if(FLAG_PREVIEWS.has(key))return FLAG_PREVIEWS.get(key);const off=document.createElement('canvas');off.width=180;off.height=120;drawNationalFlag(off.getContext('2d'),key,0,0,180,120);const url=off.toDataURL('image/png');FLAG_PREVIEWS.set(key,url);return url}
function showCommandIdentity(){const v=normalizedCommand(profile.command),current=battle&&!battle.result?NATIONS[battle.nation]:null;openModal(`<section class="panel identity-panel">${panelHead('COMMAND IDENTITY','Choose your command.')}<p class="identity-intro">Choose a nation and your army’s recognition color. All commands have access to the full international Arsenal. National doctrines are game-balance abstractions. ${current?'The current operation retains '+current.name+' doctrine. A nation change applies when you deploy a new operation.':'Your selected doctrine applies to the next operation.'}</p><div class="nation-grid">${Object.entries(NATIONS).map(([id,n])=>`<label class="nation-card"><input type="radio" name="commandNation" value="${id}" ${v.nation===id?'checked':''}><img src="${flagPreview(id)}" alt="${n.name} flag"><span class="nation-short">${n.short}</span><strong>${n.name}</strong><b>${n.doctrine}</b><span>${n.desc}</span></label>`).join('')}</div><div class="army-color-editor"><div><span class="eyebrow">RECOGNITION COLOR</span><h3>Make the battlefield yours.</h3><p>Updates friendly vehicles, base accents, selection information and army markers. National flags retain their national colors.</p></div><div><div class="army-swatches">${ARMY_PALETTE.map(color=>`<button style="--swatch:${color}" class="army-swatch ${v.color===color?'selected':''}" data-act="armycolor" data-color="${color}" aria-label="Army color ${color}" aria-pressed="${v.color===color}"></button>`).join('')}</div><label class="custom-army-color">Custom color <input id="armyColorPicker" type="color" value="${v.color}" aria-label="Custom army color"><input id="armyColorHex" value="${v.color}" maxlength="7" aria-label="Army color hexadecimal" spellcheck="false"></label></div></div><div class="identity-actions"><button class="secondary" data-act="close">Cancel</button><button class="primary" data-act="armyapply">Apply command identity</button></div></section>`);const token=ART.dialogToken;requestAnimationFrame(()=>{if(token!==ART.dialogToken)return;$('armyColorPicker').oninput=e=>setArmyColorDraft(e.target.value);$('armyColorHex').oninput=e=>{if(/^#[0-9a-f]{6}$/i.test(e.target.value))$('armyColorPicker').value=e.target.value}})}
function setArmyColorDraft(color){if(!/^#[0-9a-f]{6}$/i.test(color))return;$('armyColorPicker').value=color;$('armyColorHex').value=color;for(const button of document.querySelectorAll('.army-swatch')){button.classList.toggle('selected',button.dataset.color===color);button.setAttribute?.('aria-pressed',String(button.dataset.color===color))}}
function setCommandIdentity(nation,color){if(!Object.hasOwn(NATIONS,nation)||!/^#[0-9a-f]{6}$/i.test(color))return false;profile.command={nation,color:color.toLowerCase()};applyCommandIdentity();save();updateHUD();return true}
function applyCommandDraft(){const choice=document.querySelector('input[name="commandNation"]:checked')?.value,color=$('armyColorHex').value;if(!setCommandIdentity(choice,color)){toast('Choose a nation and a six-digit hexadecimal color.');return false}tone('equip');closeModal();toast('Command identity updated'+(battle&&!battle.result?' · current national doctrine retained until a new operation.':'.'));return true}

                                                                           
const ADVANCED_MODULES=[
 ['thermalOptics',0,'Multispectral tank sights','+14 tank weapon range.',['hardkill'],'tank','range',14,'add',420,5],
 ['hybridDrive',0,'Hybrid drive packs','+8% tank speed.',['ceramics'],'tank','speed',1.08,'mul',490,6],
 ['crossDrive',0,'Predictive cross-drive','+15% tank acceleration.',['hybridDrive'],'tank','accel',1.15,'mul',560,7],
 ['spallLiner',0,'Advanced spall liners','+8% tank protection.',['ceramics','thermalOptics'],'tank','armor',1.08,'mul',590,7],
 ['isolatedLoader',0,'Isolated ammunition handling','Tank reload reduced by 8%.',['autoloader','spallLiner'],'tank','reload',.92,'mul',690,8],
 ['adaptiveSabot',0,'Adaptive penetrator packages','+8% tank damage.',['isolatedLoader','railgun'],'tank','damage',1.08,'mul',820,10],
 ['assaultCoord',0,'Armored assault coordination','+6% tank capture strength.',['crossDrive','adaptiveSabot'],'tank','capture',1.06,'mul',960,12],
 ['neuralGunnery',0,'Predictive gunnery computers','+10 tank weapon range.',['plasma','assaultCoord'],'tank','range',10,'add',1280,16],
 ['turboshaft2',1,'High-efficiency turboshafts','+6% aircraft speed.',['shrouded'],'heli','speed',1.06,'mul',400,5],
 ['infraredSearch',1,'Distributed infrared search','+14 aircraft weapon range.',['datalink'],'heli','range',14,'add',450,5],
 ['adaptiveFlares',1,'Adaptive threat countermeasures','+7% aircraft protection.',['flares','infraredSearch'],'heli','armor',1.07,'mul',520,6],
 ['helmetCue',1,'Predictive weapon cueing','+12% aircraft aiming speed.',['infraredSearch','flybywire'],'heli','turn',1.12,'mul',610,7],
 ['droneSwarm',1,'Cooperative autonomous targeting','+8% stealth VTOL damage.',['wraith','helmetCue'],'drone','damage',1.08,'mul',890,11],
 ['vectorControl',1,'Adaptive thrust vectoring','+8% stealth VTOL speed.',['peregrine','turboshaft2'],'drone','speed',1.08,'mul',1050,13],
 ['airframeCells',1,'Segmented airframe protection','+6% aircraft protection.',['adaptiveFlares','coaxial'],'heli','armor',1.06,'mul',820,10],
 ['airAssaultNet',1,'Autonomous assault coordination','+6% aircraft capture strength.',['archangel','droneSwarm'],'heli','capture',1.06,'mul',1270,16],
 ['supplyRouting',2,'Predictive supply routing','+10% passive field supply.',['network'],'economy','supply',1.10,'mul',360,4],
 ['modularDepots',2,'Modular forward depots','+10 tank and aircraft base capacity.',['arsenal'],'base','capacity',10,'add',420,5],
 ['decentralFab',2,'Distributed fabrication','+7% tank and aircraft production.',['modularDepots','supplyRouting'],'base','production',1.07,'mul',580,7],
 ['reserveLift',2,'Prepositioned reserve columns','Reinforcement support adds 8 more units.',['rapidresponse'],'economy','reserves',8,'add',570,7],
 ['prefabWorks',2,'Prefabricated fortification works','Fortification costs reduced by 10%.',['engineering','modularDepots'],'economy','fortCost',.90,'mul',450,5],
 ['recoveryDrones',2,'Autonomous recovery teams','Convoy salvage recovers 5 additional supply.',['salvage','decentralFab'],'economy','salvage',5,'add',640,8],
 ['battleCloud',2,'Resilient battle-management cloud','+5 range for all newly deployed vehicles.',['airAssaultNet','neuralGunnery','recoveryDrones'],'vehicle','range',5,'add',1480,18],
 ['gunServos',3,'High-torque weapon servos','+15% base-gun rotation speed.',['guncrew'],'gun','turn',1.15,'mul',330,4],
 ['rangeTables',3,'Adaptive ballistic solutions','+6% base-gun range.',['radar','gunServos'],'gun','range',1.06,'mul',470,5],
 ['smartFeed',3,'Automatic ammunition feeds','Base-gun reload reduced by 9%.',['gunbarrels'],'gun','reload',.91,'mul',520,6],
 ['barrelLiner',3,'Advanced weapon liners','+8% base-gun damage.',['smartFeed','rangeTables'],'gun','damage',1.08,'mul',660,8],
 ['laminatedWalls',3,'Laminated fortification cores','+6% garrison capture defense.',['reactivedefense'],'base','defense',1.06,'mul',540,6],
 ['subsurfaceStores',3,'Subsurface garrison stores','+10 tank and aircraft base capacity.',['laminatedWalls','modularDepots'],'base','capacity',10,'add',710,9],
 ['shockIsolation',3,'Shock-isolated foundations','+0.10 missile blast-protection factor.',['subsurfaceStores','blastarmor'],'base','blast',.10,'add',860,10],
 ['denseFuel',4,'High-density missile propellant','+8% missile flight speed.',['booster2'],'missile','flightSpeed',1.08,'mul',430,5],
 ['adaptivePayload',4,'Adaptive payload geometry','+8% missile direct damage.',['terminal'],'missile','damage',1.08,'mul',560,7],
 ['armoredSeeker',4,'Armored multimode seekers','+0.4 missile interception resilience.',['evasivebus'],'missile','hp',.4,'add',580,7],
 ['patternControl',4,'Programmable blast patterns','+8% missile blast radius.',['blastcontrol','adaptivePayload'],'missile','radius',1.08,'mul',670,8],
 ['compactCanister',4,'Compact launch canisters','+4 missile stockpile capacity.',['hardensilos'],'missile','capacity',4,'add',490,6],
 ['roboticAssembly',4,'Robotic missile assembly','+10% missile production.',['fabrication','compactCanister'],'missile','production',1.10,'mul',740,9],
 ['terminalWeave',4,'Autonomous terminal maneuvers','+6 percentage points missile penetration.',['ramjet','armoredSeeker','denseFuel'],'missile','penetration',.06,'add',1080,14],
 ['sensorFusion',5,'Multiband sensor fusion','+7% interception range.',['counterradar'],'counter','range',1.07,'mul',410,5],
 ['thermalCycle',5,'Closed-loop thermal cycling','Interception reload reduced by 10%.',['capacitors'],'counter','reload',.90,'mul',570,7],
 ['dualTrack',5,'Dual-track intercept solutions','+10% interception damage.',['redundancy','sensorFusion'],'counter','damage',1.10,'mul',650,8],
 ['armoredNodes',5,'Armored defense control nodes','+0.12 missile blast-protection factor.',['blastarmor','shockIsolation'],'base','blast',.12,'add',730,9],
 ['beamLattice',5,'Coherent beam lattice','+15% laser interception damage.',['aegir','dualTrack'],'laser','damage',1.15,'mul',940,12],
 ['horizonRadar',5,'Elevated horizon acquisition','+20 interception range.',['sensorFusion','thermalCycle'],'counter','range',20,'add',790,10],
 ['photonicControl',5,'Photonic defense control','Interception reload reduced by 7%.',['beamLattice','horizonRadar'],'counter','reload',.93,'mul',1210,15]
];
const MODULE_INDEX=new Map();
for(const [id,branch,title,desc,pre,scope,stat,value,op,cr,int] of ADVANCED_MODULES){TECH.push({id,branch,title,desc,pre,cr,int});const key=scope+':'+stat;if(!MODULE_INDEX.has(key))MODULE_INDEX.set(key,[]);MODULE_INDEX.get(key).push({id,value,op})}
function upgradeValue(scope,stat,value,owner=1,b=battle,p=profile){for(const m of MODULE_INDEX.get(scope+':'+stat)||[])if(teamHas(owner,m.id,b,p))value=m.op==='mul'?value*m.value:value+m.value;return value}
function applyVehicleModules(s,owner,b,p){for(const key of ['damage','armor','speed','range','reload','turn','capture','yaw','accel']){s[key]=upgradeValue(s.kind,key,s[key],owner,b,p);s[key]=upgradeValue('vehicle',key,s[key],owner,b,p);if(s.jets)s[key]=upgradeValue('drone',key,s[key],owner,b,p)}const d=owner===1?nationalDoctrine(b,p):NATIONS.usa;return{...s,armor:s.armor*(s.kind==='tank'?(d.armor||1):1),speed:s.speed*(s.kind==='tank'?(d.tankSpeed||1):1),capture:s.capture*(d.capture||1),range:s.range+(d.range||0),reload:s.reload*(d.reload||1)}}
function applyMissileModules(s,owner,b,p){for(const key of ['damage','capacity','production','flightSpeed','radius','hp','penetration'])s[key]=upgradeValue('missile',key,s[key],owner,b,p);if(owner===1){const d=nationalDoctrine(b,p);s.production*=d.missileProduction||1;s.capacity+=d.missileCapacity||0;s.flightSpeed*=d.missileSpeed||1}s.penetration=clamp(s.penetration,0,.8);return s}
function applyWeaponModules(s,scope,owner,b,p){for(const key of ['range','reload','damage','turn'])if(Number.isFinite(s[key]))s[key]=upgradeValue(scope,key,s[key],owner,b,p);if(scope==='counter'&&s.style==='laser')s.damage=upgradeValue('laser','damage',s.damage,owner,b,p);return s}

const BALANCE_VERSION=12;
const FORT={tank:[15,23,32,44,58,75],heli:[10,15,21,29,39,51],missile:[3,4,5,6,8,10],rate:[1,1.18,1.40,1.65,1.90,2.20],defense:[1,1.12,1.27,1.44,1.64,1.87],blast:[1,1.22,1.48,1.80,2.18,2.62],cost:[35,55,85,125,175],names:['0','I','II','III','IV','V']};
const FIELD_ECONOMY={start:60,base:.20,perBase:.035,relay:.12,capture:12,recovery:17,reinforceCost:18,strikeCost:40};
for(const type of ['hq','armor','relay','fort'])Object.assign(TYPES[type],{cap:15,rate:type==='hq'?.22:type==='relay'?.18:type==='fort'?.17:.20});
Object.assign(TYPES.air,{cap:10,rate:1/7});
const compress=(v,f=.55)=>Number((1+(v-1)*f).toFixed(3));
for(const v of Object.values(VEHICLES)){v.damage=compress(v.damage);v.armor=compress(v.armor,.48);v.capture=compress(v.capture,.42);v.range=Math.round(146+(v.range-146)*.72);v.range=Math.max(126,v.range)}
for(const v of Object.values(MISSILE_MODELS)){v.damage=compress(v.damage,.55);v.speed=compress(v.speed,.65);v.penetration*=.8;v.radius=compress(v.radius,.75)}
Object.assign(GUNS.cannon,{cost:45,damage:.45,reload:1.8,range:195});
Object.assign(GUNS.flak,{cost:50,damage:.32,reload:.90,range:210});
Object.assign(GUNS.battery,{cost:95,damage:.82,reload:2.65,range:235});
Object.assign(GUNS.vulcan,{cost:80,damage:.25,reload:.80,range:205,burst:5});
Object.assign(GUNS.coyote,{cost:115,damage:1.10,reload:3.40,range:272});
Object.assign(GUNS.argus,{cost:145,damage:.95,reload:2.90,range:285});
for(const [id,cost,damage,reload]of [['sentinel',75,1,1.8],['aegis',110,1.55,1.35],['helios',155,2,.95],['patriot',125,2.2,2.1],['searam',110,1,.85],['aegir',185,2.8,1.25]])Object.assign(DEFENSE_MODELS[id],{cost,damage,reload});
for(const [level,id]of [[1,'sentinel'],[2,'aegis'],[3,'helios']])Object.assign(COUNTER_SYSTEMS[level],DEFENSE_MODELS[id]);
for(const t of TECH){t.cr=Math.max(60,Math.round(t.cr*.72/5)*5);t.int=Math.max(1,Math.ceil(t.int*.80))}
for(const row of ADVANCED_MODULES){const [id,,,,,scope,stat,old,op]=row;let value=old;
 if(op==='mul')value=Number((1+(old-1)*.60).toFixed(2));
 else if(stat==='capacity'||stat==='reserves'||stat==='salvage')value=scope==='missile'?1:2;
 else if(stat==='range')value=Math.max(3,Math.round(old*.65));
 else if(stat==='blast')value=Number((old*.75).toFixed(2));
 row[7]=value;for(const m of MODULE_INDEX.get(scope+':'+stat)||[])if(m.id===id)m.value=value;
 const t=TECH.find(t=>t.id===id),target=scope==='base'?'fortified bases':scope==='economy'?'field support':scope==='drone'?'autonomous VTOLs':scope==='heli'?'aircraft':scope==='tank'?'tanks':scope==='gun'?'base guns':scope==='counter'?'interception systems':scope==='laser'?'laser defenses':scope==='missile'?'missiles':'vehicles';
 const label={armor:'protection',flightSpeed:'flight speed',reload:'reload time',turn:'aiming speed',accel:'acceleration',blast:'blast-protection factor',capacity:'capacity',reserves:'reinforcement units',salvage:'salvage supply',fortCost:'fortification cost',supply:'supply income',capture:'capture strength'}[stat]||stat;
 t.desc=op==='mul'?`${value<1?'−':'+'}${Math.round(Math.abs(value-1)*100)}% ${label} for ${target}.`:`+${value} ${label} for ${target}.`;if(scope==='base'&&stat==='capacity')t.desc+=' Requires fortification I or higher.';
}
const descriptions={logistics:'+10% tank and aircraft production.',engineering:'Start with +10 field supply. Fortification costs 10% less.',network:'+15% passive field supply.',recovery:'First captures grant 17 supply instead of 12.',precision:'Air support deals 5 damage and suppresses weapons for 5 seconds.',reserves:'+2 starting units per starting field base. Reinforcements add 6 units.',salvage:'Destroying an enemy convoy recovers 3 supply.',signals:'Air support cooldown reduced by 15%; suppression lasts +2 seconds.',arsenal:'+3 capacity at fortified tank and aircraft bases; tier 0 remains 15 / 10.',rapidresponse:'Reinforcement cooldown reduced by 20%; start with +8 supply.',sabot:'+8% tank firepower and capture strength.',composite:'+8% tank protection.',hardkill:'+8% tank protection and +8 range.',hellfire:'+15% aircraft firepower and capture strength.',flares:'+10% aircraft protection.',shrouded:'+8% aircraft protection and +4% speed.',datalink:'+12 aircraft range and +15% aiming speed.',autoloader:'Tank reload reduced by 10%.',warhead1:'Basic missile payload increases from 3.2 to 3.8 units.',warhead2:'Basic missile payload gains another 0.8 damage.',terminal:'+0.6 basic missile damage, +8% flight speed and +10% missile production.',magazines:'+1 missile storage.',hardensilos:'+1 missile storage.',fabrication:'+20% missile stockpile production.',booster1:'+15% missile flight speed.',booster2:'A further +18% missile flight-speed increase.',blastcontrol:'+10 missile blast radius.',reactivedefense:'+8% garrison defense; gun work adds at most 1 unit without exceeding capacity.',emplacements:'Each fortification tier adds an additional 2% capture defense.',guncrew:'+10% gun damage and +20% gun aiming speed.',gunbarrels:'Base gun reload reduced by 12%.',sentry:'Weapon installation costs 10% less.',counterradar:'+10% interception range.',capacitors:'Interception reload reduced by 15%.',redundancy:'+12% interception damage and +25 range.',blastarmor:'+0.15 blast-protection factor.',avionics:'Aircraft bypass half the capture-defense bonus from fortification.'};
for(const [id,desc]of Object.entries(descriptions)){const t=TECH.find(t=>t.id===id);if(t)t.desc=desc}
TECH.push({id:'fortressDoctrine',branch:3,title:'Fortification III — integrated bastions',desc:'Unlock fortification III: advanced sensors, hardened bastions and greater storage and production.',cr:330,int:5,pre:['hardpoint','emplacements']},{id:'compositeCitadels',branch:3,title:'Fortification IV — composite citadels',desc:'Unlock fortification IV: layered armor, enclosed sensor masts and reinforced revetments.',cr:620,int:9,pre:['fortressDoctrine','shockIsolation']},{id:'autonomousFortress',branch:3,title:'Fortification V — autonomous fortresses',desc:'Unlock fortification V: protected power modules, armored remote hardpoints and maximum storage.',cr:980,int:14,pre:['compositeCitadels','photonicControl']});

for(const [id,desc]of Object.entries({rotors:'+12% aircraft speed.',stabilizer:'+35% tank turret aiming speed.',ceramics:'+7% tank protection and +6% acceleration.',flybywire:'+12% aircraft turning response and acceleration.',radar:'+10% base gun range.',ramjet:'Unlock the M-120 Tempest: a resilient, fast advanced missile with a heavy payload.'})){const t=TECH.find(t=>t.id===id);if(t)t.desc=desc}

                                                                                   
const DEEP_MODULES=[
 ['distributedArmor',0,'Distributed armor diagnostics',['neuralGunnery','spallLiner'],'tank','armor',1.04,'mul',1320,16,'+4% tank protection.'],
 ['cooperativeGunnery',0,'Cooperative fire solutions',['distributedArmor','battleCloud'],'tank','turn',1.07,'mul',1530,18,'+7% tank turret rotation speed.'],
 ['adaptiveSuspension',0,'Terrain-adaptive suspension',['cooperativeGunnery','crossDrive'],'tank','accel',1.08,'mul',1770,21,'+8% tank acceleration.'],
 ['edgeAutonomy',1,'Distributed mission autonomy',['airAssaultNet','vectorControl'],'drone','turn',1.08,'mul',1340,16,'+8% autonomous aircraft aiming speed.'],
 ['signatureControl',1,'Adaptive signature control',['edgeAutonomy','airframeCells'],'heli','armor',1.04,'mul',1550,18,'+4% aircraft protection.'],
 ['cooperativeLift',1,'Cooperative assault planning',['signatureControl','battleCloud'],'heli','capture',1.04,'mul',1780,21,'+4% aircraft capture strength.'],
 ['edgeLogistics',2,'Distributed logistics mesh',['battleCloud','decentralFab'],'base','production',1.04,'mul',1330,16,'+4% tank and aircraft production.'],
 ['strategicReserves',2,'Theater reserve automation',['edgeLogistics','reserveLift'],'economy','reserves',1,'add',1540,18,'Reserve support delivers one additional unit.'],
 ['continuousSupply',2,'Continuous resupply routing',['strategicReserves','supplyRouting'],'economy','supply',1.05,'mul',1780,21,'+5% passive field supply.'],
 ['networkedCitadels',3,'Networked citadels / Tier VI',['autonomousFortress','shockIsolation','battleCloud'],'base','defense',1,'mul',1700,20,'Unlock fortification VI: networked composite citadels with new perimeter arrays and protected command crowns.'],
 ['distributedHardpoints',3,'Distributed hardpoint control',['networkedCitadels','barrelLiner'],'gun','turn',1.08,'mul',1840,22,'+8% base-gun rotation speed.'],
 ['predictiveFireNet',3,'Predictive defensive fire net',['distributedHardpoints','cooperativeGunnery'],'gun','reload',.96,'mul',2070,25,'Base-gun reload reduced by 4%.'],
 ['midcourseMesh',4,'Resilient midcourse guidance',['terminalWeave','roboticAssembly'],'missile','flightSpeed',1.05,'mul',1350,16,'+5% missile flight speed.'],
 ['selectiveFusing',4,'Selective terminal fusing',['midcourseMesh','patternControl'],'missile','damage',1.04,'mul',1570,18,'+4% missile direct damage.'],
 ['decoyCoordination',4,'Cooperative decoy timing',['selectiveFusing','armoredSeeker'],'missile','penetration',.03,'add',1810,21,'+3 percentage points missile penetration.'],
 ['distributedApertures',5,'Distributed acquisition apertures',['photonicControl','horizonRadar'],'counter','range',10,'add',1380,16,'+10 missile-defense range.'],
 ['interceptMesh',5,'Cooperative interception mesh',['distributedApertures','battleCloud'],'counter','damage',1.05,'mul',1600,18,'+5% interception damage.'],
 ['predictiveThermals',5,'Predictive thermal scheduling',['interceptMesh','thermalCycle'],'counter','reload',.96,'mul',1850,22,'Interception reload reduced by 4%.']
];
for(const [id,branch,title,pre,scope,stat,value,op,cr,int,desc]of DEEP_MODULES){TECH.push({id,branch,title,pre,cr,int,desc});const key=scope+':'+stat;if(!MODULE_INDEX.has(key))MODULE_INDEX.set(key,[]);MODULE_INDEX.get(key).push({id,value,op})}
FORT.tank.push(96);FORT.heli.push(66);FORT.missile.push(13);FORT.rate.push(2.5);FORT.defense.push(2.13);FORT.blast.push(3.14);FORT.cost.push(240);FORT.names.push('VI');

const PATH_METRICS=new WeakMap();
function metricsFor(path){let m=PATH_METRICS.get(path);if(m)return m;const cumulative=[0],angles=[];for(let i=1;i<path.length;i++){cumulative.push(cumulative[i-1]+dist(path[i-1],path[i]));angles.push(Math.atan2(path[i].y-path[i-1].y,path[i].x-path[i-1].x))}m={cumulative,angles,total:cumulative.at(-1)};PATH_METRICS.set(path,m);return m}
function pathPoint(path,d,m=metricsFor(path)){d=clamp(d,0,m.total);let lo=1,hi=path.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(m.cumulative[mid]<d)lo=mid+1;else hi=mid}const a=path[lo-1],b=path[lo],length=m.cumulative[lo]-m.cumulative[lo-1],t=length?(d-m.cumulative[lo-1])/length:0;return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,segment:lo-1,angle:m.angles[lo-1]||0}}
function onPath(g,p){const m=metricsFor(g.path),d=clamp(p,0,1)*g.length,pos=pathPoint(g.path,d,m),a=pathPoint(g.path,d-3,m),b=pathPoint(g.path,d+3,m);pos.angle=Math.hypot(b.x-a.x,b.y-a.y)>.001?Math.atan2(b.y-a.y,b.x-a.x):pos.angle;return pos}
function roundRoad(path,radius=28){if(path.length<3)return path;const out=[path[0]];for(let i=1;i<path.length-1;i++){const a=path[i-1],c=path[i],b=path[i+1],la=dist(a,c),lb=dist(c,b);if(la<1||lb<1){out.push(c);continue}const ux=(c.x-a.x)/la,uy=(c.y-a.y)/la,vx=(b.x-c.x)/lb,vy=(b.y-c.y)/lb;if(ux*vx+uy*vy>.997){out.push(c);continue}const cut=Math.min(radius,la*.24,lb*.24),start={x:c.x-ux*cut,y:c.y-uy*cut},end={x:c.x+vx*cut,y:c.y+vy*cut};out.push(start);for(let j=1;j<=8;j++){const t=j/8,q=1-t;out.push({x:q*q*start.x+2*q*t*c.x+t*t*end.x,y:q*q*start.y+2*q*t*c.y+t*t*end.y})}}out.push(path.at(-1));return out}
function flightPlan(source,target,heading=null){const dx=target.x-source.x,dy=target.y-source.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),h=heading===null?a:heading,side=((source.id+target.id)%2?1:-1)*Math.min(85,d*.13),length=Math.min(240,d*.28),c1={x:source.x+Math.cos(h)*length-Math.sin(a)*side,y:source.y+Math.sin(h)*length+Math.cos(a)*side},c2={x:target.x-Math.cos(a)*length-Math.sin(a)*side*.3,y:target.y-Math.sin(a)*length+Math.cos(a)*side*.3};for(const c of [c1,c2]){c.x=clamp(c.x,5,WORLD.w-5);c.y=clamp(c.y,5,WORLD.h-5)}const path=[];for(let j=0;j<=28;j++){const t=j/28,q=1-t;path.push({x:q*q*q*source.x+3*q*q*t*c1.x+3*q*t*t*c2.x+t*t*t*target.x,y:q*q*q*source.y+3*q*q*t*c1.y+3*q*t*t*c2.y+t*t*t*target.y})}return{path,route:[],stops:[],length:totalLength(path)}}
                                                                              
                                                                        
function advanceMotion(g,dt){
 if(!Number.isFinite(dt)||dt<=0)return;
 const steps=Math.max(1,Math.ceil(dt*120)),step=dt/steps;
 for(let i=0;i<steps&&g.p<1;i++)stepMotion(g,step);
}
function stepMotion(g,dt){
 const m=metricsFor(g.path),distance=g.p*g.length,pos=pathPoint(g.path,distance,m),yaw=g.stats.yaw||(g.kind==='heli'?2:1.35),accel=g.stats.accel||(g.kind==='heli'?48:28),look=g.kind==='tank'?10:21;
 const behind=pathPoint(g.path,distance-look*.5,m),ahead=pathPoint(g.path,distance+look,m);let goal=Math.atan2(ahead.y-behind.y,ahead.x-behind.x),desired=g.speed,corner=null;
 if(g.kind==='tank'){
  desired=Math.min(desired,Math.max(8,Math.sqrt(Math.max(0,g.length-distance)*accel*1.6)));
  if(Number.isInteger(g.turnAt)&&g.turnAt>0&&g.turnAt<m.angles.length){goal=m.angles[g.turnAt];if(angularError(g.hullAngle,goal)>.12){g.hullAngle=turnToward(g.hullAngle,goal,yaw*dt);g.currentSpeed=0;return}g.p=Math.min(1,(m.cumulative[g.turnAt]+.05)/g.length);g.turnAt=null;g.currentSpeed=0;return}
  for(let i=Math.max(1,pos.segment);i<m.angles.length;i++){
   const aheadDistance=m.cumulative[i]-distance;if(aheadDistance<-.01)continue;if(aheadDistance>g.speed*g.speed/(accel*2)+40)break;
   const bend=angularError(m.angles[i-1],m.angles[i]);
   if(bend>.48){corner={index:i,distance:m.cumulative[i],ahead:aheadDistance};desired=Math.min(desired,Math.sqrt(Math.max(0,aheadDistance-1)*accel*2));if(aheadDistance<look)goal=m.angles[i-1];break}
   const span=Math.max(2,(m.cumulative[i+1]-m.cumulative[i-1])*.5),curvature=bend/span;
   if(curvature>.0001)desired=Math.min(desired,Math.max(g.speed*.53,Math.sqrt(accel*.90/curvature)));
  }
  const error=angularError(g.hullAngle,goal);if(error>.65)desired=0;else desired*=Math.max(.3,Math.cos(error));
 }else desired=Math.min(desired,Math.max(14,Math.sqrt(Math.max(0,g.length-distance)*accel*1.6)));
 const before=g.hullAngle;g.hullAngle=turnToward(g.hullAngle,goal,yaw*dt);g.bank=(g.bank||0)+(clamp(Math.atan2(Math.sin(g.hullAngle-before),Math.cos(g.hullAngle-before))/dt*.35,-.35,.35)-(g.bank||0))*(1-Math.exp(-dt*5));
 const current=Number.isFinite(g.currentSpeed)?g.currentSpeed:0;g.currentSpeed=current+clamp(desired-current,-accel*1.8*dt,accel*dt);let next=distance+(current+g.currentSpeed)*.5*dt;
 if(corner&&next>=corner.distance-1){next=corner.distance;g.turnAt=corner.index;g.currentSpeed=0}
 g.p=Math.min(1,next/g.length);
}

function combatGrid(groups,positions){const cells=new Map();for(const g of groups){const p=positions.get(g.id),key=Math.floor(p.x/220)+Math.floor(p.y/220)*128;let cell=cells.get(key);if(!cell){cell=[];cells.set(key,cell)}cell.push(g)}return cells}
const COMBAT_SCRATCH=[];
function nearbyGroups(cells,x,y,r){COMBAT_SCRATCH.length=0;for(let cy=Math.floor((y-r)/220);cy<=Math.floor((y+r)/220);cy++)for(let cx=Math.floor((x-r)/220);cx<=Math.floor((x+r)/220);cx++){const cell=cells.get(cx+cy*128);if(cell)for(const g of cell)COMBAT_SCRATCH.push(g)}return COMBAT_SCRATCH}

                                                                               
const ORDER_ROUTES=new WeakMap();
function avoidOtherBases(path,nodes,a,b,seed=null){
 const obstacles=nodes.filter(n=>n.id!==a.id&&n.id!==b.id&&n.type!=='entry'),near=obstacles.filter(n=>path.slice(1).some((p,i)=>pointSegmentDistance(n,path[i],p)<260)),vertices=[{x:a.x,y:a.y},{x:b.x,y:b.y}];
                                                                                                     
 for(let i=1;i<path.length-1;i+=3)vertices.push(path[i]);
 for(const n of near)for(let i=0;i<12;i++){const angle=i*Math.PI/6,p={x:n.x+Math.cos(angle)*147,y:n.y+Math.sin(angle)*147};if(p.x>35&&p.y>35&&p.x<WORLD.w-35&&p.y<WORLD.h-35&&!obstacles.some(q=>dist(p,q)<115))vertices.push(p)}
 const count=vertices.length,cost=Array(count).fill(Infinity),previous=Array(count).fill(-1),done=new Set();cost[0]=0;
 for(let k=0;k<count;k++){
  let u=-1;for(let i=0;i<count;i++)if(!done.has(i)&&(u<0||cost[i]<cost[u]))u=i;if(u<0||!Number.isFinite(cost[u])||u===1)break;done.add(u);
  for(let v=0;v<count;v++){if(v===u||done.has(v))continue;const p=vertices[u],q=vertices[v],length=dist(p,q);if(cost[u]+length>=cost[v]||obstacles.some(n=>pointSegmentDistance(n,p,q)<116))continue;
   if(seed!==null&&hasRiver(seed)){let land=true;for(let j=0;j<=Math.ceil(length/12);j++){const t=j/Math.max(1,Math.ceil(length/12)),point={x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t};if(!roadLandClear([point],seed)){land=false;break}}if(!land)continue}
   cost[v]=cost[u]+length;previous[v]=u;
  }
 }
 if(!Number.isFinite(cost[1]))return path;
 const route=[];for(let v=1;v>=0;v=previous[v]){route.unshift(vertices[v]);if(v===0)break}
 for(const radius of [125,85,45,20]){const smooth=roundRoad(route,radius);if(roadClear(smooth,nodes,a,b,110)&&(seed===null||roadLandClear(smooth,seed)))return smooth}
 return roundRoad(route,8);
}
function restoreRoadLayout(b,fresh,saved){
 if(!saved||!Array.isArray(saved.edges)||saved.edges.length>200)return{edges:[...fresh.edges]};const edges=[];
 for(const e of saved.edges){if(!Number.isInteger(e.a)||!Number.isInteger(e.b)||e.a===e.b||!b.nodes[e.a]||!b.nodes[e.b]||!Array.isArray(e.path)||e.path.length<2||e.path.length>2048||e.path.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.y<0||p.x>b.world.w||p.y>b.world.h))continue;const a=b.nodes[e.a],z=b.nodes[e.b];if(dist(e.path[0],a)>.1||dist(e.path.at(-1),z)>.1)continue;if(!roadClear(e.path,b.nodes,a,z,85)||edges.some(v=>v.a===e.a&&v.b===e.b||v.a===e.b&&v.b===e.a))continue;edges.push({a:e.a,b:e.b,path:e.path.map(p=>({x:p.x,y:p.y})),length:totalLength(e.path)})}
                                                                                                   
 const parents=b.nodes.map((_,i)=>i),root=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i]}return i},degree=b.nodes.map(()=>0);
 for(const e of edges){degree[e.a]++;degree[e.b]++;if(fieldBase(b.nodes[e.a])&&fieldBase(b.nodes[e.b]))parents[root(e.a)]=root(e.b)}
 for(const e of fresh.edges){const fields=fieldBase(b.nodes[e.a])&&fieldBase(b.nodes[e.b]);if(fields?root(e.a)===root(e.b):degree[e.a]&&degree[e.b])continue;if(!edges.some(v=>v.a===e.a&&v.b===e.b||v.a===e.b&&v.b===e.a)){edges.push(e);degree[e.a]++;degree[e.b]++;if(fields)parents[root(e.a)]=root(e.b)}}
 return{edges};
}
function recoverSavedRoad(g,b,position){
 let choice=null,best=Infinity;
 for(const edge of b.roadGraph.edges){const p=projectProgress(position,edge.path),temp={path:edge.path,length:edge.length},point=onPath(temp,p),score=dist(point,position);if(score<best){best=score;choice={edge,p,angle:point.angle}}}
 if(!choice)throw Error('The saved convoy has no valid road.');const {edge,p,angle}=choice,reverse=angularError(g.hullAngle,angle)>Math.PI/2,route=reverse?[edge.b,edge.a]:[edge.a,edge.b],leg=routeFromIds(route,b);Object.assign(g,leg,{source:route[0],target:route[1],p:reverse?1-p:p,turnAt:null,currentSpeed:0});
}

                                                                          
function survivalMapRule(seed,wave=1){
 const random=rng(seed+901),maximum=Math.min(40,22+Math.floor(Math.max(0,wave-1)*1.5)),bases=7+Math.floor(random()*(maximum-6));
                                                                                  
 const rivalLimit=Math.min(wave<4?2:3,Math.max(1,Math.floor((bases-3)/2)-1));
 return{bases,rivals:1+Math.floor(random()*rivalLimit),types:COMPOSITIONS[Math.floor(random()*COMPOSITIONS.length)],biome:BIOMES[Math.floor(random()*BIOMES.length)]};
}
function theaterPoints(count,world,seed){
 const random=rng(seed+0x16b10),points=[],mx=155,my=175,river=y=>world.w*.503+Math.sin(y/195+seed*.01)*60+Math.sin(y/91)*20;
                                                                                                        
 for(let i=0;i<count;i++){
  let best=null,score=-Infinity;
  for(let k=0;k<180;k++){
   const p={x:mx+random()*(world.w-mx*2),y:my+random()*(world.h-my*2)};
   if(hasRiver(seed)&&Math.abs(p.x-river(p.y))<145)continue;
   const separation=points.length?Math.min(...points.map(q=>dist(p,q))):400;
   const preferred=Math.sqrt((world.w-mx*2)*(world.h-my*2)/count),value=Math.min(separation,preferred)*(.80+random()*.40);
   if(separation>=238&&value>score){best=p;score=value}
  }
                                                                                                  
  if(!best){for(let k=0;k<6000;k++){const p={x:mx+random()*(world.w-mx*2),y:my+random()*(world.h-my*2)};if(hasRiver(seed)&&Math.abs(p.x-river(p.y))<145)continue;const value=points.length?Math.min(...points.map(q=>dist(p,q))):400;if(value>score){score=value;best=p}}}
  points.push(best);
 }
 return points;
}
function assignFootholds(nodes,m){
 const world=m.world,pairs=[];
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const length=dist(nodes[i],nodes[j]);pairs.push({a:nodes[i],b:nodes[j],length})}
 const selected=[],corner={x:world.w*.04,y:world.h*.96};
 for(let owner=1;owner<=1+(m.rivals||1);owner++){
  let best=null,score=-Infinity;
  for(const pair of pairs){if(pair.a.owner||pair.b.owner)continue;const center={x:(pair.a.x+pair.b.x)/2,y:(pair.a.y+pair.b.y)/2},enemyDistance=selected.length?Math.min(...selected.map(p=>Math.min(dist(pair.a,p.a),dist(pair.a,p.b),dist(pair.b,p.a),dist(pair.b,p.b)))):0;
                                                                                                    
   const value=owner===1?-dist(center,corner)-pair.length*.65:enemyDistance-pair.length*.95;
   if(value>score){score=value;best=pair}
  }
  if(!best)break;selected.push(best);const [a,b]=dist(best.a,corner)<dist(best.b,corner)?[best.a,best.b]:[best.b,best.a];
  a.owner=b.owner=owner;a.type='hq';b.type=owner===1?'armor':'air';a.units=owner===1?m.start:m.opp+8;b.units=owner===1?24:m.opp;
  if(owner===1){a.name='FOXTROT';b.name='WESTERN POST'}
 }
}
function roadCurve(a,c1,c2,b){
                                                                                               
 const path=[{x:a.x,y:a.y}],mid=(p,q)=>({x:(p.x+q.x)/2,y:(p.y+q.y)/2});
 function flatten(p,u,v,q,depth){const angle=Math.atan2(q.y-p.y,q.x-p.x),first=Math.atan2(u.y-p.y,u.x-p.x),last=Math.atan2(q.y-v.y,q.x-v.x);if(depth>=12||dist(p,q)<=24&&angularError(angle,first)<.075&&angularError(angle,last)<.075){path.push({x:q.x,y:q.y});return}const pu=mid(p,u),uv=mid(u,v),vq=mid(v,q),left=mid(pu,uv),right=mid(uv,vq),center=mid(left,right);flatten(p,pu,left,center,depth+1);flatten(center,right,vq,q,depth+1)}
 flatten(a,c1,c2,b,0);return path;
}
function roadArc(a,b,seed,bendScale=1){
 const len=dist(a,b);if(len<.001)return[{x:a.x,y:a.y},{x:b.x,y:b.y}];const random=rng(seed),dx=(b.x-a.x)/len,dy=(b.y-a.y)/len,bend=(random()<.5?-1:1)*(.045+random()*.085)*Math.min(len,700)*bendScale;
 return roadCurve(a,{x:a.x+dx*len/3-dy*bend,y:a.y+dy*len/3+dx*bend},{x:b.x-dx*len/3-dy*bend,y:b.y-dy*len/3+dx*bend},b);
}
function roadClear(path,nodes,a,b,radius=112){return !nodes.some(n=>n.id!==a.id&&n.id!==b.id&&n.type!=='entry'&&path.slice(1).some((p,i)=>pointSegmentDistance(n,path[i],p)<radius))}
function roadLandClear(path,seed){return !hasRiver(seed)||path.every(p=>Math.abs(p.x-riverX(p.y,seed))>=35||bridgeYs().some(y=>Math.abs(p.y-y)<2&&Math.abs(p.x-riverX(y,seed))<=60))}
function bankRoad(a,b,side,seed,curveSeed=seed){
                                                                                                        
 const path=roadArc(a,b,curveSeed);if(roadLandClear(path,seed))return path;
 const waypoints=[a];for(let i=1;i<8;i++){const t=i/8,y=a.y+(b.y-a.y)*t;waypoints.push({x:riverX(y,seed)+side*180,y})}waypoints.push(b);
 return roundRoad(waypoints,110);
}
function bridgeRoad(a,b,seed,y){
 const x=riverX(y,seed),side=a.x<riverX(a.y,seed)?-1:1,near={x:x+side*60,y},far={x:x-side*60,y};
 function approach(p,q,s){const dx=Math.abs(p.x-q.x),c1={x:p.x+(q.x-p.x)*.35,y:p.y+(q.y-p.y)*.35},c2={x:q.x+s*Math.min(145,dx*.68),y:q.y};let route=roadCurve(p,c1,c2,q);
  if(!roadLandClear(route,seed)){const entry={x:x+s*205,y},land=bankRoad(p,entry,s,seed);route=roundRoad([...land,...roadArc(entry,q,seed,0).slice(1)],90)}return route}
 return [...approach(a,near,side),far,...approach(b,far,-side).reverse().slice(1)];
}

function roadDistanceQuery(paths){
                                                                                                 
 const bins=new Map(),size=128;
 for(const path of paths)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];for(let y=Math.floor((Math.min(a.y,b.y)-65)/size);y<=Math.floor((Math.max(a.y,b.y)+65)/size);y++)for(let x=Math.floor((Math.min(a.x,b.x)-65)/size);x<=Math.floor((Math.max(a.x,b.x)+65)/size);x++){const key=x+','+y;let list=bins.get(key);if(!list){list=[];bins.set(key,list)}list.push([a,b])}}
 return(x,y)=>{let distance=Infinity;const p={x,y};for(const [a,b]of bins.get(Math.floor(x/size)+','+Math.floor(y/size))||[])distance=Math.min(distance,pointSegmentDistance(p,a,b));return distance};
}

const FACTIONS={0:{name:'Unoccupied',color:'#c7c6b4'},1:{name:'Coalition',color:'#91c9f5'},2:{name:'Crimson Directorate',color:'#ee9a83'},3:{name:'Jade Compact',color:'#72d5b7'},4:{name:'Amber Legion',color:'#f1c163'}};
TEAM.push({main:'#467e70',dark:'#234c43',light:'#acd1be',ui:'#91e2c7'},{main:'#a28b43',dark:'#695921',light:'#e5d7a0',ui:'#f7d383'});
const MISSILE={damage:10,radius:75,burstInterval:.14};
const camera={zoom:1,panX:0,panY:0,drag:null};

const BIOMES=['desert','green','snow','ash','urban','coast'];
const CAMPAIGN_RULES=[
 {bases:12,rivals:1,types:['armor'],biome:'desert'},
 {bases:16,rivals:1,types:['armor','air'],biome:'green'},
 {bases:20,rivals:2,types:['armor','missile'],biome:'ash'},
 {bases:24,rivals:2,types:['air'],biome:'snow'},
 {bases:30,rivals:3,types:['armor','air','missile'],biome:'urban'},
 {bases:36,rivals:3,types:['hq','armor','air','relay','fort','missile'],biome:'coast'}
];
const COMPOSITIONS=[['armor'],['air'],['armor','air'],['armor','missile'],['air','missile'],['hq','armor','air','relay','fort','missile']];
TYPES.missile={name:'Missile battery',rate:1/50,cap:3,short:'MISSILE'};
const OPERATION_BRIEFS=[
 'Armor only. Learn the road network and secure the valley. Every position produces tanks; no airfields or missile batteries are present.',
 'Circular airfields join the armored frontier. Tanks need twice the capture strength to seize them and must return afterward. The captured airfield starts producing its own helicopters.',
 'Ashland missile emplacements guard the passes. Each displayed missile counts as twelve defenders against a capture assault. Stockpiles start low; seize a battery and invest in Missile Systems.',
 'An aviation theater. Every base is a circular helicopter airfield. Invest in the aviation branch before deploying. No ground-unit bases or missile batteries are present.',
 'Three rival armies contest an urban theater of tank positions, circular airfields, and missile batteries. Read their raised flags, exploit rival battles, and avoid feeding tanks into airfields.',
 'A coastal theater containing the full range of bases. Supply relays, fortified positions, helicopter fields, tank posts and missile batteries all matter. Every rival fights every other army.'
];
CAMPAIGN_RULES.forEach((r,i)=>Object.assign(MISSIONS[i],{n:r.bases,biome:r.biome,brief:OPERATION_BRIEFS[i]}));

const DIFF={relaxed:{rate:.88,think:6.5,risk:1.22},balanced:{rate:1,think:5,risk:1.10},veteran:{rate:1.10,think:3.8,risk:1.02}};
const DEFAULT=()=>({version:7,credits:240,intel:6,tech:[],completed:[],bestWave:0,wins:0,equipped:{tank:'abrams',heli:'huey',missile:'trident'},settings:{movementVolume:1,difficulty:'balanced',quality:'high',sound:true,volume:.35,wrecks:true,ambience:true},command:defaultCommand(),battle:null});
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
  if(!p||![1,2,3,4,5,6,7].includes(p.version)||!Array.isArray(p.tech)||!Array.isArray(p.completed))throw Error('This is not an Iron Front save.');
  for(const k of ['credits','intel','bestWave','wins'])if(!Number.isFinite(p[k])||p[k]<0||p[k]>1e12)throw Error('Invalid campaign values.');
  p.command=normalizedCommand(p.command);const old=p.version===1;p.tech=[...new Set(p.tech.filter(id=>TECH.some(t=>t.id===id)))];p.completed=[...new Set(p.completed.filter(i=>Number.isInteger(i)&&i>=0&&i<MISSIONS.length))];
  p.settings={...DEFAULT().settings,...p.settings};if(!Object.hasOwn(DIFF,p.settings.difficulty))p.settings.difficulty='balanced';if(!['high','balanced','low'].includes(p.settings.quality))p.settings.quality='high';p.settings.volume=clamp(Number.isFinite(p.settings.volume)?p.settings.volume:.35,0,1);p.settings.sound=!!p.settings.sound;p.settings.wrecks=p.settings.wrecks!==false;p.settings.ambience=p.settings.ambience!==false;p.settings.movementVolume=clamp(Number.isFinite(p.settings.movementVolume)?p.settings.movementVolume:1,.5,1.5);
  p.equipped=p.equipped||{tank:p.tech.includes('m1a3')?'vanguard':p.tech.includes('m1a2')?'sep':'abrams',heli:p.tech.includes('comanche')?'comanche':p.tech.includes('apache')?'apache':'huey'};
  for(const kind of ['tank','heli']){const v=VEHICLES[p.equipped[kind]];if(!v||v.kind!==kind||(v.unlock&&!p.tech.includes(v.unlock)))p.equipped[kind]=kind==='tank'?'abrams':'huey'}
  p.equipped.missile=p.equipped.missile||'trident';const missile=MISSILE_MODELS[p.equipped.missile];if(!missile||(missile.unlock&&!p.tech.includes(missile.unlock)))p.equipped.missile='trident';
  delete p.settings.mapSize;delete p.settings.rivals;
  if(p.battle){const b=p.battle;if(b.balanceVersion!==undefined&&b.balanceVersion!==12)throw Error('Invalid battle balance version.');if(b.nation!==undefined&&!Object.hasOwn(NATIONS,b.nation))throw Error('Invalid command nation.');if(b.commandNations&&(typeof b.commandNations!=='object'||Array.isArray(b.commandNations)||Object.entries(b.commandNations).some(([owner,id])=>!['1','2','3','4'].includes(owner)||!Object.hasOwn(NATIONS,id))))throw Error('Invalid national commands.');const bounds=b.world||{w:1600,h:950};if(!Number.isInteger(bounds.w)||!Number.isInteger(bounds.h)||bounds.w<1200||bounds.w>3200||bounds.h<900||bounds.h>2000)throw Error('Invalid theater size.');
    if(!Array.isArray(b.nodes)||b.nodes.length<2||b.nodes.length>64||!Array.isArray(b.groups)||b.groups.length>800||!['campaign','survival'].includes(b.mode)||!Object.hasOwn(DIFF,b.difficulty)||!BIOMES.includes(b.biome)||!Number.isInteger(b.mission)||b.mission<0||b.mission>5)throw Error('Invalid battle.');
    for(const key of ['time','supply','wave','nextWave','aiClock','seed','coolStrike','coolReinforce','captures','kills','nextId'])if(!Number.isFinite(b[key])||b[key]<0||b[key]>1e12)throw Error('Invalid battle values.');
    const coordinates=new Set();for(let i=0;i<b.nodes.length;i++){const n=b.nodes[i],xy=n.x+','+n.y;if(n.id!==i||!Object.hasOwn(TYPES,n.type)||![0,1,2,3,4].includes(n.owner)||!Number.isFinite(n.x)||!Number.isFinite(n.y)||n.x<0||n.x>bounds.w||n.y<0||n.y>bounds.h||coordinates.has(xy)||!Number.isFinite(n.units)||n.units<0||n.units>1e7||![0,1,2,3,4,5,6].includes(n.level))throw Error('Invalid strongpoint.');coordinates.add(xy);if(n.appearance!==undefined&&(!Number.isInteger(n.appearance)||n.appearance<0||n.appearance>2))throw Error('Invalid base architecture.');if(n.counterModel&&(!Object.hasOwn(DEFENSE_MODELS,n.counterModel)||DEFENSE_MODELS[n.counterModel].level!==n.counterLevel))throw Error('Invalid missile-defense model.');if(n.counterLevel!==undefined&&![0,1,2,3].includes(n.counterLevel))throw Error('Invalid missile defense.');if(n.missileModel&&!MISSILE_MODELS[n.missileModel])throw Error('Invalid missile loadout.');n.name=String(n.name).slice(0,40);if(n.gun&&(!Object.hasOwn(GUNS,n.gun)||!Number.isInteger(n.gunLevel)||n.gunLevel<1||n.gunLevel>3))throw Error('Invalid gun mount.');if(n.vehicle&&!Object.hasOwn(VEHICLES,n.vehicle))throw Error('Invalid base loadout.');for(const key of ['gunAngle','gunCooldown','disabledUntil','missileReadyAt','missileNextFire','counterCooldown','counterAngle','parkHeading'])if(n[key]!==undefined&&!Number.isFinite(n[key]))throw Error('Invalid gun state.')}
    const ids=new Set();for(const g of b.groups){
      if(!Number.isInteger(g.id)||ids.has(g.id)||![1,2,3,4].includes(g.owner)||!['tank','heli'].includes(g.kind)||!Number.isFinite(g.n)||g.n<=0||g.n>1e7||!Number.isFinite(g.p)||g.p<0||g.p>1||!Number.isFinite(g.power)||g.power<=0||!Number.isFinite(g.speed)||g.speed<=0||!Number.isInteger(g.target)||!b.nodes[g.target]||!Array.isArray(g.path)||g.path.length<2||g.path.length>2048||g.path.some(pt=>!Number.isFinite(pt.x)||!Number.isFinite(pt.y))||!Number.isFinite(g.length)||g.length<=0)throw Error('Invalid convoy.');ids.add(g.id);
      if(g.waiting!==undefined&&typeof g.waiting!=='boolean')throw Error('Invalid holding state.');if(g.parkingTime!==undefined&&(!Number.isFinite(g.parkingTime)||g.parkingTime<0||g.parkingTime>10))throw Error('Invalid docking state.');
      for(const k of ['currentSpeed','bank'])if(g[k]!==undefined&&!Number.isFinite(g[k]))throw Error('Invalid motion state.');
      if(g.originId!==undefined&&(!Number.isInteger(g.originId)||!b.nodes[g.originId]))throw Error('Invalid return origin.');
      if(g.stats){if(!VEHICLES[g.vehicle]||VEHICLES[g.vehicle].kind!==g.kind)throw Error('Invalid vehicle.');for(const key of ['armor','damage','speed','range','reload','turn','capture','muzzle'])if(!Number.isFinite(g.stats[key])||g.stats[key]<=0||g.stats[key]>1000)throw Error('Invalid vehicle statistics.');if(!Number.isInteger(g.stats.burst)||g.stats.burst<1||g.stats.burst>8)throw Error('Invalid weapon burst.')}
    }
    if(b.shots!==undefined){if(!Array.isArray(b.shots)||b.shots.length>2400)throw Error('Invalid projectiles.');const shotIds=new Set();for(const s of b.shots){if(!Number.isInteger(s.id)||shotIds.has(s.id)||![0,1,2,3,4].includes(s.owner)||!['group','base'].includes(s.targetType)||!Number.isInteger(s.targetId)||!Number.isFinite(s.damage)||s.damage<0||s.damage>1e9||!Number.isFinite(s.duration)||s.duration<=0||s.duration>5)throw Error('Invalid projectile.');for(const k of ['x','y','tx','ty','t'])if(!Number.isFinite(s[k])||Math.abs(s[k])>1e7)throw Error('Invalid projectile coordinates.');shotIds.add(s.id)}}
    if(b.factions!==undefined&&(!Array.isArray(b.factions)||b.factions.length>4||b.factions.some(i=>![1,2,3,4].includes(i))))throw Error('Invalid factions.');
    if(b.states!==undefined){if(!b.states||typeof b.states!=='object'||Array.isArray(b.states))throw Error('Invalid faction state.');for(const [id,state] of Object.entries(b.states)){if(!['1','2','3','4'].includes(id)||!state||typeof state!=='object')throw Error('Invalid faction.');for(const key of ['supply','aiClock','lastBuild','lastScout'])if(state[key]!==undefined&&(!Number.isFinite(state[key])||Math.abs(state[key])>1e12))throw Error('Invalid faction economy.');if(state.intel){if(typeof state.intel!=='object'||Array.isArray(state.intel))throw Error('Invalid reconnaissance.');for(const [key,intel] of Object.entries(state.intel)){if(!/^\d+$/.test(key)||!b.nodes[Number(key)]||!intel||![0,1,2,3,4].includes(intel.owner))throw Error('Invalid reconnaissance target.');for(const k of ['until','lastCount','lastSeen'])if(!Number.isFinite(intel[k])||intel[k]<0||intel[k]>1e12)throw Error('Invalid reconnaissance values.')}}}}
    if(b.missiles!==undefined){if(!Array.isArray(b.missiles)||b.missiles.length>128)throw Error('Invalid tactical missiles.');const ids=new Set();for(const m of b.missiles){if(!Number.isInteger(m.id)||ids.has(m.id)||![1,2,3,4].includes(m.owner)||!b.nodes[m.source]||b.nodes[m.source].type!=='missile'||!Number.isFinite(m.duration)||m.duration<=0||m.duration>5||!Number.isFinite(m.t)||m.t< -6||m.t>m.duration||!Number.isFinite(m.damage)||m.damage<0||m.damage>1000||!Number.isFinite(m.radius)||m.radius<=0||m.radius>500)throw Error('Invalid tactical missile.');if(m.model&&!MISSILE_MODELS[m.model]||m.hp!==undefined&&(!Number.isFinite(m.hp)||m.hp<=0||m.hp>100)||m.penetration!==undefined&&(!Number.isFinite(m.penetration)||m.penetration<0||m.penetration>.8))throw Error('Invalid missile model.');for(const k of ['x','tx'])if(!Number.isFinite(m[k])||m[k]<0||m[k]>bounds.w)throw Error('Invalid missile coordinates.');for(const k of ['y','ty'])if(!Number.isFinite(m[k])||m[k]<-30||m[k]>bounds.h)throw Error('Invalid missile coordinates.');if(m.launchVersion!==undefined){if(m.launchVersion!==1||![m.portRx,m.portRy].every(v=>Number.isFinite(v)&&v>0&&v<30))throw Error('Invalid silo launch projection.')}ids.add(m.id)}}
    if(b.interceptors!==undefined){if(!Array.isArray(b.interceptors)||b.interceptors.length>256)throw Error('Invalid interceptors.');const seen=new Set();for(const i of b.interceptors){if(!Number.isInteger(i.id)||seen.has(i.id)||![1,2,3,4].includes(i.owner)||!b.nodes[i.source]||!Number.isInteger(i.target)||!['ciws','sam','laser'].includes(i.style))throw Error('Invalid interceptor.');seen.add(i.id);for(const k of ['x','y','tx','ty','t','life','speed','damage'])if(!Number.isFinite(i[k])||Math.abs(i[k])>1e6)throw Error('Invalid interception state.');if(i.t<0||i.life<=0||i.speed<0||i.damage<0)throw Error('Invalid interception values.')}}
    if(b.decals!==undefined){if(!Array.isArray(b.decals)||b.decals.length>240)throw Error('Invalid battle scars.');for(const d of b.decals)if(!Number.isInteger(d.id)||!['burn','wreck','crater'].includes(d.kind)||!Number.isFinite(d.x)||d.x<0||d.x>bounds.w||!Number.isFinite(d.y)||d.y<0||d.y>bounds.h||!Number.isFinite(d.size)||d.size<1||d.size>80||!Number.isFinite(d.seed)||d.seed<0||d.seed>10000||d.intensity!==undefined&&(!Number.isFinite(d.intensity)||d.intensity<0||d.intensity>1))throw Error('Invalid battle scar.');}
    if(b.result||b.settled)p.battle=null;else prepareBattle(b,p);
  }
  p.tutorialCompleted=p.tutorialCompleted===true;p.version=7;return p;
}

try{const raw=localStorage.getItem(KEY);if(raw)profile=validProfile(JSON.parse(raw))}catch(e){setTimeout(()=>toast('A previous save could not be read. Import a backup in Settings.'),700)}
function updateWallet(){$('credits').textContent=Math.floor(profile.credits).toLocaleString();$('intel').textContent=Math.floor(profile.intel);$('soundBtn').classList.toggle('on',profile.settings.sound);$('soundBtn').title=profile.settings.sound?'Mute sound':'Enable sound';$('continueBtn').classList.toggle('hidden',!profile.battle);updateSoundButton();updateHomeBrief()}
function riverX(y,seed){return WORLD.w*.503+Math.sin(y/195+seed*.01)*60+Math.sin(y/91)*20}
function biomeColors(b){return b==='green'?{base:[112,124,77],light:[159,160,100],rock:[116,117,91],water:'#476a69',road:'#b2a17b',tree:'#4a6039'}:b==='snow'?{base:[180,190,183],light:[224,228,211],rock:[125,139,135],water:'#4f797e',road:'#afb1a4',tree:'#566f59'}:{base:[174,157,115],light:[201,181,128],rock:[138,133,106],water:'#4c7270',road:'#cbb889',tree:'#737d49'}}
function hash(x,y,seed){let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,144269);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295}
function noise(x,y,seed){let xi=Math.floor(x),yi=Math.floor(y),u=x-xi,v=y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);let a=hash(xi,yi,seed),b=hash(xi+1,yi,seed),c=hash(xi,yi+1,seed),d=hash(xi+1,yi+1,seed);return(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v}
function fbm(x,y,seed){return noise(x,y,seed)*.55+noise(x*2.1,y*2.1,seed+1)*.26+noise(x*4.3,y*4.3,seed+2)*.13+noise(x*8.7,y*8.7,seed+3)*.06}
function poly(c,pts,fill,stroke){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function pathLine(c,pts,color,width,dash){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash||[]);c.lineCap='round';c.lineJoin='round';c.stroke();c.setLineDash([])}
                                                                                           
const ARRIVAL_VISUALS=[];
function convoyVisualSpacing(g){const q=clamp((1-g.p)*g.length/210,0,1),ease=q*q*(3-2*q);return(g.kind==='heli'?97:78)*(.18+.82*ease)}
function beginArrivalVisual(g,n,count=g.n){if(count<=.001)return;const angle=Number.isFinite(g.hullAngle)?g.hullAngle:onPath(g,1).angle,turn=((g.id+n.id)%2?1:-1)*Math.PI/2,v={baseId:n.id,owner:g.owner,kind:g.kind,vehicle:g.vehicle,count,t:0,life:g.kind==='tank'?1.65:1.85,startP:clamp(g.p,0,1),spacing:convoyVisualSpacing(g),angle,parkAngle:angle+turn,turret:g.turretAngle??angle,x:n.x,y:n.y,path:g.path,length:g.length};n.parkHeading=v.parkAngle;ARRIVAL_VISUALS.push(v);if(ARRIVAL_VISUALS.length>48)ARRIVAL_VISUALS.splice(0,ARRIVAL_VISUALS.length-48)}
function arrivalPose(v,index=0){const p=clamp((v.t-index*.10)/v.life,0,1),ease=p*p*(3-2*p),turn=clamp((p-.06)/.66,0,1),rotation=turn*turn*(3-2*turn),fade=clamp((p-.56)/.44,0,1),approach=clamp(p/.42,0,1),start=Math.max(0,(v.startP??1)-index*(v.spacing??(v.kind==='heli'?97:78)*.18)/v.length),q=onPath(v,start+(1-start)*approach*approach*(3-2*approach));return{x:q.x+(9-index*12)*ease,y:q.y+(28+index*7)*ease,angle:v.angle+(v.parkAngle-v.angle)*rotation,turret:v.turret+(v.parkAngle-v.turret)*rotation,alpha:p>=1?0:1-fade*fade,scale:1-(v.kind==='heli'?ease*.19:0),rotor:v.t*(1-p*.22)}}
function tickArrivalVisuals(dt){for(const v of ARRIVAL_VISUALS)v.t+=dt;for(let i=ARRIVAL_VISUALS.length-1;i>=0;i--)if(ARRIVAL_VISUALS[i].t>ARRIVAL_VISUALS[i].life+.35)ARRIVAL_VISUALS.splice(i,1)}
function drawArrivalVisual(v,time){const model=VEHICLES[v.vehicle];if(!model)return;const count=Math.min(4,Math.max(1,Math.ceil(v.count/(v.kind==='tank'?4:3))));for(let i=count-1;i>=0;i--){const p=arrivalPose(v,i);if(p.alpha<=0)continue;ctx.save();ctx.globalAlpha=p.alpha;if(v.kind==='tank')drawTankModel(ctx,p.x,p.y,p.angle,p.turret,v.owner,1,model);else{drawAircraftModel(ctx,p.x,p.y,p.angle,v.owner,p.scale,time+p.rotor,model,true);drawAircraftModel(ctx,p.x,p.y-28*Math.max(0,1-v.t/v.life),p.angle,v.owner,p.scale,time+p.rotor,model)}ctx.restore()}}
function baseArrivalOpacity(n){for(let i=ARRIVAL_VISUALS.length-1;i>=0;i--){const v=ARRIVAL_VISUALS[i];if(v.baseId===n.id&&v.kind===(n.type==='air'?'heli':'tank')&&v.owner===n.owner)return 1-arrivalPose(v).alpha}return 1}

const WRECK_VISUALS=[];const WRECK_CACHE=new Map();let wreckPixels=0;
function beginWreck(g){if(profile.settings.wrecks===false)return;const p=onPath(g,g.p);WRECK_VISUALS.push({x:p.x,y:p.y,angle:g.hullAngle||p.angle,turret:g.turretAngle||p.angle,vehicle:g.vehicle,kind:g.kind,owner:g.owner,t:0,life:3,seed:g.id});if(WRECK_VISUALS.length>32)WRECK_VISUALS.splice(0,WRECK_VISUALS.length-32)}
function wreckPose(v){const q=clamp(v.t/v.life,0,1),fade=clamp((q-.36)/.64,0,1);return{alpha:1-fade*fade,settle:v.kind==='heli'?Math.min(1,q/.32):1,angle:v.angle+(v.kind==='heli'?.24:.08)*Math.min(1,q/.30)}}
function tickWrecks(dt){if(profile.settings.wrecks===false){WRECK_VISUALS.length=0;return}for(const v of WRECK_VISUALS)v.t+=dt;for(let i=WRECK_VISUALS.length-1;i>=0;i--)if(WRECK_VISUALS[i].t>=WRECK_VISUALS[i].life)WRECK_VISUALS.splice(i,1)}
function wreckImage(v){const dpr=profile.settings.quality==='high'?Math.min(2,window.devicePixelRatio||1):1,size=Math.ceil(clamp(160*(transform?.s||1)*dpr,128,1024)/32)*32,key=v.vehicle+':'+v.owner+':'+facing(v.angle)+':'+facing(v.turret)+':'+size;let im=WRECK_CACHE.get(key);if(im)return im;im=document.createElement('canvas');im.width=im.height=size;const c=im.getContext('2d');c.scale(size/160,size/160);if(v.kind==='tank')drawTankModel(c,80,80,v.angle,v.turret,v.owner,1,VEHICLES[v.vehicle]);else drawAircraftModel(c,80,80,v.angle,v.owner,1,0,VEHICLES[v.vehicle],false,true);c.globalCompositeOperation='source-atop';c.fillStyle='#171c18cc';c.fillRect(0,0,160,160);WRECK_CACHE.set(key,im);wreckPixels+=size*size;while(wreckPixels>8*1024*1024&&WRECK_CACHE.size>1){const k=WRECK_CACHE.keys().next().value,old=WRECK_CACHE.get(k);wreckPixels-=old.width*old.height;WRECK_CACHE.delete(k)}return im}
function drawWreck(v,time){const p=wreckPose(v);ctx.save();ctx.globalAlpha=p.alpha;const y=v.y-(v.kind==='heli'?28*(1-p.settle):0);ctx.save();ctx.translate(v.x,y);ctx.rotate(p.angle-v.angle);ctx.drawImage(wreckImage(v),-80,-80,160,160);ctx.restore();for(let j=0;j<6;j++){const a=v.seed*.73+j*2.31,r=7+Math.min(1,v.t/.35)*20;ctx.save();ctx.translate(v.x+Math.cos(a)*r,y+Math.sin(a)*r*.6);ctx.rotate(a);poly(ctx,[[-4,-2],[5,-1],[2,3],[-3,2]],j%2?'#30372f':'#1d2621');ctx.restore()}if(ART.fire&&v.t<2.5){ctx.globalCompositeOperation='screen';for(let j=0;j<2;j++){const flicker=.84+Math.sin(time*31+j*2.1+v.seed)*.16,z=(24+j*9)*flicker;ctx.globalAlpha=p.alpha*(1-v.t/3)*.80;ctx.drawImage(ART.fire,v.x+(j?13:-9)-z/2,y-9-z*.6,z,z)}}ctx.globalCompositeOperation='source-over';if(ART.smoke?.length)for(let j=0;j<2;j++){const z=24+v.t*29;ctx.globalAlpha=p.alpha*.35;ctx.drawImage(ART.smoke[(v.seed+j)%6],v.x-12+j*16-z/2,y-v.t*25-j*10-z/2,z,z)}ctx.restore()}
function toggleWrecks(){profile.settings.wrecks=profile.settings.wrecks===false;if(!profile.settings.wrecks)WRECK_VISUALS.length=0;save();showSettings()}
function sceneLayer(item){return item.type==='base'?0:item.type==='wreck'?2:1}

const ART={ready:false,shadows:new Map(),loading:new Map(),touched:new Map(),textureBytes:0,frameUse:new Set(),blends:new Map(),blendPixels:0,tintPixels:0,mipPixels:0};
function baseArtKey(type,owner,level,appearance=0){return 'base-'+type+'-'+appearance+'-'+level}
function artCell(key,index){if(key==='counter-systems'&&index>=24)return{key:'counter-advanced',index:index-24};if(['hulls','turrets','airframes','guns'].includes(key))return{key:key+'-'+Math.floor(index/16),index:index%16};if(key==='ground-sites')return{key:baseArtKey(['hq','armor','relay','fort'][Math.floor(index%24/6)],Math.floor(index/24),index%6),index:0};if(key==='air-sites'||key==='missile-forts')return{key:baseArtKey(key==='air-sites'?'air':'missile',Math.floor(index/6),index%6),index:0};return{key,index}}
function requestAtlas(key){return requestRetinaAtlas(key)}
function vehicleArtKeys(id){const v=VEHICLES[id];return v?(v.kind==='tank'?['hulls-'+v.art,'turrets-'+v.art]:['airframes-'+v.art]):[]}
function ensureVehicleArt(id){return Promise.all(vehicleArtKeys(id).map(key=>requestRetinaAtlas(key,1)))}
function battleArtKeys(b){const keys=new Set(['props','missile-models','counter-systems','mounts-0','mounts-1']);for(const n of b.nodes){if(n.type==='entry')continue;if(defenseModel(n)?.art>=3)keys.add('counter-advanced');for(const level of [n.level])keys.add(baseArtKey(n.type,n.owner,level,baseAppearance(n,b)));if(n.owner===1&&n.level<6)keys.add(baseArtKey(n.type,1,n.level+1,baseAppearance(n,b)));keys.add('front-'+baseArtKey(n.type,n.owner,n.level,baseAppearance(n,b)));if(n.owner===1&&n.level<6)keys.add('front-'+baseArtKey(n.type,1,n.level+1,baseAppearance(n,b)));if(fieldBase(n))for(const k of vehicleArtKeys(baseVehicle(n,b)))keys.add(k);if(n.gun)keys.add('guns-'+(GUNS[n.gun].art*3+(n.gunLevel||1)-1))}for(const g of b.groups)for(const k of vehicleArtKeys(g.vehicle))keys.add(k);return [...keys]}
function ensureBattleArt(b){return Promise.all(battleArtKeys(b).map(requestAtlas)).then(()=>{warmBaseMaterials(b);return true})}
function ensureAllArt(){return Promise.all(Object.keys(ART_PACK).map(requestAtlas))}
function preloadArt(){return Promise.all([...new Set(['props','missile-models','counter-systems','guns-0','guns-3',...battleArtKeys({nodes:mapNodes,groups:[],mission:0}),...vehicleArtKeys(profile.equipped.tank),...vehicleArtKeys(profile.equipped.heli)])].map(requestAtlas)).then(async()=>{await Promise.all([...vehicleArtKeys(profile.equipped.tank),...vehicleArtKeys(profile.equipped.heli),'missile-models'].map(key=>requestRetinaAtlas(key,1)));ART.ready=true;makeCombatArt();return true})}
function trimArt(){if(ART.textureBytes<=384*1024*1024)return;const pins=new Set(['props',...ART.frameUse,...(!home&&battle?battleArtKeys(battle):[])]);if(ART.textureBytes>384*1024*1024)for(const [key] of ART.touched){if(pins.has(key)||!ART[key])continue;ART.textureBytes-=ART[key].width*ART[key].height*4;ART[key].close?.();delete ART[key];ART.touched.delete(key);if(ART.textureBytes<=384*1024*1024)break}}
function boundedSurfaceCache(name,key,value,budget){if(!ART[name])ART[name]=new Map();const cache=ART[name],counter=name==='tints'?'tintPixels':'mipPixels';cache.set(key,value);ART[counter]+=value.width*value.height;while(ART[counter]>budget&&cache.size>1){const old=cache.keys().next().value,im=cache.get(old);ART[counter]-=im.width*im.height;cache.delete(old)}}
function sprite(c,key,index,x,y,w,h=w,owner=0){
 const resolved=artCell(key,index);key=resolved.key;index=resolved.index;ART.frameUse.add(key);let im=ART[key],m=ART_META[key];if(!m||index<0||index>=m.count)return;
 const tr=c.getTransform(),pixels=Math.max(w*Math.hypot(tr.a,tr.b),h*Math.hypot(tr.c,tr.d)),wanted=rasterFactor(m,pixels),state=RASTER_STATE.get(key);
 if(!im){requestRetinaAtlas(key,wanted).catch(()=>{});return}if(state&&state.factor>wanted*1.01)requestRetinaAtlas(key,wanted).catch(()=>{});
 ART.touched.delete(key);ART.touched.set(key,performance.now());const f=m.frames[index],ratioX=im.width/m.width,ratioY=im.height/m.height,dx=x-w/2+f.ox/m.cell*w,dy=y-h/2+f.oy/m.cell*h,dw=f.w/m.cell*w,dh=f.h/m.cell*h;let sx=f.x*ratioX,sy=f.y*ratioY,sw=f.w*ratioX,sh=f.h*ratioY,lod=1/ratioX;
 const baseFinish=key.startsWith('base-')||key.startsWith('front-base-')||key.startsWith('mounts-');
 if(baseFinish||m.teamTint&&(owner!==1||armyTint(1)!=='#91c9f5')||owner>2){
  const code=key+':'+index+':'+(state?.revision||0)+':'+owner+':'+armyTint(owner);let tint=ART.tints?.get(code);
  if(tint){ART.tints.delete(code);ART.tints.set(code,tint)}
  if(!tint){tint=document.createElement('canvas');tint.width=Math.ceil(sw);tint.height=Math.ceil(sh);const t=tint.getContext('2d');t.imageSmoothingQuality='high';t.drawImage(im,sx,sy,sw,sh,0,0,tint.width,tint.height);
   if(baseFinish)paintBaseFinish(t,im,sx,sy,tint.width,tint.height,owner,f,m.cell,lod);
   else{t.globalCompositeOperation=owner===0?'saturation':'hue';t.fillStyle=owner===0?'#888888':armyTint(owner);t.fillRect(0,0,tint.width,tint.height);if(owner===1){const rgb=[1,3,5].map(i=>parseInt(armyTint(1).slice(i,i+2),16));if(Math.max(...rgb)-Math.min(...rgb)<18){t.globalCompositeOperation='saturation';t.fillStyle='#808080';t.fillRect(0,0,tint.width,tint.height);t.globalCompositeOperation=rgb[0]<110?'multiply':'screen';t.globalAlpha=rgb[0]<110?.35:.12;t.fillStyle=armyTint(1);t.fillRect(0,0,tint.width,tint.height)}}t.globalAlpha=1;t.globalCompositeOperation='destination-in';t.drawImage(im,sx,sy,sw,sh,0,0,tint.width,tint.height)}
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
  if(shadow){c.save();c.translate(x+13*scale,y+19*scale);c.scale(1,.48);shadowSprite(c,'airframes',base+facing(a),0,0,w,.19);c.restore();return}
  orientedSprite(c,'airframes',base,a,x,y,w,0,owner);const opacity=c.globalAlpha;
 for(const rotor of nativeRotors(v)){const p=projectedRotor(v,rotor,a,scale);c.save();c.translate(x+p.x,y+p.y);c.scale(1,Math.sqrt(.75));
  for(let j=0;j<rotor.blades;j++){const angle=(parked?.32:time*(rotor.reverse?-43:43))+j*Math.PI*2/rotor.blades;for(let ghost=parked?0:2;ghost>=0;ghost--){c.save();c.rotate(angle-ghost*.16);c.globalAlpha=opacity*(ghost?.065:.67);poly(c,[[2,-.55],[p.r*.82,-1.4],[p.r,-.65],[p.r,.65],[p.r*.72,1.1],[2,.55]],'#26372f');c.fillStyle='#c3b891';c.fillRect(p.r-3,-.65,1.5,1.3);c.restore()}}ellipse(c,0,0,2.2*scale,2.2*scale,'#879481');c.restore()}

}

function helicopter(c,x,y,a,owner,scale=1,time=0,model=0,shadow=false){drawAircraftModel(c,x,y,a,owner,scale,time,VEHICLES[['huey','cobra','apache','comanche'][model]||'huey'],shadow)}
function drawGunModel(c,kind,level,x,y,a,scale=1,recoil=0,owner=1){const base=(GUNS[kind].art*3+clamp(level,1,3)-1)*16,w=112*scale;orientedSprite(c,'guns',base,a,x-Math.cos(a)*recoil,y-Math.sin(a)*recoil,w,-3.2*scale,owner)}
function muzzleFlash(c,x,y,a,style,amount=1){
  c.save();c.translate(x,y);c.rotate(a);const big=['burst','heavy','plasma'].includes(style),length=(big?20:style==='tracer'||style==='precision'||style==='sabot'?8:14)*amount;c.globalCompositeOperation='screen';poly(c,[[0,-2],[length*.6,-length*.28],[length*.42,0],[length,length*.12],[length*.3,length*.2]],['rail','lance','pulse'].includes(style)?'#d9fff4':big?'#ffe7a0':'#fff0c0');ellipse(c,2,0,3.4*amount,2.5*amount,'#fff8d7');c.restore();
}
function drawBaseLabel(n){const badge=baseBadgeColors(n.owner),count=baseCountText(n),font=Math.max(29,14/(transform?.s||1));ctx.save();ctx.font='700 '+font+'px UIDisplay,Arial';ctx.textAlign='center';ctx.textBaseline='middle';const width=Math.max(font*1.5,ctx.measureText(count).width+font*.75),height=font+9,meta=ART_META[baseArtKey(n.type,n.owner,n.level,baseAppearance(n))],size=n.type==='missile'?285:270*(currentNodes().length>14?.94:1),top=n.y-size/2+(meta?.frames?.[0]?.oy||0)/(meta?.cell||2048)*size,y=Math.min(n.y-80,top-18);ctx.fillStyle=badge.fill;ctx.strokeStyle=badge.stroke;ctx.lineWidth=1/(transform?.s||1);ctx.beginPath();ctx.roundRect(n.x-width/2,y-height/2,width,height,5);ctx.fill();ctx.stroke();ctx.fillStyle=badge.ink;ctx.fillText(count,n.x,y+1);if(n.level){ctx.fillStyle='#d6bd85';for(let i=0;i<n.level;i++)ctx.fillRect(n.x-n.level*4+i*8,y+height/2+5,5,3)}ctx.restore()}
function parkedTankPose(n){const scale=currentNodes().length>14?.94:1;return{x:n.x,y:n.y+(1.9*Math.sqrt(3)/2-.12*.5)*270/17.5*scale,scale:.58*scale,angle:-Math.PI/2}}
function drawBase(n,time){
  if(n.type==='missile'){const active=!home&&selected.includes(n.id);const key=baseArtKey(n.type,n.owner,n.level,baseAppearance(n));sprite(ctx,key,0,n.x,n.y,285,285,n.owner);drawSiloLaunchWells(n);sprite(ctx,'front-'+key,0,n.x,n.y,285,285,n.owner);drawFoundationEdge(n,1);drawFlag(n,time);drawBaseGun(n);drawBaseCounter(n);ctx.save();if(active){ctx.strokeStyle='#efc47c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(n.x,n.y-103);ctx.lineTo(n.x+100,n.y+65);ctx.lineTo(n.x-100,n.y+65);ctx.closePath();ctx.stroke()}ctx.restore();return}
  const active=!home&&selected.includes(n.id),lit=!home&&hover===n.id,scale=currentNodes().length>14?.94:1,key=baseArtKey(n.type,n.owner,n.level,baseAppearance(n)),index=0;
  if(active||lit){ctx.save();ctx.strokeStyle=active?'#efc47c':'#ebe4c4ac';ctx.lineWidth=active?2.5:1.3;if(n.type==='air'){ctx.beginPath();ctx.ellipse(n.x,n.y+2,(96+n.level*3)*scale,(96+n.level*3)*scale*.80,0,0,Math.PI*2)}else hexPath(ctx,n.x,n.y+2,(96+n.level*3)*scale,.76);ctx.stroke();if(active){ctx.globalAlpha=.09;ctx.fillStyle='#f4c47b';ctx.fill()}ctx.restore()}
  sprite(ctx,key,index,n.x,n.y,270*scale,270*scale,n.owner);drawFlag(n,time);
  if((n.type==='armor'||n.type==='hq')&&n.units>=1){const id=baseVehicle(n),park=parkedTankPose(n);ctx.save();ctx.globalAlpha=baseArrivalOpacity(n);drawTankModel(ctx,park.x,park.y,park.angle,park.angle,n.owner,park.scale,VEHICLES[id]);ctx.restore()}

  sprite(ctx,'front-'+key,0,n.x,n.y,270*scale,270*scale,n.owner);drawFoundationEdge(n,scale);
  drawBaseGun(n);drawBaseCounter(n);
  
  if(active||lit){const text=n.name+' / '+TYPES[n.type].short+(n.gun?' / '+GUNS[n.gun].name.toUpperCase():'');ctx.font='700 10px UIBody,Arial';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#13252e';ctx.strokeText(text,n.x,n.y+94);ctx.fillStyle='#f0e7cf';ctx.fillText(text,n.x,n.y+94)}
}
function drawBaseGun(n){if(n.gun){drawBaseSupport(n,1);const p=gunPosition(n);ctx.save();if(n.disabledUntil>(battle?.time||0))ctx.globalAlpha=.48;drawGunModel(ctx,n.gun,n.gunLevel,p.x,p.y,n.gunAngle||0,.9,n.recoil||0,n.owner);ctx.restore();if(n.flash>0)muzzleFlash(ctx,p.x+Math.cos(n.gunAngle)*24-Math.sin(n.gunAngle)*(n.flashOffset||0),p.y+Math.sin(n.gunAngle)*24+Math.cos(n.gunAngle)*(n.flashOffset||0)-6,n.gunAngle,GUNS[n.gun].style);if(n.disabledUntil>(battle?.time||0)){ctx.textAlign='center';ctx.font='700 10px UIBody,Arial';ctx.fillStyle='#ffd08b';ctx.fillText('SUPPRESSED',n.x,n.y+70)}}}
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
 const dx=cache?(t.x-cache.x)*dpr:0,dy=cache?(t.y-cache.y)*dpr:0;
 if(!cache||cache.source!==terrain||cache.w!==w||cache.h!==h||cache.s!==t.s||Math.abs(dx)>pad-12||Math.abs(dy)>pad-12||cache.dpr!==dpr){
  const off=cache?.image||document.createElement('canvas');if(off.width!==w+pad*2||off.height!==h+pad*2){off.width=w+pad*2;off.height=h+pad*2}const c=off.getContext('2d',{alpha:false});c.setTransform(1,0,0,1,0,0);c.fillStyle='#a5936b';c.fillRect(0,0,off.width,off.height);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.setTransform(dpr*t.s,0,0,dpr*t.s,dpr*t.x+pad,dpr*t.y+pad);c.drawImage(terrain,-(terrain.padX||0),-(terrain.padY||0),terrain.width/(terrain.pixelRatio||1),terrain.height/(terrain.pixelRatio||1));
  cache=ART.background={source:terrain,w,h,s:t.s,x:t.x,y:t.y,dpr,image:off};
 }
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(cache.image,-pad+Math.round((t.x-cache.x+shakeX)*dpr),-pad+Math.round((t.y-cache.y)*dpr));ctx.restore();
}

function draw(dt,time){
  updateInterfaceMotion(dt);tickWrecks((paused||modalOpen)&&!battle?.result?0:dt);tickArrivalVisuals((paused||modalOpen)&&!battle?.result?0:dt);ART.frameUse.clear();const rect=canvas.getBoundingClientRect(),DPR=clamp(window.devicePixelRatio||1,1,profile.settings.quality==='high'?2:profile.settings.quality==='balanced'?1.5:1),w=Math.round(rect.width*DPR),h=Math.round(rect.height*DPR);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#a5936b';ctx.fillRect(0,0,rect.width,rect.height);const view=battlefieldRect(),s=Math.min(view.width/WORLD.w,view.height/WORLD.h)*(home?1:camera.zoom);if(!home)clampCamera(view,s);transform={x:(view.width-WORLD.w*s)/2+(home?0:camera.panX),y:(view.height-WORLD.h*s)/2+(home?0:camera.panY),s};
  const shakeX=strikeShake>0?(Math.random()-.5)*strikeShake:0;drawTerrainBackground(DPR,shakeX);ctx.save();ctx.translate(transform.x+shakeX,transform.y);ctx.scale(s,s);strikeShake=Math.max(0,strikeShake-dt*20);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';const nodes=currentNodes(),groups=battle&&!home?battle.groups:[];if(!home)drawScars();
  for(const t of trails){t.t+=dt;const p=t.t/t.life;if(dustSprite){ctx.globalAlpha=(1-p)*.19;const z=22+p*38;ctx.drawImage(dustSprite,t.x-z/2-p*6,t.y-z/2-p*5,z,z)}}ctx.globalAlpha=1;trails=trails.filter(t=>t.t<t.life);if(trails.length>260)trails.splice(0,trails.length-260);
  const inspected=!home&&nodes[hover!==null?hover:selected[0]];if(inspected?.gun){const p=gunPosition(inspected),r=gunStats(inspected).range;ctx.save();ctx.strokeStyle=inspected.owner===1?'#a7d9eb80':'#f3b29370';ctx.lineWidth=1.1;ctx.setLineDash([7,8]);ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.stroke();ctx.restore()}
  if(!home&&selected.length&&hover!==null&&nodes[hover]&&!selected.includes(hover)&&nodes[hover].type!=='entry'){
    const target=nodes[hover];for(const id of selected){const n=nodes[id];if(!n||n.owner!==1)continue;const path=n.type==='missile'?[n,target]:n.type==='air'?pathFor(n,target,'heli',battle.seed):tankOrder(n,target)?.path;if(!path)continue;pathLine(ctx,path,'#24342f88',5);pathLine(ctx,path,target.owner===1?'#a4d8ceca':'#ebc782e5',2.5,[12,8])}
  }
  const visible=(x,y,r=175)=>x*transform.s+transform.x>-r*transform.s&&x*transform.s+transform.x<rect.width+r*transform.s&&y*transform.s+transform.y>-r*transform.s&&y*transform.s+transform.y<rect.height+r*transform.s;const ground=nodes.filter(n=>visible(n.x,n.y)).map(n=>({type:'base',y:n.y,n})),air=[];
  for(const g of groups){const count=Math.min(profile.settings.quality==='low'?2:4,Math.max(1,Math.ceil(g.n/(g.kind==='heli'?3:4))));for(let i=count-1;i>=0;i--){const p=g.p-i*convoyVisualSpacing(g)/g.length;if(p<0)continue;const q=onPath(g,p);if(!visible(q.x,q.y))continue;const item={g,i,x:q.x,y:q.y,angle:q.angle,type:'tank'};if(g.kind==='heli')air.push(item);else ground.push(item)}}
  for(const v of ARRIVAL_VISUALS)if(visible(v.x,v.y))ground.push({type:'arrival',y:v.y+28,v});for(const v of WRECK_VISUALS)if(visible(v.x,v.y))ground.push({type:'wreck',y:v.y,v});ground.sort((a,b)=>sceneLayer(a)-sceneLayer(b)||a.y-b.y);for(const item of ground){if(item.type==='wreck'){drawWreck(item.v,time);continue}if(item.type==='arrival'){drawArrivalVisual(item.v,time);continue}if(item.type==='base'){drawBase(item.n,time);continue}const {g}=item,v=VEHICLES[g.vehicle],a=g.turretAngle||0;drawTankModel(ctx,item.x,item.y,item.i===0?g.hullAngle:item.angle,a,g.owner,1,v,g.recoil||0);if(item.i===0&&g.flash>0)muzzleFlash(ctx,item.x+Math.cos(a)*g.stats.muzzle-Math.sin(a)*(g.flashOffset||0),item.y+Math.sin(a)*g.stats.muzzle+Math.cos(a)*(g.flashOffset||0)-(g.vehicle==='lancer'?6:9),a,g.stats.style);if(profile.settings.quality!=='low'&&frame%6===0&&!paused&&!modalOpen)trails.push({x:item.x-Math.cos(item.angle)*27,y:item.y-Math.sin(item.angle)*27,t:0,life:1.6})}
  for(const item of air)drawAircraftModel(ctx,item.x,item.y,item.i===0?item.g.hullAngle:item.angle,item.g.owner,1,time,VEHICLES[item.g.vehicle],true);
  for(const item of air){const g=item.g,v=VEHICLES[g.vehicle],a=item.i===0?g.hullAngle:item.angle;ctx.save();ctx.translate(item.x,item.y-28+Math.sin(time*3+item.i)*1.1);ctx.rotate((g.bank||0)*.22);ctx.scale(1,1-Math.abs(g.bank||0)*.10);drawAircraftModel(ctx,0,0,a,g.owner,1,time+item.i,v);ctx.restore();if(item.i===0&&g.flash>0)muzzleFlash(ctx,item.x+Math.cos(g.turretAngle)*g.stats.muzzle-Math.sin(g.turretAngle)*(g.flashOffset||0),item.y-34+Math.sin(g.turretAngle)*g.stats.muzzle+Math.cos(g.turretAngle)*(g.flashOffset||0),g.turretAngle,v.style,.8)}
  for(const g of groups){const p=onPath(g,g.p),y=p.y-(g.kind==='heli'?91:59);ctx.save();ctx.textAlign='center';ctx.font='700 '+Math.max(21,12/transform.s)+'px UIDisplay,Arial';ctx.lineWidth=3.5;ctx.strokeStyle='#132630';ctx.strokeText(Math.ceil(g.n),p.x,y);ctx.fillStyle=TEAM[g.owner].ui;ctx.fillText(Math.ceil(g.n),p.x,y);ctx.fillStyle='#17303ad9';ctx.fillRect(p.x-17,y+5,34,3);ctx.fillStyle=TEAM[g.owner].ui;ctx.fillRect(p.x-17,y+5,34*clamp(g.n/(g.initialN||g.n),0,1),3);ctx.restore()}
  drawProjectiles();drawInterceptors();renderEffects(dt);for(const n of nodes)if(visible(n.x,n.y))drawBaseLabel(n);
  if(!home&&focusBase>=0&&nodes[focusBase]){const n=nodes[focusBase];ctx.strokeStyle='#f1cf94';ctx.lineWidth=1;hexPath(ctx,n.x,n.y,104);ctx.stroke()}
  if(!home&&hover!==null&&selected.length&&nodes[hover]&&!selected.includes(hover)){
    const n=nodes[hover];let count=0;for(const id of selected){const source=nodes[id];if(source?.owner===1&&(source.type==='air'||tankOrder(source,n)))count+=Math.floor(source.units*fraction)}const launcher=nodes[selected[0]],salvo=launcher?.type==='missile',rounds=salvo?Math.max(1,Math.floor(Math.floor(launcher.units)*fraction)):0;const firstStop=launcher&&launcher.type!=='air'&&launcher.type!=='missile'?tankOrder(launcher,n)?.targetId:null,via=firstStop!==null&&firstStop!==undefined&&firstStop!==n.id;const text=salvo?(Math.floor(launcher.units)?'FIRE / '+rounds+' MISSILES':'NO MISSILES READY'):count?`${via?'PARK AT '+nodes[firstStop].name:n.owner===1?'REINFORCE':'ATTACK'} / ${count} UNITS`:'NO CLEAR ROAD ROUTE';ctx.font='700 12px UIBody,Arial';const tw=ctx.measureText(text).width;ctx.fillStyle='#142933ee';ctx.fillRect(n.x-tw/2-12,n.y-132,tw+24,27);ctx.strokeStyle='#b2986a';ctx.lineWidth=1;ctx.strokeRect(n.x-tw/2-12,n.y-132,tw+24,27);ctx.fillStyle='#edcf98';ctx.textAlign='center';ctx.fillText(text,n.x,n.y-114);
  }
  const selectedSite=nodes[selected[0]];if(targeting||!home&&selectedSite?.type==='missile'){ctx.strokeStyle='#ebc185';ctx.lineWidth=2;ctx.beginPath();ctx.arc(pointer.worldX,pointer.worldY,targeting==='missile'||selectedSite?.type==='missile'?missileStats(1).radius:65,0,Math.PI*2);ctx.moveTo(pointer.worldX-80,pointer.worldY);ctx.lineTo(pointer.worldX+80,pointer.worldY);ctx.moveTo(pointer.worldX,pointer.worldY-80);ctx.lineTo(pointer.worldX,pointer.worldY+80);ctx.stroke()}
  ctx.restore();const edge=ctx.createLinearGradient(0,0,0,rect.height);edge.addColorStop(0,'#102d3b30');edge.addColorStop(.16,'#102d3b00');edge.addColorStop(.86,'#102d3b00');edge.addColorStop(1,'#102d3b44');ctx.fillStyle=edge;ctx.fillRect(0,0,rect.width,rect.height);trimArt();drawSelectionBox();
}

function drawInterceptors(){for(const s of battle?.interceptors||[]){ctx.save();ctx.strokeStyle=s.style==='laser'?'#d6fff1':'#ffe0a6';ctx.lineWidth=s.style==='laser'?2.1:1.4;ctx.globalAlpha=s.style==='laser'?Math.max(0,1-s.t/s.life):.95;ctx.beginPath();if(s.spent){ctx.moveTo(s.x,s.y);ctx.lineTo(s.tx,s.ty)}else{const a=Math.atan2(s.ty-s.y,s.tx-s.x);ctx.moveTo(s.x-Math.cos(a)*14,s.y-Math.sin(a)*14);ctx.lineTo(s.x,s.y)}ctx.stroke();ctx.restore()}}
function drawBaseCounter(n){if(!n.counterLevel)return;drawBaseSupport(n,-1);const p=counterPosition(n),base=defenseModel(n).art*8;ctx.save();if(n.disabledUntil>(battle?.time||0))ctx.globalAlpha=.45;orientedSprite(ctx,'counter-systems',base,n.counterAngle||0,p.x,p.y,103,0,n.owner);ctx.restore()}

function drawFactionFlag(n,time){drawFlag(n,time)}

                                                                                
                                                                        
const RASTER_QUEUE=[];const RASTER_STATE=new Map();let rasterJobs=0,contactShade=null;
function rasterFactor(meta,pixels){let factor=1;while(factor<4&&meta.cell/(factor*2)>=Math.max(96,pixels*1.6))factor*=2;return factor}
function initialRasterFactor(key){const m=ART_META[key];if(!m)return 1;const r=canvas.getBoundingClientRect(),fit=Math.min(r.width/WORLD.w,Math.max(300,r.height-commandSafeArea(r.width))/WORLD.h)*(home?1:camera.zoom),dpr=clamp(window.devicePixelRatio||1,1,2),size=key.startsWith('base-')||key.startsWith('front-base-')?285:key.startsWith('mounts-')?66:key==='props'?260:key.startsWith('airframes')?145:120;return rasterFactor(m,size*fit*dpr)}
function pumpRasterQueue(){
 while(rasterJobs<3&&RASTER_QUEUE.length){const task=RASTER_QUEUE.shift();rasterJobs++;
  (async()=>{let im;const m=ART_META[task.key],bitmap=typeof window.createImageBitmap==='function'&&typeof fetch==='function';
   if(bitmap)try{const blob=await(await fetch(ART_PACK[task.key])).blob();im=await window.createImageBitmap(blob,{resizeWidth:Math.ceil(m.width/task.factor),resizeHeight:Math.ceil(m.height/task.factor),resizeQuality:'high',premultiplyAlpha:'premultiply'})}catch(e){                                                            }
   if(!im){const source=await new Promise((resolve,reject)=>{const v=new Image();v.onload=()=>resolve(v);v.onerror=()=>reject(Error('Could not decode '+task.key));v.src=ART_PACK[task.key]});if(task.factor===1)im=source;else{im=document.createElement('canvas');im.width=Math.ceil(m.width/task.factor);im.height=Math.ceil(m.height/task.factor);const c=im.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(source,0,0,im.width,im.height)}}
   const old=ART[task.key];if(old){ART.textureBytes-=old.width*old.height*4;old.close?.()}ART[task.key]=im;ART.textureBytes+=im.width*im.height*4;RASTER_STATE.set(task.key,{factor:m.width/im.width,revision:(RASTER_STATE.get(task.key)?.revision||0)+1});ART.touched.set(task.key,performance.now());ART.loading.delete(task.key);task.resolve(true);
  })().catch(task.reject).finally(()=>{if(ART.loading.get(task.key)===task.promise)ART.loading.delete(task.key);rasterJobs--;pumpRasterQueue()});
 }
}
function requestRetinaAtlas(key,factor=initialRasterFactor(key)){
 factor=[1,2,4].includes(factor)?factor:1;
 if(!ART_PACK[key])return Promise.reject(Error('Unknown artwork '+key));const existing=ART[key],state=RASTER_STATE.get(key);
 if(existing&&(!state||state.factor<=factor*1.01))return Promise.resolve(true);
 if(ART.loading.has(key))return ART.loading.get(key).then(()=>requestRetinaAtlas(key,factor));
 let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});ART.loading.set(key,promise);RASTER_QUEUE.push({key,factor,resolve,reject,promise});pumpRasterQueue();return promise;
}
function drawContactShade(c,x,y,w,h,alpha=.25,angle=0){
 if(!contactShade){contactShade=document.createElement('canvas');contactShade.width=192;contactShade.height=96;const p=contactShade.getContext('2d');p.scale(1,.5);const g=p.createRadialGradient(96,96,12,96,96,96);g.addColorStop(0,'#101a18cc');g.addColorStop(.6,'#101a1888');g.addColorStop(1,'#101a1800');p.fillStyle=g;p.fillRect(0,0,192,192)}
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=alpha;c.drawImage(contactShade,-w/2,-h/2,w,h);c.restore();
}
function mountHeight(n){return .5+clamp(n.level||0,0,6)*.15}
function baseGroundSocket(n,side){
 const meta=ART_META[baseArtKey(n.type,n.owner,n.level,baseAppearance(n))],point=meta?.hardpoints?.[side>0?1:0]||{x:side*(n.type==='missile'?3.55:3.25),y:-2.13,z:.17},size=n.type==='missile'?285:270*(currentNodes().length>14?.94:1),k=size/17.5;
 return{x:n.x+point.x*k,y:n.y-point.y*k*Math.sqrt(3)/2-point.z*k*.5,k};
}
function drawBaseSupport(n,side){const p=baseGroundSocket(n,side),key='mounts-'+(side>0?0:1);drawContactShade(ctx,p.x,p.y+.4,p.k*(side>0?1.9:2.3),p.k*(side>0?1.45:1.8),.25);sprite(ctx,key,n.level,p.x,p.y,p.k*4,p.k*4,n.owner)}
function projectedRotor(v,rotor,a,scale){
 const k=130*scale*v.size/17,theta=-Math.atan2(Math.sin(a)/Math.sqrt(.75),Math.cos(a)),co=Math.cos(theta),si=Math.sin(theta);
 return{x:(co*rotor.x-si*rotor.y)*k,y:-(si*rotor.x+co*rotor.y)*k*Math.sqrt(.75)-rotor.z*k*.5,r:rotor.r*k};
}
function nativeRotors(v){
 if(v.blades===0||[6,14,15].includes(v.art))return[];
 if(v.art===4)return[-1,1].map(s=>({x:-.48,y:s*2.72,z:3.06,r:4.18,blades:3}));
 if([5,13].includes(v.art))return[{x:-.6,y:0,z:2.99,r:5.25,blades:v.blades},{x:-.6,y:0,z:3.30,r:5.25,blades:v.blades,reverse:true}];
 const radius=({0:5.35,1:4.85,2:5.35,3:4.55,7:4.95,8:5.5,9:5.35,10:4.8,11:4.7,12:5.2})[v.art]||5.1;return[{x:-.6,y:0,z:[2,9].includes(v.art)?3.20:3.28,r:radius,blades:v.blades}];
}

                                                                              
                                                                             
                                                                   
function warmBaseMaterials(b){
 const off=document.createElement('canvas');off.width=off.height=1;const c=off.getContext('2d');c.scale(.5,.5);
 for(const n of b.nodes){if(n.type==='entry')continue;const key=baseArtKey(n.type,n.owner,n.level,baseAppearance(n,b)),items=[[key,0],['front-'+key,0]];if(n.gun)items.push(['mounts-0',n.level]);if(n.counterLevel)items.push(['mounts-1',n.level]);
  for(const [key,index]of items){const m=ART_META[key],im=ART[key];if(!m||!im)continue;const size=m.cell/(RASTER_STATE.get(key)?.factor||1);sprite(c,key,index,0,0,size,size,n.owner)}
 }
 off.width=off.height=1;
}

                                                                               
                                                                                
const FOUNDATION_CACHE=new Map(),FOUNDATION_TONES=new WeakMap(),FOUNDATION_RESOLVED=new WeakMap();let foundationPixels=0;
const FOUNDATION_PALETTES={desert:[184,163,117],green:[139,142,91],snow:[196,200,190],ash:[107,103,93],urban:[132,135,129],coast:[176,178,132]};
function foundationShape(n){return n.type==='air'?'air':n.type==='missile'?'missile':'ground'}
function foundationArt(n,biome=battle?.biome||'desert'){
 const shape=foundationShape(n),variant=baseAppearance(n),rgb=FOUNDATION_TONES.get(n)||FOUNDATION_PALETTES[biome]||FOUNDATION_PALETTES.desert,resolved=FOUNDATION_RESOLVED.get(n);
 if(resolved&&resolved.biome===biome&&resolved.shape===shape&&resolved.variant===variant&&resolved.rgb===rgb){const hit=FOUNDATION_CACHE.get(resolved.key);if(hit)return hit}
 const tone=rgb.map(v=>Math.round(v/16)*16),key=biome+':'+shape+':'+variant+':'+tone.join(','),remember=()=>FOUNDATION_RESOLVED.set(n,{biome,shape,variant,rgb,key});
 if(FOUNDATION_CACHE.has(key)){const hit=FOUNDATION_CACHE.get(key);FOUNDATION_CACHE.delete(key);FOUNDATION_CACHE.set(key,hit);remember(hit);return hit}
 const under=document.createElement('canvas'),edge=document.createElement('canvas');under.width=under.height=edge.width=edge.height=512;const c=under.getContext('2d'),e=edge.getContext('2d');c.scale(2,2);e.scale(2,2);c.translate(128,128);e.translate(128,128);const rand=rng(1831+variant*137+(shape==='air'?53:shape==='missile'?97:0)),radius=shape==='missile'?6*285/17.5:5.26*270/17.5,sides=shape==='air'?80:shape==='missile'?3:6;
 const points=Array.from({length:sides},(_,i)=>{const a=(shape==='missile'?Math.PI/2:0)+i*Math.PI*2/sides;return{x:Math.cos(a)*radius,y:-Math.sin(a)*radius*.866}});
 const color=(offset,alpha)=>'rgba('+tone.map(v=>clamp(Math.round(v+offset),0,255)).join(',')+','+alpha+')';
                                                                            
 for(let j=0;j<64;j++){const i=j%sides,a=points[i],b=points[(i+1)%sides],t=rand(),xx=a.x+(b.x-a.x)*t,yy=a.y+(b.y-a.y)*t,len=Math.hypot(xx,yy)||1,out=2+rand()*11,x=xx+xx/len*out,y=yy+yy/len*out,z=8+rand()*10;const g=c.createRadialGradient(x,y,0,x,y,z);g.addColorStop(0,color(biome==='snow'?16:-15,.22));g.addColorStop(1,color(0,0));c.fillStyle=g;c.fillRect(x-z,y-z,z*2,z*2)}
                                                                              
                                                                     
 c.save();c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.shadowColor='rgba(20,26,23,.30)';c.shadowBlur=7;c.shadowOffsetY=1.5;c.strokeStyle='rgba(25,30,26,.25)';c.lineWidth=2.2;c.stroke();c.restore();
 for(let j=0;j<280;j++){const i=Math.floor(rand()*sides),a=points[i],b=points[(i+1)%sides],t=rand(),x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,l=Math.hypot(x,y)||1,drift=(rand()-.40)*13,xx=x+x/l*drift,yy=y+y/l*drift,z=.28+rand()*1.25;c.fillStyle=color(rand()>.5?18:-31,.16+rand()*.18);c.beginPath();c.ellipse(xx,yy,z,z*.65,0,0,Math.PI*2);c.fill();if(y>22&&drift<3&&drift>-.6){e.fillStyle=color(biome==='snow'?27:8,.18+rand()*.25);e.beginPath();e.ellipse(xx,yy,z*1.3,z*.55,0,0,Math.PI*2);e.fill()}}
 if(biome==='green'||biome==='coast')for(let j=0;j<32;j++){const a=rand()*Math.PI*2,x=Math.cos(a)*(radius+8+rand()*8),y=Math.sin(a)*(radius+8)*.866;c.strokeStyle=biome==='green'?'#59623850':'#70764b44';c.lineWidth=.5;c.beginPath();c.moveTo(x,y);c.lineTo(x-1.4,y-2-rand()*2);c.stroke()}
 if(biome==='snow')for(let j=0;j<12;j++){const a=rand()*Math.PI*2,x=Math.cos(a)*(radius+4),y=Math.sin(a)*(radius+4)*.866;c.fillStyle='#d9ddd24a';c.beginPath();c.ellipse(x,y,4+rand()*6,1.5+rand()*2,a,0,Math.PI*2);c.fill()}
                                                                             
                                                                              
 for(let j=0;j<sides;j++){const a=points[j],b=points[(j+1)%sides];for(let k=0;k<8;k++){const t=(k+rand()*.7)/8,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,len=Math.hypot(x,y)||1;
  c.strokeStyle=color(-38,.10+rand()*.10);c.lineWidth=.55+rand()*.6;c.beginPath();c.moveTo(x,y+.6);c.lineTo(x+x/len*(1+rand()*3),y+y/len*(1+rand()*3)+.6);c.stroke();
  if(y>0){e.fillStyle=color(biome==='snow'?31:17,.12+rand()*.12);e.beginPath();e.ellipse(x,y-.35,.65+rand()*1.1,.3+rand()*.4,0,0,Math.PI*2);e.fill()}
 }}
 const art={under,edge};FOUNDATION_CACHE.set(key,art);remember(art);foundationPixels+=512*512*2;while(foundationPixels>32*1024*1024&&FOUNDATION_CACHE.size>1){FOUNDATION_CACHE.delete(FOUNDATION_CACHE.keys().next().value);foundationPixels-=512*512*2}return art;
}
function paintFoundation(c,n,biome,ratio,scale=1){const samples=[[106,83],[-108,81],[104,-90]],sum=[0,0,0];for(const [dx,dy]of samples){const data=c.getImageData(Math.floor(clamp(n.x+dx,0,WORLD.w-1)*ratio),Math.floor(clamp(n.y+dy,0,WORLD.h-1)*ratio),1,1).data;for(let k=0;k<3;k++)sum[k]+=data[k]/samples.length}FOUNDATION_TONES.set(n,sum);const art=foundationArt(n,biome);c.drawImage(art.under,n.x-128*scale,n.y-128*scale,256*scale,256*scale)}
function drawFoundationEdge(n,scale=1){const art=foundationArt(n);ctx.drawImage(art.edge,n.x-128*scale,n.y-128*scale,256*scale,256*scale)}

                                                                             
                                                                       
function assaultContactProgress(g,n){
 if(!n||n.owner===g.owner)return 1;
 const radius=n.type==='missile'?59:n.type==='air'?70:64;
 return Math.max(0,1-Math.min(radius,g.length*.28)/g.length);
}
function convoyHasArrived(g){return g.p>=assaultContactProgress(g,battle.nodes[g.target])-1e-9}

                                                                               
                                                                               
function roadEntrance(n,path,reverse=false,scale=1){
 const points=reverse?[...path].reverse():path,m=metricsFor(points),shape=foundationShape(n),radius=(shape==='missile'?6*285/17.5:5.26*270/17.5)*scale;
 const inside=p=>{
  const x=p.x-n.x,y=(p.y-n.y)/.866;
  if(shape==='air')return x*x+y*y<radius*radius;
  const sides=shape==='missile'?3:6,offset=shape==='missile'?Math.PI/2:0;let sign=0;
  for(let i=0;i<sides;i++){const a=offset+i*Math.PI*2/sides,b=offset+(i+1)*Math.PI*2/sides,ax=Math.cos(a)*radius,ay=-Math.sin(a)*radius,bx=Math.cos(b)*radius,by=-Math.sin(b)*radius,cross=(bx-ax)*(y-ay)-(by-ay)*(x-ax);if(Math.abs(cross)<1e-6)continue;const s=Math.sign(cross);if(sign&&s!==sign)return false;sign=s}return true;
 };
 let lo=0,hi=Math.min(m.total*.48,145);if(inside(pathPoint(points,hi,m)))return null;
 for(let i=0;i<14;i++){const mid=(lo+hi)/2;if(inside(pathPoint(points,mid,m)))lo=mid;else hi=mid}
 const boundary=(lo+hi)/2,start=Math.max(0,boundary-1.5),end=Math.min(m.total*.49,boundary+55),samples=[];
 for(let d=start;d<end;d+=4)samples.push(pathPoint(points,d,m));samples.push(pathPoint(points,end,m));
 return{points:samples,mouth:pathPoint(points,boundary+.6,m),inner:samples[0],outer:samples.at(-1),boundary};
}
function paintRoadEntrances(c,nodes,edges,biome){
 const scale=nodes.length>14?.94:1;
 for(const edge of edges)for(const [id,reverse]of [[edge.a,false],[edge.b,true]]){
  const n=nodes[id];if(!n||n.type==='entry')continue;const e=roadEntrance(n,edge.path,reverse,n.type==='missile'?1:scale);if(!e)continue;
  const gradient=c.createLinearGradient(e.inner.x,e.inner.y,e.outer.x,e.outer.y);const tint=({snow:'#90978c',green:'#777e6c',desert:'#888372',ash:'#686e67',urban:'#697575',coast:'#818673'})[biome]||'#888372';gradient.addColorStop(0,tint);gradient.addColorStop(.38,tint+'ed');gradient.addColorStop(1,tint+'00');
  c.save();const soil=c.createLinearGradient(e.inner.x,e.inner.y,e.outer.x,e.outer.y);soil.addColorStop(0,biome==='snow'?'#555f5839':'#3b3d302c');soil.addColorStop(1,'#3b3d3000');roadRibbon(c,e.points,43,29,soil);roadRibbon(c,e.points,34,27,gradient);
                                                                        
  for(const side of [-13,13]){const pts=e.points.map(p=>({x:p.x-Math.sin(p.angle)*side,y:p.y+Math.cos(p.angle)*side}));const line=c.createLinearGradient(e.inner.x,e.inner.y,e.outer.x,e.outer.y);line.addColorStop(0,'#d4d7c43d');line.addColorStop(1,'#d4d7c400');pathLine(c,pts,line,.8)}
  for(const side of [-8,8]){const pts=e.points.map(p=>({x:p.x-Math.sin(p.angle)*side,y:p.y+Math.cos(p.angle)*side}));const line=c.createLinearGradient(e.inner.x,e.inner.y,e.outer.x,e.outer.y);line.addColorStop(0,'#343b3425');line.addColorStop(1,'#343b3400');pathLine(c,pts,line,2)}
                                                                               
                                                                           
  const random=rng(id*997+edge.a*61+edge.b*173),m=metricsFor(e.points);
  for(let j=0;j<100;j++){const d=random()*m.total,p=pathPoint(e.points,d,m),side=(random()-.5)*28,fade=1-d/m.total;c.fillStyle=random()<.5?'rgba(36,43,37,'+(.09*fade)+')':'rgba(216,212,187,'+(.13*fade)+')';c.fillRect(p.x-Math.sin(p.angle)*side,p.y+Math.cos(p.angle)*side,.4+random()*.65,.35+random()*.45)}
  const p=e.mouth;c.translate(p.x,p.y);c.rotate(p.angle);c.fillStyle='#323e3b68';c.fillRect(-.6,-15,1.2,30);c.fillStyle='#bac0ad4c';c.fillRect(.6,-15,.6,30);
  c.fillStyle='#343e3b60';c.fillRect(3.5,-12,2.6,24);c.fillStyle='#acb4a04c';for(let y=-11;y<12;y+=2.2)c.fillRect(3.7,y,2.2,.55);
                                                                              
  for(const side of [-20,20]){c.fillStyle='#3e48423d';c.fillRect(-4,side-1,7,3);c.fillStyle='#aeb2a0';c.fillRect(-4,side-2.5,7,2.5)}c.restore();
 }
}

function roadRibbon(c,points,innerWidth,outerWidth,fill){const edges=points.map((p,i)=>{const w=(innerWidth+(outerWidth-innerWidth)*i/(points.length-1))/2;return{left:{x:p.x-Math.sin(p.angle)*w,y:p.y+Math.cos(p.angle)*w},right:{x:p.x+Math.sin(p.angle)*w,y:p.y-Math.cos(p.angle)*w}}});c.beginPath();edges.forEach((p,i)=>i?c.lineTo(p.left.x,p.left.y):c.moveTo(p.left.x,p.left.y));for(const p of edges.reverse())c.lineTo(p.right.x,p.right.y);c.closePath();c.fillStyle=fill;c.fill()}

                                                                         
                                                                           
const BASE_PAINT_COLORS=new Map();
function basePaintColor(owner){
 if(!owner)return '#99998e';const color=armyTint(owner);if(BASE_PAINT_COLORS.has(color))return BASE_PAINT_COLORS.get(color);
 const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255),hi=Math.max(...rgb),lo=Math.min(...rgb),delta=hi-lo;let result=color;
 if(delta>.07){let h=hi===rgb[0]?(rgb[1]-rgb[2])/delta+(rgb[1]<rgb[2]?6:0):hi===rgb[1]?(rgb[2]-rgb[0])/delta+2:(rgb[0]-rgb[1])/delta+4;h/=6;const light=(hi+lo)/2,sat=clamp(delta/(1-Math.abs(2*light-1)),.48,.68),l=.57,c=(1-Math.abs(2*l-1))*sat,x=c*(1-Math.abs((h*6)%2-1)),m=l-c/2,parts=h<1/6?[c,x,0]:h<2/6?[x,c,0]:h<3/6?[0,c,x]:h<4/6?[0,x,c]:h<5/6?[x,0,c]:[c,0,x];result='#'+parts.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('')}
 BASE_PAINT_COLORS.set(color,result);if(BASE_PAINT_COLORS.size>64)BASE_PAINT_COLORS.delete(BASE_PAINT_COLORS.keys().next().value);return result;
}
function baseAccentWeights(p,w,h,cell,lod){
                                                                               
                                                                               
 const size=w*h,stride=w+1,integral=new Uint32Array((w+1)*(h+1)),raw=new Uint8Array(size),smooth=new Uint8Array(size),distance=new Uint16Array(size),weights=new Uint8Array(size);let opaque=0;
 for(let y=0;y<h;y++){let sum=0;for(let x=0;x<w;x++){const j=y*w+x,i=j*4,r=p[i],g=p[i+1],b=p[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b),luma=.2126*r+.7152*g+.0722*b;if(p[i+3]>128)opaque++;raw[j]=p[i+3]>96&&b-r>=Math.max(2,luma*.028)&&g-r>=Math.max(2,luma*.028)&&hi-lo<=55&&hi<200&&luma>=24?1:0;sum+=raw[j];integral[(y+1)*stride+x+1]=integral[y*stride+x+1]+sum}}
 const radius=Math.max(1,Math.round(4/lod)),width=Math.max(.85,cell*.010/lod);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const left=Math.max(0,x-radius),right=Math.min(w,x+radius+1),top=Math.max(0,y-radius),bottom=Math.min(h,y+radius+1),sum=integral[bottom*stride+right]-integral[top*stride+right]-integral[bottom*stride+left]+integral[top*stride+left],j=y*w+x;smooth[j]=sum>=(right-left)*(bottom-top)*.52?1:0;distance[j]=smooth[j]?60000:0}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=y*w+x;if(distance[j])distance[j]=Math.min(distance[j],x?distance[j-1]+1:1,y?distance[j-w]+1:1)}
 for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const j=y*w+x;if(distance[j])distance[j]=Math.min(distance[j],x<w-1?distance[j+1]+1:1,y<h-1?distance[j+w]+1:1)}
 let total=0;for(let j=0;j<size;j++)if(raw[j]&&smooth[j]){weights[j]=Math.round(clamp((width+1-distance[j])/1.25,0,1)*255);total+=weights[j]}
                                                                            
 const limit=opaque*.125*255,scale=total>limit?limit/total:1;if(scale<1)for(let j=0;j<size;j++)weights[j]=Math.round(weights[j]*scale);
 return weights;
}
function paintBaseFinish(c,im,sx,sy,sw,sh,owner,frame,cell,lod){
 const image=c.getImageData(0,0,sw,sh),p=image.data,weights=owner?baseAccentWeights(p,sw,sh,cell,lod):null,color=armyTint(owner),rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),lo=Math.min(...rgb),chroma=Math.max(...rgb)-lo,unit=chroma>18?rgb.map(v=>(v-lo)/chroma):[0,0,0],unitY=unit[0]*.2126+unit[1]*.7152+unit[2]*.0722;
 for(let i=0,j=0;i<p.length;i+=4,j++){
  if(!p[i+3])continue;const r=p[i],g=p[i+1],b=p[i+2],y=.2126*r+.7152*g+.0722*b;
  if(!owner){const gray=Math.round(y);p[i]=p[i+1]=p[i+2]=gray;continue}
  const mask=weights[j]/255;if(!mask)continue;
  let strength=Math.min(78,y*.72+16);
                                                                     
  if(chroma>18)for(let k=0;k<3;k++){const direction=unit[k]-unitY;if(direction<0)strength=Math.min(strength,y/-direction);else if(direction>0)strength=Math.min(strength,(255-y)/direction)}
  for(let k=0;k<3;k++){const original=p[i+k],target=chroma>18?y+(unit[k]-unitY)*strength:y+(rgb[0]<128?-17:17);p[i+k]=Math.round(clamp(original+(target-original)*mask,0,255))}
 }
 c.putImageData(image,0,0);
}
function baseBadgeColors(owner){if(!owner)return{fill:'#17262cee',stroke:'#979c8b',ink:'#d4d2bd'};const fill=basePaintColor(owner),rgb=[1,3,5].map(i=>parseInt(fill.slice(i,i+2),16)/255),l=rgb.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);return{fill,stroke:'#102630',ink:l>.179?'#000000':'#ffffff'}}
function bakeFineGround(c,off,seed,biome){
 const tile=document.createElement('canvas');tile.width=tile.height=384;const t=tile.getContext('2d'),im=t.createImageData(384,384),random=rng(seed+71039);
 for(let i=0;i<im.data.length;i+=4){const n=random(),v=n<.5?35:235;im.data[i]=v;im.data[i+1]=v;im.data[i+2]=biome==='snow'?v:Math.max(0,v-9);im.data[i+3]=Math.floor(3+random()*12)}t.putImageData(im,0,0);
 c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=c.createPattern(tile,'repeat');c.globalAlpha=.48;c.fillRect(0,0,off.width,off.height);c.restore();
}
function paintEarthRoad(c,path,palette,seed,biome){
 const metrics=metricsFor(path),samples=[],random=rng(seed);for(let d=0;d<metrics.total;d+=5)samples.push(pathPoint(path,d,metrics));samples.push(pathPoint(path,metrics.total,metrics));
 const ribbon=(width,color,roughness)=>{const pairs=samples.map(p=>{const w=width/2+(random()-.5)*roughness;return{a:{x:p.x-Math.sin(p.angle)*w,y:p.y+Math.cos(p.angle)*w},b:{x:p.x+Math.sin(p.angle)*w,y:p.y-Math.cos(p.angle)*w}}});c.beginPath();pairs.forEach((p,i)=>i?c.lineTo(p.a.x,p.a.y):c.moveTo(p.a.x,p.a.y));for(let i=pairs.length-1;i>=0;i--)c.lineTo(pairs[i].b.x,pairs[i].b.y);c.closePath();c.fillStyle=color;c.fill()};
 ribbon(37,biome==='snow'?'#77756515':'#554c3420',4.8);ribbon(32,palette.road+'45',3.2);ribbon(28,palette.road+'e8',1.8);pathLine(c,path,biome==='urban'?'#adb4a815':'#e8d8af20',18);
 for(const side of [-8,8]){const pts=samples.map(p=>({x:p.x-Math.sin(p.angle)*side,y:p.y+Math.cos(p.angle)*side}));pathLine(c,pts,biome==='snow'?'#675f4d29':'#6b624b24',2.5)}
}

                                                                              
                                                                              
const SILO_PORTS=new WeakMap();let siloWellArt=null;
function siloLaunchPorts(n){
 const variant=baseAppearance(n),key=baseArtKey(n.type,n.owner,n.level,variant),cached=SILO_PORTS.get(n);if(cached&&cached.x===n.x&&cached.y===n.y&&cached.key===key)return cached.ports;
 const k=285/17.5,meta=ART_META[key];let ports;
 if(meta?.launchPorts?.length)ports=meta.launchPorts.map(p=>({x:n.x+p.x*k,y:n.y-p.y*k*Math.sqrt(3)/2-p.z*k*.5,rx:p.radius*k,ry:p.radius*k*Math.sqrt(3)/2}));
 else{const fit=variant===2?.7871830546575563:.99,tubes=variant===0?[[0,.85,1.10]]:variant===1?[[-1.25,.25,1.02],[1.25,.25,1.02]]:[[-1.12,-.47,.38],[0,-.47,.38],[1.12,-.47,.38],[-1.12,.65,.38],[0,.65,.38],[1.12,.65,.38],[-1.12,1.77,.38],[0,1.77,.38],[1.12,1.77,.38]];ports=tubes.map(([x,y,r])=>({x:n.x+x*fit*k,y:n.y-(y-.40)*fit*k*Math.sqrt(3)/2-(variant===2?.83:.51)*k*.5,rx:r*fit*k*.80,ry:r*fit*k*.80*Math.sqrt(3)/2}))}
 SILO_PORTS.set(n,{x:n.x,y:n.y,key,ports});return ports;
}
function drawSiloLaunchWells(n){
 const ports=siloLaunchPorts(n),firing=(battle?.missiles||[]).filter(m=>m.source===n.id&&m.t>=0&&m.t<.85);
 if(n.units>=1&&!firing.length)return;
 if(!siloWellArt){siloWellArt=document.createElement('canvas');siloWellArt.width=siloWellArt.height=192;const c=siloWellArt.getContext('2d'),g=c.createRadialGradient(93,102,8,96,96,94);g.addColorStop(0,'#080f11');g.addColorStop(.8,'#101a1c');g.addColorStop(1,'#273230');c.fillStyle=g;c.beginPath();c.arc(96,96,96,0,Math.PI*2);c.fill()}
 for(const port of ports){const shot=firing.find(m=>Math.hypot(m.x-port.x,m.y-port.y)<1);if(n.units>=1&&!shot)continue;ctx.save();ctx.globalAlpha=n.units<1?1:clamp((.85-shot.t)/.20,0,1);ctx.drawImage(siloWellArt,port.x-port.rx,port.y-port.ry,port.rx*2,port.ry*2);ctx.restore()}
}
function missilePoint(m){
 const q=clamp(m.t/m.duration,0,1),v=MISSILE_MODELS[m.model]||MISSILE_MODELS.trident,groundX=m.x+(m.tx-m.x)*q,groundY=m.y+(m.ty-m.y)*q;
 if(m.launchVersion!==1)return{x:groundX,y:groundY-Math.sin(q*Math.PI)*v.arc,groundX,groundY,q,angle:Math.atan2(m.ty-m.y-Math.cos(q*Math.PI)*Math.PI*v.arc,m.tx-m.x)};
 const lift=Math.min(.38,m.duration*.30),t=Math.max(0,m.t);
 if(t<lift){const u=t/lift;return{x:m.x,y:m.y+24*(1-u)-44*u*u,groundX,groundY,q,angle:-Math.PI/2,emerging:true,emergence:u}}
 const u=clamp((t-lift)/(m.duration-lift),0,1),a=1-u,y0=m.y-44,control=Math.min(240,Math.max(v.arc,112*(m.duration-lift)/lift/3)),y1=y0-control,y2=m.ty-v.arc*.65;
 return{x:a*a*a*m.x+3*a*a*u*m.x+3*a*u*u*m.tx+u*u*u*m.tx,y:a*a*a*y0+3*a*a*u*y1+3*a*u*u*y2+u*u*u*m.ty,groundX,groundY,q,angle:Math.atan2(3*a*a*(y1-y0)+6*a*u*(y2-y1)+3*u*u*(m.ty-y2),6*a*u*(m.tx-m.x))};
}
function drawTheaterMissiles(){
 for(const m of battle?.missiles||[]){
  if(m.t<0||m.hp<=0)continue;const p=missilePoint(m),v=MISSILE_MODELS[m.model]||MISSILE_MODELS.trident;
                                                                             
  if(m.launchVersion===1&&m.t<.85&&ART.smoke?.length){const a=m.t/.85;ctx.save();ctx.globalAlpha=Math.sin(a*Math.PI)*.42;const z=22+a*58;ctx.drawImage(ART.smoke[m.id%6],m.x-z*.7,m.y-z*.32,z*1.4,z*.65);if(m.t<.38&&ART.fire){ctx.globalCompositeOperation='screen';ctx.globalAlpha=(1-m.t/.38)*.8;ctx.drawImage(ART.fire,m.x-15,m.y-12,30,24)}ctx.restore()}
  ctx.save();if(p.emerging){ctx.beginPath();ctx.rect(m.x-62,m.y-250,124,250);ctx.ellipse(m.x,m.y,m.portRx||10,m.portRy||8,0,0,Math.PI*2);ctx.clip()}
  ctx.translate(p.x,p.y);ctx.rotate(p.angle);for(let i=1;i<9;i++){ctx.globalAlpha=(1-i/9)*.20;ellipse(ctx,-i*5,0,2+i*.35,1+i*.28,'#c6cabd')}ctx.globalAlpha=1;
                                                                              
                                                                           
  const meta=ART_META['missile-models'],f=meta.frames[v.art],size=38*meta.cell/Math.max(f.w,f.h);ctx.save();if(f.h>f.w)ctx.rotate(Math.PI/2);sprite(ctx,'missile-models',v.art,(meta.cell/2-f.ox-f.w/2)/meta.cell*size,(meta.cell/2-f.oy-f.h/2)/meta.cell*size,size);ctx.restore();
  const flame=1+Math.sin(m.t*91+m.id)*.17;poly(ctx,[[-19,-2],[-19-19*flame,0],[-19,2]],m.model==='tempest'?'#c5f1e4':'#ffc17a');ctx.restore();
 }
}

                                                                             
                                                                              
function bakeTerrainRelief(c,seed,biome){
 const random=rng(seed+17291),arid=['desert','ash','coast'].includes(biome),snow=biome==='snow';
 for(let j=0;j<330;j++){
  const x=random()*WORLD.w,y=random()*WORLD.h,length=12+random()*68,angle=arid?-.23+(random()-.5)*.55:random()*Math.PI*2;
  c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(-length/2,0);c.bezierCurveTo(-length*.18,-2-random()*3,length*.22,2+random()*4,length/2,0);
  c.strokeStyle=snow?'#eff0e31b':biome==='green'?'#42563418':'#4b453014';c.lineWidth=.6+random()*2.2;c.stroke();
  c.translate(0,-1);c.strokeStyle=snow?'#65776e11':'#fff0c615';c.lineWidth=.4;c.stroke();c.restore();
 }
 if(biome==='urban')for(let j=0;j<110;j++){
  const x=random()*WORLD.w,y=random()*WORLD.h,w=13+random()*67,h=8+random()*39;c.save();c.translate(x,y);c.rotate((random()-.5)*.16);
  c.fillStyle=random()<.5?'#40494712':'#d5d9c80b';c.fillRect(-w/2,-h/2,w,h);c.strokeStyle='#333f3c26';c.lineWidth=.45;c.beginPath();c.moveTo(-w*.43,-h*.4);c.lineTo(-w*.16,-h*.10);c.lineTo(-w*.07,h*.05);c.lineTo(w*.2,h*.4);c.stroke();c.restore();
 }
                                                                             
 for(let j=0;j<11000;j++){
  const x=random()*WORLD.w,y=random()*WORLD.h,z=.25+random()*.8;
  c.fillStyle=snow?'#f3f3e832':biome==='green'?'#414f2e26':'#3d443326';c.fillRect(x,y+.35,z*1.8,z*.65);
  c.fillStyle=snow?'#73857a25':biome==='green'?'#c9cb7928':'#f0e2bd32';c.beginPath();c.moveTo(x,y);c.lineTo(x+z*1.5,y-.35);c.lineTo(x+z,y+.4);c.closePath();c.fill();
 }
}

function hasRiver(seed){return seed%4===1}
function generateTerrain(seed,biome,nodes){
  const rand=rng(seed+97),ratio=2,off=document.createElement('canvas');off.width=WORLD.w*ratio;off.height=WORLD.h*ratio;
  const c=off.getContext('2d',{alpha:false});c.scale(ratio,ratio);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const palettes={snow:{base:[196,200,190],road:'#a69d86',dark:'#75796a',grass:'#666f5048'},green:{base:[139,142,91],road:'#a99b74',dark:'#75745c',grass:'#6c783943'},desert:{base:[184,163,117],road:'#cbb688',dark:'#8e8263',grass:'#82744535'},ash:{base:[107,103,93],road:'#87816f',dark:'#555950',grass:'#5c65422a'},urban:{base:[132,135,129],road:'#626b69',dark:'#555c58',grass:'#6c78391a'},coast:{base:[176,178,132],road:'#bdaf82',dark:'#73816c',grass:'#69814d42'}};const colors=palettes[biome]||palettes.desert;

                                                                                        
  const tw=Math.round(WORLD.w*.75),th=Math.round(WORLD.h*.75),small=document.createElement('canvas');small.width=tw;small.height=th;const sc=small.getContext('2d'),data=sc.createImageData(tw,th);
  for(let yy=0;yy<th;yy++)for(let xx=0;xx<tw;xx++){
    const x=xx/ .75,y=yy/ .75,n=fbm(x/230,y/230,seed),sand=noise(x/36,y/36,seed+3),i=(yy*tw+xx)*4;
    let patch=(n-.48)*29+(sand-.5)*8,grit=(rand()-.5)*9;
    for(let k=0;k<3;k++)data.data[i+k]=colors.base[k]+patch+grit+(k===2?(n-.5)*-13:0);
    data.data[i+3]=255;
  }
  sc.putImageData(data,0,0);c.drawImage(small,0,0,WORLD.w,WORLD.h);
  for(let i=0;i<58000;i++){const x=rand()*WORLD.w,y=rand()*WORLD.h,r=rand();c.fillStyle=r<.45?'#382e1c19':r<.80?'#fff5d51c':'#796c4520';c.fillRect(x,y,r<.05?2.4:1,.7+rand()*1.1)}
                                                                                        
  for(let j=0;j<85;j++){
    let x=rand()*WORLD.w,y=rand()*WORLD.h;c.beginPath();c.moveTo(x,y);
    for(let k=0;k<7;k++){x+=8+rand()*15;y+=rand()*12-5;c.lineTo(x,y)}
    c.lineWidth=.5+rand()*1.3;c.strokeStyle=biome==='snow'?'#77756113':'#8a774815';c.stroke();
  }

  if(biome==='coast'){const sea=c.createLinearGradient(0,0,105,0);sea.addColorStop(0,'#426f74');sea.addColorStop(.56,'#6e9a95');sea.addColorStop(.70,'#b9c5a0');sea.addColorStop(1,'#bdba8900');c.fillStyle=sea;c.fillRect(0,0,105,WORLD.h);for(let j=0;j<100;j++){const y=rand()*WORLD.h;c.strokeStyle='#e9edd07a';c.lineWidth=.6;c.beginPath();c.moveTo(58,y);c.quadraticCurveTo(72,y+12,61,y+27);c.stroke()}}
  bakeTerrainRelief(c,seed,biome);bakeFineGround(c,off,seed,biome);
  const groundCopy=document.createElement('canvas');groundCopy.width=off.width;groundCopy.height=off.height;groundCopy.getContext('2d').drawImage(off,0,0);
  if(hasRiver(seed)){
    let pts=[];for(let y=-40;y<WORLD.h+40;y+=7)pts.push({x:riverX(y,seed),y});
    pathLine(c,pts,'#636c4a66',67);pathLine(c,pts,'#777958',43);pathLine(c,pts,'#526e65',30);pathLine(c,pts,'#729183',23);
    for(let i=0;i<220;i++){const y=rand()*WORLD.h,x=riverX(y,seed)+(rand()-.5)*22;c.strokeStyle='#d5dfb92f';c.lineWidth=.7;c.beginPath();c.moveTo(x,y);c.lineTo(x-2,y+5+rand()*14);c.stroke()}
  }
                                                                                     
  const roadEdges=(battle&&battle.seed===seed&&battle.nodes===nodes?battle.roadGraph:graphFor(nodes,seed)).edges;roads=roadEdges.map(e=>e.path);
  roads.forEach((pts,i)=>paintEarthRoad(c,pts,colors,seed+191+i*157,biome));
                                                                               
  for(const pts of roads)for(let j=1;j<pts.length;j++){
    const a=pts[j-1],b=pts[j],len=dist(a,b),dx=(b.x-a.x)/len,dy=(b.y-a.y)/len;
    for(let i=0;i<len*2.3;i++){const t=rand(),side=(rand()-.5)*29,x=a.x+(b.x-a.x)*t-dy*side,y=a.y+(b.y-a.y)*t+dx*side;
      c.fillStyle=rand()<.45?'#51452c32':'#f5e0b344';ellipse(c,x,y,.25+rand()*.6,.18+rand()*.35,c.fillStyle)}
    for(let t=5;t<len;t+=5.8)for(const side of [-9,9]){const x=a.x+dx*t-dy*side,y=a.y+dy*t+dx*side;
      c.strokeStyle=biome==='snow'?'#655d4538':'#5b4b3030';c.lineWidth=.6;c.beginPath();c.moveTo(x-dy*1.65,y+dx*1.65);c.lineTo(x+dy*1.65,y-dx*1.65);c.stroke()}
  }
  paintRoadEntrances(c,nodes,roadEdges,biome);
  if(hasRiver(seed))for(const y of bridgeYs()){const x=riverX(y,seed);c.save();c.translate(x,y);c.fillStyle='#222f2766';c.fillRect(-49,9,98,38);c.fillStyle='#8e8e77';c.fillRect(-47,-20,94,40);c.fillStyle='#d0c29d';c.fillRect(-48,-21,96,3);c.fillRect(-48,19,96,3);for(let i=-44;i<48;i+=6){c.fillStyle='#3e4a3f33';c.fillRect(i,-17,1,35)}c.restore()}
  if(hasRiver(seed))for(const y of bridgeYs()){const x=riverX(y,seed);c.save();c.translate(x,y);
    for(const sy of [-1,1]){c.strokeStyle='#343e37';c.lineWidth=1.3;c.beginPath();c.moveTo(-48,sy*22);c.lineTo(48,sy*22);c.stroke();
      for(let k=-45;k<=45;k+=9){c.fillStyle='#d7d1b2';c.fillRect(k,sy*22-1,1.2,2);c.strokeStyle='#3e4b42';c.lineWidth=.7;c.beginPath();c.moveTo(k,sy*22);c.lineTo(k+8,sy*26);c.lineTo(k+9,sy*22);c.stroke()}}
    c.fillStyle='#292e2940';for(let k=-42;k<44;k+=7)c.fillRect(k,-18,.65,36);c.restore()}
  const roadDist=roadDistanceQuery(roads);
  for(let i=0;i<2800;i++){const x=rand()*WORLD.w,y=rand()*WORLD.h;if(nodes.some(n=>Math.hypot(x-n.x,y-n.y)<105)||roadDist(x,y)<23||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<30))continue;
    const fertile=biome==='green'||biome==='coast'||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<110);
    if(fertile&&rand()<.62){c.strokeStyle=biome==='snow'?'#6a725b31':'#49552b45';c.lineWidth=.45;for(let k=0;k<3;k++){const dx=(rand()-.5)*5,h=2+rand()*4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.4,y-h*.5,x+dx,y-h);c.stroke()}}
    else{ellipse(c,x+.4,y+.7,.7+rand(),.45,'#3d392020');ellipse(c,x,y,.5+rand()*.7,.38,biome==='snow'?'#aaa99568':'#92826272')}
  }
  for(const n of nodes)paintFoundation(c,n,biome,ratio,n.type==='missile'?1:nodes.length>14?.94:1);
  const objects=[];
  for(let i=0;i<195;i++){
    const x=rand()*WORLD.w,y=rand()*WORLD.h;if(nodes.some(n=>Math.hypot(x-n.x,y-n.y)<135)||roadDist(x,y)<57||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<35))continue;
    const h=fbm(x/260,y/260,seed+11);
    if(biome==='urban'&&rand()<.72){objects.push({x,y,index:8+Math.floor(rand()*4),size:170+rand()*90})}else if(h>.52){objects.push({x,y,index:Math.floor(rand()*5),size:110+rand()*116})}
    else if((biome==='green'||biome==='coast'||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<150)||rand()<.23)&&rand()<.7){objects.push({x,y,index:5+Math.floor(rand()*3),size:112+rand()*45})}
  }
  for(let i=0;i<8;i++){
    const x=100+rand()*(WORLD.w-200),y=110+rand()*(WORLD.h-220);
    if(nodes.some(n=>Math.hypot(x-n.x,y-n.y)<150)||roadDist(x,y)<50||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<100))continue;
    objects.push({x,y,index:8+Math.floor(rand()*4),size:150+rand()*70});
  }
                                                                          
                                                                                
  for(let i=objects.length-1;i>=0;i--){const o=objects[i],radius=o.index>=8&&o.index<12?o.size*.31:o.index<5?o.size*.28:o.size*.13;if(nodes.some(n=>Math.hypot(o.x-n.x,o.y-n.y)<105+radius)||roadDist(o.x,o.y)<20+radius||(hasRiver(seed)&&Math.abs(o.x-riverX(o.y,seed))<22+radius))objects.splice(i,1)}
  objects.sort((a,b)=>a.y-b.y);
  if(ART.ready)for(const o of objects){
    const index=biome==='snow'&&o.index>=5&&o.index<=7?12+(Math.floor(o.x)%2):o.index;
    c.save();c.translate(o.x+5,o.y+13);if(index>=5&&index<=7||index>=12)c.scale(1,.43);shadowSprite(c,'props',index,0,0,o.size,.20);c.restore();sprite(c,'props',index,o.x,o.y,o.size);
  }
  const padded=document.createElement('canvas');padded.width=(WORLD.w+800)*ratio;padded.height=(WORLD.h+360)*ratio;padded.pixelRatio=ratio;padded.padX=400;padded.padY=180;
  const pc=padded.getContext('2d',{alpha:false});pc.scale(ratio,ratio);pc.translate(400,180);
  for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){pc.save();pc.translate(xx*WORLD.w,yy*WORLD.h);pc.scale(xx?-1:1,yy?-1:1);pc.drawImage(groundCopy,xx?-WORLD.w:0,yy?-WORLD.h:0,WORLD.w,WORLD.h);pc.restore()}
  pc.drawImage(off,0,0,WORLD.w,WORLD.h);return padded;
}

function hexPath(c,x,y,r,flat=.78){c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*flat;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.closePath()}

let combatFrames=[],dustSprite=null;
function makeCombatArt(){
 const off=document.createElement('canvas');off.width=256;off.height=256;const c=off.getContext('2d');c.scale(2,2);const g=c.createRadialGradient(64,64,1,64,64,62);g.addColorStop(0,'#fff9d0ff');g.addColorStop(.14,'#fff0b2ef');g.addColorStop(.38,'#ffb04bb0');g.addColorStop(.67,'#a34e282a');g.addColorStop(1,'#6a463000');c.fillStyle=g;c.fillRect(0,0,128,128);ART.fire=off;
 ART.smoke=[];for(let i=0;i<6;i++){const im=document.createElement('canvas');im.width=256;im.height=256;const t=im.getContext('2d');t.scale(2,2);const rand=rng(91+i*59);for(let j=0;j<12;j++){const x=28+rand()*72,y=25+rand()*76,r=17+rand()*23,g=t.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#31352ed0');g.addColorStop(.45,'#3d403c6a');g.addColorStop(1,'#3b3b3500');t.fillStyle=g;t.fillRect(x-r,y-r,r*2,r*2)}ART.smoke.push(im)}
 dustSprite=document.createElement('canvas');dustSprite.width=dustSprite.height=256;const t=dustSprite.getContext('2d');t.scale(2,2);const d=t.createRadialGradient(64,64,0,64,64,63);d.addColorStop(0,'#b6a17d55');d.addColorStop(.60,'#a99c772e');d.addColorStop(1,'#9e916c00');t.fillStyle=d;t.fillRect(0,0,128,128);
}
function addEffect(x,y,type='hit',owner=1){if(type==='missileHit')playSound('missileImpact',x,y,.85);else if(['destroy','strike','heavyHit'].includes(type))playSound('explosion',x,y,type==='destroy'?1:.65);else if(type==='airburst')playSound('intercept',x,y);else if(type==='hit'||type==='spark')playSound('impact',x,y,.65);if(effects.length>=160)effects.splice(0,20);const node=type==='capture'?battle?.nodes.find(n=>Math.hypot(n.x-x,n.y-y)<2):null;effects.push({x,y,type,t:0,life:type==='park'?.65:type==='capture'?1.85:type==='destroy'?3:type==='strike'?2.1:type==='missileHit'?1.6:type==='spark'?.45:.85,owner,baseType:node?.type,seed:Math.random()*10000})}
function decalImage(d){if(!ART.decalArt)ART.decalArt=new Map();const key=d.kind+':'+d.seed%12;let im=ART.decalArt.get(key);if(im)return im;im=document.createElement('canvas');im.width=im.height=256;const c=im.getContext('2d');c.scale(2,2);const rand=rng(d.seed%12+71);let g=c.createRadialGradient(64,64,5,64,64,58);g.addColorStop(0,'#171c1ac0');g.addColorStop(.35,'#24272190');g.addColorStop(.72,'#26282045');g.addColorStop(1,'#24282000');c.fillStyle=g;c.fillRect(0,0,128,128);
 for(let j=0;j<24;j++){const a=rand()*Math.PI*2,r=10+rand()*42,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;c.fillStyle='#19201a25';c.beginPath();c.ellipse(x,y,4+rand()*13,2+rand()*8,a,0,Math.PI*2);c.fill()}
 if(d.kind==='crater'){ellipse(c,64,65,23,13,'#171d1e75');c.strokeStyle='#c0ad824d';c.lineWidth=2;c.beginPath();c.ellipse(65,67,25,14,0,.15,Math.PI);c.stroke()}if(d.kind==='wreck'){c.save();c.translate(64,64);c.rotate(rand()*3);c.fillStyle='#171d1e73';c.fillRect(-14,-7,28,14);c.fillRect(0,-2,21,3);c.restore()}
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
   ctx.globalAlpha=Math.sin(p*Math.PI)*.9;ctx.font='700 15px UIDisplay';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#122b33';ctx.strokeText('SECURED',e.x,e.y-110-p*17);ctx.fillStyle=color;ctx.fillText('SECURED',e.x,e.y-110-p*17);ctx.restore();continue;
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
function enemyTechnologies(b=battle){const tier=b?.mode==='survival'?Math.floor((b.wave-1)/3):b?.mission||0;const base=tier>=4?['logistics','m1a2','m1a3','composite','apache','hellfire','flak','guncrew','radar']:tier>=2?['logistics','m1a2','apache','flak']:[];return base.concat(tier>=5?['interceptor2']:[],tier>=4?['pointdefense','counterradar']:[],tier>=7?['lasergrid']:[],tier>=4?['warhead1','warhead2','booster1','booster2','magazines']:tier>=2?['warhead1','booster1']:[])}
function teamHas(owner,id,b=battle,p=profile){return owner===1?p.tech.includes(id):owner>1?enemyTechnologies(b).includes(id):false}
function defaultVehicle(kind,owner=1,b=battle,p=profile){if(owner===1)return p.equipped?.[kind]||(kind==='heli'?'huey':'abrams');const tier=b?.mode==='survival'?Math.floor((b.wave-1)/3):b?.mission||0;return kind==='heli'?(tier>=12?'wraith':tier>=9?'valkyrie':tier>=7?'kestrel':tier>=5?'comanche':tier>=3?'apache':tier>=1?'cobra':'huey'):(tier>=12?'obsidian':tier>=9?'bastion':tier>=7?'aegis':tier>=5?'vanguard':tier>=2?'sep':tier>=1?'lancer':'abrams')}
function baseVehicle(n,b=battle,p=profile){const kind=n.type==='air'?'heli':'tank';return n.vehicle&&VEHICLES[n.vehicle]?.kind===kind?n.vehicle:defaultVehicle(kind,n.owner,b,p)}
function unitPower(owner,kind,id){return vehicleStats(owner,id||defaultVehicle(kind,owner)).capture}
function defense(n,kind,attacker){return garrisonProtection(n,kind,attacker)*capturePenalty(n,kind)}
function baseSocketPosition(n,side){const p=baseGroundSocket(n,side);return{x:p.x,y:p.y-mountHeight(n)*p.k*.5}}
function gunPosition(n){return baseSocketPosition(n,1)}
function prepareBattle(b,p=profile){
  const savedGraph=b.roadGraph,legacy=!b.schema||b.schema<3;Object.assign(WORLD,b.world||{w:1600,h:950});b.roadGraph=null;b.shots=Array.isArray(b.shots)?b.shots:[];b.nextShot=Number.isFinite(b.nextShot)?b.nextShot:1;b.enemySupply=Number.isFinite(b.enemySupply)?b.enemySupply:130;
  retireStaging(b);
  for(const n of b.nodes){if(legacy&&n.type==='fort'&&n.gun===undefined)n.gun='cannon';n.gun=GUNS[n.gun]?n.gun:null;n.gunLevel=n.gun?clamp(Math.floor(n.gunLevel||1),1,3):0;n.gunAngle=Number.isFinite(n.gunAngle)?n.gunAngle:(n.owner===2?Math.PI:0);n.gunCooldown=Math.max(0,Number(n.gunCooldown)||0);n.disabledUntil=Math.max(0,Number(n.disabledUntil)||0);n.vehicle=VEHICLES[n.vehicle]?n.vehicle:null}
  b.roadGraph=restoreRoadLayout(b,graphFor(b.nodes,b.seed),savedGraph);
  for(const g of b.groups){
    const id=VEHICLES[g.vehicle]?.kind===g.kind?g.vehicle:defaultVehicle(g.kind,g.owner,b,p),stats=g.stats||vehicleStats(g.owner,id,b,p);g.vehicle=id;g.stats=stats;g.power=Number.isFinite(g.power)?g.power:stats.capture;g.speed=stats.speed;g.hp=g.n*stats.armor;g.initialN=Number.isFinite(g.initialN)&&g.initialN>=g.n?g.initialN:g.n;g.fireClock=Number.isFinite(g.fireClock)?g.fireClock:.15;g.turretAngle=Number.isFinite(g.turretAngle)?g.turretAngle:onPath(g,g.p).angle;g.hullAngle=Number.isFinite(g.hullAngle)?g.hullAngle:onPath(g,g.p).angle;g.recoil=0;g.flash=0;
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
  if(typeof options==='boolean')options={};const kind=options.kind||(source.type==='air'?'heli':'tank'),vehicle=options.vehicle||((source.type==='entry'||options.kind)?defaultVehicle(kind,owner):baseVehicle(source)),stats=vehicleStats(owner,vehicle);
  const plan=kind==='heli'?flightPlan(source,target):tankOrder(source,target,owner);if(kind==='tank'&&plan)target=battle.nodes[plan.targetId];if(target.type==='missile'&&target.owner===owner)return null;
  if(!plan||!Number.isFinite(plan.length)||plan.length<=0)return null;
  const g={id:battle.nextId++,owner,kind,vehicle,stats,n:count,initialN:count,hp:count*stats.armor,p:0,source:source.id,target:target.id,originId:source.id,...plan,speed:stats.speed,power:stats.capture,currentSpeed:0,bank:0,fireClock:.25,turretAngle:Math.atan2(plan.path[1].y-source.y,plan.path[1].x-source.x),hullAngle:Math.atan2(plan.path[1].y-source.y,plan.path[1].x-source.x),recoil:0,flash:0};battle.groups.push(g);return g;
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
    const offset=burst>1?(i%2?1:-1)*(sourceType==='base'?4:stats.style==='precision'?0:source.kind==='heli'?10:0):0,sx=from.x-Math.sin(angle)*offset,sy=from.y+Math.cos(angle)*offset;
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
    if(n.gunCooldown<=0&&angularError(n.gunAngle,a)<.17){const damageMultiplier=target.kind==='heli'?stats.air:stats.ground;queueVolley(n,target,'group',{...stats,damage:stats.damage*damageMultiplier}, {x:pos.x+Math.cos(a)*24,y:pos.y+Math.sin(a)*24-6},a,n.owner,'base');n.gunCooldown=stats.reload}
  }
}
function damageGroup(g,damage,owner){if(!g||g.owner===owner||g.n<=0||damage<=0)return 0;const before=g.n;g.hp=Math.max(0,g.hp-damage);g.n=g.hp/g.stats.armor;const lost=before-g.n;if(owner===1)battle.kills+=lost;if(before>0&&g.n<=.001){markDestroyed(g);if(owner===1&&has('salvage'))battle.supply=Math.min(500,battle.supply+upgradeValue('economy','salvage',3,1))}return lost}
function updateProjectiles(dt){
  const impacts=new Map(),groupById=new Map(battle.groups.map(g=>[g.id,g]));for(const s of battle.shots){if(s.targetType!=='group'){s.cancelled=true;continue}const waiting=s.t<0;s.t+=dt;if(waiting){const source=s.sourceType==='group'?groupById.get(s.sourceId):battle.nodes[s.sourceId];if(!source||source.owner!==s.owner||(s.sourceType==='group'&&source.n<=.001)||(s.sourceType==='base'&&source.disabledUntil>battle.time)){s.cancelled=true;continue}if(s.t>=0){const target=s.targetType==='group'?groupById.get(s.targetId):battle.nodes[s.targetId];if(!target||target.owner===s.owner||(s.targetType==='group'&&target.n<=0)){s.cancelled=true;continue}const pos=s.sourceType==='group'?groupPoint(source):gunPosition(source),a=s.sourceType==='group'?source.turretAngle:source.gunAngle,muzzle=s.sourceType==='group'?source.stats.muzzle:24;s.x=pos.x+Math.cos(a)*muzzle-Math.sin(a)*(s.sideOffset||0);s.y=pos.y+Math.sin(a)*muzzle+Math.cos(a)*(s.sideOffset||0)-(s.sourceType==='base'?6:source.kind==='tank'?3:0);source.flash=.10;source.flashOffset=s.sideOffset||0;source.recoil=s.style==='burst'?3.7:s.style==='tracer'?.6:2.3;const end=s.targetType==='group'?groupPoint(target):target;s.duration=clamp(dist({x:s.x,y:s.y},end)/(s.flightSpeed||900),.08,.85)}}if(s.t<0)continue;const target=s.targetType==='group'?groupById.get(s.targetId):battle.nodes[s.targetId];if(target){const p=s.targetType==='group'?groupPoint(target):target;s.tx=p.x;s.ty=p.y-(s.targetType==='base'?5:0)}if(s.t<s.duration)continue;
    if(target&&target.owner!==s.owner&&target.type!=='entry'&&(s.targetType==='base'||target.n>0)){const key=s.targetType+':'+s.targetId+':'+s.owner+':'+s.kind;let hit=impacts.get(key);if(!hit){hit={type:s.targetType,target,damage:0,owner:s.owner,kind:s.kind,style:s.style};impacts.set(key,hit)}hit.damage+=s.damage}
  }
  battle.shots=battle.shots.filter(s=>!s.cancelled&&s.t<s.duration);
  for(const hit of impacts.values()){
    const p=hit.type==='group'?groupPoint(hit.target):hit.target;
    if(hit.type==='group')damageGroup(hit.target,hit.damage,hit.owner);else{const amount=hit.damage/defense(hit.target,hit.kind,hit.owner),lost=Math.min(hit.target.units,amount);hit.target.units-=lost;if(hit.owner===1)battle.kills+=lost}
    addEffect(p.x,p.y,hit.style==='tracer'||hit.style==='precision'||hit.style==='sabot'?'spark':hit.style==='heavy'||hit.style==='burst'?'heavyHit':'hit',hit.owner);
  }
}
function simulate(dt){
 if(!battle||paused||modalOpen||home||battle.result)return;battle.time+=dt;battle.coolStrike=Math.max(0,battle.coolStrike-dt);battle.coolReinforce=Math.max(0,battle.coolReinforce-dt);const D=DIFF[battle.difficulty],own=battle.nodes.filter(n=>n.owner===1&&fieldBase(n));
 for(const n of battle.nodes){if(!n.owner||n.type==='entry'||TRAINING.active&&n.owner>1)continue;if(n.type==='missile'){if(n.units<capacity(n))n.units=Math.min(capacity(n),n.units+dt*productionRate(n));continue;}if(n.units<capacity(n))n.units=Math.min(capacity(n),n.units+dt*productionRate(n))}
 battle.supply=Math.min(500,battle.supply+dt*fieldIncome(1));
 for(const owner of battle.factions.filter(i=>i>1)){const state=factionState(owner),nodes=battle.nodes.filter(n=>n.owner===owner&&fieldBase(n));state.supply=Math.min(500,state.supply+dt*fieldIncome(owner));state.aiClock-=dt;if(state.aiClock<=0){state.aiClock=D.think*(battle.mode==='survival'?survivalPressure(battle.wave).think:1);aiTurn(owner)}}
 for(const g of battle.groups){const oldDistance=g.p*g.length;advanceMotion(g,dt);if(g.kind==='tank')for(const stop of g.stops||[]){if(stop.d<oldDistance-.001)continue;if(stop.d>g.p*g.length+.001)break;const n=battle.nodes[stop.id];if(n.owner!==g.owner&&n.id!==g.target){const end=g.path.findIndex(pt=>Math.hypot(pt.x-n.x,pt.y-n.y)<.01);g.path=g.path.slice(0,end+1);g.length=stop.d;g.target=n.id;g.route=g.route.slice(0,g.route.indexOf(n.id)+1);g.stops=g.stops.filter(v=>v.d<=stop.d);g.p=1;break}}}
 updateWeapons(dt);updateProjectiles(dt);updateMissiles(dt);
 const arrived=battle.groups.filter(g=>g.n>.001&&convoyHasArrived(g));battle.groups=battle.groups.filter(g=>g.n>.001&&!arrived.includes(g));for(const g of arrived)arrive(g);
 if(TRAINING.active){tickTutorial();return}
 resolveTheaterOutcome(dt);
}

function fieldBase(n){return n.type!=='entry'&&n.type!=='missile'}
function factionName(owner){return FACTIONS[owner]?.name||'Unknown faction'}
function mapShape(n,seed=0){const random=rng(seed+16016),scale=Math.sqrt(Math.max(0,n-7)/33),spread=.93+random()*.12;return{w:Math.round((1800+1100*scale)*spread),h:Math.round((1120+650*scale)/spread)}}
function bridgeYs(){return [WORLD.h*.25,WORLD.h*.50,WORLD.h*.75]}
function factionState(owner,b=battle){b.states=b.states||{};return b.states[owner]||(b.states[owner]={supply:owner===1?b.supply:60,aiClock:7+owner*.8,lastBuild:0,lastScout:0,intel:{}})}
function countVisible(viewer,n,b=battle){return !b||n.owner===0||n.owner===viewer||(b.states?.[viewer]?.intel?.[n.id]?.until||0)>b.time}
function visibleCount(viewer,n,b=battle){return countVisible(viewer,n,b)?Math.floor(n.units):null}
function revealGarrison(viewer,n,b=battle){if(!viewer)return;const s=factionState(viewer,b);s.intel[n.id]={until:b.time+3,lastCount:n.units,lastSeen:b.time,owner:n.owner};if(viewer!==1)s.aiClock=Math.min(s.aiClock,.65)}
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
 if(mode==='campaign'&&mission>=4){const hq=nodes.find(n=>n.owner===1&&n.name==='FOXTROT'),post=nodes.filter(n=>!n.owner&&n.type!=='missile').sort((a,c)=>dist(a,hq)-dist(c,hq))[0];if(post){post.owner=1;post.type=rule.types.includes('armor')?'armor':rule.types.find(t=>!['air','missile'].includes(t));post.name='SUPPORT POST'}}
                                                                                                   
 if(rule.types.includes('air')&&rule.types.some(t=>!['air','missile'].includes(t)))for(let owner=1;owner<=rule.rivals+1;owner++){const own=nodes.filter(n=>n.owner===owner);if(own.length>=2){if(own[0].type==='air')own[0].type=rule.types.includes('armor')?'armor':rule.types.find(t=>!['air','missile'].includes(t));own[1].type='air'}}
 for(const a of nodes){a.gun=a.type==='fort'||a.owner>1&&mission>=2&&a.type==='hq'?'cannon':a.owner>1&&mission>=3&&a.type==='air'&&a.id%3===0?'flak':null;a.gunLevel=a.gun?1:0}
 const created={schema:8,layoutVersion:16,balanceVersion:BALANCE_VERSION,nation:profile.command?.nation||'usa',world,allowed:[...rule.types],factions:Array.from({length:rule.rivals+1},(_,i)=>i+1),states:{},mode,mission,seed,runSeed:seed,reserveRounds:0,biome:rule.biome,nodes,groups:[],shots:[],missiles:[],decals:[],nextDecal:1,nextMissile:1,time:0,supply:FIELD_ECONOMY.start+(has('engineering')?10:0)+(has('rapidresponse')?8:0),enemySupply:60,wave:options.wave||1,clearedWaves:0,nextWave:190,aiClock:DIFF[profile.settings.difficulty].think+6,difficulty:profile.settings.difficulty,coolStrike:0,coolReinforce:0,nextId:1,nextShot:1,captures:0,kills:0,waveCleared:false,result:null,settled:false};initializeDefenses(created);created.nextWave=survivalPressure(created.wave,nodes.length).interval;return prepareBattle(created);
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

function baseKind(n){return n.type==='air'?'heli':n.type==='missile'?'missile':n.type==='entry'?null:'tank'}
function acceptsConvoy(n,g){return baseKind(n)===g.kind}
function capturePenalty(n,kind){return n.type==='missile'?12:baseKind(n)!==kind?2:1}
function isBaseFull(n){return n.owner>0&&n.type!=='entry'&&n.units>=capacity(n)-1e-6}
function flagState(n,time){const full=isBaseFull(n),top=n.y-91,hoist=full?0:27;return{full,poleTop:top,flagY:top+hoist,unfurled:full,width:full?29:5.5,height:full?17:23,wave:Math.sin(time*(full?5.3:2.0)+n.id)*(full?3.6:.18)}}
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

const FLAG_CLOTH=new Map(),FLAG_HOISTS=new WeakMap();
function flagCloth(nation){let im=FLAG_CLOTH.get(nation);if(im)return im;im=document.createElement('canvas');im.width=180;im.height=120;drawNationalFlag(im.getContext('2d'),nation,0,0,180,120);FLAG_CLOTH.set(nation,im);return im}
function flagClothOffset(u,time,id){return Math.sqrt(u)*(.78*Math.sin(time*3.8-u*7.3+id*.47)+.22*Math.sin(time*6.1-u*12.4+id*.47))*3.1}
function drawFlag(n,time){
 if(!n.owner)return;const f=flagState(n,time),x=n.x-64;let hoist=FLAG_HOISTS.get(n);if(!hoist){hoist={y:f.flagY,time};FLAG_HOISTS.set(n,hoist)}const dt=clamp(time-hoist.time,0,.1);hoist.y+=(f.flagY-hoist.y)*(1-Math.exp(-dt*7));hoist.time=time;const y=hoist.y;
 ctx.save();ctx.strokeStyle='#acb7a7';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,n.y-35);ctx.lineTo(x,f.poleTop);ctx.stroke();ctx.strokeStyle='#e2dfc980';ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(x+1,f.poleTop);ctx.lineTo(x+1,n.y-35);ctx.stroke();
 if(!f.unfurled){const sway=Math.sin(time*2.2+n.id)*.35;ctx.fillStyle=FACTIONS[n.owner].color;ctx.beginPath();ctx.moveTo(x+1,y);ctx.bezierCurveTo(x+5+sway,y+5,x+2+sway,y+10,x+4+sway,y+15);ctx.lineTo(x+2+sway,y+23);ctx.lineTo(x-.5,y+18);ctx.closePath();ctx.fill();ctx.strokeStyle='#1b302db3';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(x+2,y+2);ctx.quadraticCurveTo(x+3+sway,y+13,x+2,y+21);ctx.stroke();ctx.restore();return}
 const im=flagCloth(baseFlagNation(n.owner)),w=f.width,h=f.height,strips=12,step=w/strips;
 for(let i=0;i<strips;i++){const u=i/strips,u1=(i+1)/strips,a=flagClothOffset(u,time,n.id),b=flagClothOffset(u1,time,n.id);ctx.save();ctx.transform(1,(b-a)/step,0,1,x+i*step,y+a);ctx.drawImage(im,u*im.width,0,im.width/strips,im.height,0,0,step+.2,h);const shade=Math.sin(time*3.8-u*7.3+n.id*.47);ctx.fillStyle=shade>0?`rgba(245,241,211,${shade*.09})`:`rgba(15,27,26,${-shade*.16})`;ctx.fillRect(0,0,step+.2,h);ctx.restore()}
 ctx.fillStyle='#d4d3bd';ctx.beginPath();ctx.arc(x,f.poleTop,1.5,0,Math.PI*2);ctx.fill();ctx.restore();
}

function fortLabel(level){return FORT.names[clamp(Math.floor(level),0,6)]}
function fortResearch(level){return level===6?'networkedCitadels':level===3?'fortressDoctrine':level===4?'compositeCitadels':level===5?'autonomousFortress':null}
function maxFortification(n=null,b=battle,p=profile){if(n&&n.owner!==1)return b?.mode==='survival'?Math.min(6,2+Math.floor((b.wave-1)/6)):Math.min(3,1+Math.floor((b?.mission||0)/2));return p.tech.includes('networkedCitadels')?6:p.tech.includes('autonomousFortress')?5:p.tech.includes('compositeCitadels')?4:p.tech.includes('fortressDoctrine')?3:2}
function capacity(n,b=battle,p=profile){if(!n||n.type==='entry')return 0;const lv=clamp(n.level||0,0,6);if(n.type==='missile')return FORT.missile[lv]+missileStats(n.owner,b,p,baseMissile(n,b,p)).capacity-3;const base=FORT[n.type==='air'?'heli':'tank'][lv];if(lv===0)return base;return upgradeValue('base','capacity',base+(teamHas(n.owner,'arsenal',b,p)?3:0),n.owner,b,p)}
function productionRate(n,b=battle,p=profile){if(!n?.owner||n.type==='entry')return 0;const pressure=n.owner>1&&b?.mode==='survival'?survivalPressure(b.wave,b.nodes.length).production:1;if(n.type==='missile')return missileStats(n.owner,b,p,baseMissile(n,b,p)).production*FORT.rate[n.level]*pressure;const boost=n.owner===1?(teamHas(1,'logistics',b,p)?1.10:1):(DIFF[b?.difficulty||'balanced'].rate);return TYPES[n.type].rate*FORT.rate[n.level]*boost*pressure*upgradeValue('base','production',n.owner===1?(nationalDoctrine(b,p).production||1):1,n.owner,b,p)}
function fieldIncome(owner,b=battle,p=profile){const own=b.nodes.filter(n=>n.owner===owner&&fieldBase(n));return upgradeValue('economy','supply',(FIELD_ECONOMY.base+own.length*FIELD_ECONOMY.perBase+own.filter(n=>n.type==='relay').length*FIELD_ECONOMY.relay)*(teamHas(owner,'network',b,p)?1.15:1),owner,b,p)}
function vehicleStats(owner,id,b=battle,p=profile){const v=VEHICLES[id]||VEHICLES.abrams,s={...v},h=t=>teamHas(owner,t,b,p);if(v.kind==='tank'){if(h('sabot')){s.damage*=1.08;s.capture*=1.08}if(h('composite'))s.armor*=1.08;if(h('hardkill')){s.armor*=1.08;s.range+=8}if(h('autoloader'))s.reload*=.90;if(h('stabilizer'))s.turn*=1.35}else{if(h('rotors'))s.speed*=1.12;if(h('hellfire')){s.damage*=1.15;s.capture*=1.15}if(h('flares'))s.armor*=1.10;if(h('shrouded')){s.armor*=1.08;s.speed*=1.04}if(h('datalink')){s.range+=12;s.turn*=1.15}}s.yaw=s.yaw||(v.kind==='tank'?1.35:2);s.accel=s.accel||(v.kind==='tank'?28:48);if(h('ceramics')&&v.kind==='tank'){s.armor*=1.07;s.accel*=1.06}if(h('flybywire')&&v.kind==='heli'){s.yaw*=1.12;s.accel*=1.12}if(owner>1&&b?.mode==='survival'){const pressure=survivalPressure(b.wave,b.nodes.length);s.damage*=pressure.damage;s.armor*=pressure.armor;s.speed*=Math.min(1.10,1+(b.wave-1)*.003)}return applyVehicleModules(s,owner,b,p)}
function garrisonProtection(n,kind,attacker){let fort=FORT.defense[n.level]+(teamHas(n.owner,'emplacements')?n.level*.02:0);if(kind==='heli'&&teamHas(attacker,'avionics'))fort=1+(fort-1)*.5;return upgradeValue('base','defense',fort*(n.type==='fort'?1.10:1)*(teamHas(n.owner,'reactivedefense')?1.08:1),n.owner)}
function missileProtection(n,penetration=0,b=battle,p=profile){let extra=FORT.blast[n.level]-1+(n.type==='fort'?.10:0)+(teamHas(n.owner,'blastarmor',b,p)?.15:0);extra=upgradeValue('base','blast',extra,n.owner,b,p);return 1+extra*(1-clamp(penetration,0,.8))}
function missileStats(owner,b=battle,p=profile,modelId=null){const h=id=>teamHas(owner,id,b,p),v=MISSILE_MODELS[modelId||defaultMissile(owner,b,p)]||MISSILE_MODELS.trident;return applyMissileModules({model:v.id,damage:(3.2+(h('warhead1')?.6:0)+(h('warhead2')?.8:0)+(h('terminal')?.6:0))*v.damage,capacity:3+(h('magazines')?1:0)+(h('hardensilos')?1:0),production:(1/50)*(h('fabrication')?1.20:1)*(h('terminal')?1.10:1),flightSpeed:v.speed*(h('booster1')?1.15:1)*(h('booster2')?1.18:1)*(h('terminal')?1.08:1),radius:(58+(h('blastcontrol')?10:0))*v.radius,hp:v.hp+(h('evasivebus')?.25:0),penetration:v.penetration},owner,b,p)}
function missileCapacity(n,b=battle,p=profile){return FORT.missile[n.level]+missileStats(n.owner,b,p,baseMissile(n,b,p)).capacity-3}
function gunStats(n,b=battle,p=profile){if(!GUNS[n.gun])return null;const d=GUNS[n.gun],lv=clamp(n.gunLevel||1,1,3),h=id=>teamHas(n.owner,id,b,p);return applyWeaponModules({...d,level:lv,range:(d.range+(lv-1)*10)*(h('radar')?1.10:1),damage:d.damage*(1+(lv-1)*.20)*(h('guncrew')?1.10:1),reload:d.reload*Math.pow(.95,lv-1)*(h('gunbarrels')?.88:1),turn:d.turn*(h('guncrew')?1.20:1)},'gun',n.owner,b,p)}
function counterStats(n,b=battle,p=profile){const v=defenseModel(n);if(!v)return null;const h=id=>teamHas(n.owner,id,b,p);return applyWeaponModules({...v,range:v.range*(h('counterradar')?1.10:1)+(h('redundancy')?25:0),damage:v.damage*(h('redundancy')?1.12:1),reload:v.reload*(h('capacitors')?.85:1)},'counter',n.owner,b,p)}
function fortifyCost(n){return n&&n.level<6?Math.floor(upgradeValue('economy','fortCost',FORT.cost[n.level]*(has('engineering')?.90:1),1)):0}
function fortify(){if(!battle||home||paused||modalOpen||battle.result)return false;const n=battle.nodes[selected[0]];if(!n||n.owner!==1||n.type==='entry'||n.level>=6||n.level>=maxFortification(n))return false;const cost=fortifyCost(n);if(battle.supply<cost)return false;battle.supply-=cost;n.level++;requestAtlas(baseArtKey(n.type,n.owner,n.level,baseAppearance(n))).catch(()=>{});requestAtlas('front-'+baseArtKey(n.type,n.owner,n.level,baseAppearance(n))).catch(()=>{});addEffect(n.x,n.y,'capture',1);tone('upgrade');save();updateHUD();toast(n.name+' · fortification '+fortLabel(n.level)+' · '+capacity(n)+' capacity');return true}
function reinforce(){if(!battle||home||paused||modalOpen||battle.result||battle.coolReinforce>0||battle.supply<FIELD_ECONOMY.reinforceCost)return false;const n=battle.nodes[selected[0]];if(!n||n.owner!==1||!fieldBase(n)||n.units>=capacity(n)-.001)return false;const count=Math.min(capacity(n)-n.units,upgradeValue('economy','reserves',has('reserves')?6:4,1));battle.supply-=FIELD_ECONOMY.reinforceCost;battle.coolReinforce=55*(has('rapidresponse')?.80:1);n.units+=count;addEffect(n.x,n.y,'park',1);tone('order');save();updateHUD();return true}
function installCost(n,kind){if(!GUNS[kind])return Infinity;const base=GUNS[kind].cost*(n.gun===kind?.70+(n.gunLevel||1)*.30:1);return Math.floor(base*(has('sentry')?.90:1))}
function installGun(kind){const n=battle?.nodes[selected[0]],d=GUNS[kind];if(!n||n.owner!==1||n.type==='entry'||battle.result||!d||(d.unlock&&!has(d.unlock)))return false;const max=has('hardpoint')?3:2;if(n.gun===kind&&n.gunLevel>=max)return false;const cost=installCost(n,kind);if(battle.supply<cost)return false;battle.supply-=cost;n.gunLevel=n.gun===kind?n.gunLevel+1:1;n.gun=kind;n.gunCooldown=.5;n.gunAngle=n.gunAngle||0;if(has('reactivedefense')&&fieldBase(n)&&n.units<capacity(n))n.units=Math.min(capacity(n),n.units+1);save();tone('upgrade');updateHUD();return true}
function planningCount(viewer,n,b=battle){if(countVisible(viewer,n,b)){const seen=b.states?.[viewer]?.intel?.[n.id];if(seen){seen.lastCount=n.units;seen.lastSeen=b.time}return Math.floor(n.units+1e-6)}const seen=b.states?.[viewer]?.intel?.[n.id];if(seen&&seen.owner===n.owner)return Math.min(Math.max(capacity(n,b),seen.lastCount),seen.lastCount+Math.max(0,b.time-seen.lastSeen)*productionRate(n,b));return n.type==='missile'?1:Math.min(capacity(n,b)*.5,4+n.level*3)}
function survivalPressure(wave,n=24){const w=Math.max(0,wave-1);return{units:Math.round((3+Math.min(7,w*.25))*Math.sqrt(n/24)),groups:Math.min(6,2+Math.floor(w/5)),production:Math.min(1.70,1+w*.022),damage:Math.min(1.40,1+w*.012),armor:Math.min(1.32,1+w*.009),think:Math.max(.68,1-w*.012),interval:Math.max(110,190-w*2),fortMax:Math.min(6,1+Math.floor(w/5))}}
function admitConvoy(g,n,amount=g.n){const admitted=Math.min(amount,g.n);if(admitted>0){beginArrivalVisual(g,n,admitted);n.units+=admitted;g.n-=admitted;g.hp=g.n*g.stats.armor}return admitted}
function arrive(g){const n=battle.nodes[g.target];if(!n||n.type==='entry')return;if(n.owner===g.owner){if(!acceptsConvoy(n,g))returnFromSite(g,n);else admitConvoy(g,n);return}const old=n.owner,def=defense(n,g.kind,g.owner),defenders=Math.floor(n.units+1e-6),damage=g.n*g.power/def;if(defenders<=damage+1e-9){const remaining=Math.max(0,g.n-defenders*def/g.power),mustReturn=n.type==='missile'||!acceptsConvoy(n,g);if(g.owner===1)battle.kills+=defenders;n.owner=g.owner;n.units=0;n.vehicle=null;n.missileModel=null;n.gunCooldown=.8;n.disabledUntil=0;g.n=remaining;g.hp=remaining*g.stats.armor;addEffect(n.x,n.y,'capture',g.owner);if(g.owner===1){tone('capture');battle.captures++;if(!n.captured){battle.supply=Math.min(500,battle.supply+(has('recovery')?FIELD_ECONOMY.recovery:FIELD_ECONOMY.capture));n.captured=true}signal(n.name+' secured'+(mustReturn?' · survivors returning.':'.'))}else if(old===1){tone('warning');selected=selected.filter(id=>id!==n.id);toast(factionName(g.owner)+' captured '+n.name)}revealGarrison(g.owner,n);if(old)revealGarrison(old,n);if(remaining>.001){if(mustReturn)returnFromSite(g,n);else admitConvoy(g,n)}else markDestroyed(g)}else{if(g.owner===1)battle.kills+=Math.min(defenders,damage);n.units=Math.max(0,n.units-damage);markDestroyed(g);revealGarrison(g.owner,n);if(old)revealGarrison(old,n)}}

function initializeDefenses(b){const level=b.wave||1,random=rng(b.seed+0x121212),survival=b.mode==='survival',maximum=survival?survivalPressure(level,b.nodes.length).fortMax:[0,1,1,2,2,3][b.mission],used={};for(const owner of b.factions)used[owner]={fort:0,guns:0};
 for(const n of b.nodes){const player=n.owner===1,enemy=n.owner>1,roll=random(),cap=player?(survival?Math.min(2,Math.floor((level-1)/5)+1):Math.min(2,Math.floor(b.mission/2))):maximum;let lv=0;
  if(cap>0&&roll<(enemy?.38:player?.28:.28))lv=1;if(cap>=2&&roll<.11+Math.min(.08,(level-1)*.004))lv=2;if(cap>=3&&roll<.055)lv=3;if(cap>=4&&roll<.022)lv=4;if(cap>=5&&roll<.010)lv=5;if(cap>=6&&roll<.004)lv=6;
  if(n.owner){const budget=player?Math.min(4,1+Math.floor((level-1)/5)+(survival?0:Math.floor(b.mission/2))):Math.min(7,1+Math.floor((survival?level-1:b.mission*2)/4));lv=Math.min(lv,Math.max(0,budget-used[n.owner].fort));used[n.owner].fort+=lv}
  n.level=lv;n.gun=null;n.gunLevel=0;n.counterLevel=0;n.counterModel=null;
  const gunChance=survival?Math.min(.30,.08+(level-1)*.012):b.mission===0?0:.08+b.mission*.027;if(random()<gunChance&&(!n.owner||used[n.owner].guns<(level>10?2:1))){n.gun=n.type==='air'?'flak':(survival?level>=9:b.mission>=4)&&random()<.20?'vulcan':'cannon';n.gunLevel=(survival&&level>=12||!survival&&b.mission>=4)&&random()<.18?2:1;if(n.owner)used[n.owner].guns++}
  if((survival?level>=12:b.mission>=4)&&n.owner>1&&random()<.08){n.counterLevel=1;n.counterModel='sentinel'}
  const capUnits=capacity(n,b);if(n.type==='missile')n.units=1+(random()<.12&&lv>0?1:0);else if(player)n.units=Math.max(4,Math.floor(capUnits*(.61+random()*.12)))+(has('reserves')?2:0);else if(enemy)n.units=Math.max(3,Math.floor(capUnits*(.42+random()*.14+Math.min(.12,(level-1)*.006))));else n.units=Math.max(2,Math.floor(capUnits*(.16+random()*.13)));n.units=Math.min(capUnits,n.units);
 }
                                                                                                         
 if(!survival&&b.mission>0){const own=b.nodes.filter(n=>n.owner===1),hq=own.find(n=>n.name==='FOXTROT')||own[0];hq.level=b.mission>=4?2:1;let budget=4-hq.level;for(const n of own.filter(n=>n!==hq)){n.level=Math.min(n.level,budget);budget-=n.level}for(const n of own)n.units=Math.min(capacity(n,b),Math.floor(capacity(n,b)*.68)+(has('reserves')?2:0))}
                                                                                        
 if(!survival&&b.mission===0){for(const n of b.nodes){n.level=0;n.gun=null;n.gunLevel=0;n.units=n.owner===1?(n.name==='FOXTROT'?12:9):n.owner>1?8:2+(n.id%3)}}
 for(const n of b.nodes)if(n.owner===1&&fieldBase(n))n.units=Math.min(capacity(n,b),n.units+1);b.balanceVersion=BALANCE_VERSION;return b;
}
function migrateBalancedBattle(b,p=profile){if(b.balanceVersion===BALANCE_VERSION)return b;const oldCaps={hq:110,armor:85,air:70,relay:65,fort:95};for(const n of b.nodes){const lv=n.level||0,bonus=n.owner===1?(p.tech.includes('arsenal')?20:0)+(p.tech.includes('modularDepots')?10:0)+(p.tech.includes('subsurfaceStores')?10:0):0,old=n.type==='missile'?10+lv*2+(teamHas(n.owner,'magazines',b,p)?6:0)+(teamHas(n.owner,'hardensilos',b,p)?4:0):oldCaps[n.type]+lv*25+bonus;n.units=Math.min(capacity(n,b,p),Math.max(0,n.units*capacity(n,b,p)/(old||1)))}for(const g of b.groups){const ratio=g.kind==='heli'?1/7:1/6;g.n*=ratio;g.initialN=(g.initialN||g.n/ratio)*ratio;g.stats=vehicleStats(g.owner,g.vehicle,b,p);g.speed=g.stats.speed;g.power=g.stats.capture;g.hp=g.n*g.stats.armor}for(const s of b.shots||[])s.damage*=s.sourceType==='base'?.15:1/6;for(const m of b.missiles||[])m.damage*=.32;b.supply=Math.min(300,b.supply/3);for(const state of Object.values(b.states||{}))state.supply=Math.min(300,(state.supply||0)/3);b.balanceVersion=BALANCE_VERSION;return b}
                                                                                 
function availableStrength(n,b=battle){return n&&fieldBase(n)?Math.floor(n.units):0}
function sendStrength(source,target,count,owner=source.owner){const ready=Math.min(Math.floor(count),Math.floor(source.units));if(ready<1)return[];const g=force(source,target,ready,owner);if(!g)return[];source.units-=ready;return[g]}
function dispatch(ids,targetId,ratio=fraction){if(!battle||battle.result||paused||modalOpen||home||!Number.isFinite(ratio)||ratio<=0)return false;const target=battle.nodes[targetId];if(!target)return false;if(ids.length===1&&battle.nodes[ids[0]]?.type==='missile')return target.owner!==1&&launchMissile(ids[0],target.x,target.y,1,ratio);if(target.type==='entry')return false;let sent=0,blocked=0;const destinations=new Set();for(const id of new Set(ids)){const n=battle.nodes[id];if(!n||n.owner!==1||!fieldBase(n)||n.id===targetId)continue;const count=Math.floor(n.units*Math.min(1,ratio));if(count<1)continue;const groups=sendStrength(n,target,count);if(groups.length)for(const g of groups){sent+=g.n;destinations.add(g.target)}else blocked++}if(sent){tone('order');tutorial=3;toast(Math.floor(sent)+' units dispatched to '+[...destinations].map(id=>battle.nodes[id].name).join(', ')+(destinations.size!==1||!destinations.has(target.id)?' · tanks park at the next base; issue a new order to continue.':'')+(blocked?' · some bases cannot dispatch':''));save();updateHUD();return true}if(blocked)toast('No clear road route. Capture the intervening strongpoints, or use helicopters.');return false}
function settleLegacyReinforcements(b){for(const g of b.groups){if(g.waiting){const n=b.nodes[g.target];if(n&&n.owner===g.owner&&acceptsConvoy(n,g)){n.units+=g.n;g.n=0;g.hp=0}else{g.p=1;g.parkingTime=.36}}delete g.waiting}b.groups=b.groups.filter(g=>g.n>0);b.rulesVersion=14;return b}

function aiTurn(owner=2){const b=battle,D=DIFF[b.difficulty],state=factionState(owner),own=b.nodes.filter(n=>n.owner===owner&&fieldBase(n)),random=rng(b.seed+Math.floor(b.time)*47+b.wave*13+owner*997);aiMissile(owner);aiCountermeasure(owner);if(!own.length)return;
 const incomingHostile=id=>b.groups.filter(g=>g.target===id&&g.owner!==owner).reduce((s,g)=>s+g.n*g.power,0),targets=b.nodes.filter(n=>n.owner!==owner&&n.type!=='entry');
 for(const n of own){const threat=incomingHostile(n.id)-incoming(n.id,owner);if(threat>n.units*1.1+1){const donors=own.filter(a=>a!==n&&baseKind(a)===baseKind(n)&&a.units>4&&incomingHostile(a.id)<a.units*.5&&pathFor(a,n,a.type==='air'?'heli':'tank',b.seed)).sort((a,c)=>dist(a,n)-dist(c,n)),a=donors[0];if(a){const count=Math.min(Math.floor(a.units*.65),Math.ceil(threat-n.units+1),Math.floor(capacity(n)-n.units));if(count>=2&&sendStrength(a,n,count).length)return}}}
 const plans=[];for(const from of own){if(availableStrength(from)<4)continue;const kind=baseKind(from),v=vehicleStats(owner,baseVehicle(from));for(const to of targets){const path=pathFor(from,to,kind,b.seed);if(!path)continue;const length=totalLength(path),eta=length/v.speed,power=v.capture/defense(to,kind,owner),gun=gunStats(to),attrition=gun?(kind==='heli'?gun.air:gun.ground)*gun.damage/gun.reload*Math.min(5,gun.range/v.speed)/v.armor:0,growth=to.owner?Math.min(3,eta*productionRate(to,b)*.65):0,estimate=planningCount(owner,to),need=(estimate+growth+attrition+(to.type==='missile'?.10:.7))*D.risk/power-incoming(to.id,owner)/power;
  if(need<.5||need>availableStrength(from)-1)continue;plans.push({from,to,need,score:(to.owner?8:10)+(baseKind(to)===kind?2:-3)+(to.type==='missile'?1:0)+(to.type==='relay'?1:0)-length*.009-need*.20+random()*1.8})}}
 plans.sort((a,c)=>c.score-a.score);if(plans.length){const a=plans[0],amount=Math.min(Math.floor(availableStrength(a.from)-1),Math.ceil(Math.max(a.need,availableStrength(a.from)*.58)));if(amount>0&&sendStrength(a.from,a.to,amount).length)return}
 for(const target of targets.slice().sort((a,c)=>planningCount(owner,a)-planningCount(owner,c))){const donors=own.filter(a=>availableStrength(a)>=5&&pathFor(a,target,baseKind(a),b.seed)&&incomingHostile(a.id)<a.units*.5).sort((a,c)=>dist(a,target)-dist(c,target)).slice(0,4),need=(planningCount(owner,target)+(target.type==='missile'?.05:1.2))*D.risk-incoming(target.id,owner),sum=donors.reduce((s,n)=>s+Math.floor(availableStrength(n)*.80)*unitPower(owner,baseKind(n),baseVehicle(n))/defense(target,baseKind(n),owner),0);if(need>0&&sum>need*1.15){for(const n of donors){const count=Math.floor(availableStrength(n)*.80);sendStrength(n,target,count)}return}}
 if(b.time-state.lastScout>26){const target=targets.filter(n=>n.owner&&!countVisible(owner,n)).sort((a,c)=>Math.min(...own.map(n=>dist(n,a)))-Math.min(...own.map(n=>dist(n,c))))[0],source=target&&own.filter(n=>availableStrength(n)>=8&&pathFor(n,target,baseKind(n),b.seed)).sort((a,c)=>dist(a,target)-dist(c,target))[0];if(source&&sendStrength(source,target,1).length){state.lastScout=b.time;return}}
 const front=n=>Math.min(...targets.map(t=>dist(n,t)),WORLD.w),routes=[];for(const from of own){if(availableStrength(from)<capacity(from)*.72)continue;for(const to of own){if(to===from||baseKind(to)!==baseKind(from)||to.units+incoming(to.id,owner)>=capacity(to)*.70||!pathFor(from,to,baseKind(from),b.seed))continue;const gain=front(from)-front(to);if(gain>60)routes.push({from,to,gain})}}routes.sort((a,c)=>c.gain-a.gain);if(routes.length){const {from,to}=routes[0],count=Math.floor(Math.min(availableStrength(from)*.65,capacity(to)-to.units-incoming(to.id,owner)));if(count>=2&&sendStrength(from,to,count).length)return}
                                                                                                       
 const siege=[];for(const from of own){if(availableStrength(from)<capacity(from)*.94||incomingHostile(from.id)>from.units*.3)continue;const kind=baseKind(from),strength=availableStrength(from)*unitPower(owner,kind,baseVehicle(from));for(const to of targets){if(!to.owner||to.type==='missile'||!pathFor(from,to,kind,b.seed)||incoming(to.id,owner)>1)continue;const need=planningCount(owner,to)*defense(to,kind,owner);if(need>=strength*.82&&need<=strength*1.45)siege.push({from,to,score:need/strength+dist(from,to)*.001})}}siege.sort((a,c)=>a.score-c.score);if(siege.length){const {from,to}=siege[0],count=Math.floor(availableStrength(from)*.92);if(sendStrength(from,to,count).length)return}
 if(b.time>65&&b.time-state.lastBuild>30){const n=own.slice().sort((a,c)=>front(a)-front(c))[0];if(!n)return;const cost=(!n.gun?GUNS[n.type==='air'?'flak':'cannon'].cost:Math.floor(FORT.cost[n.level]||999));if(state.supply<cost+18)return;if(!n.gun){n.gun=n.type==='air'?'flak':'cannon';n.gunLevel=1}else if(n.level<maxFortification(n)&&n.level<6)n.level++;else return;state.supply-=cost;state.lastBuild=b.time}
}
function aiCountermeasure(owner){if(battle.time<100||!teamHas(owner,'pointdefense'))return;const state=factionState(owner);if(battle.time-(state.lastCounterBuild||0)<45)return;const candidates=battle.nodes.filter(n=>n.owner===owner&&n.type!=='entry'&&(n.counterLevel||0)<3&&teamHas(owner,COUNTER_SYSTEMS[(n.counterLevel||0)+1].unlock)).sort((a,c)=>(a.counterLevel||0)-(c.counterLevel||0)||c.level-a.level),n=candidates[0];if(!n||state.supply<counterCost(n)+24)return;state.supply-=counterCost(n);n.counterLevel=(n.counterLevel||0)+1;n.counterModel=null;n.counterCooldown=.4;n.counterAngle=0;state.lastCounterBuild=battle.time}
function spawnWave(){if(battle.waveCleared){advanceSurvivalTheater();return}const b=battle,pressure=survivalPressure(b.wave,b.nodes.length);b.reserveRounds=(b.reserveRounds||0)+1;b.nextWave=pressure.interval;let delivered=0;for(const owner of b.factions.filter(i=>i>1)){const bases=b.nodes.filter(n=>n.owner===owner&&fieldBase(n)).sort((a,c)=>a.units/capacity(a)-c.units/capacity(c));for(const n of bases.slice(0,2)){const add=Math.min(Math.max(0,capacity(n)-n.units),Math.ceil(pressure.units/2));n.units+=add;delivered+=add;if(add)addEffect(n.x,n.y,'park',owner)}factionState(owner).aiClock=Math.min(factionState(owner).aiClock,1)}toast(delivered?'Rival reserves reached their occupied bases.':'No reserve capacity remains.');save()}
function advanceSurvivalTheater(){const old=battle,level=old.wave+1,runSeed=old.runSeed||old.seed,nation=old.nation,commandNations=old.commandNations,carry=Math.min(150,Math.max(45,old.supply*.60)),cleared=old.clearedWaves,next=makeBattle('survival',0,{seed:runSeed+level*7919,wave:level});Object.assign(old,next,{nation,commandNations,wave:level,runSeed,clearedWaves:cleared,supply:carry,nextWave:survivalPressure(level,next.nodes.length).interval,reserveRounds:0});battle=old;profile.bestWave=Math.max(profile.bestWave,level);loadBattle(old);toast('SURVIVAL '+level+' · '+old.nodes.length+' bases · '+(old.factions.length-1)+' rivals');tone('order');save()}

function activateBattle(b){battle=prepareBattle(b);resetCamera();ARRIVAL_VISUALS.length=0;WRECK_VISUALS.length=0;hover=null;pointer.down=false;home=false;paused=false;modalOpen=false;selected=[];applyCommandIdentity();speed=1;targeting=false;effects=[];trails=[];tutorial=b.time<12?0:3;terrain=generateTerrain(b.seed,b.biome,b.nodes);$('modal').classList.add('hidden');setHomeUI(false);$('speedBtn').textContent='1×';$('pauseBtn').textContent='Ⅱ';$('pauseFlag').classList.add('hidden');$('crosshair').style.display='none';$('missionCode').textContent=b.mode==='survival'?'SURVIVAL / ENDLESS THEATER':`OPERATION ${String(b.mission+1).padStart(2,'0')} / KESTREL CAMPAIGN`;$('missionTitle').textContent=b.mode==='survival'?'Against the horizon':MISSIONS[b.mission].name;$('missionObjective').textContent=b.mode==='survival'?'HOLD YOUR BASES · SURVIVE THE INCURSIONS':'CAPTURE ALL HOSTILE BASES AND CONVOYS';$('weatherLabel').textContent=`${b.mode==='survival'?'FRONTIER':MISSIONS[b.mission].region.toUpperCase()} · ${b.biome==='snow'?'−8':b.biome==='green'?'21':'34'}° C`;$('waveHud').classList.toggle('hidden',b.mode!=='survival');save();updateHUD();canvas.focus({preventScroll:true});tone('order')}
function loadBattle(b){openModal('<section class="panel report" data-loading="true"><div class="eyebrow">ESTABLISHING COMMAND LINK</div><h2 id="modalTitle">Loading battlefield</h2><p>Your formations and full-resolution artwork are taking position.</p></section>');const token=ART.dialogToken;artReady.then(()=>ensureBattleArt(b)).then(()=>warmBattleArt(b)).then(()=>{if(token===ART.dialogToken)requestAnimationFrame(()=>{if(token===ART.dialogToken)activateBattle(b)})})}
function setHomeUI(on){$('tutorialBtn').classList.toggle('hidden',!on);$('factionPanel').classList.toggle('hidden',on);$('homeScreen').classList.toggle('has-save',!!profile.battle);$('zoomControls').classList.toggle('hidden',on);for(const id of ['homeScreen','homeShade','homeCoords','homeMapLabel'])$(id).classList.toggle('hidden',!on);$('battleHud').classList.toggle('hidden',on);$('selectionHint').classList.toggle('hidden',on);$('waveHud').classList.toggle('hidden',on||battle?.mode!=='survival');$('commandBar').classList.toggle('hidden',on);$('missionHud').classList.toggle('hidden',on);$('speedBtn').disabled=on;$('pauseBtn').disabled=on;$('sendControls').querySelectorAll('button').forEach(b=>b.disabled=on)}
function goHome(){if(TRAINING.active){exitTutorial();return}ARRIVAL_VISUALS.length=0;WRECK_VISUALS.length=0;cleanupDialogObservers();setMainTab('operations');if(!battle){Object.assign(WORLD,{w:1800,h:1050});terrain=ART.homeTerrain||generateTerrain(410,'desert',mapNodes)}if(battle&&!battle.result)save();home=true;modalOpen=false;paused=false;selected=[];hover=null;targeting=false;$('crosshair').style.display='none';$('modal').classList.add('hidden');$('pauseFlag').classList.add('hidden');setHomeUI(true);$('selectedName').textContent='Theater command';$('selectedDetail').textContent='AWAITING DEPLOYMENT';$('supplyCount').textContent='—';['upgradeBtn','strikeBtn','reinforceBtn'].forEach(id=>$(id).disabled=true);updateWallet()}
function endBattle(win){if(!battle||battle.settled)return;battle.settled=true;battle.result=win?'victory':'defeat';paused=true;let reward=0,intelReward=0;if(win){let m=MISSIONS[battle.mission],first=!profile.completed.includes(battle.mission);reward=first?m.reward:Math.floor(m.reward*.45);intelReward=first?m.intel:Math.max(1,Math.floor(m.intel*.4));if(first)profile.completed.push(battle.mission);profile.credits+=reward;profile.intel+=intelReward;profile.wins++}else if(battle.mode==='campaign'){reward=25+Math.min(70,battle.captures*8);intelReward=battle.captures>2?1:0;profile.credits+=reward;profile.intel+=intelReward}
 battle.reward={credits:reward,intel:intelReward};profile.bestWave=Math.max(profile.bestWave,battle.mode==='survival'?battle.wave:0);profile.battle=null;save();updateWallet();tone(win?'victory':'defeat');report(win,reward,intelReward);
}
function techReady(t){return(t.pre||[]).every(has)}
function vehicleUnlocked(id){const v=VEHICLES[id]||MISSILE_MODELS[id];return !!v&&(!v.unlock||has(v.unlock))}
function vehiclePortrait(id){if(id?.includes(':'))return hardwarePortrait(id);if(ART.portraits?.has(id))return ART.portraits.get(id);if(MISSILE_MODELS[id])return missilePortrait(id);const required=vehicleArtKeys(id);if(required.some(k=>!ART[k])){ensureVehicleArt(id);return ''}
  if(!ART.ready)return '';if(!ART.portraits)ART.portraits=new Map();if(ART.portraits.has(id))return ART.portraits.get(id);
  const v=VEHICLES[id],off=document.createElement('canvas');off.width=1200;off.height=840;const c=off.getContext('2d');c.scale(4,4);c.imageSmoothingQuality='high';
  if(v.kind==='tank'){drawTankModel(c,147,120,Math.PI/4,Math.PI/4,1,2.9,v,0)}else drawAircraftModel(c,148,126,Math.PI/4,1,v.jets?2.8:v.id==='kestrel'?2.2:1.85,0,v,false,true);
  const url=off.toDataURL('image/png');off.width=off.height=1;ART.portraits.set(id,url);return url;
}
function loadoutSummary(kind){const id=profile.equipped[kind],v=VEHICLES[id]||MISSILE_MODELS[id];return`<button class="fleet-summary" data-act="garage" data-kind="${kind}"><img alt="${v.name}" src="${vehiclePortrait(id)}"><span><small>${kind==='tank'?'ARMORED FLEET':kind==='missile'?'STRATEGIC MISSILES':'AVIATION WING'}</small><strong>${v.name}</strong><em>${v.role} · configure →</em></span></button>`}
function showGunShop(){const n=battle?.nodes[selected[0]];if(!n||n.owner!==1||n.type==='entry'){toast('Select an allied strongpoint to install defensive weapons.');return}
  const artKeys=['counter-systems','counter-advanced',...Object.keys(GUNS).map(k=>'guns-'+(GUNS[k].art*3+(n.gun===k?n.gunLevel:1)-1))];if(artKeys.some(k=>!ART[k]||(RASTER_STATE.get(k)?.factor||1)>1.01)){openModal('<section class="panel" data-loading="true"><h2 id="modalTitle">Loading weapon artwork</h2></section>');const token=ART.dialogToken;Promise.all(artKeys.map(key=>requestRetinaAtlas(key,1))).then(()=>{if(modalOpen&&token===ART.dialogToken)showGunShop()});return}
  openModal(`<section class="panel gun-panel">${panelHead('STRONGPOINT ARMORY',esc(n.name)+' / defensive weapons',`<span class="armory-supply">${Math.floor(battle.supply)}<small>FIELD SUPPLY</small></span>`)}<p class="armory-intro">Gun mounts track and fire automatically at hostile convoys within range. Installed weapons remain with a captured base. Neutral emplacements defend themselves when attacked.</p><div class="gun-grid">${Object.entries(GUNS).map(([id,g])=>{const installed=n.gun===id,level=installed?n.gunLevel:0,max=has('hardpoint')?3:2,locked=g.unlock&&!has(g.unlock),cost=installCost(n,id),full=installed&&level>=max,stats=gunStats({...n,gun:id,gunLevel:installed?Math.min(3,level+1):1});return`<article class="gun-card ${installed?'equipped':''}"><span class="eyebrow">${installed?'INSTALLED · LEVEL '+level:'WEAPON MOUNT'}</span><h3>${g.name}</h3><div class="gun-preview" data-gun-preview="${id}">${gunPortrait(id,installed?level:1)}</div><p>${g.desc}</p><div class="gun-stats"><span>RANGE <b>${Math.round(stats.range)}</b></span><span>VOLLEY <b>${stats.damage.toFixed(1)}</b></span><span>RELOAD <b>${stats.reload.toFixed(2)}s</b></span></div><button class="primary small" data-act="gun" data-gun="${id}" ${locked||full||battle.supply<cost?'disabled':''}>${locked?'RESEARCH REQUIRED':full?level===3?'MAXIMUM LEVEL':'LEVEL III REQUIRES HARDPOINTS':`${installed?'UPGRADE TO LEVEL '+(level+1):n.gun?'REPLACE MOUNT':'INSTALL MOUNT'} · ${cost} SUPPLY`}</button></article>`}).join('')}</div>${counterPanel(n)}<p class="panel-footnote">Fortification level and gun level are separate upgrades. Fortification adds visible barriers and defensive armor; gun upgrades improve their range and firepower. Air strikes suppress installed weapons temporarily.</p></section>`)
}
function gunPortrait(id,level){if(!ART.ready)return '';const artKey='guns-'+(GUNS[id].art*3+level-1);if(!ART[artKey]){requestAtlas(artKey);return ''}if(!ART.gunPortraits)ART.gunPortraits=new Map();const key=id+level;if(ART.gunPortraits.has(key))return ART.gunPortraits.get(key);const off=document.createElement('canvas');off.width=1000;off.height=600;const c=off.getContext('2d');c.scale(4,4);c.imageSmoothingQuality='high';drawGunModel(c,id,level,125,90,Math.PI/4,2.6,0);const html=`<img src="${off.toDataURL('image/png')}" alt="${GUNS[id].name}">`;off.width=off.height=1;ART.gunPortraits.set(key,html);return html}
function missilePortrait(id){if(!ART.ready)return '';if(!ART.portraits)ART.portraits=new Map();if(ART.portraits.has(id))return ART.portraits.get(id);const v=MISSILE_MODELS[id],off=document.createElement('canvas');off.width=1200;off.height=840;const c=off.getContext('2d');c.scale(4,4);sprite(c,'missile-models',v.art,150,108,310);const url=off.toDataURL('image/png');off.width=off.height=1;ART.portraits.set(id,url);return url}

let researchBranch=0,selectionBox=null;
const BRANCHES=[{name:'Armored warfare',short:'Armor',color:'#d9bb84',desc:'Mobility, protection and the next generation of armored vehicles.'},{name:'Air superiority',short:'Aviation',color:'#a8c6d7',desc:'Advanced airframes, precise weapons and flight systems.'},{name:'Theater command',short:'Command',color:'#c5c3a5',desc:'Production, logistics and the reach of your support network.'},{name:'Base defense',short:'Fortification',color:'#b5c4a1',desc:'Stronger garrisons and defensive weapon emplacements.'},{name:'Missile systems',short:'Missiles',color:'#d9a48b',desc:'Strategic payloads, guidance and next-generation missiles.'},{name:'Strategic defense',short:'Interception',color:'#93c9bd',desc:'Layered missile interception and hardened infrastructure.'}];
function techDepth(t,seen=new Set()){if(seen.has(t.id))return 1;seen=new Set(seen).add(t.id);const parents=t.pre.map(id=>TECH.find(n=>n.id===id)).filter(n=>n&&n.branch===t.branch);return 1+Math.max(0,...parents.map(n=>techDepth(n,seen)))}
function commandIcon(kind){const p={fort:'M4 19h16M5 18V9l3 2 4-6 4 6 3-2v9M9 18v-4h6v4',armory:'M5 20V10h14v10M3 10l9-6 9 6M9 19v-6h6v6M12 3v2',fleet:'M4 16l2-7h10l4 7M3 16h18v4H3zM7 12h4l2 4M10 8V5h9',missile:'M5 19l4-4m-1-3 4-7 7-2-2 7-7 4-2-2zm3 2-1 5 4-3M7 11l-4 3 5-1',sound:'M5 9v7h4l6 4V5L9 9H5M18 8q5 4 0 8',settings:'M9 3h6l1 4 4 1v8l-4 1-1 4H9l-1-4-4-1V8l4-1 1-4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',pause:'M8 5v14M16 5v14',play:'M8 5l10 7-10 7V5',strike:'M12 3v18M3 12h18M6 6l12 12M18 6 6 18M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',reserve:'M5 8h14v12H5zM9 8V4h6v4M8 14h8M12 10v8',focus:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M8 12h8M12 8v8'};return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p[kind]||p.fort}"/></svg>`}
function refreshCommandInterface(){
 if(!battle||home)return;const n=battle.nodes[selected[0]],sum=selected.reduce((s,id)=>s+(battle.nodes[id]?.units||0),0),cap=selected.reduce((s,id)=>s+(battle.nodes[id]?capacity(battle.nodes[id]):0),0);
 $('selectedStrength').textContent=n?Math.floor(sum):'—';$('selectedCapacity').textContent=n?(n.type==='missile'?'MISSILES':'UNITS')+' / '+cap:'SELECT A BASE';$('selectedMeter').style.width=(cap?Math.min(100,sum/cap*100):0)+'%';$('selectionType').innerHTML=commandIcon(n?.type==='air'?'strike':n?.type==='missile'?'missile':'fleet');$('selectionFort').textContent=n?'FORT '+fortLabel(n.level)+(n.counterLevel?' · DEFENSE '+['','I','II','III'][n.counterLevel]:''):'';
 if(n){const model=n.type==='missile'?MISSILE_MODELS[baseMissile(n)]:VEHICLES[baseVehicle(n)];$('selectedDetail').textContent=selected.length>1?'Each base deploys its own configured model.':model.name+' · '+(n.units>=capacity(n)?'PRODUCTION PAUSED':productionRate(n)>0?'1 / '+(1/productionRate(n)).toFixed(1)+'s':'NO PRODUCTION');$('upgradeCost').textContent=n.level>=6?'MAX FORT':n.level>=maxFortification(n)?'RESEARCH '+fortLabel(n.level+1):fortifyCost(n)+' SUPPLY';$('gunStatus').textContent=n.gun?'GUN '+['','I','II','III'][n.gunLevel]:n.counterLevel?'DEFENSE '+['','I','II','III'][n.counterLevel]:'INSTALL SYSTEM'}else{$('upgradeCost').textContent='SELECT BASE';$('gunStatus').textContent='SELECT BASE'}
 $('strikeCost').textContent=battle.coolStrike>0?Math.ceil(battle.coolStrike)+' SEC':FIELD_ECONOMY.strikeCost+' SUPPLY';$('reinforceCost').textContent=battle.coolReinforce>0?Math.ceil(battle.coolReinforce)+' SEC':FIELD_ECONOMY.reinforceCost+' SUPPLY';if(n?.type!=='missile')$('missileStatus').textContent='NO BATTERY';updateInterfaceIcons();
 $('dispatchAmount').textContent=n?Math.max(n.type==='missile'&&sum>=1?1:0,Math.floor((n.type==='missile'?sum:selected.reduce((s,id)=>s+availableStrength(battle.nodes[id]),0))*fraction))+' '+(n.type==='missile'?'ROUNDS':'UNITS'):'NO BASE SELECTED';$('dispatchKind').textContent=n?.type==='missile'?'LAUNCH SALVO':'DISPATCH STRENGTH';$('focusSelectionBtn').disabled=!selected.length;
}
function commandSafeArea(width=canvas.getBoundingClientRect().width){return width<=1150?222:156}
function battlefieldRect(){const r=canvas.getBoundingClientRect();return{width:r.width,height:Math.max(300,r.height-(home?0:commandSafeArea(r.width)))}}
function focusSelection(){if(!battle||!selected.length)return;const nodes=selected.map(id=>battle.nodes[id]),x=nodes.reduce((s,n)=>s+n.x,0)/nodes.length,y=nodes.reduce((s,n)=>s+n.y,0)/nodes.length,r=battlefieldRect(),zoom=Math.max(camera.zoom,selected.length===1?1.7:1.15),s=Math.min(r.width/WORLD.w,r.height/WORLD.h)*zoom;camera.focus={zoom,panX:(WORLD.w/2-x)*s,panY:(WORLD.h/2-y)*s}}
function updateInterfaceMotion(dt){if(!camera.focus||home)return;const k=1-Math.exp(-dt*9);for(const name of ['zoom','panX','panY'])camera[name]+=(camera.focus[name]-camera[name])*k;if(Math.abs(camera.zoom-camera.focus.zoom)<.002&&Math.hypot(camera.panX-camera.focus.panX,camera.panY-camera.focus.panY)<.5)camera.focus=null}
function drawSelectionBox(){if(!selectionBox?.moved)return;const b=selectionBox;ctx.save();const d=canvas.width/canvas.getBoundingClientRect().width;ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#a6c7b91d';ctx.strokeStyle='#c8dbc0';ctx.lineWidth=1;ctx.setLineDash([5,4]);ctx.fillRect(Math.min(b.x0,b.x1),Math.min(b.y0,b.y1),Math.abs(b.x1-b.x0),Math.abs(b.y1-b.y0));ctx.strokeRect(Math.min(b.x0,b.x1)+.5,Math.min(b.y0,b.y1)+.5,Math.abs(b.x1-b.x0),Math.abs(b.y1-b.y0));ctx.restore()}
function cancelCommand(){targeting=false;selected=[];focusBase=-1;$('crosshair').style.display='none';$('strikeBtn').classList.remove('armed');$('missileBtn').classList.remove('armed');updateHUD()}
function showQuickControls(){openModal(`<section class="panel controls-panel">${panelHead('COMMAND REFERENCE','Orders at your fingertips.')}<div class="controls-grid"><article><b>01 / DEPLOY</b><h3>Select. Choose strength. Send.</h3><p>Click an allied base, choose 25%, 50% or 100%, then click a destination. Drag directly between two bases for a fast order. Tanks stop and park at the next road-connected base. Orders to a farther base end at the first stop; issue a fresh order to continue. An allied airfield returns tanks. Aircraft fly freely. Allied reinforcements join the garrison above its production limit. Production resumes when the count drops below that limit.</p></article><article><b>02 / GROUP</b><h3>Move several bases together.</h3><p>Shift-click to add or remove a base. Hold Shift and drag a selection box to add your mobile-unit bases. A selects all tank and aircraft bases.</p></article><article><b>03 / NAVIGATE</b><h3>Keep the front in view.</h3><p>Scroll toward the pointer to zoom. Drag empty ground or use the middle mouse button to pan. R focuses the selection; 0 fits the whole theater. Right-click sends to a base or cancels an active targeting command.</p></article><article><b>04 / SHORTCUTS</b><h3>One key from command.</h3><p>1 fortifies · 2 air support · 3 reserves · 4 or G armory · 5 or M missile targeting · V loadout · Q cycles strength · Space pauses · X changes speed · F fullscreen · Esc cancels.</p></article></div><button class="primary" data-act="close">Return to command ↗</button></section>`)}
function updateInterfaceIcons(){for(const [id,icon] of [['soundBtn','sound'],['settingsBtn','settings'],['fullBtn','full'],['pauseBtn',paused?'play':'pause']])if(!$(id).innerHTML.includes('<svg')||id==='pauseBtn'&&$(id).dataset.state!==String(paused)){$(id).innerHTML=commandIcon(icon);$(id).dataset.state=String(paused)}}
function setupInterfaceControls(){
 updateInterfaceIcons();document.addEventListener('fullscreenchange',updateInterfaceIcons);$('zoomOut').textContent='-';$('zoomIn').textContent='+';
 const definitions=[['upgradeBtn','fort','Fortify','1','upgradeCost'],['gunBtn','armory','Armory','4','gunStatus'],['loadoutBtn','fleet','Arsenal','V',null],['missileBtn','missile','Missiles','5','missileStatus'],['strikeBtn','strike','Air support','2','strikeCost'],['reinforceBtn','reserve','Reserves','3','reinforceCost']];
 for(const [id,icon,label,key,sub] of definitions){const old=sub?$(sub).textContent:'CHANGE MODEL';$(id).innerHTML=commandIcon(icon)+`<span class="command-label">${label}</span><kbd>${key}</kbd><small${sub?' id="'+sub+'"':''}>${old}</small>`;$(id).title=label+' · '+key}
 $('focusSelectionBtn').innerHTML=commandIcon('focus');$('focusSelectionBtn').onclick=focusSelection;$('commandHelpBtn').onclick=showQuickControls;
 canvas.addEventListener('contextmenu',e=>{e.preventDefault();e.stopImmediatePropagation();if(home||modalOpen||paused)return;point(e);if(targeting){cancelCommand();return}if(hover!==null){const n=battle.nodes[hover];if(selected.length&&!selected.includes(hover))dispatch([...selected],hover);else if(n.owner===1){selected=[hover];updateHUD()}}else cancelCommand()},true);
 canvas.addEventListener('pointerdown',e=>{if(home||modalOpen||paused||targeting||!e.shiftKey||e.button!==0)return;point(e);camera.focus=null;selectionBox={x0:pointer.x,y0:pointer.y,x1:pointer.x,y1:pointer.y,moved:false};canvas.setPointerCapture?.(e.pointerId);e.preventDefault();e.stopImmediatePropagation()},true);
 canvas.addEventListener('pointermove',e=>{if(!selectionBox)return;point(e);const b=selectionBox;b.x1=pointer.x;b.y1=pointer.y;b.moved=b.moved||Math.hypot(b.x1-b.x0,b.y1-b.y0)>6;e.preventDefault();e.stopImmediatePropagation()},true);
 canvas.addEventListener('pointerup',e=>{if(!selectionBox)return;point(e);const b=selectionBox;if(b.moved){const x0=(Math.min(b.x0,b.x1)-transform.x)/transform.s,x1=(Math.max(b.x0,b.x1)-transform.x)/transform.s,y0=(Math.min(b.y0,b.y1)-transform.y)/transform.s,y1=(Math.max(b.y0,b.y1)-transform.y)/transform.s;selected=[...new Set([...selected.filter(id=>fieldBase(battle.nodes[id])),...battle.nodes.filter(n=>n.owner===1&&fieldBase(n)&&n.x>=x0&&n.x<=x1&&n.y>=y0&&n.y<=y1).map(n=>n.id)])];updateHUD()}else selectAt(hover,true);selectionBox=null;canvas.releasePointerCapture?.(e.pointerId);e.stopImmediatePropagation()},true);
 canvas.addEventListener('pointercancel',()=>selectionBox=null);canvas.addEventListener('wheel',()=>camera.focus=null);canvas.addEventListener('pointerdown',()=>camera.focus=null,true);
 document.addEventListener('keydown',e=>{if(!home&&!modalOpen&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){if(e.key.toLowerCase()==='r'){e.preventDefault();focusSelection()}if(e.key==='?')showQuickControls()}});
}

const TREE_VIEW={branch:0,selected:'logistics',views:new Map(),zoom:1,layout:null,allLinks:false,query:''};
const TREE_NODE={w:220,h:114,dx:264,dy:150,pad:72};
function setMainTab(name){for(const [id,key] of [['opsNav','operations'],['researchNav','research'],['arsenalNav','arsenal']])$(id).classList.toggle('active',name===key)}
function researchLayout(branch){
 const nodes=[],links=[],headings=[],{w,h,dx,dy,pad}=TREE_NODE,branches=branch<0?[0,1,2,3,4,5]:[branch];let width=0,height=0;
 for(const b of branches){
  const list=TECH.filter(t=>t.branch===b),ids=new Set(list.map(t=>t.id)),depths=new Map(),depth=t=>{if(!depths.has(t.id))depths.set(t.id,Math.max(0,...t.pre.filter(id=>ids.has(id)).map(id=>depth(TECH.find(p=>p.id===id))+1)));return depths.get(t.id)},columns=new Map();
  for(const t of list){const d=depth(t);if(!columns.has(d))columns.set(d,[]);columns.get(d).push(t)}
  const rows=Math.max(2,...[...columns.values()].map(a=>a.length)),base=height+84,placed=new Map();
  for(const d of [...columns.keys()].sort((a,b)=>a-b)){
   const items=columns.get(d).map(t=>{const parents=t.pre.map(id=>placed.get(id)).filter(Boolean);return{t,target:parents.length?parents.reduce((s,n)=>s+(n.y-base)/dy,0)/parents.length:(rows-1)/2}}).sort((a,b)=>a.target-b.target||Number(!!b.t.vehicle)-Number(!!a.t.vehicle)||a.t.id.localeCompare(b.t.id)),used=new Set();
   for(const {t,target}of items){const row=Array.from({length:rows},(_,i)=>i).filter(i=>!used.has(i)).sort((a,b)=>Math.abs(a-target)-Math.abs(b-target)||a-b)[0];used.add(row);const n={id:t.id,t,x:pad+d*dx,y:base+row*dy,external:false,support:t.pre.filter(id=>!ids.has(id))};nodes.push(n);placed.set(t.id,n);width=Math.max(width,n.x+w+pad)}
  }
  const end=base+(rows-1)*dy+h+68;for(const n of placed.values())n.laneBottom=end;headings.push({branch:b,y:height+24,height:end-height,external:false,columns:columns.size});height=end+34;
 }
 const lookup=new Map(nodes.map(n=>[n.id,n]));for(const n of nodes)for(const id of n.t.pre){const p=lookup.get(id);if(p)links.push({from:p,to:n})}
 return{nodes,links,headings,width:Math.max(width,680),height:Math.max(height,430)};
}
function researchLinkPath(p,n,index){const {w,h,dx}=TREE_NODE,x=p.x+w,y=p.y+h/2,tx=n.x,ty=n.y+h/2;if(p.t.branch===n.t.branch){if(n.x-p.x<=dx+1&&tx>x)return`M${x} ${y} C${x+24} ${y} ${tx-24} ${ty} ${tx} ${ty}`;const wire=p.laneBottom-44+(index%5)*6;return`M${x} ${y}H${x+18}V${wire}H${tx-18}V${ty}H${tx}`}const bus=22+(index%5)*7,wire=p.laneBottom-42+(index%4)*6;return`M${x} ${y}H${x+18}V${wire}H${bus}V${n.y-20}H${tx-18}V${ty}H${tx}`}
function rememberResearchView(){const v=$('researchViewport');if(v?.getBoundingClientRect)TREE_VIEW.views.set(TREE_VIEW.branch,{x:v.scrollLeft,y:v.scrollTop,z:TREE_VIEW.zoom})}
function showResearch(branch=researchBranch,id=null){
 rememberResearchView();researchBranch=Number.isInteger(branch)?clamp(branch,-1,5):researchBranch;TREE_VIEW.branch=researchBranch;const list=TECH.filter(t=>researchBranch<0||t.branch===researchBranch);if(id&&list.some(t=>t.id===id))TREE_VIEW.selected=id;else if(!list.some(t=>t.id===TREE_VIEW.selected))TREE_VIEW.selected=(list.find(t=>!has(t.id)&&techReady(t))||list[0]).id;
 const layout=researchLayout(researchBranch);TREE_VIEW.layout=layout;TREE_VIEW.zoom=TREE_VIEW.views.get(researchBranch)?.z||1;const b=BRANCHES[researchBranch];
 openModal(`<section class="panel research-panel research-v9">${panelHead('RESEARCH DIRECTORATE','Plan your next capability.',`<div class="research-wallet"><b>${Math.floor(profile.credits)}<small>CREDITS</small></b><b>${profile.intel}<small>INTELLIGENCE</small></b></div>`)}<div class="tree-branches"><button data-act="branch" data-branch="-1" class="branch-tab ${researchBranch<0?'active':''}"><strong>All programs</strong><small>${profile.tech.length} / ${TECH.length}</small></button>${BRANCHES.map((v,i)=>`<button data-act="branch" data-branch="${i}" class="branch-tab ${researchBranch===i?'active':''}" style="--branch:${v.color}"><strong>${v.short}</strong><small>${TECH.filter(t=>t.branch===i&&has(t.id)).length} / ${TECH.filter(t=>t.branch===i).length}</small></button>`).join('')}</div><div class="tree-toolbar"><div><b>${b?.name||'All development programs'}</b><span>Drag to pan · Ctrl / ⌘ + scroll to zoom</span></div><label class="tree-search"><span>Find</span><input id="researchSearch" type="search" placeholder="Platform, module or country" aria-label="Find research"></label><div class="tree-zoom"><button data-act="treezoom" data-scale="0.8" aria-label="Zoom research out">−</button><output id="treeZoomLabel">${Math.round(TREE_VIEW.zoom*100)}%</output><button data-act="treezoom" data-scale="1.25" aria-label="Zoom research in">+</button><button data-act="treefit">Fit</button></div></div><div class="tree-navigation"><div><button data-act="treenext" class="secondary small">Next available →</button><button id="treeLinks" data-act="treelinks" class="secondary small" aria-pressed="${TREE_VIEW.allLinks}">All connections</button></div><output id="treeSearchStatus" role="status">Selected program & prerequisites highlighted</output><span>← → ↑ ↓ Navigate programs · Enter Inspect</span></div><div class="tree-workspace"><div id="researchViewport" class="tree-viewport" tabindex="0" aria-label="Research tree. Drag background to pan; use tab to inspect technologies."><div id="researchExtent" class="tree-extent" style="width:${layout.width*TREE_VIEW.zoom}px;height:${layout.height*TREE_VIEW.zoom}px"><div id="researchCanvas" class="tree-canvas" style="width:${layout.width}px;height:${layout.height}px;transform:scale(${TREE_VIEW.zoom})">${layout.headings.map(v=>`<div class="tree-lane" style="top:${v.y-13}px;height:${v.height-12}px;width:${layout.width-36}px;--branch:${BRANCHES[v.branch].color}"><h3><span>0${v.branch+1}</span>${BRANCHES[v.branch].name}<small>${v.external?'Supporting research → ':''}FOUNDATION → SPECIALIZATION → ADVANCED</small></h3></div>`).join('')}<svg class="research-connectors" width="${layout.width}" height="${layout.height}" aria-hidden="true"><defs><marker id="treeArrow" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1L6 4L1 7"/></marker></defs>${layout.links.map((e,i)=>`<path class="research-link ${has(e.to.id)?'complete':has(e.from.id)?'reachable':''}" data-from="${e.from.id}" data-to="${e.to.id}" d="${researchLinkPath(e.from,e.to,i)}" marker-end="url(#treeArrow)"/>`).join('')}</svg>${layout.nodes.map(n=>researchNodeMarkup(n)).join('')}</div></div></div><aside id="researchInspector" class="research-inspector" aria-live="polite">${researchDetailMarkup(TREE_VIEW.selected)}</aside></div><div class="tree-footer"><div class="tree-legend"><span><i class="complete"></i>Researched</span><span><i class="available"></i>Available</span><span><i></i>Prerequisites</span><span class="tree-note">Platform programs unlock choices. Equip them in Arsenal.</span></div><button class="secondary small" data-act="arsenal">Open Arsenal ↗</button></div></section>`);
 setMainTab('research');const token=ART.dialogToken;requestAnimationFrame(()=>{if(token===ART.dialogToken){setupResearchViewport();updateResearchFocus();loadResearchPreview()}});
}
function researchNodeMarkup(n){const t=n.t,v=researchPayload(t),done=has(t.id),ready=techReady(t),selectedNode=TREE_VIEW.selected===t.id;return`<button class="research-node ${done?'operational':ready?'available':'locked'} ${selectedNode?'selected':''} ${n.external?'external':''}" style="left:${n.x}px;top:${n.y}px;--branch:${BRANCHES[t.branch].color}" data-act="${n.external?'techjump':'selecttech'}" data-tech="${t.id}" aria-pressed="${selectedNode}" aria-label="${esc(t.title+', '+(done?'researched':ready?'available':'prerequisites required'))}"><span class="node-port in"></span><span class="node-top"><span>${n.external?'↗ SUPPORTING RESEARCH':t.sidegrade?'ALTERNATIVE':v?'PLATFORM':'MODULE'}</span><b>${done?'✓':ready?'◇':'·'}</b></span><strong>${t.title}</strong><span class="node-subtitle">${esc(v?.country||BRANCHES[t.branch].name)}${n.support?.length?`<em title="Supporting research in another branch">↗ ${n.support.length} supporting</em>`:''}</span><span class="node-bottom"><span>${done?'OPERATIONAL':`${t.cr} CR <em>/ ${t.int} INT</em>`}</span><small>${done?'COMPLETE':ready?'AVAILABLE':'LOCKED'}</small></span><span class="node-port out"></span></button>`}
function researchDetailMarkup(id){const t=TECH.find(t=>t.id===id);if(!t)return '';const v=researchPayload(t),done=has(id),ready=techReady(t),afford=profile.credits>=t.cr&&profile.intel>=t.int;return`<div class="inspector-content"><div class="inspector-heading"><span class="eyebrow">${BRANCHES[t.branch].name}</span><span class="inspector-state ${done?'complete':ready?'ready':''}">${done?'RESEARCHED':ready?'AVAILABLE':'PREREQUISITES'}</span></div><h3>${t.title}</h3>${v?`<div class="inspector-portrait"><img id="researchPreview" alt="${v.name}" data-portrait="${v.id}"><span>${v.origin} / ${v.role}</span></div>`:''}<p>${t.desc}</p>${v?.tradeoff?`<div class="research-tradeoff"><b>TACTICAL TRADEOFF</b><p>${v.tradeoff}</p></div>`:''}<div class="inspector-requires"><b>REQUIRES ${t.pre.length>1?'ALL':''}</b>${t.pre.length?t.pre.map(key=>{const p=TECH.find(v=>v.id===key);return`<button data-act="techjump" data-tech="${key}" class="${has(key)?'done':''}"><span>${has(key)?'✓':'↳'}</span>${p.title}<small>${BRANCHES[p.branch].short}</small></button>`}).join(''):'<p>Foundation program. No prerequisites.</p>'}</div></div><div class="inspector-decision"><div><span>RESEARCH COST</span><strong>${t.cr} <small>CR</small> <em>+ ${t.int} INT</em></strong></div><button class="primary" data-act="research" data-tech="${t.id}" ${done||!ready||!afford?'disabled':''}>${done?'Research complete':!ready?'Prerequisites required':!afford?'Insufficient resources':'Research program ↗'}</button>${v?`<button class="secondary" data-act="arsenal" data-kind="${v.kind}" data-model="${v.id}">${done?'Configure in Arsenal':'Inspect in Arsenal'} ↗</button>`:'<p>Applies to future deployments. Forces already moving retain their statistics.</p>'}</div>`}
function selectTechnology(id){const t=TECH.find(t=>t.id===id);if(!t)return;TREE_VIEW.selected=id;$('researchInspector').innerHTML=researchDetailMarkup(id);for(const n of document.querySelectorAll('.research-node')){n.classList.toggle('selected',n.dataset.tech===id);n.setAttribute?.('aria-pressed',String(n.dataset.tech===id))}updateResearchFocus();tone('select');loadResearchPreview()}
function jumpTechnology(id){const t=TECH.find(t=>t.id===id);if(!t)return;showResearch(t.branch,id);const token=ART.dialogToken;requestAnimationFrame(()=>{if(token===ART.dialogToken)centerResearchNode(id)})}
function loadResearchPreview(){const im=$('researchPreview'),id=im?.dataset?.portrait,token=ART.dialogToken;if(!id)return;ensureModelArt(id).then(()=>{if(token===ART.dialogToken&&$('researchPreview')===im&&im.dataset.portrait===id)im.src=vehiclePortrait(id)}).catch(()=>{})}
function researchZoom(factor,fit=false,anchor=null){const viewport=$('researchViewport'),layout=TREE_VIEW.layout;if(!viewport?.getBoundingClientRect||!layout)return;const rect=viewport.getBoundingClientRect(),old=TREE_VIEW.zoom,z=fit?clamp(Math.min((rect.width-40)/layout.width,(rect.height-40)/layout.height),.25,1.2):clamp(old*factor,.25,1.6),x=anchor?.x??rect.width/2,y=anchor?.y??rect.height/2,wx=(viewport.scrollLeft+x)/old,wy=(viewport.scrollTop+y)/old;TREE_VIEW.zoom=z;$('researchCanvas').style.transform=`scale(${z})`;$('researchExtent').style.width=layout.width*z+'px';$('researchExtent').style.height=layout.height*z+'px';viewport.scrollLeft=fit?0:wx*z-x;viewport.scrollTop=fit?0:wy*z-y;$('treeZoomLabel').textContent=Math.round(z*100)+'%';rememberResearchView()}
function centerResearchNode(id){const n=TREE_VIEW.layout?.nodes.find(n=>n.id===id),v=$('researchViewport');if(!n||!v?.getBoundingClientRect)return;const r=v.getBoundingClientRect();v.scrollLeft=(n.x+TREE_NODE.w/2)*TREE_VIEW.zoom-r.width/2;v.scrollTop=(n.y+TREE_NODE.h/2)*TREE_VIEW.zoom-r.height/2}
function setupResearchViewport(){const v=$('researchViewport');if(!v?.getBoundingClientRect)return;const previous=TREE_VIEW.views.get(TREE_VIEW.branch);if(previous){v.scrollLeft=previous.x;v.scrollTop=previous.y}else{const root=TREE_VIEW.layout.nodes.find(n=>!n.external&&techReady(n.t)&&!has(n.id));if(root){v.scrollTop=Math.max(0,(root.y-150)*TREE_VIEW.zoom);v.scrollLeft=0}}
 let drag=null;v.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button,input,a'))return;drag={x:e.clientX,y:e.clientY,left:v.scrollLeft,top:v.scrollTop};v.setPointerCapture?.(e.pointerId);v.classList.add('dragging');e.preventDefault()});v.addEventListener('pointermove',e=>{if(!drag)return;v.scrollLeft=drag.left+drag.x-e.clientX;v.scrollTop=drag.top+drag.y-e.clientY});const release=()=>{drag=null;v.classList.remove('dragging');rememberResearchView()};v.addEventListener('pointerup',release);v.addEventListener('pointercancel',release);v.addEventListener('scroll',rememberResearchView,{passive:true});v.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const r=v.getBoundingClientRect();researchZoom(Math.exp(-e.deltaY*.002),false,{x:e.clientX-r.left,y:e.clientY-r.top})},{passive:false});
 const search=$('researchSearch');search.value=TREE_VIEW.query;search.oninput=()=>{TREE_VIEW.query=search.value;updateResearchFocus()};search.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();search.value=TREE_VIEW.query='';updateResearchFocus()}else if(e.key==='Enter'){e.preventDefault();const n=TREE_VIEW.layout.nodes.find(n=>researchMatches(n.t,TREE_VIEW.query));if(n){selectTechnology(n.id);centerResearchNode(n.id);document.querySelector(`[data-tech="${n.id}"].research-node`)?.focus()}}};
 v.addEventListener('keydown',e=>{const node=e.target.closest?.('.research-node');if(!node||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const current=TREE_VIEW.layout.nodes.find(n=>n.id===node.dataset.tech),dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,dy=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0,next=TREE_VIEW.layout.nodes.filter(n=>n!==current&&((n.x-current.x)*dx+(n.y-current.y)*dy)>1).sort((a,b)=>{const score=n=>Math.hypot(n.x-current.x,n.y-current.y)+Math.abs((n.x-current.x)*dy-(n.y-current.y)*dx)*2;return score(a)-score(b)})[0];if(next){selectTechnology(next.id);centerResearchNode(next.id);document.querySelector(`[data-tech="${next.id}"].research-node`)?.focus()}});

}
function research(id){const t=TECH.find(t=>t.id===id);if(!t||has(id)||!techReady(t)||profile.credits<t.cr||profile.intel<t.int)return false;rememberResearchView();profile.credits-=t.cr;profile.intel-=t.int;profile.tech.push(id);save();updateWallet();tone('upgrade');showResearch(t.branch,id);toast((researchPayload(t))?`${(researchPayload(t)).name} unlocked. Choose it in Arsenal when you need its role.`:`${t.title} operational.`);return true}

function researchMatches(t,query){const q=query.toLowerCase().trim(),p=researchPayload(t);return !q||[t.title,t.desc,p?.name,p?.country].join(' ').toLowerCase().includes(q)}
function researchFocusIds(id){const ids=new Set(),visit=key=>{if(ids.has(key))return;ids.add(key);for(const parent of TECH.find(t=>t.id===key)?.pre||[])visit(parent)};visit(id);return ids}
function updateResearchFocus(){
 const ids=researchFocusIds(TREE_VIEW.selected),q=TREE_VIEW.query.trim(),layout=TREE_VIEW.layout;if(!layout)return;const matches=new Set(layout.nodes.filter(n=>researchMatches(n.t,q)).map(n=>n.id));
 $('researchCanvas').classList.toggle('all-links',TREE_VIEW.allLinks);for(const n of document.querySelectorAll('.research-node')){n.classList.toggle('path-member',ids.has(n.dataset.tech));n.classList.toggle('search-muted',q&&!matches.has(n.dataset.tech))}
 for(const p of document.querySelectorAll('.research-link')){const focus=ids.has(p.dataset.from)&&ids.has(p.dataset.to),direct=p.dataset.from===TREE_VIEW.selected;p.classList.toggle('highlight',focus||direct);p.classList.toggle('search-muted',q&&(!matches.has(p.dataset.from)||!matches.has(p.dataset.to)))}
 $('treeLinks').setAttribute('aria-pressed',String(TREE_VIEW.allLinks));$('treeSearchStatus').textContent=q?`${matches.size} matching ${matches.size===1?'program':'programs'} · Enter to inspect`:'Selected program & prerequisites highlighted';
}
function toggleResearchLinks(){TREE_VIEW.allLinks=!TREE_VIEW.allLinks;updateResearchFocus()}
function nextResearchProgram(){const list=TREE_VIEW.layout?.nodes.filter(n=>!has(n.id)&&techReady(n.t))||[],at=list.findIndex(n=>n.id===TREE_VIEW.selected),n=list[(at+1)%list.length];if(!n){$('treeSearchStatus').textContent='No available programs in this view.';return}TREE_VIEW.query='';$('researchSearch').value='';selectTechnology(n.id);centerResearchNode(n.id)}

const ARSENAL_VIEW={kind:'tank',country:'all',unlocked:false,observer:null};
function catalogue(kind){return kind==='missile'?Object.values(MISSILE_MODELS):Object.values(VEHICLES).filter(v=>v.kind===kind)}
function ensureModelArt(id){if(id?.includes(':'))return ensureHardwareArt(id);const v=VEHICLES[id]||MISSILE_MODELS[id];return !v?Promise.reject(Error('Unknown model')):v.kind==='missile'?requestRetinaAtlas('missile-models',1):ensureVehicleArt(id)}
function arsenalStats(v){if(v.kind==='missile'){const s=missileStats(1,battle,profile,v.id);return[{key:'damage',label:'DIRECT DAMAGE',value:s.damage,digits:1},{key:'flightSpeed',label:'FLIGHT SPEED',value:s.flightSpeed,digits:2,suffix:'×'},{key:'hp',label:'RESILIENCE',value:s.hp,digits:1},{key:'radius',label:'BLAST RADIUS',value:s.radius,digits:0},{key:'penetration',label:'PENETRATION',value:s.penetration*100,digits:0,suffix:'%'},{key:'capacity',label:'STOCK CAPACITY',value:s.capacity,digits:0}]}
 const s=vehicleStats(1,v.id);return[{key:'damage',label:'FIREPOWER',value:s.damage,digits:2,suffix:'×'},{key:'armor',label:'PROTECTION',value:s.armor,digits:2,suffix:'×'},{key:'speed',label:'SPEED',value:s.speed,digits:0},{key:'range',label:'RANGE',value:s.range,digits:0},{key:'reload',label:'RELOAD',value:s.reload,digits:2,suffix:'s',lower:true},{key:'capture',label:'CAPTURE',value:s.capture,digits:2,suffix:'×'}];
}
function arsenalStatMarkup(v,current){const base=arsenalStats(current);return arsenalStats(v).map(s=>{const other=base.find(b=>b.key===s.key),difference=s.value-other.value,percent=other.value?difference/other.value*100:0,better=s.lower?difference<0:difference>0;return`<div><dt>${s.label}</dt><dd>${s.value.toFixed(s.digits)}<small>${s.suffix||''}</small></dd><span class="stat-change ${Math.abs(percent)<.05?'same':better?'better':'worse'}">${Math.abs(percent)<.05?'—':(percent>0?'+':'')+Math.round(percent)+'%'}</span></div>`}).join('')}
function arsenalCard(v,current){const ready=vehicleUnlocked(v.id),equipped=current.id===v.id,t=TECH.find(t=>t.id===v.unlock);return`<article class="vehicle-card arsenal-card ${equipped?'equipped':''} ${ready?'':'locked'}" id="arsenal-card-${v.id}" data-model="${v.id}"><div class="arsenal-card-top"><span>${v.origin}</span><b>${equipped?'EQUIPPED':ready?'UNLOCKED':'RESEARCH REQUIRED'}</b></div><h3>${v.name}</h3><div class="arsenal-role">${v.role}</div><div class="vehicle-portrait"><img data-portrait="${v.id}" alt="${v.name}" loading="lazy" decoding="async"><span>${v.weapon||v.role}</span></div><div class="arsenal-choice"><b>${v.sidegrade?'ALTERNATIVE PLATFORM':v.country.includes('prototype')?'ADVANCED PROGRAM':'PLATFORM'}</b><p>${v.tradeoff||v.desc}</p></div><dl class="vehicle-stat-grid">${arsenalStatMarkup(v,current)}</dl><div class="arsenal-card-actions"><button class="${equipped?'secondary':'primary'} small" data-act="${v.kind==='missile'?'equipmissile':'equip'}" ${v.kind==='missile'?'data-model':'data-vehicle'}="${v.id}" ${ready?'':'disabled'}>${equipped?'Refit selected bases':ready?'Equip fleet':'Locked'}</button>${t?`<button class="arsenal-research-link" data-act="techjump" data-tech="${t.id}">${ready?'View program':'Research · '+t.cr+' CR / '+t.int+' INT'} ↗</button>`:'<span class="arsenal-standard">STANDARD ISSUE</span>'}</div></article>`}
function showArsenal(kind=ARSENAL_VIEW.kind,focus=null){
 if(kind==='defense'||!kind&&ARSENAL_VIEW.kind==='defense')return showDefenseArsenal();
 kind=['tank','heli','missile'].includes(kind)?kind:(battle?.nodes[selected[0]]?.type==='missile'?'missile':battle?.nodes[selected[0]]?.type==='air'?'heli':ARSENAL_VIEW.kind);if(kind!==ARSENAL_VIEW.kind)ARSENAL_VIEW.country='all';ARSENAL_VIEW.kind=kind;const all=catalogue(kind).sort((a,b)=>Number(a.country.includes('prototype'))-Number(b.country.includes('prototype'))),origins=[...new Set(all.flatMap(v=>v.country.split(' / ')))].sort(),current=VEHICLES[profile.equipped[kind]]||MISSILE_MODELS[profile.equipped[kind]],models=all.filter(v=>(!ARSENAL_VIEW.unlocked||vehicleUnlocked(v.id))&&(ARSENAL_VIEW.country==='all'||v.country.split(' / ').includes(ARSENAL_VIEW.country)));
 openModal(`<section class="panel arsenal-panel garage-panel">${panelHead('COALITION ARSENAL','A platform for every plan.',`<button class="secondary small" data-act="research">Research tree ↗</button>`)}<div class="arsenal-layout"><aside class="arsenal-navigation"><div class="arsenal-overview"><b>${Object.values(VEHICLES).length+Object.values(MISSILE_MODELS).length}</b><span>VEHICLE & MISSILE PLATFORMS</span><p>Unlock a role. Choose a loadout.<br>Every choice has a cost in capability.</p></div>${[['tank','Armored division','Main battle and specialist tanks'],['heli','Air combat wing','Scouts, escorts and heavy gunships'],['missile','Missile command','Precision, penetration and area strikes']].map(([k,title,sub])=>`<button data-act="arsenal" data-kind="${k}" class="arsenal-category ${kind===k?'active':''}">${commandIcon(k==='tank'?'fleet':k==='heli'?'strike':'missile')}<span><strong>${title}</strong><small>${sub}</small><em>${catalogue(k).filter(v=>vehicleUnlocked(v.id)).length} / ${catalogue(k).length} unlocked</em></span></button>`).join('')}<button data-act="arsenal" data-kind="defense" class="arsenal-category defense-category">${commandIcon('fortify')}<span><strong>Base defenses</strong><small>Six gun mounts · six interception systems</small><em>Browse hardware →</em></span></button><div class="arsenal-loadout"><span>CURRENT FLEET DEFAULT</span><strong>${current.name}</strong><p>Equipping refits selected allied bases of this type. Units already moving retain their models and statistics.</p></div></aside><div class="arsenal-main"><div class="arsenal-toolbar"><div><span class="eyebrow">${kind==='tank'?'ARMOR':kind==='heli'?'AVIATION':'STRATEGIC MISSILES'}</span><h3>${models.length} ${models.length===1?'platform':'platforms'} available to inspect</h3><p>Stat changes compare against ${current.name}. Values are balanced for the game.</p></div><div class="arsenal-filters"><select id="arsenalCountry" aria-label="Filter arsenal by origin"><option value="all">All origins</option>${origins.map(c=>`<option value="${c}" ${ARSENAL_VIEW.country===c?'selected':''}>${c}</option>`).join('')}</select><label><input id="arsenalUnlocked" type="checkbox" ${ARSENAL_VIEW.unlocked?'checked':''}>Unlocked only</label></div></div><div id="arsenalScroll" class="arsenal-scroll"><div class="vehicle-grid">${models.map(v=>arsenalCard(v,current)).join('')}</div>${models.length?'':'<p class="arsenal-empty">No platforms match these filters. Choose another origin or show locked programs.</p>'}</div></div></div><div class="arsenal-footer"><span>Research unlocks a platform. Equipping it is always your choice.</span><button class="secondary small" data-act="close">Return to command</button></div></section>`);
 setMainTab('arsenal');const token=ART.dialogToken;requestAnimationFrame(()=>{if(token===ART.dialogToken)setupArsenal(focus)});
}
function showGarage(kind){showArsenal(kind)}
function showMissileGarage(){showArsenal('missile')}
function setupArsenal(focus){const root=$('arsenalScroll');if(!root?.getBoundingClientRect)return;const token=ART.dialogToken;const load=im=>{const id=im.dataset.portrait;if(!id||im.dataset.requested)return;im.dataset.requested='true';ensureModelArt(id).then(()=>{if(token!==ART.dialogToken)return;im.src=vehiclePortrait(id);im.classList.add('loaded')}).catch(()=>{if(token===ART.dialogToken)im.alt=id+' artwork unavailable'})};
 const images=root.querySelectorAll('img[data-portrait]');if(typeof IntersectionObserver!=='undefined'){ARSENAL_VIEW.observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){load(e.target);ARSENAL_VIEW.observer?.unobserve(e.target)}},{root,rootMargin:'160px'});for(const im of images)ARSENAL_VIEW.observer.observe(im)}else for(const im of images)load(im);
 $('arsenalCountry').onchange=e=>{ARSENAL_VIEW.country=e.target.value;showArsenal(ARSENAL_VIEW.kind)};$('arsenalUnlocked').onchange=e=>{ARSENAL_VIEW.unlocked=e.target.checked;showArsenal(ARSENAL_VIEW.kind)};if(focus)$("arsenal-card-"+focus)?.scrollIntoView?.({block:'center',behavior:'smooth'});
}
function cleanupDialogObservers(){ARSENAL_VIEW.observer?.disconnect();ARSENAL_VIEW.observer=null}
function equipVehicle(id){const v=VEHICLES[id];if(!v||!vehicleUnlocked(id))return false;profile.equipped[v.kind]=id;for(const index of selected){const n=battle?.nodes[index];if(n?.owner===1&&fieldBase(n)&&(n.type==='air'?'heli':'tank')===v.kind)n.vehicle=id}ensureVehicleArt(id).catch(()=>{});save();tone('equip');showArsenal(v.kind,id);updateHUD();toast(v.name+' selected for future deployments.');return true}
function equipMissile(id){const v=MISSILE_MODELS[id];if(!v||!vehicleUnlocked(id))return false;profile.equipped.missile=id;for(const index of selected){const n=battle?.nodes[index];if(n?.owner===1&&n.type==='missile')n.missileModel=id}ensureModelArt(id).catch(()=>{});save();tone('equip');showArsenal('missile',id);updateHUD();toast(v.name+' selected for future salvos.');return true}

function defenseModel(n){const chosen=DEFENSE_MODELS[n.counterModel];return chosen&&chosen.level===n.counterLevel?chosen:DEFENSE_MODELS[['','sentinel','aegis','helios'][n.counterLevel]]||null}
function counterCost(n,id=null){const v=id?DEFENSE_MODELS[id]:DEFENSE_MODELS[['','sentinel','aegis','helios'][(n.counterLevel||0)+1]];return v?Math.floor(v.cost*(teamHas(n.owner,'sentry')?.90:1)):Infinity}
function installCountermeasure(id=null){const n=battle?.nodes[selected[0]],v=id?DEFENSE_MODELS[id]:DEFENSE_MODELS[['','sentinel','aegis','helios'][(n?.counterLevel||0)+1]];if(!n||n.owner!==1||n.type==='entry'||!v||!has(v.unlock)||battle.result||v.level>(n.counterLevel||0)+1||defenseModel(n)?.id===v.id||battle.supply<counterCost(n,v.id))return false;battle.supply-=counterCost(n,v.id);n.counterLevel=v.level;n.counterModel=v.id;n.counterCooldown=.3;n.counterAngle=0;requestAtlas(v.art>=3?'counter-advanced':'counter-systems').catch(()=>{});save();tone('upgrade');updateHUD();return true}
function counterPortrait(levelOrId){const v=typeof levelOrId==='string'?DEFENSE_MODELS[levelOrId]:DEFENSE_MODELS[['','sentinel','aegis','helios'][levelOrId]];if(!v)return '';return hardwarePortrait('counter:'+v.id)}
function counterPanel(n){const installed=defenseModel(n);return`<div class="counter-panel"><div class="eyebrow">STRATEGIC PROTECTION</div><h3>Missile defense systems</h3><p>A separate installation protects against tactical missiles. Choose a coverage pattern: rapid close defense, heavy long-range interceptors or directed energy. Alternatives can replace installed hardware; the next tier requires the preceding installation tier.</p><div class="gun-grid">${Object.values(DEFENSE_MODELS).map(v=>{const current=installed?.id===v.id,ready=has(v.unlock),reachable=v.level<=(n.counterLevel||0)+1,stats=counterStats({...n,counterLevel:v.level,counterModel:v.id}),cost=counterCost(n,v.id);return`<article class="gun-card ${current?'equipped':''}"><span class="eyebrow">${current?'OPERATIONAL':'TIER '+v.level+' / '+(v.art>=3?'ALTERNATIVE':'STANDARD SYSTEM')}</span><h3>${v.name}</h3><div class="gun-preview"><img src="${counterPortrait(v.id)}" alt="${v.name}"></div><p>${v.desc}</p><div class="gun-stats"><span>RANGE <b>${Math.round(stats.range)}</b></span><span>INTERCEPT <b>${stats.damage.toFixed(2)}</b></span><span>RELOAD <b>${stats.reload.toFixed(2)}s</b></span></div><button class="primary small" data-act="counter" data-model="${v.id}" ${current||!ready||!reachable||battle.supply<cost?'disabled':''}>${current?'INSTALLED':!ready?'RESEARCH REQUIRED':!reachable?'PREVIOUS TIER REQUIRED':(n.counterLevel?'REPLACE / INSTALL':'INSTALL')+' · '+cost+' SUPPLY'}</button></article>`}).join('')}</div><p>Fortification reduces missile impact damage independently of the selected interception model.</p></div>`}
function hardwareInfo(id){const [kind,key]=id.split(':');if(kind==='gun'&&GUNS[key])return{...GUNS[key],id,kind:'defense',key,installKind:'gun',country:'Coalition armories',origin:'COAL',role:'Base gun mount'};if(kind==='counter'&&DEFENSE_MODELS[key])return{...DEFENSE_MODELS[key],id,kind:'defense',key,installKind:'counter',country:'Coalition armories',origin:'COAL',role:'Tier '+DEFENSE_MODELS[key].level+' missile defense'};return null}
function researchPayload(t){return VEHICLES[t?.vehicle]||MISSILE_MODELS[t?.missile]||(t?.gun?hardwareInfo('gun:'+t.gun):t?.counter?hardwareInfo('counter:'+t.counter):null)}
function ensureHardwareArt(id){const v=hardwareInfo(id);return !v?Promise.reject(Error('Unknown hardware')):requestRetinaAtlas(v.installKind==='gun'?'guns-'+(v.art*3):v.art>=3?'counter-advanced':'counter-systems',1)}
function hardwarePortrait(id){const v=hardwareInfo(id);if(!v||!ART.ready)return '';const key=v.installKind==='gun'?'guns-'+(v.art*3):v.art>=3?'counter-advanced':'counter-systems';if(!ART[key]){requestAtlas(key).catch(()=>{});return ''}if(!ART.hardwarePortraits)ART.hardwarePortraits=new Map();if(ART.hardwarePortraits.has(id))return ART.hardwarePortraits.get(id);const off=document.createElement('canvas');off.width=1000;off.height=600;const c=off.getContext('2d');c.scale(4,4);if(v.installKind==='gun')drawGunModel(c,v.key,1,125,90,Math.PI/4,2.35,0);else sprite(c,'counter-systems',v.art*8+1,125,87,175);const url=off.toDataURL('image/png');off.width=off.height=1;ART.hardwarePortraits.set(id,url);return url}
function showDefenseArsenal(){ARSENAL_VIEW.kind='defense';const items=[...Object.keys(GUNS).map(k=>hardwareInfo('gun:'+k)),...Object.keys(DEFENSE_MODELS).map(k=>hardwareInfo('counter:'+k))],n=battle?.nodes[selected[0]],installable=n?.owner===1&&n.type!=='entry';openModal(`<section class="panel arsenal-panel garage-panel defense-arsenal">${panelHead('COALITION ARSENAL','Strongpoint systems.',`<button class="secondary small" data-act="research" data-branch="3">Research tree</button>`)}<div class="defense-catalogue-tabs"><button data-act="arsenal" data-kind="tank">Armor</button><button data-act="arsenal" data-kind="heli">Aviation</button><button data-act="arsenal" data-kind="missile">Missiles</button><button class="active" data-act="arsenal" data-kind="defense">Base defenses</button></div><div id="defenseCatalogue" class="arsenal-scroll"><div class="defense-intro"><h3>Six gun mounts. Six interception systems.</h3><p>Gun mounts improve through three hardware levels. Missile-defense models offer different coverage, reload and interception strengths. ${installable?'Use the selected base’s Armory to install or replace a system.':'Select an allied base during an operation to install these systems in its Armory.'}</p></div><div class="vehicle-grid">${items.map(v=>{const researched=!v.unlock||has(v.unlock),tech=TECH.find(t=>t.id===v.unlock);return`<article class="vehicle-card arsenal-card"><div class="arsenal-card-top"><span>${v.installKind==='gun'?'GUN MOUNT':'MISSILE DEFENSE'}</span><b>${researched?'RESEARCHED':'RESEARCH REQUIRED'}</b></div><h3>${v.name}</h3><div class="arsenal-role">${v.role}</div><div class="vehicle-portrait"><img data-hardware="${v.id}" alt="${v.name}"></div><p>${v.desc}</p><dl class="vehicle-stat-grid"><div><dt>RANGE</dt><dd>${Math.round(v.range)}</dd></div><div><dt>${v.installKind==='gun'?'VOLLEY':'INTERCEPT'}</dt><dd>${v.damage.toFixed(2)}</dd></div><div><dt>RELOAD</dt><dd>${v.reload.toFixed(2)}s</dd></div></dl>${installable?'<button class="primary small" data-act="armory">Configure selected base</button>':'<span class="arsenal-standard">INSTALL AT AN ALLIED BASE</span>'}${tech?`<button class="arsenal-research-link" data-act="techjump" data-tech="${tech.id}">View research program</button>`:''}</article>`}).join('')}</div></div><div class="arsenal-footer"><span>Hardware survives capture. Fortification and gun levels remain separate.</span><button class="secondary small" data-act="close">Return to command</button></div></section>`);setMainTab('arsenal');const token=ART.dialogToken;requestAnimationFrame(()=>{if(token!==ART.dialogToken)return;const root=$('defenseCatalogue');if(!root?.getBoundingClientRect)return;const load=im=>ensureHardwareArt(im.dataset.hardware).then(()=>{if(token===ART.dialogToken){im.src=hardwarePortrait(im.dataset.hardware);im.classList.add('loaded')}}).catch(()=>{});if(typeof IntersectionObserver!=='undefined'){ARSENAL_VIEW.observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){load(e.target);ARSENAL_VIEW.observer?.unobserve(e.target)}},{root,rootMargin:'140px'});for(const im of root.querySelectorAll('img'))ARSENAL_VIEW.observer.observe(im)}else for(const im of root.querySelectorAll('img'))load(im)})}

let resetIntent=null;
function showSettings(){openModal(`<section class="panel settings-panel">${panelHead('COMMAND PREFERENCES','Options')}<div class="setting"><div><h3>Command identity</h3><p>${NATIONS[profile.command?.nation||'usa'].name} · ${profile.command?.color||'#91c9f5'}<br>Choose a nation, national doctrine and army color.</p></div><button class="secondary small" data-act="identity">CUSTOMIZE COMMAND</button></div><div class="setting"><div><h3>Render quality</h3><p>High preserves native Retina density, detailed models and full effects.</p></div><select id="qualitySelect" aria-label="Render quality">${['high','balanced','low'].map(q=>`<option value="${q}" ${profile.settings.quality===q?'selected':''}>${q[0].toUpperCase()+q.slice(1)}</option>`).join('')}</select></div><div class="setting"><div><h3>Burning wreckage</h3><p>Destroyed units burn and leave debris that fades after 3 seconds. Off keeps the original explosion and battlefield marks. Up to 32 wrecks can appear at once.</p></div><button class="secondary small" data-act="wrecks" aria-pressed="${profile.settings.wrecks!==false}">${profile.settings.wrecks!==false?'WRECKAGE ON':'WRECKAGE OFF'}</button></div><div class="setting"><div><h3>Combat audio</h3><p>Cannons, autocannons, rockets, missile launches, impacts, engines, rotors and radio cues.</p></div><button class="secondary small" data-act="sound">${profile.settings.sound?'SOUND ON':'ENABLE SOUND'}</button></div><div class="setting"><div><h3>Movement and missile flight</h3><p>Spatial tank engines and tracks, chopper rotors, drone turbines and missile flight. Shared audio beds keep dense battles efficient.</p></div><button class="secondary small" data-act="ambience">${profile.settings.ambience!==false?'MOVEMENT AUDIO ON':'MOVEMENT AUDIO OFF'}</button></div><div class="setting"><div><h3>Movement presence</h3><p>Adjust engines, rotors and turbine beds relative to weapons and commands.</p></div><input type="range" id="movementRange" min="0.5" max="1.5" step="0.05" value="${profile.settings.movementVolume??1}" aria-label="Movement audio presence"></div><div class="setting"><div><h3>Effects volume</h3><p>Sound starts after an interaction. Muting, pausing and leaving the tab quiet the battlefield.</p></div><input type="range" id="volumeRange" min="0" max="1" step="0.05" value="${profile.settings.volume}" aria-label="Audio volume"></div><div class="setting"><div><h3>Campaign backup</h3><p>Export research, currency, records and the unfinished operation.<br>${lastSaveFailed?'Automatic storage is unavailable. Export a backup.':'Automatic saves stay in this browser on this device.'}</p></div><span class="save-format-label">SAVE FORMAT 7</span></div><div class="settings-actions"><button class="primary small" data-act="export">Export save ↓</button><button class="secondary small" data-act="import">Import save ↑</button><button class="secondary small" data-act="manual">Field manual</button>${!TRAINING.active?'<button class="secondary small" data-act="tutorial">Interactive tutorial</button>':''}</div><div class="reset-progress"><div><span class="eyebrow">START OVER</span><h3>Begin a new command.</h3><p>Erase campaign progress, research, currency, loadouts, records and the unfinished battle. Display, difficulty and audio preferences are kept. Confirmation is required.</p></div><button class="danger-outline" data-act="resetrequest">Reset all progress…</button></div></section>`)}
function showResetConfirmation(){openModal(`<section class="panel reset-panel">${panelHead('RESET CAMPAIGN','Start from the beginning?')}<p>This permanently replaces all game progress in this browser. Export a backup first if you want to return to this command later.</p><div class="reset-summary"><span><b>${profile.tech.length}</b> researched programs</span><span><b>${profile.completed.length}</b> secured operations</span><span><b>${Math.floor(profile.credits)}</b> credits</span><span><b>${profile.bestWave}</b> survival record</span></div><p class="reset-consequence">Your unfinished battle, equipped platforms, intelligence and other records will also be cleared. A new profile starts with the standard starting resources. Other websites and saved files are unaffected.</p><label class="reset-label" for="resetConfirm">Type <strong>RESET</strong> to confirm</label><input id="resetConfirm" class="reset-input" autocomplete="off" spellcheck="false" placeholder="RESET" aria-describedby="resetExplanation"><small id="resetExplanation">No progress is erased until you press the confirmation button.</small><div class="reset-actions"><button class="secondary" data-act="settings">Keep my progress</button><button class="secondary" data-act="export">Export a backup</button><button class="danger" id="resetCommit" data-act="resetconfirm" disabled>Erase progress and start fresh</button></div></section>`);resetIntent=ART.dialogToken;const token=resetIntent;requestAnimationFrame(()=>{if(token!==ART.dialogToken)return;const input=$('resetConfirm');input.oninput=()=>{$('resetCommit').disabled=input.value!=='RESET'};input.focus?.()})}
function resetAllProgress(confirmation=$('resetConfirm')?.value){if(!modalOpen||resetIntent!==ART.dialogToken||confirmation!=='RESET')return false;const fresh=DEFAULT();fresh.settings={...profile.settings};fresh.command={...profile.command};try{localStorage.setItem(KEY,JSON.stringify(fresh))}catch(e){toast('Progress was kept: browser storage could not write the new profile. Export a backup.');return false}discardTutorial();resetIntent=null;battle=null;profile=fresh;applyCommandIdentity();selected=[];hover=null;targeting=false;focusBase=-1;selectionBox=null;effects=[];trails=[];ARRIVAL_VISUALS.length=0;WRECK_VISUALS.length=0;resetCamera();TREE_VIEW.views.clear();TREE_VIEW.branch=researchBranch=0;TREE_VIEW.selected='logistics';ARSENAL_VIEW.kind='tank';ARSENAL_VIEW.country='all';ARSENAL_VIEW.unlocked=false;goHome();setMainTab('operations');save();updateWallet();updateAudioVolume();updateSoundscape(1);$('homePortrait').style.backgroundImage='url('+vehiclePortrait('abrams')+')';toast('Progress reset. A new command is ready.');return true}

                                                                                       
const AUDIO={buffers:new Map(),voices:new Set(),last:new Map(),loops:null,sequence:0,windowAt:0,windowCount:0,tick:0,totalStarted:0,interfaceAt:-1e6};
const AUDIO_LIMIT=24;
function audioBuffer(kind){if(AUDIO.buffers.has(kind))return AUDIO.buffers.get(kind);const sr=soundCtx.sampleRate||44100,durations={cannon:.72,autocannon:.30,rocket:.58,missile:1.05,impact:.34,explosion:1.15,intercept:.25,select:.065,order:.16,capture:.78,warning:.34,upgrade:.80,equip:.21,victory:1.5,defeat:1.15,engine:2,rotor:1,drone:2,missileFlight:2,tracks:.42,flyby:.72,missileImpact:1.3},duration=durations[kind]||.24,buffer=soundCtx.createBuffer(1,Math.ceil(duration*sr),sr),out=buffer.getChannelData(0);let seed=[...kind].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,191),filtered=0,engineLow=0,engineBody=0,switchBody=0,phase=0,peak=0;const noise=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/2147483648-1};
 for(let i=0;i<out.length;i++){const t=i/sr,n=noise();filtered=filtered*.84+n*.16;let v=0;
  if(kind==='cannon'){phase+=Math.PI*2*(42+78*Math.exp(-t*19))/sr;v=Math.sin(phase)*Math.exp(-t*7)*.75+(n-filtered)*Math.exp(-t*32)*.53+filtered*Math.exp(-t*5)*.35}
  else if(kind==='autocannon'){for(const at of [0,.065,.13])if(t>=at){const q=t-at;v+=(n-filtered)*Math.exp(-q*95)*.48+Math.sin(q*2*Math.PI*190)*Math.exp(-q*55)*.30}}
  else if(kind==='rocket'||kind==='missile'){const envelope=Math.min(1,t/.025)*Math.exp(-t*(kind==='missile'?3.2:6));v=(filtered*1.7+Math.sin(t*2*Math.PI*(64+34*t))*.24+(n-filtered)*.17)*envelope;if(t<.06)v+=Math.sin(t*2*Math.PI*140)*Math.exp(-t*55)*.5}
  else if(kind==='drone'){v=.30*Math.sin(t*2*Math.PI*132)+.17*Math.sin(t*2*Math.PI*264)+.10*Math.sin(t*2*Math.PI*396)+filtered*.15}
  else if(kind==='missileFlight'){v=filtered*(1.1+.2*Math.sin(t*2*Math.PI*5))+(n-filtered)*.13+Math.sin(t*2*Math.PI*76)*.18}
  else if(kind==='tracks'){const envelope=Math.sin(Math.PI*t/duration)**2;v=filtered*.42*envelope;for(const at of [.035,.103,.174,.249,.327])if(t>=at){const q=t-at;v+=((n-filtered)*.11+filtered*.19)*Math.exp(-q*82)+Math.sin(2*Math.PI*235*q)*Math.exp(-q*95)*.022}}
  else if(kind==='flyby'){const e=Math.sin(Math.PI*t/duration)**2;v=(filtered*.8+Math.sin(2*Math.PI*(220*t-95*t*t))*.24+(n-filtered)*.14)*e}
  else if(kind==='missileImpact'){v=(filtered*1.8+Math.sin(t*2*Math.PI*35)*.75)*Math.exp(-t*3.6)+(n-filtered)*Math.exp(-t*47)*.65}
  else if(kind==='explosion'){v=(filtered*1.4+Math.sin(2*Math.PI*(31*t+15*(1-Math.exp(-t*9))/9))*.6)*Math.exp(-t*3.7)+(n-filtered)*Math.exp(-t*39)*.4}
  else if(kind==='impact'){v=(filtered+Math.sin(t*2*Math.PI*86)*.4)*Math.exp(-t*18)+(n-filtered)*Math.exp(-t*58)*.6}
  else if(kind==='intercept'){v=(n*.42+Math.sin(2*Math.PI*(1750*t-820*t*t))*.25)*Math.exp(-t*24)}
  else if(kind==='engine'){
                                                                           
                                                                                    
   const load=1+.035*Math.sin(2*Math.PI*3*t)+.018*Math.sin(2*Math.PI*7*t),combustion=.10*Math.sin(2*Math.PI*38*t)+.050*Math.sin(2*Math.PI*76*t)+.024*Math.sin(2*Math.PI*114*t),turbine=.018*Math.sin(2*Math.PI*590*t)+.011*Math.sin(2*Math.PI*1180*t);
   engineLow=engineLow*.982+n*.018;engineBody=engineBody*.97+engineLow*.03;
   v=(engineBody*3.2+filtered*.12+(n-filtered)*.003+combustion+turbine*.70)*load;
  }
  else if(kind==='rotor'){const pulse=Math.pow(.5+.5*Math.cos(t*2*Math.PI*22),4);v=(filtered*.6+Math.sin(t*2*Math.PI*66)*.3)*(.22+pulse*.78)}
  else if(kind==='capture'){const radio=(t>.07&&t<.23)||(t>.36&&t<.49),squelch=Math.exp(-t*45)+Math.exp(-Math.max(0,t-.54)*48)*(t>.54?1:0);v=filtered*.62*squelch+(radio?(Math.sin(t*2*Math.PI*1160)*.08+(n-filtered)*.045):0)+Math.sin(t*2*Math.PI*86)*Math.exp(-t*18)*.18}
  else if(kind==='upgrade'){const hydraulic=Math.sin(Math.PI*Math.min(1,t/.68))**2;v=filtered*.34*hydraulic+Math.sin(t*2*Math.PI*118)*.075*hydraulic;for(const at of [.04,.18,.53])if(t>=at)v+=(n-filtered)*Math.exp(-(t-at)*95)*.25;if(t>.64&&t<.70)v+=Math.sin(t*2*Math.PI*980)*.055}
  else if(kind==='victory'){const gate=(t>.12&&t<.28)||(t>.43&&t<.59)||(t>.75&&t<.94);v=filtered*.32*Math.exp(-t*3)+(gate?(Math.sin(t*2*Math.PI*1050)*.075+(n-filtered)*.035):0)}
  else if(kind==='defeat'){const gate=t<.28||(t>.46&&t<.73);v=(gate?(Math.sin(t*2*Math.PI*136)*.18+Math.sin(t*2*Math.PI*272)*.06):0)*Math.exp(-t*1.4)+filtered*Math.exp(-t*9)*.18}
  else if(['select','order','equip','warning'].includes(kind)){
                                                                           
   switchBody=switchBody*.955+n*.045;const body=switchBody*2.8,edge=(filtered-switchBody)*.7;
   const contacts=kind==='select'?[[.003,1],[.019,.34]]:kind==='order'?[[.003,.8],[.048,.46],[.086,.22]]:kind==='equip'?[[.003,.75],[.061,.35],[.124,.6]]:[[.004,.55],[.158,.43]];
   for(const [at,level]of contacts)if(t>=at){const q=t-at;v+=(body+edge+(n-filtered)*.06)*Math.exp(-q*(kind==='warning'?35:kind==='equip'?56:90))*level}
   if(kind==='order'||kind==='warning'){const at=kind==='order'?.03:.025,width=kind==='order'?.09:.23;if(t>at&&t<at+width)v+=(filtered-switchBody)*.18*Math.sin(Math.PI*(t-at)/width)**2}
  }
  else v=filtered*Math.exp(-t*55)*.15;
  if(!['engine','rotor','drone','missileFlight'].includes(kind))v*=Math.min(1,t/.0025)*Math.min(1,(duration-t)/.025);out[i]=v;peak=Math.max(peak,Math.abs(v));
 }
 if(['engine','rotor','drone','missileFlight'].includes(kind)){const n=Math.floor(sr*.02),end=out[0];for(let j=0;j<n;j++){const at=out.length-n+j,q=j/(n-1);out[at]=out[at]*(1-q)+end*q}}const scale=peak?.78/peak:1;for(let i=0;i<out.length;i++)out[i]*=scale;AUDIO.buffers.set(kind,buffer);return buffer;
}
function initAudio(){if(!profile.settings.sound)return;try{if(!soundCtx){const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;soundCtx=new Context();audioMaster=soundCtx.createGain();const limiter=soundCtx.createDynamicsCompressor();limiter.threshold.value=-15;limiter.knee.value=16;limiter.ratio.value=6;limiter.attack.value=.003;limiter.release.value=.20;audioMaster.connect(limiter);limiter.connect(soundCtx.destination);audioMaster.gain.value=profile.settings.volume*.62}if(soundCtx.state==='suspended')soundCtx.resume()?.catch?.(()=>{});updateAudioVolume()}catch(e){}}
function updateAudioVolume(){if(soundCtx&&audioMaster)audioMaster.gain.setTargetAtTime(profile.settings.sound?profile.settings.volume*.62:0,soundCtx.currentTime,.035);updateSoundButton()}
function updateSoundButton(){const b=$('soundBtn');if(!b)return;b.setAttribute('aria-pressed',String(profile.settings.sound));b.setAttribute('aria-label',profile.settings.sound?'Mute combat audio':'Enable combat audio');b.title=profile.settings.sound?'Mute combat audio':'Enable combat audio';b.classList.toggle('on',profile.settings.sound)}
function playSound(kind,x=null,y=null,strength=1){if(!profile.settings.sound||!soundCtx||!audioMaster||soundCtx.state==='closed'||document.hidden)return false;const now=soundCtx.currentTime,combat=x!==null;if(combat&&(home||paused||modalOpen))return false;const gap={cannon:.075,autocannon:.055,explosion:.13,impact:.06,missile:.16,rocket:.075,intercept:.07,tracks:1.2,flyby:.30,missileImpact:.13,select:.085,order:.12,equip:.15}[kind]||.10;if(now-(AUDIO.last.get(kind)??-1e6)<gap)return false;
 if(now-AUDIO.windowAt>1){AUDIO.windowAt=now;AUDIO.windowCount=0}if(combat&&AUDIO.windowCount>=32)return false;let level=strength,pan=0;
 if(combat){const r=battlefieldRect(),sx=x*transform.s+transform.x,sy=y*transform.s+transform.y,dx=(sx-r.width/2)/Math.max(1,r.width/2),dy=(sy-r.height/2)/Math.max(1,r.height/2);pan=clamp(dx,-.85,.85);level*=.72/(1+Math.max(0,Math.hypot(dx,dy)-.35)*1.5);if(sx< -180||sx>r.width+180||sy< -180||sy>r.height+180)level*=.18;if(level<.035)return false}
 try{while(AUDIO.voices.size>=AUDIO_LIMIT){const oldest=AUDIO.voices.values().next().value;AUDIO.voices.delete(oldest);try{oldest.source.stop();oldest.gain.disconnect();oldest.pan?.disconnect()}catch(e){}}
  const source=soundCtx.createBufferSource(),gain=soundCtx.createGain(),panner=soundCtx.createStereoPanner?.();source.buffer=audioBuffer(kind);source.playbackRate.value=1+((AUDIO.sequence++%7)-3)*.012;gain.gain.value=clamp(level,0,1)*(combat?.68:.43);source.connect(gain);if(panner){panner.pan.value=pan;gain.connect(panner);panner.connect(audioMaster)}else gain.connect(audioMaster);const voice={source,gain,pan:panner};AUDIO.voices.add(voice);source.onended=()=>{AUDIO.voices.delete(voice);source.disconnect();gain.disconnect();panner?.disconnect()};source.start();AUDIO.last.set(kind,now);AUDIO.windowCount++;AUDIO.totalStarted++;return true;
 }catch(e){return false}
}
function tone(kind){if(!profile.settings.sound)return;initAudio();const ui=['select','order','equip'].includes(kind),now=soundCtx?.currentTime??0;if(ui&&now-AUDIO.interfaceAt<.075)return false;const played=playSound(kind==='strike'?'explosion':kind,null,null,({select:.26,order:.39,equip:.40,warning:.52})[kind]??.62);if(played)AUDIO.interfaceAt=now;return played}
function weaponSound(style,x,y){return playSound(['tracer','precision','pulse'].includes(style)?'autocannon':['rocket','swarm','missile'].includes(style)?'rocket':'cannon',x,y)}
function toggleSound(){profile.settings.sound=!profile.settings.sound;if(profile.settings.sound){initAudio();tone('order')}updateAudioVolume();save();updateWallet();updateSoundButton()}
function audioStats(){return{enabled:profile.settings.sound,voices:AUDIO.voices.size,voiceLimit:AUDIO_LIMIT,buffers:AUDIO.buffers.size,bufferBytes:[...AUDIO.buffers.values()].reduce((s,b)=>s+b.length*4,0),totalStarted:AUDIO.totalStarted,state:soundCtx?.state||'uninitialized',loopCount:Object.keys(AUDIO.loops||{}).length,motionEnabled:profile.settings.ambience!==false,motionMix:AUDIO.motionMix||null}}
function setupAudio(){document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&!b.disabled&&b.id!=='soundBtn')tone('select')});document.addEventListener('pointerdown',initAudio,{capture:true,passive:true});document.addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey)initAudio()},{capture:true});updateSoundButton()}

                                                                          
const MOTION_KINDS=['engine','rotor','drone','missileFlight'];
const MISSILE_AUDIO=new WeakSet();
function spatialAudioWeight(x,y){const r=battlefieldRect(),sx=x*transform.s+transform.x,sy=y*transform.s+transform.y,dx=(sx-r.width*.5)/Math.max(1,r.width*.5),dy=(sy-r.height*.5)/Math.max(1,r.height*.5),outside=sx< -180||sx>r.width+180||sy< -180||sy>r.height+180;return{weight:(outside?.08:1)/(1+Math.max(0,Math.hypot(dx,dy)-.2)*1.8),pan:clamp(dx,-.85,.85)}}
function updateSoundscape(dt){if(!soundCtx||!audioMaster)return;AUDIO.tick+=dt;if(AUDIO.tick<.10)return;AUDIO.tick=0;try{if(!AUDIO.loops){AUDIO.loops={};for(const kind of MOTION_KINDS){const source=soundCtx.createBufferSource(),gain=soundCtx.createGain(),pan=soundCtx.createStereoPanner?.();source.buffer=audioBuffer(kind);source.loop=true;gain.gain.value=0;source.connect(gain);if(pan){gain.connect(pan);pan.connect(audioMaster)}else gain.connect(audioMaster);source.start();AUDIO.loops[kind]={source,gain,pan}}}const live=profile.settings.sound&&profile.settings.ambience!==false&&!home&&!paused&&!modalOpen&&!battle?.result&&!document.hidden,mix=Object.fromEntries(MOTION_KINDS.map(k=>[k,{weight:0,pan:0,speed:0}]));let track=null;
 if(live){for(const g of battle.groups){if(g.n<=0||g.p>=1)continue;const p=onPath(g,g.p),v=VEHICLES[g.vehicle],kind=g.kind==='tank'?'engine':v?.jets?'drone':'rotor',s=spatialAudioWeight(p.x,p.y),m=mix[kind];if((g.currentSpeed??g.speed)<1)s.weight*=.3;m.weight+=s.weight;m.pan+=s.pan*s.weight;m.speed+=clamp((g.currentSpeed??g.speed)/g.speed,.2,1.2)*s.weight;if(kind==='engine'&&(g.currentSpeed??g.speed)>3&&(!track||s.weight>track.weight))track={...s,...p};}for(const m of battle.missiles){if(m.t<0||m.t>=m.duration||m.hp<=0)continue;const p=missilePoint(m),s=spatialAudioWeight(p.x,p.y),q=mix.missileFlight;q.weight+=s.weight;q.pan+=s.pan*s.weight;q.speed+=s.weight;if(p.q>.42&&!MISSILE_AUDIO.has(m)){MISSILE_AUDIO.add(m);playSound('flyby',p.x,p.y,.52*s.weight)}}if(track&&track.weight>.18)playSound('tracks',track.x,track.y,.17*track.weight*clamp(profile.settings.movementVolume??1,.5,1.5))}
 for(const [kind,loop]of Object.entries(AUDIO.loops)){const m=mix[kind],cap=kind==='engine'?.19:kind==='rotor'?.21:kind==='drone'?.17:.18;loop.gain.gain.setTargetAtTime(live?Math.min(cap,Math.sqrt(m.weight)*.078)*clamp(profile.settings.movementVolume??1,.5,1.5):0,soundCtx.currentTime,.28);loop.pan?.pan.setTargetAtTime(m.weight?m.pan/m.weight:0,soundCtx.currentTime,.2);loop.source.playbackRate.value=kind==='engine'?(m.weight?.97+.045*m.speed/m.weight:1):(m.weight?.91+.12*m.speed/m.weight:1);}AUDIO.motionMix=mix;
 }catch(e){}}
function toggleAmbience(){profile.settings.ambience=profile.settings.ambience===false;updateSoundscape(.2);save();showSettings()}

                                                                                      
const TRAINING={active:false,phase:0,original:null,returnHome:true,token:0,complete:false};
const TRAINING_LESSONS=[
 ['Select your command post','Click the highlighted tank base. Its garrison belongs to you; opposing garrison counts stay hidden until an assault arrives.',0],
 ['Take the crossroads','Choose 100% in Dispatch strength, then click CROSSROADS. Tanks follow the road and stop at the next base. Watch the convoy secure it.',1],
 ['Build a strongpoint','Select CROSSROADS and click Fortify. Fortification increases capacity, generation and protection against assaults and missile strikes.',1],
 ['Control the air','Select FLIGHT COMMAND, choose 100%, then click LANDING ZONE. Aircraft can fly directly. Tank and air garrisons keep their own unit types.',5],
 ['Secure the missile silo','Training resupply has brought CROSSROADS to 20 tanks. Send 100% to SILO. Each defending missile requires 12 capture strength; survivors return home.',3],
 ['Launch a precision salvo','Select SILO, choose 100%, then click REDOUBT. Missile stockpiles regenerate slowly. Fortifications and interception systems resist strikes.',3],
 ['Finish the exercise','Select CROSSROADS and send your tanks to REDOUBT. A failed assault explodes on contact; successful survivors park and join the new garrison.',4],
 ['Command qualified','You captured the theater. Research unlocks new platforms, modules and fortifications; Arsenal lets you equip models with different tactical roles. Your real operation and resources are preserved.',null]
];
async function startTutorial(){
 if(TRAINING.active)return;TRAINING.original=battle;TRAINING.returnHome=home;TRAINING.profileBattle=profile.battle;TRAINING.phase=0;TRAINING.complete=false;TRAINING.active=true;const token=++TRAINING.token;
 const b=makeBattle('campaign',0);b.training=true;b.nodes=[
  [280,330,1,'armor',14,'COMMAND POST'],[670,330,0,'armor',3,'CROSSROADS'],[1120,300,0,'air',2,'LANDING ZONE'],[1010,700,0,'missile',1,'SILO'],[1510,650,2,'armor',5,'REDOUBT'],[330,740,1,'air',8,'FLIGHT COMMAND']
 ].map(([x,y,owner,type,units,name],id)=>({id,x,y,owner,type,units,name,level:0,appearance:id%3,gun:null,gunLevel:0,gunCooldown:0,disabledUntil:0,captured:false}));
 b.world={w:1800,h:1050};b.biome='green';b.groups=[];b.shots=[];b.missiles=[];b.interceptors=[];b.supply=100;b.roadGraph={edges:[[0,1],[1,3],[1,4],[0,5],[1,2]].map(([a,z])=>({a,b:z,path:[{x:b.nodes[a].x,y:b.nodes[a].y},{x:b.nodes[z].x,y:b.nodes[z].y}],length:dist(b.nodes[a],b.nodes[z])}))};
 assignCommandNations(b);for(const owner of b.factions.filter(i=>i>1)){const state=b.states[owner]||(b.states[owner]={});state.aiClock=1e9}
 try{await ensureBattleArt(b);if(!TRAINING.active||token!==TRAINING.token)return;activateBattle(b);$('missionCode').textContent='FIELD SCHOOL / GUIDED EXERCISE';$('missionTitle').textContent='First command';$('missionObjective').textContent='FOLLOW THE FIELD INSTRUCTOR';setFraction(1);renderTutorial()}catch(e){exitTutorial();toast('The exercise could not load. Please try again.')}
}
function renderTutorial(){if(!TRAINING.active)return;const [title,text]=TRAINING_LESSONS[TRAINING.phase];$('trainingGuide').innerHTML=`<div class="tutorial-kicker">FIELD INSTRUCTOR <span>${Math.min(7,TRAINING.phase+1)} / 7</span></div><div class="tutorial-progress">${TRAINING_LESSONS.slice(0,7).map((_,i)=>`<i class="${i<=TRAINING.phase?'done':''}"></i>`).join('')}</div><h2>${title}</h2><p>${text}</p><div class="tutorial-actions"><button id="tutorialExit" class="secondary small">${TRAINING.phase===7?'Return to command':'Exit exercise'}</button>${TRAINING.phase===7?'<strong>EXERCISE COMPLETE</strong>':'<span>Complete the action to continue</span>'}</div>`;$('trainingGuide').classList.remove('hidden');$('tutorialExit').onclick=exitTutorial;updateTutorialTarget()}
function tickTutorial(){
 if(!TRAINING.active||TRAINING.phase>=7||home||modalOpen)return;const b=battle,p=TRAINING.phase,done=p===0?selected.includes(0):p===1?b.nodes[1].owner===1:p===2?b.nodes[1].level>0:p===3?b.nodes[2].owner===1:p===4?b.nodes[3].owner===1:p===5?b.nodes[4].units<3&&!b.missiles.length:b.nodes[4].owner===1;
 if(!done)return;TRAINING.phase++;if(TRAINING.phase===4){b.nodes[1].units=20;b.supply=120}if(TRAINING.phase===5){b.nodes[3].units=2;selected=[3]}if(TRAINING.phase===6)b.nodes[1].units=Math.max(14,b.nodes[1].units);if(TRAINING.phase===7){TRAINING.complete=true;profile.tutorialCompleted=true;save()}renderTutorial();tone('order');
}
function updateTutorialTarget(){const ring=$('tutorialTarget');if(!TRAINING.active||home||modalOpen||paused){ring.classList.add('hidden');return}const id=TRAINING_LESSONS[TRAINING.phase][2],n=battle.nodes[id];if(id===null||!n){ring.classList.add('hidden');return}const r=canvas.getBoundingClientRect();$('trainingGuide').style.left=n.x<battle.world.w*.5?'auto':'24px';$('trainingGuide').style.right=n.x<battle.world.w*.5?'24px':'auto';ring.classList.remove('hidden');ring.style.left=(r.left+n.x*transform.s+transform.x)+'px';ring.style.top=(r.top+n.y*transform.s+transform.y)+'px';ring.style.width=ring.style.height=(174*transform.s)+'px'}
function exitTutorial(){
 if(!TRAINING.active)return;TRAINING.active=false;TRAINING.token++;$('trainingGuide').classList.add('hidden');$('tutorialTarget').classList.add('hidden');const original=TRAINING.original,wasHome=TRAINING.returnHome;profile.battle=TRAINING.profileBattle;battle=original;TRAINING.original=null;
 if(original&&!original.result&&!wasHome){activateBattle(original);togglePause()}else goHome();save();
}
function setupTutorial(){
 $('tutorialBtn').onclick=startTutorial;
 $('modal').addEventListener('click',e=>{const b=e.target.closest?.('[data-act]');if(!b||b.disabled)return;if(b.dataset.act==='tutorial')startTutorial();if(b.dataset.act==='pausemenu')showPauseScreen()});
}

function discardTutorial(){if(!TRAINING.active)return;TRAINING.active=false;TRAINING.token++;TRAINING.original=null;TRAINING.profileBattle=null;$('trainingGuide').classList.add('hidden');$('tutorialTarget').classList.add('hidden')}

function showPauseScreen(){
 if(home||!battle||battle.result)return;paused=true;resumeBeforeModal=true;targeting=false;$('crosshair').style.display='none';$('strikeBtn').classList.remove('armed');const own=battle.nodes.filter(n=>n.owner===1).length,rivals=new Set(battle.nodes.filter(n=>n.owner>1).map(n=>n.owner)).size;
 openModal(`<section class="panel pause-panel">${panelHead('TACTICAL HOLD','Operation paused.')}<p class="pause-subtitle">${TRAINING.active?'Field school / First command':battle.mode==='survival'?'Endless frontier / Level '+battle.wave:MISSIONS[battle.mission].name}</p><div class="pause-readout"><div><b>${String(Math.floor(battle.time/60)).padStart(2,'0')}:${String(Math.floor(battle.time%60)).padStart(2,'0')}</b><span>ELAPSED</span></div><div><b>${own} / ${battle.nodes.length}</b><span>BASES CONTROLLED</span></div><div><b>${Math.floor(battle.supply)}</b><span>FIELD SUPPLY</span></div><div><b>${rivals}</b><span>RIVAL COMMANDS</span></div></div><div class="pause-main"><button id="resumeOperation" class="primary">Resume operation <span>SPACE / ESC</span></button><div><button class="secondary" data-act="settings">Settings</button><button class="secondary" data-act="manual">Field manual</button>${TRAINING.active?'':'<button class="secondary" data-act="research">Research</button><button class="secondary" data-act="arsenal">Arsenal</button>'}</div></div><div class="pause-shortcuts"><span><kbd>Q</kbd> Dispatch fraction</span><span><kbd>R</kbd> Focus selection</span><span><kbd>0</kbd> Fit battlefield</span><span><kbd>F</kbd> Full screen</span></div><div class="pause-bottom"><span>${TRAINING.active?'Training does not replace your campaign.':'Progress saved · your operation is ready to resume.'}</span><button id="pauseHome" class="secondary small">${TRAINING.active?'Exit exercise':'Save & return to command'}</button></div></section>`);
 $('pauseFlag').classList.add('hidden');$('pauseBtn').textContent='▶';$('pauseBtn').setAttribute('aria-label','Resume operation');$('resumeOperation').onclick=resumeOperation;$('pauseHome').onclick=()=>{if(TRAINING.active)exitTutorial();else goHome()};save();updateHUD();
}
function resumeOperation(){if(!battle||home||battle.result)return;modalOpen=false;paused=false;resumeBeforeModal=false;cleanupDialogObserversSafe();$('modal').classList.add('hidden');$('pauseFlag').classList.add('hidden');$('pauseBtn').textContent='Ⅱ';$('pauseBtn').setAttribute('aria-label','Pause operation');lastFrame=performance.now();canvas.focus({preventScroll:true});updateHUD()}
function cleanupDialogObserversSafe(){cleanupDialogObservers();resetIntent=null;ART.dialogToken=(ART.dialogToken||0)+1}
function togglePause(){if(home||battle?.result)return;if(modalOpen){if($('modal').innerHTML.includes('pause-panel'))resumeOperation();return}if(paused)resumeOperation();else showPauseScreen()}

                                                                                
                                                                                   
function warmBattleArt(b){
 const jobs=[],models=new Set(),rect=canvas.getBoundingClientRect(),s=Math.min(rect.width/b.world.w,Math.max(300,rect.height-commandSafeArea(rect.width))/b.world.h),dpr=clamp(window.devicePixelRatio||1,1,profile.settings.quality==='high'?2:profile.settings.quality==='balanced'?1.5:1),off=document.createElement('canvas');off.width=off.height=256;const c=off.getContext('2d');c.setTransform(s*dpr,0,0,s*dpr,128,128);
 for(const n of b.nodes){if(n.type==='entry')continue;for(const prefix of ['', 'front-'])jobs.push(()=>sprite(c,prefix+baseArtKey(n.type,n.owner,n.level,baseAppearance(n,b)),0,0,0,n.type==='missile'?285:270*(b.nodes.length>14?.94:1), n.type==='missile'?285:270*(b.nodes.length>14?.94:1),n.owner));if(fieldBase(n))models.add(baseVehicle(n,b)+':'+n.owner);if(n.gun)jobs.push(()=>drawGunModel(c,n.gun,n.gunLevel,0,0,n.gunAngle||0,.9,0,n.owner));if(n.counterLevel)jobs.push(()=>orientedSprite(c,'counter-systems',defenseModel(n).art*8,n.counterAngle||0,0,0,103,0,n.owner))}
 for(const g of b.groups)models.add(g.vehicle+':'+g.owner);
 for(const key of models){const [id,team]=key.split(':'),v=VEHICLES[id],owner=Number(team);if(!v)continue;if(v.kind==='tank')jobs.push(()=>drawTankModel(c,0,0,-.1,-.1,owner,.58,v));for(let i=0;i<16;i++){const angle=i*Math.PI/8;jobs.push(()=>{if(v.kind==='tank')drawTankModel(c,0,0,angle,angle,owner,1,v);else drawAircraftModel(c,0,0,angle,owner,1,0,v)})}}
 const token=ART.dialogToken;return new Promise(resolve=>{let at=0;const next=deadline=>{if(token!==ART.dialogToken){resolve(false);return}const start=performance.now();let worked=0;while(at<jobs.length&&(worked===0||(performance.now()-start<5&&(deadline?.timeRemaining?deadline.timeRemaining()>1:true)))){jobs[at++]();worked++;c.clearRect(-256,-256,512,512)}if(at===jobs.length){resolve(true);return}schedule(next)};const schedule=fn=>window.requestIdleCallback?window.requestIdleCallback(fn,{timeout:120}):setTimeout(()=>fn(null),0);schedule(next)})
}

let HOME_BRIEF_KEY='';
function updateHomeBrief(){
 if(!home)return;
 const b=profile.battle,key=[profile.completed.join(','),profile.bestWave,profile.tech.length,profile.equipped.tank,b?.seed,b?.wave,b?.time,profile.command.nation,ART.ready].join(':');if(key===HOME_BRIEF_KEY)return;HOME_BRIEF_KEY=key;
 $('homeScreen').classList.toggle('has-save',!!b);
 $('homeCampaignProgress').textContent=profile.completed.length+' / '+MISSIONS.length;
 $('homeRecord').textContent=String(profile.bestWave).padStart(2,'0');$('homeResearchCount').textContent=profile.tech.length+' / '+TECH.length;
 if(ART.ready){const portrait=vehiclePortrait(profile.equipped.tank);if(portrait)$('homePortrait').style.backgroundImage='url('+portrait+')'}
 $('homeVehicleName').textContent=VEHICLES[profile.equipped.tank]?.name||'M1 Abrams';
 $('homeResumeDetail').textContent=b?(b.mode==='survival'?'SURVIVAL / LEVEL '+b.wave:'CAMPAIGN / '+MISSIONS[b.mission].name.toUpperCase())+' · '+fmt(b.time):'NO OPERATION IN PROGRESS';
 $('homeResumeDetail').classList.toggle('hidden',!b);
}

                                                                               
                                                                
function theaterPresence(b=battle){
 const owners=new Set();for(const n of b.nodes)if(n.owner>0&&n.type!=='entry')owners.add(n.owner);
 for(const g of b.groups)if(g.n>0)owners.add(g.owner);
 for(const m of b.missiles||[])if(m.hp>0&&m.t<m.duration)owners.add(m.owner);
 for(const s of b.shots||[])if(s.t>=0&&s.t<s.duration)owners.add(s.owner);
 return owners;
}
function survivalOutlook(b=battle){const wave=b.wave+1,seed=(b.runSeed||b.seed)+wave*7919,rule=survivalMapRule(seed,wave);return{wave,seed,...rule,pressure:survivalPressure(wave,rule.bases)}}
function resolveTheaterOutcome(dt){
 const b=battle,presence=theaterPresence(b),hostile=[...presence].some(owner=>owner>1);
 if(!presence.has(1)){endBattle(false);return}
 if(b.mode==='campaign'){if(!hostile)endBattle(true);return}
 if(!hostile&&!b.waveCleared){
  b.waveCleared=true;b.clearedWaves++;b.nextWave=12;const reward=90+b.wave*22,intel=b.wave%2===0?3:2;
  profile.credits+=reward;profile.intel+=intel;b.supply=Math.min(500,b.supply+20);profile.bestWave=Math.max(profile.bestWave,b.wave);save();updateWallet();tone('victory');showSurvivalDebrief(reward,intel);return;
 }
 b.nextWave=Math.max(0,b.nextWave-dt);if(b.nextWave<=0)spawnWave();
}
function showSurvivalDebrief(reward=0,intel=0){
 if(!battle||battle.mode!=='survival'||!battle.waveCleared||battle.result)return;
 const b=battle,next=survivalOutlook(b);openModal(`<section class="panel survival-debrief" data-survival-debrief="true"><div class="eyebrow">ENDLESS SURVIVAL / THEATER SECURED</div><h2 id="modalTitle">Frontier ${String(b.wave).padStart(2,'0')} cleared.</h2><p>Every rival force has been eliminated. Your army holds the field.</p><div class="survival-payout"><span><b>+${reward}</b> CREDITS</span><span><b>+${intel}</b> INTELLIGENCE</span><span><b>+20</b> FIELD SUPPLY</span></div><div class="next-theater"><div><small>NEXT THEATER / LEVEL ${next.wave}</small><h3>${next.biome.toUpperCase()} FRONTIER</h3><p>${next.bases} bases · ${next.rivals} rival ${next.rivals===1?'army':'armies'} · ${next.types.map(t=>TYPES[t].name).join(' / ')}</p></div><div class="pressure-readout"><b>+${Math.round((next.pressure.production-1)*100)}%</b><small>RIVAL PRODUCTION<br>VERSUS LEVEL 1</small></div></div><p class="debrief-note">Review research and your arsenal before moving on. The 12-second recovery clock pauses while an interface is open. Starting defenses remain budgeted for the next level.</p><div class="row"><button class="primary" data-act="survivaladvance">Advance to level ${next.wave}</button><button class="secondary" data-act="research">Research</button><button class="secondary" data-act="arsenal">Arsenal</button><button class="secondary" data-act="survivalrecover">Return to field</button></div></section>`);
}
function resumeSurvivalRecovery(){if(!battle?.waveCleared||battle.result)return;cleanupDialogObservers();modalOpen=false;paused=false;$('modal').classList.add('hidden');$('pauseFlag').classList.add('hidden');$('pauseBtn').textContent='Ⅱ';save();updateHUD();canvas.focus({preventScroll:true})}

function updateHUD(){
 updateWallet();if(!battle||home)return;const own=battle.nodes.filter(n=>n.owner===1&&n.type!=='entry'),enemies=battle.nodes.filter(n=>n.owner>1&&n.type!=='entry'),a=own.reduce((s,n)=>s+n.units,0)+battle.groups.filter(g=>g.owner===1).reduce((s,g)=>s+g.n,0);
 $('friendlyCount').textContent=Math.floor(a);$('enemyCount').textContent=enemies.some(n=>!countVisible(1,n))?'?':Math.floor(enemies.reduce((s,n)=>s+n.units,0)+battle.groups.filter(g=>g.owner>1).reduce((s,g)=>s+g.n,0));$('friendlyBases').textContent='COALITION · '+own.length;$('enemyBases').textContent='RIVALS · '+enemies.length;$('controlBar').style.width=own.length/(own.length+enemies.length||1)*100+'%';$('clock').textContent=fmt(battle.time);$('supplyCount').textContent=Math.floor(battle.supply);$('waveTitle').textContent='LEVEL '+String(battle.wave).padStart(2,'0')+' · PRESSURE '+survivalPressure(battle.wave).production.toFixed(2)+'×';$('waveTime').textContent=(battle.waveCleared?'RECOVERY · ':'REINFORCEMENTS · ')+fmt(Math.max(0,battle.nextWave));
 selected=selected.filter(id=>battle.nodes[id]?.owner===1);const n=battle.nodes[selected[0]],normal=n&&fieldBase(n),buildable=n&&n.type!=='entry',site=n?.type==='missile',v=normal?VEHICLES[baseVehicle(n)]:null;
 $('selectedName').textContent=n?(selected.length>1?selected.length+' STRONGPOINTS':n.name):'THEATER COMMAND';$('selectedDetail').textContent=site?MISSILE_MODELS[baseMissile(n)].name+' · '+Math.floor(n.units)+' / '+capacity(n)+' MISSILES · FORT '+n.level+' · 1 ROUND / '+Math.round(1/(productionRate(n)))+'s':n?v.name+' · '+Math.floor(n.units)+' units · FORT '+n.level+(n.gun?' · '+GUNS[n.gun].name+' '+n.gunLevel:''):'ENEMY GARRISONS ARE CONCEALED';
 const cost=fortifyCost(n);if(n)$('upgradeBtn').title='Fortification '+n.level+' · '+Math.round((1-1/missileProtection(n))*100)+'% conventional missile damage reduction';$('upgradeBtn').disabled=!buildable||n.level>=Math.max(n.level,maxFortification(n))||battle.supply<cost||paused;$('upgradeCost').textContent=buildable?(n.level>=6?'MAX FORTIFICATION':n.level>=maxFortification(n)?'RESEARCH REQUIRED':cost+' SUPPLY · [1]'):'SELECT A FIELD BASE';$('reinforceBtn').disabled=!normal||battle.supply<FIELD_ECONOMY.reinforceCost||n.units>=capacity(n)-.001||battle.coolReinforce>0||paused;$('reinforceCost').textContent=battle.coolReinforce>0?Math.ceil(battle.coolReinforce)+'s COOLDOWN':FIELD_ECONOMY.reinforceCost+' SUPPLY · [3]';$('strikeBtn').disabled=battle.supply<FIELD_ECONOMY.strikeCost||battle.coolStrike>0||paused;$('strikeCost').textContent=battle.coolStrike>0?Math.ceil(battle.coolStrike)+'s COOLDOWN':FIELD_ECONOMY.strikeCost+' SUPPLY · [2]';$('gunBtn').disabled=!buildable||!!battle.result;$('loadoutBtn').disabled=!buildable||!!battle.result;$('gunStatus').textContent=n?.gun?GUNS[n.gun].name.toUpperCase()+' '+n.gunLevel:'INSTALL WEAPON · [4]';
 const ready=site&&Math.floor(n.units)>=1&&n.missileNextFire<=battle.time&&n.disabledUntil<=battle.time;$('missileBtn').disabled=!ready||paused||!!battle.result;$('missileBtn').classList.toggle('armed',targeting==='missile');$('missileStatus').textContent=site?(ready?Math.max(1,Math.floor(Math.floor(n.units)*fraction))+' ROUND SALVO · [5]':(n.disabledUntil>battle.time?'SUPPRESSED':Math.floor(n.units)<1?Math.ceil((1-n.units)/(productionRate(n)))+'s TO NEXT MISSILE':Math.ceil(Math.max(0,n.missileNextFire-battle.time))+'s LAUNCH INTERVAL')):'CAPTURE A TRIANGLE';
 $('selectionHint').textContent=targeting==='missile'?'MISSILE ARMED · CLICK ANYWHERE · LEAD MOVING CONVOYS · ESC TO CANCEL':targeting?'SELECT A HOSTILE BASE · ESC TO CANCEL':paused?'PAUSED · SPACE TO RESUME':site?'CHOOSE 25 / 50 / 100% · CLICK A TARGET TO FIRE · [1] FORTIFY · [4] GUNS':selected.length?Math.round(fraction*100)+'% DISPATCH · TANKS PARK AT EACH BASE · AIRCRAFT FLY DIRECT':'SELECT A BASE · SCROLL TO ZOOM · DRAG EMPTY GROUND TO PAN';
 $('factionLegend').innerHTML=battle.factions.map(owner=>{const nodes=battle.nodes.filter(n=>n.owner===owner&&n.type!=='entry');return '<div><i style="background:'+FACTIONS[owner].color+'"></i><span>'+factionName(owner)+'</span><b>'+nodes.length+'</b></div>'}).join('');$('zoomLabel').textContent=Math.round(camera.zoom*100)+'%';refreshCommandInterface();
}
function selectAt(id,add=false,at=null){
 if(home||paused||modalOpen||!battle||battle.result)return;const n=battle.nodes[id];
 if(targeting==='missile'){const site=battle.nodes[selected[0]],p=at||n;if(site&&p)launchMissile(site.id,p.x,p.y);return}
 if(targeting){if(n?.owner>1)doStrike(n);else toast('Select any rival faction base for air support.');return}
 if(n?.type==='missile'&&n.owner===1){if(selected.length===1&&selected[0]===n.id)setFraction(fraction===1?.5:1);else{selected=[n.id];setFraction(.5)}updateHUD();return}
 const launcher=battle.nodes[selected[0]];if(launcher?.type==='missile'&&selected.length===1&&(n?.owner!==1)){const p=at||n;if(p)launchMissile(launcher.id,p.x,p.y);return}
 if(!n){selected=[];focusBase=-1;updateHUD();return}focusBase=n.id;
 if(n.owner===1&&fieldBase(n)&&selected.length&&selected.every(id=>battle.nodes[id]?.type==='missile')){selected=[n.id];setFraction(.5);updateHUD();return}
 if(add&&n.owner===1){if(selected.includes(id))selected=selected.filter(v=>v!==id);else selected.push(id);tone('order')}
 else if(selected.length&&!selected.includes(id))dispatch([...selected],id);
 else if(n.owner===1){if(selected.length===1&&selected[0]===id)setFraction(fraction===1?.5:1);else{selected=[id];setFraction(.5)}tutorial=Math.max(tutorial,1);tone('order')}
 else toast(describeBase(n)+' Select an allied field base to attack.');updateHUD();
}
function armMissile(){if(!battle||home||paused||modalOpen)return;const n=battle.nodes[selected[0]];if(n?.type!=='missile'||n.owner!==1||Math.floor(n.units)<1||n.missileNextFire>battle.time||n.disabledUntil>battle.time){toast('Select a captured missile site with a stockpiled missile.');return}targeting=targeting==='missile'?false:'missile';$('crosshair').style.display=targeting?'block':'none';$('crosshair').querySelector('span').textContent='MISSILE TARGET · ANYWHERE ON THE MAP';$('strikeBtn').classList.remove('armed');updateHUD()}
function armStrike(){if(!battle||home||paused||modalOpen||battle.coolStrike>0||battle.supply<FIELD_ECONOMY.strikeCost)return;targeting=targeting===true?false:true;$('crosshair').style.display=targeting?'block':'none';$('crosshair').querySelector('span').textContent='SELECT A RIVAL BASE · ESC TO CANCEL';$('strikeBtn').classList.toggle('armed',targeting);updateHUD()}
function doStrike(n){
 if(targeting!==true||!n||n.owner<2||n.type==='entry'||battle.supply<FIELD_ECONOMY.strikeCost||battle.coolStrike>0)return;const known=countVisible(1,n);targeting=false;$('crosshair').style.display='none';$('strikeBtn').classList.remove('armed');battle.supply-=FIELD_ECONOMY.strikeCost;battle.coolStrike=55*(has('signals')?.85:1);const damage=(has('precision')?5:3.5)/missileProtection(n),killed=Math.min(n.units,damage);n.units=Math.max(0,n.units-damage);n.disabledUntil=battle.time+(has('precision')?5:2.5)+(has('signals')?2:0);battle.kills+=killed;scarAt(n.x,n.y,'crater',32);addEffect(n.x,n.y,'strike');strikeShake=6;tone('strike');save();updateHUD();toast(n.name+' hit'+(n.type==='missile'?' · launcher suppressed':known?' · '+Math.floor(killed)+' units neutralized':' · garrison remains concealed')+(n.gun?' · gun suppressed':''));
}
function showBrief(mode,mission=0){const m=MISSIONS[mission],r=CAMPAIGN_RULES[mission];openModal(`<section class="panel briefing">${panelHead(mode==='survival'?'PROCEDURAL ENDLESS SURVIVAL':`OPERATION ${String(mission+1).padStart(2,'0')}`,mode==='survival'?'Against the horizon':m.name)}<p>${mode==='survival'?'The theater, base composition, map size, and number of rival armies are generated for each survival level. Each cleared survival level brings gradually stronger forces, faster enemy production, and more capable equipment. Starting defenses use restrained per-faction budgets; advanced fortifications enter the generation pool gradually. Clear a wave for a short recovery interval; delaying too long allows reinforcements to arrive.':m.brief}</p><button class="secondary small briefing-identity" data-act="identity">${NATIONS[profile.command?.nation||'usa'].name} · Customize command</button><div class="mission-details"><span>BASES<br><b>${mode==='survival'?'7–40 · GENERATED':r.bases+' · FIXED'}</b></span><span>RIVALS<br><b>${mode==='survival'?'1–3 · GENERATED':r.rivals+' · FIXED'}</b></span><span>THEATER<br><b>${mode==='survival'?'SIX BIOMES':r.biome.toUpperCase()}</b></span></div><p>${mode==='survival'?'Each survival level draws an integer base count from a range: 7–22 initially, widening to 7–40. Sparse and dense theaters use irregular sites and curved roads. Rival counts respect expansion space; all bases are capturable.':'BASE TYPES: '+r.types.map(t=>TYPES[t].name).join(' · ')}. Starting fortifications, gun mounts and architectural layouts are fixed by the campaign and assigned afresh in generated survival theaters; capture and fortification retain the layout. Circular bases produce helicopters; hexagonal positions produce tanks; triangles stockpile missiles. Cross-type captures cost 2× strength, missile captures cost 12×. Friendly mismatched convoys immediately return.</p>${profile.battle?'<p class="gold">Deploying replaces the unfinished operation. Research and earned currency remain.</p>':''}<div class="row"><button class="primary" data-act="start" data-mode="${mode}" data-id="${mission}">Deploy forces ↗</button><button class="secondary" data-act="operations">Back</button></div></section>`)}

function showManual(){openModal(`<section class="panel">${panelHead('FIELD MANUAL','Read the battlefield.')}<p>${!TRAINING.active?'<button class="secondary small" data-act="tutorial">Start the interactive field school →</button>':''}</p><div class="manual-grid"><article><h3>Units retain their type</h3><p>Tanks cannot become helicopters and helicopters cannot become tanks. A convoy sent to a friendly incompatible base immediately returns to its originating base. Survivors of a cross-type capture also return, leaving the new base to produce its own unit type. Return convoys fight through hostile road interceptions and fight for their original base if it has fallen.</p></article><article><h3>Capture costs</h3><p>Tanks assaulting circular airfields suffer 2× capture defense. Helicopters attacking tank positions face the same 2× penalty. Every convoy faces 12× capture defense at triangular missile batteries. Vehicle capture strength and fortifications also apply. Equal effective forces capture with an empty garrison. Tanks always follow drawn roads and park at the next base. A farther destination sends them to the first base on the route; issue a fresh order after they park. An allied airfield returns tanks to their starting base. Helicopters fly direct.</p></article><article><h3>Missile stockpiles</h3><p>Missile silos usually start with 1 round, occasionally 2 in fortified sites. Tier 0 stores 3 and produces one round every 50 game seconds before upgrades. Fortification raises storage and production; tier VI stores 13 before research. They support the same gun installations as other bases. Select a battery, choose 25%, 50% or 100%, and click a target (or press 5 to aim anywhere) to launch that fraction as a salvo (at least one round). The starting missile deals 3.2 base units at a direct hit before fortification protection, with blast falloff away from the center. Lead moving enemies. The Missile Systems research branch improves payload, flight speed, production, capacity and blast radius. Capturing a battery expends its defending stock; surviving attackers return home.</p></article><article><h3>Missile defenses</h3><p>Fortification increases blast protection: tiers I–VI provide 18%, 32%, 44%, 54%, 62% and 68% direct-hit damage reduction before research or penetration. The Base guns armory also has a separate missile-defense slot: six models, including CIWS, Aegis, Patriot, SeaRAM, Helios and Aegir. Their range, damage and reload can be upgraded. Salvos and hardened late-generation missiles can overwhelm the coverage. Suppression disables interception. Unlock and choose missile models in Loadout.</p></article><article><h3>Fortification and logistics</h3><p>Tier 0 tank bases produce up to 15 units (one every 5 seconds at a standard depot); airfields produce up to 10 (one every 7 seconds). HQ, relay and bastion production differs slightly. Neutral sites do not produce. Fortification increases capacity, production, capture defense and blast protection. Tiers 0–VI hold 15 / 23 / 32 / 44 / 58 / 75 / 96 tanks or 10 / 15 / 21 / 29 / 39 / 51 / 66 aircraft before storage research. Production multipliers are 1 / 1.18 / 1.40 / 1.65 / 1.90 / 2.20 / 2.50. Tiers III, IV, V and VI each require research; captured higher tiers remain operational. Allied arrivals join the garrison even above its production limit. Production pauses while full or over that limit. Tanks still stop at the next node and require a fresh order. Supply starts at 60 and grows by 0.20 + 0.035 per occupied field base per second, with an extra 0.12 per relay. First captures grant 12 supply. Reserves cost 18 supply for 4 units with a 55-second cooldown; air support costs 40 with a 55-second cooldown and deals 3.5 damage before blast protection. Research improves these values.</p></article><article><h3>Readiness and reconnaissance</h3><p>A full base raises its faction flag high and waves it strongly. Partially filled bases lower their flag and keep its fabric furled against the pole. Own and neutral counts are visible; rival counts are concealed until an arriving assault reveals the result for 3 game seconds. Each faction has private observations. Convoys remain visible. Enemy AI estimates unknown garrisons and respects the same reconnaissance rules.</p></article><article><h3>Combat leaves a trace</h3><p>Convoys engage only other moving enemies. Tanks and helicopters can both engage moving ground and air rivals. Base guns defend incoming approaches. Destroyed columns leave scorched wreck sites, missile impacts leave craters, and air strikes char the ground. Optional burning wrecks and debris fade over 3 seconds; switch them off in Settings to use the original explosions alone. Persistent battle scars remain in the saved operation. Capture effects show the new owner. Six biomes include desert, woodland, snow, ashlands, urban ground and coast.</p></article><article><h3>Operations and survival</h3><p>Campaign base types, faction counts, and sizes are fixed by the operation. Survival generates them; some theaters contain only tanks or only helicopters. Clearing each survival level opens a newly generated theater with stronger rivals, faster production and gradually better chassis. There are no staging areas: every base is capturable. Reinforcements are delivered only to occupied rival bases. Clearing a wave earns research currency and starts a 12-second recovery interval. A visible reinforcement deadline prevents camping. All armies are rivals. Research has ${TECH.length} programs in six connected branches. Arsenal contains eleven tanks, sixteen aircraft and ten missile models, including alternative platforms with different strengths and tradeoffs. Research unlocks choices; equip them in Arsenal.</p></article></div><p><kbd>Scroll</kbd> zoom · drag empty ground / middle-drag pan · <kbd>0</kbd> fit map · <kbd>5</kbd> missile salvo · <kbd>1</kbd> fortify · <kbd>2</kbd> air support · <kbd>3</kbd> reserves · <kbd>4</kbd> guns · <kbd>V</kbd> loadout · <kbd>A</kbd> select mobile-unit bases · <kbd>Q</kbd> dispatch fraction · <kbd>Space</kbd> pause · <kbd>F</kbd> fullscreen. Progress, stockpiles and battle scars save automatically.</p></section>`)}

function setupTheaterControls(){
 setupInterfaceControls();
 $('missileBtn').onclick=armMissile;$('zoomIn').onclick=()=>{const r=canvas.getBoundingClientRect();zoomCamera(1.25,r.width/2,r.height/2)};$('zoomOut').onclick=()=>{const r=canvas.getBoundingClientRect();zoomCamera(.8,r.width/2,r.height/2)};$('zoomFit').onclick=resetCamera;
 canvas.addEventListener('wheel',e=>{if(home||modalOpen)return;e.preventDefault();const r=canvas.getBoundingClientRect();zoomCamera(Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top)},{passive:false});
 canvas.addEventListener('pointerdown',e=>{if(home||modalOpen||targeting)return;point(e);if(e.button===1||e.button===0&&hover===null){camera.drag={x:e.clientX,y:e.clientY,px:camera.panX,py:camera.panY,moved:false};canvas.setPointerCapture?.(e.pointerId);e.preventDefault();e.stopImmediatePropagation()}},true);
 canvas.addEventListener('pointermove',e=>{if(!camera.drag)return;const d=camera.drag,dx=e.clientX-d.x,dy=e.clientY-d.y;d.moved=d.moved||Math.hypot(dx,dy)>4;camera.panX=d.px+dx;camera.panY=d.py+dy;const r=battlefieldRect();clampCamera(r,Math.min(r.width/WORLD.w,r.height/WORLD.h)*camera.zoom);e.preventDefault();e.stopImmediatePropagation()},true);
 canvas.addEventListener('pointerup',e=>{if(!camera.drag)return;const click=!camera.drag.moved;camera.drag=null;if(click){point(e);const n=battle?.nodes[selected[0]];if(n?.type==='missile')launchMissile(n.id,pointer.worldX,pointer.worldY);else selected=[];updateHUD()}canvas.releasePointerCapture?.(e.pointerId);e.stopImmediatePropagation()},true);
 canvas.addEventListener('pointercancel',()=>{camera.drag=null});
 document.addEventListener('keydown',e=>{if(home||modalOpen||e.ctrlKey||e.metaKey||e.altKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='5'||e.key.toLowerCase()==='m')armMissile();if(e.key==='0')resetCamera()});

}

function save(){if(TRAINING.active){try{localStorage.setItem(KEY,JSON.stringify({...profile,battle:TRAINING.profileBattle}));lastSaveFailed=false}catch(e){lastSaveFailed=true}return}if(battle&&!battle.result&&!home)profile.battle=battle;else if(battle?.result)profile.battle=null;try{localStorage.setItem(KEY,JSON.stringify(profile));lastSaveFailed=false;$('saveStatus').textContent='✓ PROGRESS SAVED'}catch(e){if(!lastSaveFailed)toast('Automatic storage is unavailable. Export a backup in Settings.');lastSaveFailed=true;$('saveStatus').textContent='STORAGE UNAVAILABLE · EXPORT A BACKUP'}}
function importSaveText(raw){try{if(typeof raw!=='string'||raw.length>8*1024*1024)throw Error('The save exceeds the 8 MB limit.');const p=validProfile(JSON.parse(raw));discardTutorial();battle=null;profile=p;applyCommandIdentity();goHome();save();toast('Campaign restored. Continue your operation from the main menu.');return true}catch(err){toast('Could not import: '+err.message);return false}}
function requestImport(){$('importInput').click()}
async function toggleFullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast('Use Control-Command-F to enter full screen.')}catch(e){toast('Download the HTML and open it directly to use full screen.')}}
function exportSave(){save();const data=JSON.stringify(profile,null,2),blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Iron-Front-save-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Campaign backup exported.')}

function openModal(html){cleanupDialogObservers();ART.dialogToken=(ART.dialogToken||0)+1;if(!modalOpen){resumeBeforeModal=paused;lastFocus=document.activeElement}modalOpen=true;paused=true;targeting=false;$('crosshair').style.display='none';$('strikeBtn').classList.remove('armed');$('modal').innerHTML=html;$('modal').classList.remove('hidden');$('modal').querySelector('button,select,input')?.focus({preventScroll:true});updateHUD()}
function closeModal(){if($('modal').querySelector('.pause-panel')){resumeOperation();return}if(!home&&battle&&resumeBeforeModal&&!$('modal').querySelector('[data-report]')&&!$('modal').querySelector('[data-loading]')){showPauseScreen();return}cleanupDialogObservers();resetIntent=null;if($('modal').querySelector('[data-report]')){goHome();return}if(battle?.result&&!home){report(battle.result==='victory',battle.reward?.credits||0,battle.reward?.intel||0);return}modalOpen=false;paused=resumeBeforeModal;$('modal').classList.add('hidden');$('pauseFlag').classList.toggle('hidden',!paused||home);$('pauseBtn').textContent=paused?'▶':'Ⅱ';updateHUD();lastFocus?.focus({preventScroll:true})}
function panelHead(kicker,title,extra=''){return`<div class="panel-head"><div><div class="eyebrow">${kicker}</div><h2 id="modalTitle">${title}</h2></div><span class="spacer"></span>${extra}<button class="close" data-act="close" aria-label="Close dialog">×</button></div>`}
function showOperations(){setMainTab('operations');openModal(`<section class="panel">${panelHead('THE KESTREL CAMPAIGN','Campaign')}<div class="ops-grid">${MISSIONS.map((m,i)=>{let done=profile.completed.includes(i),locked=i>0&&!profile.completed.includes(i-1);return`<button class="op-card ${locked?'locked':''}" data-act="brief" data-id="${i}" ${locked?'disabled':''}><div class="num">${String(i+1).padStart(2,'0')} / ${m.region.toUpperCase()}</div><h3>${m.name}</h3><p>${m.desc}</p><div class="op-foot"><span>${done?'✓ SECURED':locked?'LOCKED · COMPLETE PREVIOUS':'READY TO DEPLOY'}</span><span>${done?'REPLAY':`${m.reward} CR / ${m.intel} INT`}</span></div></button>`}).join('')}<button class="op-card endless" data-act="survival"><div class="num">PROCEDURAL MAPS / UNLIMITED WAVES</div><h3>Against the horizon <span class="gold">∞</span></h3><p>Hold out as long as you can. Earn research currency for every wave cleared.</p><div class="op-foot"><span>BEST WAVE ${String(profile.bestWave).padStart(2,'0')}</span><span>DEPLOY →</span></div></button></div><div class="ops-footer"><span>DIFFICULTY</span><select id="difficultySelect" aria-label="Difficulty">${Object.keys(DIFF).map(k=>`<option value="${k}" ${k===profile.settings.difficulty?'selected':''}>${k[0].toUpperCase()+k.slice(1)}</option>`).join('')}</select><span class="spacer"></span><span>RESEARCH PERSISTS ACROSS ALL OPERATIONS</span></div></section>`)}
function report(win,reward,intelReward){const survival=battle.mode==='survival';openModal(`<section class="panel report" data-report="true"><div class="eyebrow">${survival?'ENDLESS SURVIVAL / AFTER-ACTION REPORT':`OPERATION ${String(battle.mission+1).padStart(2,'0')} / AFTER-ACTION REPORT`}</div><h2 id="modalTitle">${win?'Mission complete':survival?'Survival over':'Mission failed'}</h2><p>${win?'The opposition has been cleared from the theater. Your research rewards are ready.':survival?`You held the theater through wave ${battle.wave}. Earned wave rewards and research remain with your campaign.`:'Your force has been overrun. Refit, research, and return. A small recovery grant has been credited.'}</p><div class="report-stats"><div><strong>${fmt(battle.time)}</strong><small>TIME IN THEATER</small></div><div><strong>${battle.captures}</strong><small>BASES SECURED</small></div><div><strong>${Math.floor(battle.kills)}</strong><small>UNITS NEUTRALIZED</small></div></div>${!survival?`<p class="mono gold">+${reward} CREDITS &nbsp; / &nbsp; +${intelReward} INTELLIGENCE</p>`:`<p class="mono gold">PERSONAL RECORD · WAVE ${profile.bestWave}</p>`}<div class="row" style="margin-top:25px"><button class="primary" data-act="${win&&battle.mission<5?'next':'operations'}" data-id="${battle.mission+1}">${win&&battle.mission<5?'Next operation':'Operations'} <span>↗</span></button><button class="secondary" data-act="research">Research</button><button class="secondary small" data-act="home">Home</button></div></section>`)}
function setFraction(value){fraction=value;document.querySelectorAll('[data-fraction]').forEach(b=>b.classList.toggle('active',Number(b.dataset.fraction)===value));updateHUD()}
function point(e){const r=canvas.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;pointer.worldX=(pointer.x-transform.x)/transform.s;pointer.worldY=(pointer.y-transform.y)/transform.s;hover=null;if(home)return;let best=128;for(const n of currentNodes()){let d=Math.hypot(pointer.worldX-n.x,pointer.worldY-(n.y+5));if(d<best){best=d;hover=n.id}}canvas.style.cursor=targeting?'crosshair':hover!==null?'pointer':'default'}
canvas.addEventListener('pointermove',e=>{point(e);if(pointer.down&&pointer.start&&Math.hypot(e.clientX-pointer.start.x,e.clientY-pointer.start.y)>7)pointer.drag=true});
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;initAudio();point(e);pointer.down=true;pointer.drag=false;pointer.start={x:e.clientX,y:e.clientY,id:hover};canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true})});
canvas.addEventListener('pointerup',e=>{if(!pointer.down)return;point(e);if(pointer.drag&&pointer.start?.id!==null&&hover!==null&&pointer.start.id!==hover&&!targeting){let from=battle?.nodes[pointer.start.id];if(from?.owner===1){if(!selected.includes(from.id))selected=[from.id];dispatch([...selected],hover)}}else if(!pointer.drag)selectAt(hover,e.shiftKey,{x:pointer.worldX,y:pointer.worldY});pointer.down=false;pointer.start=null;pointer.drag=false;updateHUD()});
canvas.addEventListener('pointercancel',()=>{pointer.down=false;pointer.start=null;pointer.drag=false});canvas.addEventListener('pointerleave',()=>{if(!pointer.down)hover=null});
$('deployBtn').onclick=showOperations;$('opsNav').onclick=showOperations;$('researchNav').onclick=showResearch;$('manualNav').onclick=showManual;$('settingsBtn').onclick=showSettings;$('homeBtn').onclick=goHome;$('survivalBtn').onclick=()=>showBrief('survival');$('continueBtn').onclick=()=>{if(profile.battle)loadBattle(structuredClone(profile.battle))};$('soundBtn').onclick=toggleSound;$('fullBtn').onclick=toggleFullscreen;$('upgradeBtn').onclick=fortify;$('strikeBtn').onclick=armStrike;$('reinforceBtn').onclick=reinforce;$('pauseBtn').onclick=togglePause;$('speedBtn').onclick=()=>{speed=speed===1?2:1;$('speedBtn').textContent=`${speed}×`};
document.querySelectorAll('[data-fraction]').forEach(b=>b.onclick=()=>setFraction(Number(b.dataset.fraction)));
$('modal').addEventListener('click',e=>{if($('modal').querySelector('[data-loading]'))return;if(e.target===$('modal')){if(!$('modal').querySelector('[data-report]'))closeModal();return}const b=e.target.closest('[data-act]');if(!b||b.disabled)return;initAudio();const act=b.dataset.act;if(act==='close')closeModal();else if(act==='home')goHome();else if(act==='operations')showOperations();else if(act==='research'&&b.dataset.tech)research(b.dataset.tech);else if(act==='research')showResearch();else if(act==='brief')showBrief('campaign',Number(b.dataset.id));else if(act==='survival')showBrief('survival');else if(act==='start')loadBattle(makeBattle(b.dataset.mode,Number(b.dataset.id)));else if(act==='next')showBrief('campaign',Number(b.dataset.id));else if(act==='identity')showCommandIdentity();else if(act==='armycolor')setArmyColorDraft(b.dataset.color);else if(act==='armyapply')applyCommandDraft();else if(act==='ambience')toggleAmbience();else if(act==='wrecks')toggleWrecks();else if(act==='sound'){toggleSound();showSettings()}else if(act==='survivaladvance'){if(battle?.waveCleared)advanceSurvivalTheater()}else if(act==='survivalrecover')resumeSurvivalRecovery();else if(act==='selecttech')selectTechnology(b.dataset.tech);else if(act==='treezoom')researchZoom(Number(b.dataset.scale));else if(act==='treefit')researchZoom(1,true);else if(act==='treelinks')toggleResearchLinks();else if(act==='treenext')nextResearchProgram();else if(act==='arsenal')showArsenal(b.dataset.kind,b.dataset.model);else if(act==='settings')showSettings();else if(act==='resetrequest')showResetConfirmation();else if(act==='resetconfirm')resetAllProgress();else if(act==='branch')showResearch(Number(b.dataset.branch));else if(act==='techjump')jumpTechnology(b.dataset.tech);else if(act==='garage')showGarage(b.dataset.kind);else if(act==='equip')equipVehicle(b.dataset.vehicle);else if(act==='armory')showGunShop();else if(act==='equipmissile')equipMissile(b.dataset.model);else if(act==='counter'){if(installCountermeasure(b.dataset.model))showGunShop()}else if(act==='gun'){if(installGun(b.dataset.gun))showGunShop();else toast('Insufficient supply or research prerequisites.')}else if(act==='manual')showManual();else if(act==='export')exportSave();else if(act==='import')requestImport()});
$('modal').addEventListener('change',e=>{if(e.target.id==='difficultySelect'){profile.settings.difficulty=e.target.value;save()}if(e.target.id==='qualitySelect'){profile.settings.quality=e.target.value;save();toast(`Render quality set to ${e.target.value}`)}});
$('modal').addEventListener('input',e=>{if(e.target.id==='movementRange'){profile.settings.movementVolume=clamp(Number(e.target.value),.5,1.5);updateSoundscape(.2);save()}if(e.target.id==='volumeRange'){profile.settings.volume=Number(e.target.value);updateAudioVolume();save()}});
$('importInput').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;if(f.size>8e6){toast('Save file is too large.');return}try{const p=validProfile(JSON.parse(await f.text()));discardTutorial();battle=null;profile=p;applyCommandIdentity();goHome();save();toast('Campaign restored. Continue your operation from the main menu.')}catch(err){toast(`Could not import: ${err.message}`)}e.target.value=''});
document.addEventListener('keydown',e=>{
 if(modalOpen){if($('modal').querySelector('.pause-panel')&&(e.code==='Space'||e.key==='Escape')){e.preventDefault();resumeOperation();return}if($('modal').querySelector('[data-loading]'))return;if(e.key==='Escape'){e.preventDefault();closeModal()}else if(e.key==='Tab'){let els=[...$('modal').querySelectorAll('button:not(:disabled),select,input')];if(!els.length)return;const first=els[0],last=els[els.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}return}
 if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();if(k==='f'){e.preventDefault();toggleFullscreen();return}if(home)return;
 if(e.code==='Space'){if(e.target.tagName==='BUTTON')return;e.preventDefault();togglePause()}else if(k==='escape'){targeting=false;$('crosshair').style.display='none';$('strikeBtn').classList.remove('armed');selected=[];focusBase=-1;updateHUD()}else if(k==='a'){e.preventDefault();selected=friendly().filter(fieldBase).map(n=>n.id);updateHUD()}else if(k==='q'){setFraction(fraction===.25?.5:fraction===.5?1:.25)}else if(k==='x')$('speedBtn').click();else if(k==='1')fortify();else if(k==='2')armStrike();else if(k==='3')reinforce();else if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();const dir=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;focusBase=(focusBase+dir+battle.nodes.length)%battle.nodes.length;hover=focusBase;const n=battle.nodes[focusBase];signal(describeBase(n)+' Enter to select or dispatch.');selectAt(focusBase,e.shiftKey)}
});
document.addEventListener('fullscreenchange',()=>{$('fullBtn').textContent=document.fullscreenElement?'⊡':'⛶'});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(battle&&!home&&!battle.result){if(!modalOpen){paused=true;$('pauseFlag').classList.remove('hidden');$('pauseBtn').textContent='▶';updateHUD()}save()}if(soundCtx?.state==='running')soundCtx.suspend()}else{lastFrame=performance.now();if(profile.settings.sound)initAudio()}});
window.addEventListener('pagehide',save);window.addEventListener('beforeunload',save);
function loop(timestamp){frame++;const realDt=Math.min(.12,Math.max(0,(timestamp-lastFrame)/1000||0));lastFrame=timestamp;if(!document.hidden){if(!home&&!modalOpen&&!paused&&!battle?.result){let remain=realDt*speed;while(remain>0){const step=Math.min(.05,remain);simulate(step);remain-=step;if(battle.result)break}}starTime+=realDt;updateSoundscape(realDt);draw(realDt,starTime);tickTutorial();updateTutorialTarget();uiTimer+=realDt;saveTimer+=realDt;if(uiTimer>.2){uiTimer=0;updateHUD()}if(saveTimer>4){saveTimer=0;if(!home&&battle&&!battle.result)save()}if(realDt>0&&realDt<.1){perf.sum+=realDt;perf.n++;if(perf.sum>1){perf.fps=Math.round(perf.n/perf.sum);perf.sum=0;perf.n=0;$('fps').textContent=`${perf.fps} FPS · ${profile.settings.quality.toUpperCase()}`}}}requestAnimationFrame(loop)}
$('gunBtn').onclick=showGunShop;$('loadoutBtn').onclick=()=>showArsenal();$('arsenalNav').onclick=()=>showArsenal();
document.addEventListener('keydown',e=>{if(home||modalOpen||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='4'||e.key.toLowerCase()==='g')showGunShop();if(e.key.toLowerCase()==='v')showGarage()});
setupTheaterControls();setupAudio();setupTutorial();applyCommandIdentity();$('armyCommandBtn').onclick=showCommandIdentity;
Object.assign(WORLD,{w:1800,h:1050});mapNodes=makeNodes({...MISSIONS[0],n:12,rivals:1,world:{w:1800,h:1050},seed:410});assignBaseAppearances({nodes:mapNodes,seed:410});updateWallet();setHomeUI(true);
['deployBtn','continueBtn','survivalBtn'].forEach(id=>$(id).disabled=true);
const artReady=Promise.all([preloadArt(),document.fonts?.ready||Promise.resolve()]).then(()=>{
  terrain=generateTerrain(battle?battle.seed:410,battle?battle.biome:'desert',currentNodes());ART.homeTerrain=terrain;
  $('homePortrait').style.backgroundImage='url('+vehiclePortrait(profile.equipped.tank)+')';
  ['deployBtn','continueBtn','survivalBtn'].forEach(id=>$(id).disabled=false);
  requestAnimationFrame(loop);
}).catch(()=>toast('Artwork could not be decoded. Please reopen the downloaded HTML in Chrome.'));
$('field').setAttribute('aria-label','Tactical battlefield. Click an allied base, then a destination to dispatch. Arrow keys cycle bases; Enter selects or dispatches.');
window.IronFront=Object.freeze({version:'17.0.0',ready:artReady,importSaveText,inspect:()=>structuredClone({profile,battle,home,paused,selected,performance:perf.fps})});
})();
