                                                                                   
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
