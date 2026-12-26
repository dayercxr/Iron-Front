                                                            
let qaFrozen=false;const qaOriginalSimulate=simulate;simulate=dt=>{if(!qaFrozen)qaOriginalSimulate(dt)};const qaOriginalDraw=draw;draw=(dt,time)=>{if(!qaFrozen)qaOriginalDraw(dt,time)};
window.qa={
 async start(mode='campaign',mission=0,options={}){qaFrozen=true;const b=makeBattle(mode,mission,options);await ensureBattleArt(b);activateBattle(b);paused=false;qaOriginalDraw(0,0);return {nodes:b.nodes.length,wave:b.wave,mode:b.mode}},
 alterAttempt(){battle.time=120;battle.supply=1;battle.nodes[0].units=0;profile.credits=777;profile.intel=19;profile.bestWave=22;save();return true},
 snapshot(){return structuredClone({profile,battle,home,paused,modalOpen})},
 async launchFixture(){qaFrozen=true;const b=makeBattle('campaign',2);b.nodes=[];b.world={w:1800,h:1050};b.biome='desert';for(let i=0;i<3;i++)b.nodes.push({id:i,x:390+i*500,y:570,type:'missile',appearance:i,owner:1,name:['SHAFT SILO','PAIRED TUBES','VLS BATTERY'][i],units:2,level:[2,4,6][i],gun:null,gunLevel:0,counterLevel:0,missileNextFire:0,disabledUntil:0});b.nodes.push({id:3,x:1500,y:160,type:'armor',appearance:0,owner:2,name:'TARGET',units:15,level:0,gun:null,gunLevel:0,counterLevel:0});b.roadGraph=null;await ensureBattleArt(b);activateBattle(b);for(let i=0;i<3;i++)launchMissile(i,b.nodes[i].x+250,200,1,.5);paused=false;camera.zoom=1.5;qaOriginalDraw(0,0);return b.missiles.length},
 pose(t){qaFrozen=true;for(const m of battle.missiles)m.t=t;qaOriginalDraw(0,t);return battle.missiles.map(m=>({t:m.t,x:m.x,y:m.y,p:missilePoint(m)}))},
 async map(count,biome){qaFrozen=true;let seed=100;for(;seed<100000;seed++){const r=survivalMapRule(seed,16);if(r.bases===count&&r.biome===biome)break}if(seed>=100000)throw Error('Fixture seed missing');return this.start('survival',0,{seed,wave:16})}
};
