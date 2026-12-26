                                                                                
                                                                        
const RASTER_QUEUE=[];const RASTER_STATE=new Map();let rasterJobs=0,contactShade=null;
function rasterFactor(meta,pixels){let factor=1;while(factor<4&&meta.cell/(factor*2)>=Math.max(96,pixels*1.6))factor*=2;return factor}
function initialRasterFactor(key){const m=ART_META[key];if(!m)return 1;const r=canvas.getBoundingClientRect(),fit=Math.min(r.width/WORLD.w,Math.max(300,r.height-commandSafeArea(r.width))/WORLD.h)*(home?1:camera.zoom),dpr=clamp(window.devicePixelRatio||1,1,2),size=key.startsWith('base-')||key.startsWith('front-base-')||key.startsWith('detail-base-')?285:key.startsWith('mounts-')?66:key==='props'?260:key.startsWith('airframes')?145:120;return rasterFactor(m,size*fit*dpr)}
function pumpRasterQueue(){
 while(rasterJobs<3&&RASTER_QUEUE.length){const task=RASTER_QUEUE.shift();rasterJobs++;
  (async()=>{let im;const m=ART_META[task.key],bitmap=typeof window.createImageBitmap==='function'&&typeof fetch==='function';
   if(bitmap)try{const blob=await(await fetch(ART_PACK[task.key])).blob();im=await window.createImageBitmap(blob,{resizeWidth:Math.ceil(m.width/task.factor),resizeHeight:Math.ceil(m.height/task.factor),resizeQuality:'high',premultiplyAlpha:'premultiply'})}catch(e){                                                            }
   if(!im){const source=await new Promise((resolve,reject)=>{const v=new Image();v.onload=()=>resolve(v);v.onerror=()=>reject(Error('Could not decode '+task.key));v.src=ART_PACK[task.key]});if(task.factor===1)im=source;else{im=document.createElement('canvas');im.width=Math.ceil(m.width/task.factor);im.height=Math.ceil(m.height/task.factor);const c=im.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(source,0,0,im.width,im.height)}}
   const finished=await prepareTankTexture(task.key,im,m,task.factor);if(finished!==im){im.close?.();im=finished}const old=ART[task.key];if(old){ART.textureBytes-=old.width*old.height*4;old.close?.()}ART[task.key]=im;ART.textureBytes+=im.width*im.height*4;RASTER_STATE.set(task.key,{factor:m.width/im.width,revision:(RASTER_STATE.get(task.key)?.revision||0)+1});ART.touched.set(task.key,performance.now());ART.loading.delete(task.key);task.resolve(true);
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
 const layout=baseInstallationLayout(n),point=side>0?layout.right:layout.left,size=n.type==='missile'?285:270*(currentNodes().length>14?.94:1),k=size/17.5;
 return{x:n.x+point[0]*k,y:n.y-point[1]*k*Math.sqrt(3)/2-.17*k*.5,k};
}
function drawBaseSupport(n,side){const p=baseGroundSocket(n,side),scale=baseMountScale(n),key='mounts-'+(side>0?0:1);drawContactShade(ctx,p.x,p.y+.4,p.k*(side>0?1.9:2.3)*scale,p.k*(side>0?1.45:1.8)*scale,.25);sprite(ctx,key,n.level,p.x,p.y,p.k*4*scale,p.k*4*scale,n.owner)}
function projectedRotor(v,rotor,a,scale){
 const k=130*scale*v.size/17,theta=-Math.atan2(Math.sin(a)/Math.sqrt(.75),Math.cos(a)),co=Math.cos(theta),si=Math.sin(theta);
 return{x:(co*rotor.x-si*rotor.y)*k,y:-(si*rotor.x+co*rotor.y)*k*Math.sqrt(.75)-rotor.z*k*.5,r:rotor.r*k};
}
function nativeRotors(v){
 if(v.blades===0||[6,14,15].includes(v.art))return[];
 if(v.art>=16)return[{x:-.6,y:0,z:v.art===18?2.85:3.28,r:v.art===18?4.2:v.art===17?6.1:4.95,blades:v.blades}];
 if(v.art===4)return[-1,1].map(s=>({x:-.48,y:s*2.72,z:3.06,r:4.18,blades:3}));
 if([5,13].includes(v.art))return[{x:-.6,y:0,z:2.99,r:5.25,blades:v.blades},{x:-.6,y:0,z:3.30,r:5.25,blades:v.blades,reverse:true}];
 const radius=({0:5.35,1:4.85,2:5.35,3:4.55,7:4.95,8:5.5,9:5.35,10:4.8,11:4.7,12:5.2})[v.art]||5.1;return[{x:-.6,y:0,z:[2,9].includes(v.art)?3.20:3.28,r:radius,blades:v.blades}];
}

