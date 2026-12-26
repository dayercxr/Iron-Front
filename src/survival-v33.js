                                                                            
                                                                              
function survivalStartingSupply(b,p=profile){
 const own=b.nodes.filter(n=>n.owner===1&&fieldBase(n)),rivals=Math.max(1,b.factions.length-1),enemy=b.nodes.filter(n=>n.owner>1&&fieldBase(n)),strength=own.reduce((s,n)=>s+n.units,0),opposition=enemy.reduce((s,n)=>s+n.units,0)/rivals;
 const approaches=b.nodes.filter(n=>!n.owner&&n.type!=='entry').map(n=>({n,d:Math.min(...own.map(a=>dist(a,n)))})).sort((a,c)=>a.d-c.d).slice(0,3),obstacles=approaches.reduce((s,{n})=>s+n.level+(n.gun?1:0),0),forts=own.reduce((s,n)=>s+n.level+(n.gun?1:0),0),random=rng((b.seed^0x33a110c)>>>0);
 const allocation=FIELD_ECONOMY.start+(rivals-1)*5+clamp((b.nodes.length-10)*.35,0,9)+clamp((opposition-strength)*.35,-8,10)+Math.min(6,obstacles*1.3)-Math.min(5,forts)+Math.floor(random()*17)-8;
 return Math.round(clamp(allocation,44,92))+(p.tech.includes('engineering')?10:0)+(p.tech.includes('rapidresponse')?8:0);
}
