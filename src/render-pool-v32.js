                                                                              
                                                                                 
const RENDER_SURFACES={shadows:new Map(),shadowPixels:0,shadowBudget:8*1024*1024,hits:0,builds:0,shadowAllocations:0,shadowReuses:0,views:new Map(),viewPixels:0,viewBudget:20*1024*1024,viewHits:0,viewBuilds:0,viewAllocations:0,viewReuses:0};
                                                                             
                                                                              
function renderAngleKey(a){return Math.round(a*1e12)/1e12}
function acquireRenderSurface(map,side,pixels,budget,height=side){
 let image=null;if(pixels+side*height>budget)for(const[key,old]of map){if(old.width===side&&old.height===height){map.delete(key);image=old;break}}
 if(!image){image=document.createElement('canvas');image.width=side;image.height=height;return{image,reused:false}}
 const t=image.getContext('2d');t.setTransform(1,0,0,1,0,0);t.globalAlpha=1;t.globalCompositeOperation='source-over';t.clearRect(0,0,side,height);return{image,reused:true};
}
function cachedAircraftShade(v,a,plan){
 const physical=artCell('airframes',v.art*16),revision=RASTER_STATE.get(physical.key)?.revision||0,key=[v.art,renderAngleKey(a),plan?viewPlanKey(plan):'',revision].join(':');let image=RENDER_SURFACES.shadows.get(key);if(image){RENDER_SURFACES.shadows.delete(key);RENDER_SURFACES.shadows.set(key,image);RENDER_SURFACES.hits++;return image}if(!ART[physical.key]){requestAtlas(physical.key).catch(()=>{});return null}
 const side=256,slot=acquireRenderSurface(RENDER_SURFACES.shadows,side,RENDER_SURFACES.shadowPixels,RENDER_SURFACES.shadowBudget);image=slot.image;if(slot.reused){RENDER_SURFACES.shadowReuses++;RENDER_SURFACES.shadowPixels-=side*side}else RENDER_SURFACES.shadowAllocations++;
 const t=image.getContext('2d');t.unitViewOverride=plan;t.translate(side/2,side/2);orientedSprite(t,'airframes',v.art*16,a,0,0,side*.85,0,1);t.unitViewOverride=null;t.setTransform(1,0,0,1,0,0);t.globalCompositeOperation='source-in';t.fillStyle='#13201b';t.fillRect(0,0,side,side);t.globalCompositeOperation='source-over';RENDER_SURFACES.shadows.set(key,image);RENDER_SURFACES.shadowPixels+=side*side;RENDER_SURFACES.builds++;
 while(RENDER_SURFACES.shadowPixels>RENDER_SURFACES.shadowBudget&&RENDER_SURFACES.shadows.size>1){const oldKey=RENDER_SURFACES.shadows.keys().next().value,old=RENDER_SURFACES.shadows.get(oldKey);RENDER_SURFACES.shadows.delete(oldKey);RENDER_SURFACES.shadowPixels-=old.width*old.height;old.width=old.height=1}return image;
}
function cachedOrientedView(code,side,paint,height=side){
 let image=RENDER_SURFACES.views.get(code);if(image){RENDER_SURFACES.views.delete(code);RENDER_SURFACES.views.set(code,image);RENDER_SURFACES.viewHits++;return image}
 const slot=acquireRenderSurface(RENDER_SURFACES.views,side,RENDER_SURFACES.viewPixels,RENDER_SURFACES.viewBudget,height);image=slot.image;if(slot.reused){RENDER_SURFACES.viewReuses++;RENDER_SURFACES.viewPixels-=side*height}else RENDER_SURFACES.viewAllocations++;
 paint(image.getContext('2d'));RENDER_SURFACES.views.set(code,image);RENDER_SURFACES.viewPixels+=side*height;RENDER_SURFACES.viewBuilds++;while(RENDER_SURFACES.viewPixels>RENDER_SURFACES.viewBudget&&RENDER_SURFACES.views.size>1){const key=RENDER_SURFACES.views.keys().next().value,old=RENDER_SURFACES.views.get(key);RENDER_SURFACES.views.delete(key);RENDER_SURFACES.viewPixels-=old.width*old.height;old.width=old.height=1}return image;
}
