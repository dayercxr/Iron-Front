                                                                                        
function aiMissile(owner){
 const b=battle,site=b.nodes.find(n=>n.owner===owner&&n.type==='missile'&&Math.floor(n.units)>=1&&n.missileNextFire<=b.time&&n.disabledUntil<=b.time);if(!site)return false;
 const stats=missileStats(owner,b,profile,baseMissile(site)),stock=Math.floor(site.units),salvo=Math.max(1,Math.floor(stock*.5)),hostile=b.groups.filter(g=>g.owner!==owner&&g.n>0),flight=p=>(1.7+Math.min(1.3,dist(site,p)/1250))/stats.flightSpeed;
 const predicted=hostile.map(g=>{const now=onPath(g,g.p),eta=flight(now),p=g.p+eta*Math.max(0,g.currentSpeed||g.speed)/g.length;return p>=.98?null:{g,p:onPath(g,p)}}).filter(Boolean),candidates=predicted.slice().sort((a,c)=>c.g.n-a.g.n).slice(0,32);
 let best=null,bestCount=1,score=1.7;
 for(const {p}of candidates){let value=0;for(const e of predicted){const d=dist(p,e.p);if(d<stats.radius)value+=Math.min(e.g.n,stats.damage/e.g.stats.armor)*(.4+.6*(1-d/stats.radius))}if(value>score){score=value;best=p;bestCount=1}}
 for(const n of b.nodes){if(!n.owner||n.owner===owner||n.type==='entry')continue;const payload=n.type==='missile'?1:stats.damage/missileProtection(n,stats.penetration),committed=b.missiles.filter(m=>m.owner===owner&&m.hp>0&&dist({x:m.tx,y:m.ty},n)<=m.radius).reduce((sum,m)=>sum+(n.type==='missile'?1:m.damage/missileProtection(n,m.penetration||0)),0),estimate=Math.max(0,planningCount(owner,n)-committed);if(estimate<=0)continue;const count=Math.min(salvo,Math.max(1,Math.ceil(estimate/payload))),value=Math.min(estimate,payload*count)*(n.type==='missile'?2.2:.7);if(value>score){score=value;best=n;bestCount=count}}
 return best?launchMissile(site.id,best.x,best.y,owner,Math.min(1,(bestCount+.001)/stock)):false;
}
