                                                                                
                                                                                   
function warmBattleArt(b){
 const jobs=[],models=new Set(),rect=canvas.getBoundingClientRect(),s=Math.min(rect.width/b.world.w,Math.max(300,rect.height-commandSafeArea(rect.width))/b.world.h),dpr=clamp(window.devicePixelRatio||1,1,profile.settings.quality==='high'?2:profile.settings.quality==='balanced'?1.5:1),off=document.createElement('canvas');off.width=off.height=256;const c=off.getContext('2d');c.setTransform(s*dpr,0,0,s*dpr,128,128);
 for(const n of b.nodes){if(n.type==='entry')continue;for(const prefix of ['', 'front-'])jobs.push(()=>sprite(c,prefix+baseArtKey(n.type,n.owner,n.level,baseAppearance(n,b)),0,0,0,n.type==='missile'?285:270*(b.nodes.length>14?.94:1), n.type==='missile'?285:270*(b.nodes.length>14?.94:1),n.owner));if(fieldBase(n))models.add(baseVehicle(n,b)+':'+n.owner);if(n.gun)jobs.push(()=>drawGunModel(c,n.gun,n.gunLevel,0,0,n.gunAngle||0,.9,0,n.owner));if(n.counterLevel)jobs.push(()=>orientedSprite(c,'counter-systems',defenseModel(n).art*8,n.counterAngle||0,0,0,103,0,n.owner))}
 for(const g of b.groups)models.add(g.vehicle+':'+g.owner);
 for(const key of models){const [id,team]=key.split(':'),v=VEHICLES[id],owner=Number(team);if(!v)continue;if(v.kind==='tank')jobs.push(()=>drawTankModel(c,0,0,-.1,-.1,owner,.58,v));for(let i=0;i<16;i++){const angle=i*Math.PI/8;jobs.push(()=>{if(v.kind==='tank')drawTankModel(c,0,0,angle,angle,owner,1,v);else drawAircraftModel(c,0,0,angle,owner,1,0,v)})}}
 const token=ART.dialogToken;return new Promise(resolve=>{let at=0;const next=deadline=>{if(token!==ART.dialogToken){resolve(false);return}const start=performance.now();let worked=0;while(at<jobs.length&&(worked===0||(performance.now()-start<5&&(deadline?.timeRemaining?deadline.timeRemaining()>1:true)))){jobs[at++]();worked++;c.clearRect(-256,-256,512,512)}if(at===jobs.length){resolve(true);return}schedule(next)};const schedule=fn=>window.requestIdleCallback?window.requestIdleCallback(fn,{timeout:120}):setTimeout(()=>fn(null),0);schedule(next)})
}

                                                                                
                                                                                 
                                                                             
const PREPARED_SCENERY=new WeakMap();
async function prepareBattleScenery(b){
                                                                            
                                                                                 
 const tankKeys=new Set(b.nodes.filter(n=>baseKind(n)==='tank').flatMap(n=>vehicleArtKeys(baseVehicle(n,b))));await Promise.all([...tankKeys].map(key=>requestRetinaAtlas(key,1)));
 const app=$('app'),dock=$('commandBar'),wasOperation=app.classList.contains('in-operation'),previous={terrain,battle,home,selected,transform,dock:COMMAND_UI.bottom,dockHidden:dock.classList.contains('hidden'),world:{...WORLD}};let source;
 try{app.classList.add('in-operation');COMMAND_UI.bottom=0;Object.assign(WORLD,b.world);source=generateTerrain(b.seed,b.biome,b.nodes);terrain=source;battle=b;home=false;selected=[];dock.classList.remove('hidden');updateHUD();measureCommandDock();const rect=canvas.getBoundingClientRect(),view=battlefieldRect(),s=Math.min(view.width/WORLD.w,view.height/WORLD.h),dpr=clamp(window.devicePixelRatio||1,1,profile.settings.quality==='high'?2:profile.settings.quality==='balanced'?1.5:1);if(canvas.width!==Math.round(rect.width*dpr)||canvas.height!==Math.round(rect.height*dpr)){canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr)}transform={x:(view.width-WORLD.w*s)/2,y:(view.height-WORLD.h*s)/2,s};drawTerrainBackground(dpr,0);for(const n of b.nodes)if(baseKind(n)==='tank')drawPermanentGarrison(n);PREPARED_SCENERY.set(b,source)}finally{terrain=previous.terrain;battle=previous.battle;home=previous.home;selected=previous.selected;transform=previous.transform;Object.assign(WORLD,previous.world);COMMAND_UI.bottom=previous.dock;app.classList.toggle('in-operation',wasOperation);dock.classList.toggle('hidden',previous.dockHidden);updateHUD()}
 await BACKDROP_TILES.sealing;return true;
}
function preparedScenery(b){const source=PREPARED_SCENERY.get(b);if(source)PREPARED_SCENERY.delete(b);return source}
