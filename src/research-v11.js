                                                                           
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
function applyVehicleModules(s,owner,b,p){for(const key of ['damage','armor','speed','range','reload','turn','capture','yaw','accel']){s[key]=upgradeValue(s.kind,key,s[key],owner,b,p);s[key]=upgradeValue('vehicle',key,s[key],owner,b,p);if(s.jets)s[key]=upgradeValue('drone',key,s[key],owner,b,p)}const d=owner===1?nationalDoctrine(b,p):NATIONS.usa;return{...s,armor:s.armor*(s.kind==='tank'?(d.armor||1):1),speed:s.speed*(s.kind==='tank'?(d.tankSpeed||1):(d.heliSpeed||1)),accel:s.accel*(s.kind==='tank'?(d.tankAccel||1):1),capture:s.capture*(d.capture||1),range:s.range+(d.range||0),reload:s.reload*(d.reload||1)}}
function applyMissileModules(s,owner,b,p){for(const key of ['damage','capacity','production','flightSpeed','radius','hp','penetration'])s[key]=upgradeValue('missile',key,s[key],owner,b,p);if(owner===1){const d=nationalDoctrine(b,p);s.production*=d.missileProduction||1;s.capacity+=d.missileCapacity||0;s.flightSpeed*=d.missileSpeed||1}s.penetration=clamp(s.penetration,0,.8);return s}
function applyWeaponModules(s,scope,owner,b,p){for(const key of ['range','reload','damage','turn'])if(Number.isFinite(s[key]))s[key]=upgradeValue(scope,key,s[key],owner,b,p);if(scope==='counter'&&s.style==='laser')s.damage=upgradeValue('laser','damage',s.damage,owner,b,p);return s}
