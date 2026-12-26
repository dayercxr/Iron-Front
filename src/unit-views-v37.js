                                                                          
                                                                         
                                                                                      
const TANK_VIEW_PIVOTS={"hulls-0":-3.94521,"turrets-0":-7.67749,"hulls-1":-3.28396,"turrets-1":-6.98282,"hulls-2":-4.10699,"turrets-2":-7.79194,"hulls-3":-3.20782,"turrets-3":-7.66934,"hulls-4":-3.20658,"turrets-4":-7.66414,"hulls-5":-3.21284,"turrets-5":-7.65942,"hulls-6":-3.20696,"turrets-6":-7.66851,"hulls-7":-3.21038,"turrets-7":-7.65933,"hulls-8":-3.22115,"turrets-8":-7.56166,"hulls-9":-3.20657,"turrets-9":-7.67624,"hulls-10":-3.21248,"turrets-10":-7.69473,"hulls-11":-2.94823,"turrets-11":-6.68114,"hulls-12":-2.91843,"turrets-12":-7.20153,"hulls-13":-3.07838,"turrets-13":-6.94067,"hulls-14":-2.9992,"turrets-14":-6.44485};
                                                                              
                                                                               
const UNIT_VIEWS={clock:0,tokens:new WeakMap(),motion:new WeakMap()};
function unitViewTokens(g){let tokens=UNIT_VIEWS.tokens.get(g);if(!tokens){tokens=Array.from({length:3},()=>new Map());UNIT_VIEWS.tokens.set(g,tokens)}if(tokens.path!==g.path){for(const token of tokens){UNIT_VIEWS.motion.delete(token);token.clear()}delete tokens.depthRanks;tokens.path=g.path;tokens.depthSign=Math.sin(convoyPathHeading(g,g.length,0))<-1e-6?1:-1}return tokens}
                                                                                                            
                                                                  
function unitHeadingPose(token,hull,turret,referenceHull=hull){
 const now=UNIT_VIEWS.clock;let state=UNIT_VIEWS.motion.get(token);
 if(!state){state={hull,turret,hullRate:0,turretRate:0,at:now};UNIT_VIEWS.motion.set(token,state);return state}
 if(now-state.at>.25){token.clear();state.hull=hull;state.turret=turret;state.hullRate=state.turretRate=0;state.at=now;return state}
 const dt=Math.max(0,now-state.at);if(!dt)return state;
 unitHeadingAxis(state,'hull','hullRate',hull,24,Math.PI/120,dt,referenceHull);
 unitHeadingAxis(state,'turret','turretRate',turret,32,Math.PI/240,dt);
 state.at=now;return state;
}
function unitHeadingAxis(state,key,rate,target,frequency,limit,dt,reference=target){
 if(target===state[key]&&state[rate]===0)return;
 const difference=Math.atan2(Math.sin(target-state[key]),Math.cos(target-state[key]));
                                                                      
                                                                        
 if(Math.abs(difference)<.00001&&Math.abs(state[rate])<.001){state[key]=target;state[rate]=0;return}
 const goal=state[key]+difference,error=state[key]-goal,join=state[rate]+frequency*error,decay=Math.exp(-frequency*dt);
 let next=goal+(error+join*dt)*decay,velocity=(state[rate]-frequency*join*dt)*decay;
 const physical=reference===target?goal:state[key]+Math.atan2(Math.sin(reference-state[key]),Math.cos(reference-state[key]));
 if(Math.abs(next-physical)>limit){next=physical+Math.sign(next-physical)*limit;velocity=(next-state[key])/dt}
 if((next-goal)*error<0){next=goal;velocity=0}
 state[key]=next;state[rate]=velocity;
}

function withUnitView(c,token,paint){const previous=c.unitViewToken;c.unitViewToken=token;try{return paint()}finally{c.unitViewToken=previous}}
function unitViewPlan(c,key,base,a,angles){
 if(c.unitViewOverride)return c.unitViewOverride;
 const heading=a/(Math.PI*2)*angles,token=c.unitViewToken;
                                                                             
 if(!token)return [{index:Math.round(heading),weight:1}];
 const code=key+':'+base,now=UNIT_VIEWS.clock;let state=token.get(code);
 if(!state){state={target:Math.round(heading),from:null,start:now,duration:.055};token.set(code,state)}
 const weights=()=>{if(!state.from)return [{index:state.target,weight:1}];const u=clamp((now-state.start)/state.duration,0,1),q=u*u*(3-2*u);if(u===1){state.from=null;return [{index:state.target,weight:1}]}const map=new Map(state.from.map(f=>[f.index,f.weight*(1-q)]));map.set(state.target,(map.get(state.target)||0)+q);return [...map].filter(([,w])=>w>1e-7).map(([index,weight])=>({index,weight}))};
                                                                             
                                                                         
 const h=state.target+((heading-state.target+angles*1.5)%angles+angles)%angles-angles/2;
 if(Math.abs(h-state.target)>.58){const from=weights(),target=Math.round(h);if(target!==state.target){state.from=from;state.target=target;state.start=now}}
 return weights();
}
function viewPlanKey(plan){return plan.map(f=>f.index+'@'+renderAngleKey(f.weight)).join(',')}
function sceneDepthOrder(a,b){return sceneLayer(a)-sceneLayer(b)||Math.round((a.depthY??a.y)*1e6)-Math.round((b.depthY??b.y)*1e6)||(a.sortId||0)-(b.sortId||0)||(a.depthIndex??-(a.i||0))-(b.depthIndex??-(b.i||0))}

                                                                             
                                                                           
                                                                                
function convoyDepthState(g,force=false){
 const views=unitViewTokens(g);if(views.depthRanks)return views.depthRanks;
 if(!force&&g.length-convoyTravelArc(g)>Math.min(96,g.length*.25))return null;
 const count=convoyMotion(g).count,figures=[];
 for(let i=0;i<count;i++){const p=convoyPose(g,i)||onPath(g,0);figures.push({i,y:p.y})}
 figures.sort((a,b)=>Math.round(a.y*1e6)-Math.round(b.y*1e6)||(a.i-b.i)*views.depthSign);
 const ranks=[];for(let i=0;i<figures.length;i++)ranks[figures[i].i]=i;
 ranks.order=figures.map(f=>f.i);ranks.poses=[];ranks.coordinates=[];ranks.means=[];ranks.weights=[];ranks.starts=[];ranks.ends=[];views.depthRanks=ranks;return ranks;
}

                                                                             
                                                                            
                                                                              
function convoyDepthCoordinates(ranks,g,arriving=false){
 const count=ranks.length,{poses,coordinates,means,weights,starts,ends,order}=ranks;
 for(let i=0;i<count;i++)poses[i]=arriving?arrivalPose(g,i):convoyPose(g,i);
 let blocks=0;
 for(let k=0;k<count;k++){
  means[blocks]=poses[order[k]]?.y??g.path[0].y;weights[blocks]=1;starts[blocks]=ends[blocks]=k;blocks++;
  while(blocks>1&&means[blocks-2]>means[blocks-1]){const a=blocks-2,b=blocks-1,w=weights[a]+weights[b];means[a]=(means[a]*weights[a]+means[b]*weights[b])/w;weights[a]=w;ends[a]=ends[b];blocks--}
 }
 for(let b=0;b<blocks;b++)for(let k=starts[b];k<=ends[b];k++)coordinates[order[k]]=means[b];
 return coordinates;
}
