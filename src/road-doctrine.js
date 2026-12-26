                                                                               
const ORDER_ROUTES=new WeakMap();
function avoidOtherBases(path,nodes,a,b,seed=null){
 const obstacles=nodes.filter(n=>n.id!==a.id&&n.id!==b.id&&n.type!=='entry'),near=obstacles.filter(n=>path.slice(1).some((p,i)=>pointSegmentDistance(n,path[i],p)<260)),vertices=[{x:a.x,y:a.y},{x:b.x,y:b.y}];
                                                                                                     
 for(let i=1;i<path.length-1;i+=3)vertices.push(path[i]);
 for(const n of near)for(let i=0;i<12;i++){const angle=i*Math.PI/6,p={x:n.x+Math.cos(angle)*147,y:n.y+Math.sin(angle)*147};if(p.x>35&&p.y>35&&p.x<WORLD.w-35&&p.y<WORLD.h-35&&!obstacles.some(q=>dist(p,q)<115))vertices.push(p)}
 const count=vertices.length,cost=Array(count).fill(Infinity),previous=Array(count).fill(-1),done=new Set();cost[0]=0;
 for(let k=0;k<count;k++){
  let u=-1;for(let i=0;i<count;i++)if(!done.has(i)&&(u<0||cost[i]<cost[u]))u=i;if(u<0||!Number.isFinite(cost[u])||u===1)break;done.add(u);
  for(let v=0;v<count;v++){if(v===u||done.has(v))continue;const p=vertices[u],q=vertices[v],length=dist(p,q);if(cost[u]+length>=cost[v]||obstacles.some(n=>pointSegmentDistance(n,p,q)<116))continue;
   if(seed!==null&&hasRiver(seed)){let land=true;for(let j=0;j<=Math.ceil(length/12);j++){const t=j/Math.max(1,Math.ceil(length/12)),point={x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t};if(!roadLandClear([point],seed)){land=false;break}}if(!land)continue}
   cost[v]=cost[u]+length;previous[v]=u;
  }
 }
 if(!Number.isFinite(cost[1]))return path;
 const route=[];for(let v=1;v>=0;v=previous[v]){route.unshift(vertices[v]);if(v===0)break}
 for(const radius of [125,85,45,20]){const smooth=roundRoad(route,radius);if(roadClear(smooth,nodes,a,b,110)&&(seed===null||roadLandClear(smooth,seed)))return smooth}
 return roundRoad(route,8);
}
function restoreRoadLayout(b,fresh,saved){
 if(!saved||!Array.isArray(saved.edges)||saved.edges.length>200)return{edges:[...fresh.edges]};const edges=[];
 for(const e of saved.edges){if(!Number.isInteger(e.a)||!Number.isInteger(e.b)||e.a===e.b||!b.nodes[e.a]||!b.nodes[e.b]||!Array.isArray(e.path)||e.path.length<2||e.path.length>2048||e.path.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.y<0||p.x>b.world.w||p.y>b.world.h))continue;const a=b.nodes[e.a],z=b.nodes[e.b];if(dist(e.path[0],a)>.1||dist(e.path.at(-1),z)>.1)continue;if(!roadClear(e.path,b.nodes,a,z,85)||edges.some(v=>v.a===e.a&&v.b===e.b||v.a===e.b&&v.b===e.a))continue;edges.push({a:e.a,b:e.b,path:e.path.map(p=>({x:p.x,y:p.y})),length:totalLength(e.path)})}
                                                                                                   
 const parents=b.nodes.map((_,i)=>i),root=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i]}return i},degree=b.nodes.map(()=>0);
 for(const e of edges){degree[e.a]++;degree[e.b]++;if(fieldBase(b.nodes[e.a])&&fieldBase(b.nodes[e.b]))parents[root(e.a)]=root(e.b)}
 for(const e of fresh.edges){const fields=fieldBase(b.nodes[e.a])&&fieldBase(b.nodes[e.b]);if(fields?root(e.a)===root(e.b):degree[e.a]&&degree[e.b])continue;if(!edges.some(v=>v.a===e.a&&v.b===e.b||v.a===e.b&&v.b===e.a)){edges.push(e);degree[e.a]++;degree[e.b]++;if(fields)parents[root(e.a)]=root(e.b)}}
 return{edges};
}
function recoverSavedRoad(g,b,position){
 let choice=null,best=Infinity;
 for(const edge of b.roadGraph.edges){const p=projectProgress(position,edge.path),temp={path:edge.path,length:edge.length},point=onPath(temp,p),score=dist(point,position);if(score<best){best=score;choice={edge,p,angle:point.angle}}}
 if(!choice)throw Error('The saved convoy has no valid road.');const {edge,p,angle}=choice,reverse=angularError(g.hullAngle,angle)>Math.PI/2,route=reverse?[edge.b,edge.a]:[edge.a,edge.b],leg=routeFromIds(route,b);Object.assign(g,leg,{source:route[0],target:route[1],p:reverse?1-p:p,turnAt:null,currentSpeed:0});
}
