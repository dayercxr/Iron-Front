const PATH_METRICS=new WeakMap();
function metricsFor(path){let m=PATH_METRICS.get(path);if(m)return m;const cumulative=[0],angles=[];for(let i=1;i<path.length;i++){cumulative.push(cumulative[i-1]+dist(path[i-1],path[i]));angles.push(Math.atan2(path[i].y-path[i-1].y,path[i].x-path[i-1].x))}m={cumulative,angles,total:cumulative.at(-1)};PATH_METRICS.set(path,m);return m}
function pathPoint(path,d,m=metricsFor(path)){d=clamp(d,0,m.total);let lo=1,hi=path.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(m.cumulative[mid]<d)lo=mid+1;else hi=mid}const a=path[lo-1],b=path[lo],length=m.cumulative[lo]-m.cumulative[lo-1],t=length?(d-m.cumulative[lo-1])/length:0;return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,segment:lo-1,angle:m.angles[lo-1]||0}}
function onPath(g,p){const m=metricsFor(g.path),d=clamp(p,0,1)*g.length,pos=pathPoint(g.path,d,m),a=pathPoint(g.path,d-3,m),b=pathPoint(g.path,d+3,m);pos.angle=Math.hypot(b.x-a.x,b.y-a.y)>.001?Math.atan2(b.y-a.y,b.x-a.x):pos.angle;return pos}
function roundRoad(path,radius=28){if(path.length<3)return path;const out=[path[0]];for(let i=1;i<path.length-1;i++){const a=path[i-1],c=path[i],b=path[i+1],la=dist(a,c),lb=dist(c,b);if(la<1||lb<1){out.push(c);continue}const ux=(c.x-a.x)/la,uy=(c.y-a.y)/la,vx=(b.x-c.x)/lb,vy=(b.y-c.y)/lb;if(ux*vx+uy*vy>.997){out.push(c);continue}const cut=Math.min(radius,la*.24,lb*.24),start={x:c.x-ux*cut,y:c.y-uy*cut},end={x:c.x+vx*cut,y:c.y+vy*cut};out.push(start);for(let j=1;j<=8;j++){const t=j/8,q=1-t;out.push({x:q*q*start.x+2*q*t*c.x+t*t*end.x,y:q*q*start.y+2*q*t*c.y+t*t*end.y})}}out.push(path.at(-1));return out}
function flightPlan(source,target,heading=null){const dx=target.x-source.x,dy=target.y-source.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),h=heading===null?a:heading,side=((source.id+target.id)%2?1:-1)*Math.min(85,d*.13),length=Math.min(240,d*.28),c1={x:source.x+Math.cos(h)*length-Math.sin(a)*side,y:source.y+Math.sin(h)*length+Math.cos(a)*side},c2={x:target.x-Math.cos(a)*length-Math.sin(a)*side*.3,y:target.y-Math.sin(a)*length+Math.cos(a)*side*.3};for(const c of [c1,c2]){c.x=clamp(c.x,5,WORLD.w-5);c.y=clamp(c.y,5,WORLD.h-5)}const path=[];for(let j=0;j<=28;j++){const t=j/28,q=1-t;path.push({x:q*q*q*source.x+3*q*q*t*c1.x+3*q*t*t*c2.x+t*t*t*target.x,y:q*q*q*source.y+3*q*q*t*c1.y+3*q*t*t*c2.y+t*t*t*target.y})}return{path,route:[],stops:[],length:totalLength(path)}}
function advanceMotion(g,dt,observation=null){
 if(!Number.isFinite(dt)||dt<=0)return;
 const steps=Math.max(1,Math.ceil(dt*120)),step=dt/steps;
 for(let i=0;i<steps&&g.p<1;i++){
  const distance=g.p*g.length,speed=g.currentSpeed||0;stepMotion(g,step);
  if(observation){const traveled=(speed+g.currentSpeed)*.5*step;
   if(!Number.isFinite(observation.perimeterAt)&&distance+traveled>=observation.perimeter-1e-9)observation.perimeterAt=i*step+motionCrossingTime(observation.perimeter-distance,speed,g.currentSpeed,step);
   if(!Number.isFinite(observation.centerAt)&&distance+traveled>=g.length-1e-9)observation.centerAt=i*step+motionCrossingTime(g.length-distance,speed,g.currentSpeed,step);
  }
 }
}
function motionCrossingTime(distance,before,after,dt){
 if(distance<=0)return 0;const acceleration=(after-before)/dt,root=Math.sqrt(Math.max(0,before*before+2*acceleration*distance)),denominator=before+root;return clamp(denominator>1e-10?2*distance/denominator:dt,0,dt);
}
function combatGrid(groups,positions){const cells=new Map();for(const g of groups){const p=positions.get(g.id),key=Math.floor(p.x/220)+Math.floor(p.y/220)*128;let cell=cells.get(key);if(!cell){cell=[];cells.set(key,cell)}cell.push(g)}return cells}
const COMBAT_SCRATCH=[];
function nearbyGroups(cells,x,y,r){COMBAT_SCRATCH.length=0;for(let cy=Math.floor((y-r)/220);cy<=Math.floor((y+r)/220);cy++)for(let cx=Math.floor((x-r)/220);cx<=Math.floor((x+r)/220);cx++){const cell=cells.get(cx+cy*128);if(cell)for(const g of cell)COMBAT_SCRATCH.push(g)}return COMBAT_SCRATCH}

function stepMotion(g,dt){
 const m=metricsFor(g.path),distance=g.p*g.length,pos=pathPoint(g.path,distance,m),yaw=g.stats.yaw||(g.kind==='heli'?2:1.35),accel=g.stats.accel||(g.kind==='heli'?48:28),current=Number.isFinite(g.currentSpeed)?g.currentSpeed:0,look=g.kind==='tank'?clamp(9+current*.13,9,22):21;
 const behind=pathPoint(g.path,distance-look*.5,m),ahead=pathPoint(g.path,distance+look,m);let goal=Math.atan2(ahead.y-behind.y,ahead.x-behind.x),desired=g.speed;
 if(g.kind==='tank'){
  desired=Math.min(desired,Math.max(8,Math.sqrt(Math.max(0,g.length-distance)*accel*1.6)));
                                                                                  
                                                        
  g.turnAt=null;
  for(let i=Math.max(1,pos.segment);i<m.angles.length;i++){
   const aheadDistance=m.cumulative[i]-distance;if(aheadDistance<-look)continue;if(aheadDistance>g.speed*g.speed/(accel*2)+40)break;
   const bend=angularError(m.angles[i-1],m.angles[i]),span=Math.min(look*1.5,Math.max(2,(m.cumulative[i+1]-m.cumulative[i-1])*.5)),curvature=bend/span;
   if(curvature>.0001){const cornerSpeed=Math.max(8,Math.min(g.speed,Math.sqrt(accel*.9/curvature),yaw*.85/curvature));desired=Math.min(desired,Math.sqrt(cornerSpeed*cornerSpeed+2*accel*Math.max(0,aheadDistance-look)))}
  }
  desired*=Math.max(.18,Math.cos(Math.min(Math.PI/2,angularError(g.hullAngle,goal))));
 }else desired=Math.min(desired,Math.max(14,Math.sqrt(Math.max(0,g.length-distance)*accel*1.6)));
 const before=g.hullAngle;g.hullAngle=turnToward(g.hullAngle,goal,yaw*dt);g.bank=(g.bank||0)+(clamp(Math.atan2(Math.sin(g.hullAngle-before),Math.cos(g.hullAngle-before))/dt*.35,-.35,.35)-(g.bank||0))*(1-Math.exp(-dt*5));
                                                                            
                                                                              
 const targetAccel=clamp((desired-current)/Math.max(dt,.08),-accel*1.8,accel),previous=Number.isFinite(g.motionAcceleration)?g.motionAcceleration:0;
 g.motionAcceleration=previous+clamp(targetAccel-previous,-accel*7*dt,accel*7*dt);
 const candidate=Math.max(0,current+g.motionAcceleration*dt);g.currentSpeed=targetAccel>=0?Math.min(candidate,Math.max(current,desired)):Math.max(candidate,Math.min(current,desired));
 g.p=Math.min(1,(distance+(current+g.currentSpeed)*.5*dt)/g.length);
}
