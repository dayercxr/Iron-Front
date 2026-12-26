                                                                              
const ARRIVAL_VISUALS=[],CONVOY_FORMATIONS=new WeakMap(),ARRIVAL_RENDER=new WeakMap(),ARRIVAL_CLOCK=new WeakMap();
                                                                               
function convoyTimeRemaining(f,d){return d<=f.brakeD?(Math.sqrt(f.stopSpeed*f.stopSpeed+2*f.accel*Math.max(0,d))-f.stopSpeed)/f.accel:f.brakeT+(d-f.brakeD)/f.cruise}
function convoyDistanceRemaining(f,t){return t<=f.brakeT?f.stopSpeed*Math.max(0,t)+.5*f.accel*Math.max(0,t)**2:f.brakeD+(t-f.brakeT)*f.cruise}
function convoyReferenceSpeed(f,t){return Math.min(f.cruise,f.stopSpeed+f.accel*Math.max(0,t))}
function convoyMotion(g){
 let f=CONVOY_FORMATIONS.get(g);if(!f||f.path!==g.path||f.quality!==profile.settings.quality){
  const cruise=Math.max(20,g.speed||g.stats?.speed||(g.kind==='tank'?62:122)),accel=(g.stats?.accel||(g.kind==='tank'?28:48))*.8,stopSpeed=Math.min(cruise,g.kind==='tank'?8:14),size=g.stats?.size||1;
  f={path:g.path,quality:profile.settings.quality,cruise,accel,stopSpeed,brakeT:(cruise-stopSpeed)/accel,brakeD:(cruise*cruise-stopSpeed*stopSpeed)/(2*accel)};
                                                                         
                                                                            
                                                                      
  const nominal=(g.kind==='tank'?86:112)*clamp(Math.sqrt(cruise/(g.kind==='tank'?62:122)),.84,1.15),formationCount=Math.min(3,Math.max(1,Math.ceil((g.initialN||g.n||1)/(g.kind==='tank'?4:3)))),count=formationCount,gap=formationCount>1?Math.min(nominal,g.length*(formationCount===3?.22:.28)/(formationCount-1)):0,headway=gap/cruise,parkHeadway=Math.min(headway*.65,clamp(.30*size*Math.sqrt((g.kind==='tank'?62:122)/cruise),.19,.36)),approachTime=Math.min(convoyTimeRemaining(f,g.length*.45),Math.max(.7,(formationCount-1)*(headway-parkHeadway)*3.4+f.brakeT*.6));
  Object.assign(f,{count,formationCount,gap,headway,parkHeadway,approachTime,zone:convoyDistanceRemaining(f,approachTime)});CONVOY_FORMATIONS.set(g,f)
 }return f;
}
function convoyTravelArc(g,d=g.p*g.length){const ramp=Math.min(90,g.length*.12),fall=Math.min(210,g.length*.25),rise=clamp(d/Math.max(1,ramp),0,1),out=clamp((d-ramp)/Math.max(1,fall),0,1),lead=Math.min(20,g.length*.025)*rise*rise*(3-2*rise)*(1-out*out*(3-2*out));return Math.min(g.length,d+lead)}
                                                                           
                                                                                  
function convoyArcState(g,index=0){
 const f=convoyMotion(g),lead=convoyTravelArc(g);if(!index)return{arc:lead,rate:1};
 if(f.at!==g.p){const remaining=Math.max(0,g.length-lead),t=convoyTimeRemaining(f,remaining),q=clamp(t/Math.max(.001,f.approachTime),0,1),ease=q*q*(3-2*q);f.at=g.p;f.remainingTime=t;f.spacingTime=f.parkHeadway+(f.headway-f.parkHeadway)*ease;f.spacingRate=(f.headway-f.parkHeadway)*6*q*(1-q)/Math.max(.001,f.approachTime);f.referenceSpeed=convoyReferenceSpeed(f,t)}
 const delayed=f.remainingTime+index*f.spacingTime;return{arc:g.length-convoyDistanceRemaining(f,delayed),rate:convoyReferenceSpeed(f,delayed)/f.referenceSpeed*(1+index*f.spacingRate)};
}
                                                                             
                                                                               
function convoyFigureCount(g,strength=g.n){return strength>.001?convoyMotion(g).count:0}
function convoyVisualSpacing(g){return convoyTravelArc(g)-convoyArcState(g,1).arc}
function convoyArcAt(samples,t){return samples?.length?samples.at(-1).s:0}
function convoyPathHeading(g,arc,fallback=0){const m=metricsFor(g.path),a=pathPoint(g.path,arc-10,m),b=pathPoint(g.path,arc+10,m);return Math.hypot(b.x-a.x,b.y-a.y)>.001?Math.atan2(b.y-a.y,b.x-a.x):fallback}
function convoyPose(g,index=0){const f=convoyMotion(g);if(index>=f.count)return null;const arc=convoyArcState(g,index).arc;if(arc<0)return null;const q=onPath(g,arc/g.length);return{...q,angle:convoyPathHeading(g,arc,q.angle),arc}}
                                                                               
                                                                               
function arrivalProgress(u,m){return 10*u**3-15*u**4+6*u**5+m*(u-6*u**3+8*u**4-3*u**5)}
function arrivalTravel(distance,velocity,speed,accel=28){
 const v=clamp(velocity,0,speed*1.5);if(distance<.0001)return{duration:0,type:'coast',velocity:v,coast:0,brake:0,tangent:0};
 if(v<1){const dock=Math.max(8,Math.min(28,speed*.42)),duration=Math.max(.16,1.875*distance/dock);return{duration,type:'roll',velocity:v,tangent:Math.min(v*duration,2.5*distance)}}
 const brake=Math.min(Math.max(.12,v/(accel*1.6)),2*distance/v),coast=Math.max(0,distance/v-brake*.5);return{duration:coast+brake,type:'coast',velocity:v,coast,brake,tangent:0};
}
function arrivalDistance(move,t){
 if(!move.duration||t>=move.duration)return move.distance;
 if(move.type==='roll'){const u=clamp(t/move.duration,0,1);return move.distance*arrivalProgress(u,move.distance?move.tangent/move.distance:0)}
 if(t<=move.coast)return move.velocity*Math.max(0,t);
 const u=clamp((t-move.coast)/Math.max(.000001,move.brake),0,1);return move.velocity*(move.coast+move.brake*(u-u*u*u+.5*u**4));
}
function beginArrivalVisual(g,n,count=g.n){
 if(count<=.001)return;const f=convoyMotion(g),drawCount=convoyFigureCount(g,count),startP=clamp(g.p,0,1),spacing=convoyVisualSpacing(g),speed=Math.max(20,g.speed||g.stats?.speed||(g.kind==='tank'?62:122)),entrySpeed=clamp(g.currentSpeed??speed,0,speed),starts=Array.from({length:drawCount},(_,i)=>Math.max(0,convoyArcState(g,i).arc)),centers=[],moves=[],fadeStarts=[],turnTime=clamp(.22+f.parkHeadway*.24,.25,.32)*.9,fadeDelay=turnTime*.25,fadeTime=turnTime*.8,cadence=clamp(f.parkHeadway*.65,.06,.16);
 for(let i=0;i<drawCount;i++){
  const D=g.length-starts[i],velocity=clamp(entrySpeed*convoyArcState(g,i).rate,0,speed*1.5),travel=arrivalTravel(D,velocity,speed,f.accel/.8),center=Math.max(travel.duration,i?centers[i-1]+cadence:0);
                                                                           
  if(center>travel.duration&&travel.type==='coast'&&travel.velocity>0&&D>0){travel.brake=Math.min(2*D/travel.velocity,Math.max(travel.brake,2*(center-D/travel.velocity)));travel.coast=Math.max(0,D/travel.velocity-travel.brake*.5);travel.duration=travel.coast+travel.brake}
  if(center>travel.duration&&travel.type==='roll'){travel.duration=center;travel.tangent=Math.min(velocity*center,2.5*D)}
  centers.push(travel.duration);moves.push({...travel,start:starts[i],distance:D});fadeStarts.push(Math.max(travel.duration+fadeDelay,i?fadeStarts[i-1]+cadence:0))
 }
                                                                             
                                                                           
 let fadeCadence=cadence;for(let i=1;i<drawCount;i++)for(let j=0;j<i;j++)fadeCadence=Math.min(fadeCadence,(centers[i]-centers[j]+.12-fadeDelay)/(i-j));
 for(let i=0;i<drawCount;i++)fadeStarts[i]=Math.max(centers[i]+fadeDelay,i?fadeStarts[i-1]+fadeCadence:0);
 const depthRanks=convoyDepthState(g,true),views=unitViewTokens(g),shown=views.map(token=>{const p=UNIT_VIEWS.motion.get(token);if(g.kind!=='tank'||!p)return null;if(UNIT_VIEWS.clock-p.at>.25){token.clear();UNIT_VIEWS.motion.delete(token);return null}return p}),end=onPath(g,1),angle=Number.isFinite(g.hullAngle)?g.hullAngle:onPath(g,startP).angle,turn=((g.id+n.id)%2?1:-1)*Math.PI/2,centerTime=centers.at(-1),life=Math.max(fadeStarts.at(-1)+fadeTime,centerTime+turnTime),v={baseId:n.id,owner:g.owner,kind:g.kind,vehicle:g.vehicle,count,t:0,life,duration:life+.12,mergeTime:centerTime,centerTime,centers,moves,fadeStarts,turnTime,fadeTime,fadeDelay,cadence:fadeCadence,parkHeadway:f.parkHeadway,startP,spacing,entrySpeed,drawCount,angle,parkAngle:end.angle+turn,endAngle:end.angle,turret:g.turretAngle??angle,x:n.x,y:n.y,path:g.path,length:g.length,endP:1,starts,startTurrets:starts.map((_,i)=>shown[i]?.turret??g.turretAngle??angle),startAngles:starts.map((s,i)=>shown[i]?.hull??(i?(convoyPose(g,i)?.angle??onPath(g,s/g.length).angle):angle))};
 ARRIVAL_RENDER.set(v,{bank:g.bank||0,recoil:g.recoil||0,sortId:g.id,views});
 ARRIVAL_VISUALS.push(v);
}
function arrivalPose(v,index=0){
 const t=Math.max(0,v.t),initialTurret=v.startTurrets?.[index]??v.turret,move=v.moves[index]||v.moves[0],u=move.duration?clamp(t/move.duration,0,1):1,s=Math.min(v.length,move.start+arrivalDistance(move,t)),q=onPath(v,clamp(s/v.length,0,1)),heading=convoyPathHeading(v,s,q.angle),r=clamp((t-v.centers[index])/v.turnTime,0,1),rotation=.75*r*r*r*(10+r*(-15+6*r))+.25*r*r*(3-2*r),joinEnd=clamp(v.centers[index]/.10,0,1),j=clamp(t/Math.max(.000001,Math.min(.10,v.centers[index])),0,1),join=j*j*(3-2*j)*joinEnd*joinEnd*(3-2*joinEnd),a0=v.startAngles[index]??v.angle,a=a0+Math.atan2(Math.sin(heading-a0),Math.cos(heading-a0))*join,centerJoin=joinEnd*joinEnd*(3-2*joinEnd),parkStart=a0+Math.atan2(Math.sin(v.endAngle-a0),Math.cos(v.endAngle-a0))*centerJoin,delta=Math.atan2(Math.sin(v.parkAngle-parkStart),Math.cos(v.parkAngle-parkStart)),turretStart=v.centers[index]===0?initialTurret:parkStart,turretDelta=Math.atan2(Math.sin(v.parkAngle-turretStart),Math.cos(v.parkAngle-turretStart)),fade=clamp((t-v.fadeStarts[index])/v.fadeTime,0,1),turret=initialTurret+Math.atan2(Math.sin(a-initialTurret),Math.cos(a-initialTurret))*u*u*(3-2*u);
 const landStart=Math.max(0,v.centers[index]-.16),landEnd=Math.max(.20,v.centers[index]+.08),landQ=clamp((t-landStart)/Math.max(.001,landEnd-landStart),0,1),landing=landQ**3*(10+landQ*(-15+6*landQ));
 return{x:q.x,y:q.y,angle:t>=v.centers[index]?parkStart+delta*rotation:a,turret:t>=v.centers[index]?turretStart+turretDelta*rotation:turret,alpha:1-fade*fade*(3-2*fade),scale:1,rotor:t,land:v.kind==='heli'?landing:u,arc:s};
}
function tickArrivalVisuals(dt){for(const v of ARRIVAL_VISUALS)v.t+=dt;for(let i=ARRIVAL_VISUALS.length-1;i>=0;i--)if(ARRIVAL_VISUALS[i].t>ARRIVAL_VISUALS[i].duration)ARRIVAL_VISUALS.splice(i,1)}
                                                                           
                                                                             
function drawArrivalFigure(v,i,time,p=arrivalPose(v,i),shadow=false){
 const model=VEHICLES[v.vehicle];if(!model||p.alpha<=0)return;const retained=ARRIVAL_RENDER.get(v),q=clamp(v.t/.12,0,1),join=1-q*q*(3-2*q);
 withUnitView(ctx,retained?.views?.[i],()=>{ctx.save();ctx.globalAlpha=p.alpha;
 if(v.kind==='tank')drawTankModel(ctx,p.x,p.y,p.angle,p.turret,v.owner,1,model,Math.max(0,(retained?.recoil||0)-v.t*16));
 else if(shadow)drawAircraftModel(ctx,p.x,p.y,p.angle,v.owner,1,time+i,model,true);
 else{const bank=(retained?.bank||0)*join,hover=Math.sin(time*3+i)*1.1*join*(1-p.land);ctx.translate(p.x,p.y-28*(1-p.land)+hover);ctx.rotate(bank*.22);ctx.scale(1,1-Math.abs(bank)*.10);drawAircraftModel(ctx,0,0,p.angle,v.owner,1,time+i,model)}
 ctx.restore()});
}
function drawArrivalVisual(v,time){const retained=ARRIVAL_RENDER.get(v),ranks=retained?.views?.depthRanks,depthYs=ranks?convoyDepthCoordinates(ranks,v,true):null,figures=Array.from({length:v.drawCount},(_,i)=>{const p=ranks?ranks.poses[i]:arrivalPose(v,i);return{i,p,type:'arrival',y:p.y,depthY:depthYs?.[i]??p.y,sortId:retained?.sortId||0,depthIndex:ranks?.[i]??i*(retained?.views?.depthSign||-1)}});figures.sort(sceneDepthOrder);if(v.kind==='heli')for(const {i,p}of figures)drawArrivalFigure(v,i,time,p,true);for(const {i,p}of figures)drawArrivalFigure(v,i,time,p)}

function baseArrivalOpacity(n){return 1}
