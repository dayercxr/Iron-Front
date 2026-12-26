                                                                                 
                                                                                 
const RESEARCH_PATHS_V21=[
 [0,'stabilizer',''],[0,'m8','stabilizer'],[0,'m1a2','stabilizer'],[0,'leopard','stabilizer'],[0,'leclerc','m8'],[0,'hunter','m8'],[0,'leopard2sg','leopard'],[0,'k2','m1a2'],[0,'challenger','composite'],
 [0,'sabot','stabilizer'],[0,'composite','stabilizer'],[0,'autoloader','sabot'],[0,'hardkill','composite'],[0,'ceramics','hardkill'],[0,'m1a3','autoloader composite'],[0,'railgun','m1a3 combatOptics'],[0,'coilgun','railgun ceramics'],[0,'plasma','coilgun'],
 [1,'rotors',''],[1,'cobra','rotors'],[1,'apache','rotors'],[1,'tiger','rotors'],[1,'rooivalk','cobra'],[1,'z10','cobra'],[1,'prachand','cobra'],[1,'havoc','apache'],[1,'flares','rotors'],[1,'avionics','apache'],[1,'hellfire','apache'],[1,'datalink','avionics'],[1,'shrouded','flares'],[1,'comanche','datalink shrouded'],[1,'flybywire','rotors'],[1,'tiltrotor','flybywire'],[1,'coaxial','apache flybywire'],[1,'aw249','apache datalink'],[1,'ka52','apache flares'],[1,'wraith','coaxial droneControl'],[1,'peregrine','wraith'],[1,'archangel','wraith'],
 [2,'engineering',''],[2,'logistics','engineering'],[2,'network','engineering'],[2,'recovery','engineering'],[2,'precision','network'],[2,'reserves','logistics'],[2,'salvage','recovery'],[2,'signals','precision'],[2,'arsenal','reserves'],[2,'rapidresponse','reserves'],
 [3,'sentry',''],[3,'flak','sentry'],[3,'guncrew','sentry'],[3,'radar','guncrew'],[3,'emplacements','sentry'],[3,'battery','guncrew'],[3,'hardpoint','emplacements'],[3,'gunbarrels','radar'],[3,'reactivedefense','emplacements'],[3,'vulcan','flak'],[3,'coyote','battery'],[3,'argus','battery gunbarrels'],[3,'fortressDoctrine','emplacements'],[3,'compositeCitadels','fortressDoctrine reactivedefense'],[3,'autonomousFortress','compositeCitadels'],[3,'networkedCitadels','autonomousFortress'],
 [4,'warhead1',''],[4,'booster1',''],[4,'magazines',''],[4,'fabrication','magazines'],[4,'warhead2','warhead1'],[4,'booster2','booster1'],[4,'blastcontrol','warhead2'],[4,'hardensilos','magazines'],[4,'terminal','booster2 warhead2'],[4,'cruise','booster2'],[4,'brahmos','booster2'],[4,'stormshadow','booster1'],[4,'prsm','booster1'],[4,'iskander','warhead2 booster1'],[4,'hyunmoo','warhead2 hardensilos'],[4,'glide','cruise terminal'],[4,'evasivebus','terminal'],[4,'ramjet','glide evasivebus'],[4,'manta','glide'],
 [5,'pointdefense',''],[5,'blastarmor',''],[5,'counterradar','pointdefense'],[5,'interceptor2','counterradar'],[5,'patriot','interceptor2'],[5,'searam','pointdefense'],[5,'lasergrid','interceptor2'],[5,'capacitors','lasergrid'],[5,'redundancy','counterradar'],[5,'aegir','lasergrid capacitors']
];
const RESEARCH_MODULES_V21=[
 ['combatOptics',0,'Multispectral sights','stabilizer','tank','range',6,'add',260,4,'+6 tank weapon range.'],
 ['driveTrain',0,'Improved final drives','m8','tank','accel',1.06,'mul',290,4,'+6% tank acceleration.'],
 ['survivability',0,'Spall protection','ceramics','tank','armor',1.04,'mul',600,8,'+4% tank protection.'],
 ['airOptics',1,'Wide-field acquisition','datalink','heli','range',6,'add',300,4,'+6 aircraft weapon range.'],
 ['droneControl',1,'Autonomous flight control','flybywire','drone','turn',1.06,'mul',390,6,'+6% autonomous aircraft aiming speed; enables unmanned airframes.'],
 ['survivalSystems',1,'Protected flight systems','shrouded','heli','armor',1.04,'mul',420,6,'+4% aircraft protection.'],
 ['depotNetwork',2,'Forward depot network','arsenal','base','capacity',2,'add',360,5,'+2 tank and aircraft capacity at fortification I or higher.'],
 ['fieldWorkshops',2,'Mobile construction teams','engineering','economy','fortCost',.95,'mul',240,3,'Fortification costs reduced by 5%.'],
 ['reserveTransport',2,'Prepositioned transport','rapidresponse','economy','reserves',1,'add',460,6,'Reserve support delivers one additional unit.'],
 ['supplyCoordination',2,'Scheduled resupply','network','economy','supply',1.06,'mul',400,5,'+6% passive field supply.'],
 ['weaponServos',3,'Stabilized gun drives','guncrew','gun','turn',1.08,'mul',245,3,'+8% base-gun rotation speed.'],
 ['hardenedConcrete',3,'Shock-isolated foundations','reactivedefense','base','blast',.08,'add',450,6,'+0.08 blast-protection factor at allied bases.'],
 ['qualityAssembly',4,'Automated assembly cells','fabrication','missile','production',1.12,'mul',560,8,'+12% missile production; stacks with the assembly line.'],
 ['precisionFuzing',4,'Precision terminal fuzes','terminal','missile','damage',1.05,'mul',560,8,'+5% missile impact damage.'],
 ['maneuverPackage',4,'Terminal evasion package','evasivebus','missile','penetration',.025,'add',620,9,'+2.5 percentage points of blast-protection penetration.'],
 ['shapedBlast',4,'Programmable fragmentation','blastcontrol','missile','radius',1.04,'mul',400,6,'+4% missile blast radius.'],
 ['layeredSensors',5,'Multiband acquisition','counterradar','counter','range',8,'add',300,4,'+8 interception range.'],
 ['independentTrack',5,'Independent fire channels','redundancy','counter','reload',.96,'mul',440,6,'Interception reload reduced by 4%.'],
 ['protectedNodes',5,'Protected control rooms','blastarmor','base','blast',.08,'add',400,5,'+0.08 blast-protection factor at allied bases.']
];
{
 const previous=new Map(TECH.map(t=>[t.id,t]));TECH.length=0;MODULE_INDEX.clear();
 for(const[branch,id,parents]of RESEARCH_PATHS_V21){const old=previous.get(id);if(!old)throw Error('Missing research hook '+id);TECH.push({...old,branch,pre:parents?parents.split(' '):[]})}
 for(const[id,branch,title,parents,scope,stat,value,op,cr,int,desc]of RESEARCH_MODULES_V21){TECH.push({id,branch,title,pre:parents?parents.split(' '):[],cr,int,desc});const key=scope+':'+stat;if(!MODULE_INDEX.has(key))MODULE_INDEX.set(key,[]);MODULE_INDEX.get(key).push({id,value,op})}
 const patch=(id,values)=>Object.assign(TECH.find(t=>t.id===id),values);
 patch('stabilizer',{title:'Fire-control stabilization'});patch('logistics',{title:'Production logistics'});
 patch('hardpoint',{title:'Heavy weapon supports'});patch('hardensilos',{title:'Protected missile magazines',desc:'+1 missile storage. Fortification separately improves silo capacity.'});
 for(const[id,title,cr,int]of [['fortressDoctrine','Fortification III',440,6],['compositeCitadels','Fortification IV',850,12],['autonomousFortress','Fortification V',1300,17],['networkedCitadels','Fortification VI',1900,24]])patch(id,{title,cr,int});
 patch('warhead1',{title:'Enhanced blast payload',desc:'+0.65 basic missile damage: 3.6 → 4.25 before model modifiers.'});
 patch('warhead2',{title:'Tandem blast payload',desc:'+0.85 basic missile damage; requires enhanced payload research.'});
 patch('terminal',{title:'Terminal guidance',desc:'+0.65 basic missile damage and +8% missile flight speed.'});
 patch('fabrication',{desc:'+20% missile production. A tier-0 silo produces one missile every 38.3 seconds before national bonuses.'});
 patch('blastcontrol',{title:'Controlled fragmentation',desc:'+10 missile blast radius: 62 → 72 before model modifiers.'});
 patch('evasivebus',{desc:'+0.25 interception resilience for newly launched missiles.'});
                                                                               
 const ids=new Set(TECH.map(t=>t.id));if(ids.size!==TECH.length)throw Error('Duplicate research ID');
 const visited=new Set(),active=new Set();function visit(t){if(active.has(t.id))throw Error('Research cycle');if(visited.has(t.id))return;active.add(t.id);if(t.pre.length>2)throw Error('Excessive prerequisites');for(const id of t.pre){const p=TECH.find(n=>n.id===id);if(!p||p.branch!==t.branch)throw Error('Invalid research connection '+id);visit(p)}active.delete(t.id);visited.add(t.id)}for(const t of TECH)visit(t);
}
