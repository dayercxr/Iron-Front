                                                                             
                                                                       
function assaultContactProgress(g,n){
 if(!n||n.owner===g.owner)return 1;
 return assaultPerimeterProgress(g,n);
}
function assaultPerimeterProgress(g,n){const radius=n?.type==='missile'?59:n?.type==='air'?70:64;return Math.max(0,1-Math.min(radius,g.length*.28)/g.length)}
function convoyHasArrived(g){return g.p>=assaultContactProgress(g,battle.nodes[g.target])-1e-9}

                                                                               
                                                                               
function roadEntrance(n,path,reverse=false,scale=1){
 const points=reverse?[...path].reverse():path,m=metricsFor(points),shape=foundationShape(n),radius=(shape==='missile'?6*285/17.5:5.26*270/17.5)*scale;
 const inside=p=>{
  const x=p.x-n.x,y=(p.y-n.y)/.866;
  if(shape==='air')return x*x+y*y<radius*radius;
  const sides=shape==='missile'?3:6,offset=shape==='missile'?Math.PI/2:0;let sign=0;
  for(let i=0;i<sides;i++){const a=offset+i*Math.PI*2/sides,b=offset+(i+1)*Math.PI*2/sides,ax=Math.cos(a)*radius,ay=-Math.sin(a)*radius,bx=Math.cos(b)*radius,by=-Math.sin(b)*radius,cross=(bx-ax)*(y-ay)-(by-ay)*(x-ax);if(Math.abs(cross)<1e-6)continue;const s=Math.sign(cross);if(sign&&s!==sign)return false;sign=s}return true;
 };
 let lo=0,hi=Math.min(m.total*.48,145);if(inside(pathPoint(points,hi,m)))return null;
 for(let i=0;i<14;i++){const mid=(lo+hi)/2;if(inside(pathPoint(points,mid,m)))lo=mid;else hi=mid}
 const boundary=(lo+hi)/2,start=Math.max(0,boundary-1.5),end=Math.min(m.total*.49,boundary+55),samples=[];
 for(let d=start;d<end;d+=4)samples.push(pathPoint(points,d,m));samples.push(pathPoint(points,end,m));
 return{points:samples,mouth:pathPoint(points,boundary+.6,m),inner:samples[0],outer:samples.at(-1),boundary};
}
function paintRoadEntrances(c,nodes,edges,biome){
 const scale=nodes.length>14?.94:1;
 for(const edge of edges)for(const [id,reverse]of [[edge.a,false],[edge.b,true]]){
  const n=nodes[id];if(!n||n.type==='entry')continue;const e=roadEntrance(n,edge.path,reverse,n.type==='missile'?1:scale);if(!e)continue;
  const gradient=c.createLinearGradient(e.inner.x,e.inner.y,e.outer.x,e.outer.y);const tint=({snow:'#90978c',green:'#777e6c',desert:'#888372',ash:'#686e67',urban:'#697575',coast:'#818673'})[biome]||'#888372';gradient.addColorStop(0,tint);gradient.addColorStop(.38,tint+'ed');gradient.addColorStop(1,tint+'00');
  c.save();const soil=c.createLinearGradient(e.inner.x,e.inner.y,e.outer.x,e.outer.y);soil.addColorStop(0,biome==='snow'?'#555f5839':'#3b3d302c');soil.addColorStop(1,'#3b3d3000');roadRibbon(c,e.points,43,29,soil);roadRibbon(c,e.points,34,27,gradient);
                                                                        
  for(const side of [-13,13]){const pts=e.points.map(p=>({x:p.x-Math.sin(p.angle)*side,y:p.y+Math.cos(p.angle)*side}));const line=c.createLinearGradient(e.inner.x,e.inner.y,e.outer.x,e.outer.y);line.addColorStop(0,'#d4d7c43d');line.addColorStop(1,'#d4d7c400');pathLine(c,pts,line,.8)}
  for(const side of [-8,8]){const pts=e.points.map(p=>({x:p.x-Math.sin(p.angle)*side,y:p.y+Math.cos(p.angle)*side}));const line=c.createLinearGradient(e.inner.x,e.inner.y,e.outer.x,e.outer.y);line.addColorStop(0,'#343b3425');line.addColorStop(1,'#343b3400');pathLine(c,pts,line,2)}
                                                                               
                                                                           
  const random=rng(id*997+edge.a*61+edge.b*173),m=metricsFor(e.points);
  for(let j=0;j<100;j++){const d=random()*m.total,p=pathPoint(e.points,d,m),side=(random()-.5)*28,fade=1-d/m.total;c.fillStyle=random()<.5?'rgba(36,43,37,'+(.09*fade)+')':'rgba(216,212,187,'+(.13*fade)+')';c.fillRect(p.x-Math.sin(p.angle)*side,p.y+Math.cos(p.angle)*side,.4+random()*.65,.35+random()*.45)}
  const p=e.mouth;c.translate(p.x,p.y);c.rotate(p.angle);c.fillStyle='#323e3b68';c.fillRect(-.6,-15,1.2,30);c.fillStyle='#bac0ad4c';c.fillRect(.6,-15,.6,30);
  c.fillStyle='#343e3b60';c.fillRect(3.5,-12,2.6,24);c.fillStyle='#acb4a04c';for(let y=-11;y<12;y+=2.2)c.fillRect(3.7,y,2.2,.55);
                                                                              
  for(const side of [-20,20]){c.fillStyle='#3e48423d';c.fillRect(-4,side-1,7,3);c.fillStyle='#aeb2a0';c.fillRect(-4,side-2.5,7,2.5)}c.restore();
 }
}

function roadRibbon(c,points,innerWidth,outerWidth,fill){const edges=points.map((p,i)=>{const w=(innerWidth+(outerWidth-innerWidth)*i/(points.length-1))/2;return{left:{x:p.x-Math.sin(p.angle)*w,y:p.y+Math.cos(p.angle)*w},right:{x:p.x+Math.sin(p.angle)*w,y:p.y-Math.cos(p.angle)*w}}});c.beginPath();edges.forEach((p,i)=>i?c.lineTo(p.left.x,p.left.y):c.moveTo(p.left.x,p.left.y));for(const p of edges.reverse())c.lineTo(p.right.x,p.right.y);c.closePath();c.fillStyle=fill;c.fill()}
