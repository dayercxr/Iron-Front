                                                                               
                                                                                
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
