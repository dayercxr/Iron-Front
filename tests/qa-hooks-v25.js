const qaEnsure=ensureBattleArt;ensureBattleArt=async b=>{console.log('Loading artwork');const r=await qaEnsure(b);console.log('Artwork ready');return r};const qaWarm=warmBattleArt;warmBattleArt=async b=>{console.log('Warming');const r=await qaWarm(b);console.log('Warm ready');return r};const qaTerrain=generateTerrain;generateTerrain=(...a)=>{console.log('Terrain start');const r=qaTerrain(...a);console.log('Terrain ready');return r};
                                                            
let qaFrozen=false;const qaOriginalSimulate=simulate;simulate=dt=>{if(!qaFrozen)qaOriginalSimulate(dt)};const qaOriginalDraw=draw;draw=(dt,time)=>{if(!qaFrozen)qaOriginalDraw(dt,time)};
window.qa={
 async silo(){const b=makeBattle('campaign',2);const n=b.nodes.find(n=>n.owner===1);Object.assign(n,{type:'missile',level:0,units:1.5,missileModel:'trident'});await ensureBattleArt(b);activateBattle(b);selected=[n.id];updateHUD();qaOriginalDraw(0,3)},
 uiColors(){return {home:getComputedStyle($('homeScreen')).backgroundImage,panel:document.querySelector('.panel')?getComputedStyle(document.querySelector('.panel')).backgroundColor:null}},

 materials:()=>materialStats(),
 parkingFixture(){qaFrozen=true;const a=battle.nodes.find(n=>n.owner===1&&n.type==='armor')||battle.nodes.find(n=>n.owner===1&&fieldBase(n));const n=battle.nodes.find(n=>n.id!==a.id&&fieldBase(n));n.owner=1;n.units=capacity(n);const g=force(a,n,24,1,{kind:'tank',vehicle:profile.equipped.tank});g.p=.995;g.currentSpeed=24;arrive(g);battle.groups=battle.groups.filter(g=>g.n>0);const v=ARRIVAL_VISUALS.at(-1);camera.zoom=2.2;focusMapPoint(v.x,v.y);Object.assign(camera,camera.focus);camera.focus=null;return ARRIVAL_VISUALS.length},
 parkingAt(t){for(const v of ARRIVAL_VISUALS)v.t=t;qaOriginalDraw(0,3);return ARRIVAL_VISUALS.map(v=>({pose:arrivalPose(v),followers:Array.from({length:v.drawCount},(_,i)=>arrivalPose(v,i)),duration:v.duration}))},
 parking(frac){for(const v of ARRIVAL_VISUALS)v.t=v.duration*frac;qaOriginalDraw(0,3);return ARRIVAL_VISUALS.map(v=>({pose:arrivalPose(v),followers:Array.from({length:v.drawCount},(_,i)=>arrivalPose(v,i)),park:v.park,duration:v.duration}))},
 freeze(){qaFrozen=true;qaOriginalDraw(0,3)},
 funding(){profile.credits=10000;profile.intel=500;updateWallet()},
 get tree(){return {branch:TREE_VIEW.branch,selected:TREE_VIEW.selected,zoom:TREE_VIEW.zoom,scale:profile.settings.uiScale,nodes:TREE_VIEW.layout?.nodes.map(n=>({id:n.id,external:n.external,x:n.x,y:n.y})),metrics:{...TREE_NODE}}},
 get audio(){return {...audioStats(),kinds:[...AUDIO.buffers.keys()],uiVolume:profile.settings.uiVolume}},
 sound(kind){return uiSound(kind)},
 overview(){return {state:JSON.stringify(battle),camera:structuredClone(camera)}},
 selectOwn(){selected=[battle.nodes.find(n=>n.owner===1&&n.type!=='missile').id];updateHUD();qaOriginalDraw(0,3)},
 research(){showResearch()},
 draw(time=3){qaOriginalDraw(0,time)},
 async start(mode='campaign',mission=0,options={}){qaFrozen=true;const b=makeBattle(mode,mission,options);await ensureBattleArt(b);activateBattle(b);paused=false;qaOriginalDraw(0,0);return {nodes:b.nodes.length,wave:b.wave,mode:b.mode}},
 alterAttempt(){battle.time=120;battle.supply=1;battle.nodes[0].units=0;profile.credits=777;profile.intel=19;profile.bestWave=22;save();return true},
 snapshot(){return structuredClone({profile,battle,home,paused,modalOpen})},
 async launchFixture(){qaFrozen=true;const b=makeBattle('campaign',2);b.nodes=[];b.world={w:1800,h:1050};b.biome='desert';for(let i=0;i<3;i++)b.nodes.push({id:i,x:390+i*500,y:570,type:'missile',appearance:i,owner:1,name:['SHAFT SILO','PAIRED TUBES','VLS BATTERY'][i],units:2,level:[2,4,6][i],gun:null,gunLevel:0,counterLevel:0,missileNextFire:0,disabledUntil:0});b.nodes.push({id:3,x:1500,y:160,type:'armor',appearance:0,owner:2,name:'TARGET',units:15,level:0,gun:null,gunLevel:0,counterLevel:0});b.roadGraph=null;await ensureBattleArt(b);activateBattle(b);for(let i=0;i<3;i++)launchMissile(i,b.nodes[i].x+250,200,1,.5);paused=false;camera.zoom=1.5;qaOriginalDraw(0,0);return b.missiles.length},
 pose(t){qaFrozen=true;for(const m of battle.missiles)m.t=t;qaOriginalDraw(0,t);return battle.missiles.map(m=>({t:m.t,x:m.x,y:m.y,p:missilePoint(m)}))},
 async map(count,biome){qaFrozen=true;let seed=100;for(;seed<100000;seed++){const r=survivalMapRule(seed,16);if(r.bases===count&&r.biome===biome)break}if(seed>=100000)throw Error('Fixture seed missing');return this.start('survival',0,{seed,wave:16})}
};

qa.borderInfo=()=>({zoom:camera.zoom,density:devicePixelRatio,canvas:{w:canvas.width,h:canvas.height},tile:{w:terrain.groundTile.width,h:terrain.groundTile.height},corners:[[8,8],[canvas.width-9,8],[8,canvas.height-9],[canvas.width-9,canvas.height-9]].map(([x,y])=>Array.from(ctx.getImageData(x,y,1,1).data))});

qa.campaignFixture=async()=>{qaFrozen=true;const b=makeBattle('campaign',0);await ensureBattleArt(b);activateBattle(b);const a=b.nodes.find(n=>n.owner===1&&n.type!=='missile'),n=b.nodes.find(n=>n.id!==a.id&&n.type!=='entry'),g=force(a,n,5,1,{kind:'tank',vehicle:'abrams'});if(!g)throw Error('Campaign order fixture failed');a.units=Math.max(0,a.units-5);g.p=.32;g.currentSpeed=37;b.time=141.5;b.supply=84.25;profile.battle=b;save();updateHUD();qaOriginalDraw(0,3)};
qa.campaignState=()=>{const b=home?profile.battle:battle;return structuredClone({mode:b.mode,mission:b.mission,seed:b.seed,time:b.time,supply:b.supply,nodes:b.nodes.map(n=>[n.id,n.owner,n.units,n.level,n.vehicle,n.missileModel]),groups:b.groups.map(g=>({id:g.id,n:g.n,p:g.p,source:g.source,target:g.target,vehicle:g.vehicle,currentSpeed:g.currentSpeed,path:g.path,route:g.route}))})};
qa.pauseCanvas=()=>{const c=$('field');return {w:c.width,h:c.height,samples:[[20,20],[c.width-21,20],[20,c.height-21],[c.width-21,c.height-21]].map(([x,y])=>Array.from(ctx.getImageData(x,y,1,1).data))}};

qa.parkingFixture=()=>{qaFrozen=true;const a=battle.nodes.find(n=>n.owner===1&&n.type==='armor')||battle.nodes.find(n=>n.owner===1&&fieldBase(n)),n=battle.nodes.find(n=>n.id!==a.id&&fieldBase(n));n.owner=1;const g=force(a,n,20,1,{kind:'tank',vehicle:profile.equipped.tank});if(!g)throw Error('Parking fixture has no route');const goal=battle.nodes[g.target];goal.owner=1;g.p=.995;g.currentSpeed=40;g.hullAngle=g.turretAngle=onPath(g,g.p).angle;ARRIVAL_VISUALS.length=0;beginArrivalVisual(g,goal,20);battle.groups=battle.groups.filter(q=>q!==g);const v=ARRIVAL_VISUALS[0];camera.zoom=2.2;focusMapPoint(v.x,v.y);Object.assign(camera,camera.focus);camera.focus=null;return {count:ARRIVAL_VISUALS.length,figures:v.drawCount,centers:v.centers,fadeStarts:v.fadeStarts,life:v.life}};
