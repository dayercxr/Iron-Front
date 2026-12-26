                                                                        
                                                                  
const fs=require('fs'),path=require('path'),{performance}=require('perf_hooks');
const {boot}=require('./harness.cjs');
(async()=>{
 const html=process.argv[2]||path.join(__dirname,'..','Iron-Front.html'),out=process.argv[3];
 const start=performance.now(),{api,Q,canvas,sandbox}=await boot(null,null,html),readyMs=performance.now()-start;
 const decoded=()=>Object.keys(Q.ART).reduce((n,k)=>n+(Q.ART[k]?.width&&Q.ART_META[k]?Q.ART[k].width*Q.ART[k].height*4:0),0);
 const initialDecodedBytes=decoded();
 Q.reset();Q.profile.equipped={tank:'abrams',heli:'huey',missile:'trident'};
 let b;for(let seed=100;seed<1000;seed++){const c=Q.makeBattle('survival',0,{seed,wave:15});if(c.nodes.length===40&&c.factions.length===4){b=c;break}}
 if(!b)throw Error('40-base, four-faction benchmark theater unavailable');
 if(Q.ensureBattleArt)await Q.ensureBattleArt(b);Q.use(b);
 for(const n of b.nodes)n.gun=null;
 const edges=b.roadGraph.edges.filter(e=>Q.fieldBase(b.nodes[e.a])&&Q.fieldBase(b.nodes[e.b]));
 for(let i=0;i<200;i++){
  const e=edges[i%edges.length],a=b.nodes[i%2?e.a:e.b],z=b.nodes[i%2?e.b:e.a],owner=1+i%4;
  const g=Q.force(a,z,20,owner,{vehicle:'abrams',kind:'tank'});if(!g)throw Error('benchmark route failed');
  g.p=.15+(i%21)/30;g.fireClock=0;g.turretAngle=Q.onPath(g,g.p).angle;
 }
 const movement=[];for(let i=0;i<180;i++){const t=performance.now();for(const g of b.groups)Q.advanceMotion(g,.016);if(i>=30)movement.push(performance.now()-t)}
 const combat=[];for(let i=0;i<180;i++){b.shots=[];for(const g of b.groups)g.fireClock=0;const t=performance.now();Q.updateWeapons(.016);if(i>=30)combat.push(performance.now()-t)}
 b.shots=[];sandbox.window.devicePixelRatio=2;
                                                                                
                                                                              
 const render=[];if(process.env.SKIP_RENDER==='0'){b.groups=b.groups.slice(0,Number(process.env.RENDER_CONVOYS||64));global.gc?.();Q.activateBattle(b);global.gc?.();for(let i=0;i<12;i++){global.gc?.();const t=performance.now();Q.draw(.016,2+i*.016);canvas.getContext('2d').getImageData(0,0,1,1);if(i>=3)render.push(performance.now()-t)}}
 const stats=a=>{const s=[...a].sort((a,b)=>a-b);return{meanMs:a.reduce((n,x)=>n+x,0)/a.length,p50Ms:s[Math.floor(s.length*.50)],p95Ms:s[Math.floor(s.length*.95)]}};
 const result={version:api.version,bundleSha256:require('crypto').createHash('sha256').update(fs.readFileSync(html)).digest('hex'),roadVertices:b.roadGraph.edges.reduce((sum,e)=>sum+e.path.length,0),movement:stats(movement),environment:'Linux x86_64, Node VM, @napi-rs/canvas; not browser GPU or Apple Silicon',seed:b.seed,wave:b.wave,bases:b.nodes.length,convoys:b.groups.length,canvas:[canvas.width,canvas.height],readyMs,initialDecodedBytes,activeDecodedBytes:decoded(),foundationSurfaceBytes:Q.FOUNDATION_CACHE?[...Q.FOUNDATION_CACHE.values()].reduce((sum,a)=>sum+(a.under.width*a.under.height+a.edge.width*a.edge.height)*4,0):0,foundationEntries:Q.FOUNDATION_CACHE?.size||0,combat:stats(combat),render:render.length?stats(render):null,rssBytes:process.memoryUsage().rss,blendPixels:Q.ART.blendPixels||0};
 if(out)fs.writeFileSync(out,JSON.stringify(result,null,2));console.log(JSON.stringify(result));
})().catch(e=>{console.error(e);process.exit(1)});
