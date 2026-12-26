                                                                          
function survivalMapRule(seed,wave=1){
 const random=rng(seed+901),maximum=Math.min(40,22+Math.floor(Math.max(0,wave-1)*1.5)),bases=7+Math.floor(random()*(maximum-6));
                                                                                  
 const rivalLimit=Math.min(3,Math.max(1,Math.floor((bases-3)/2)-1));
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
