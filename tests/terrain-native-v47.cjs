const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto'),{boot}=require('./harness.cjs');
(async()=>{const{Q,canvas}=await boot(),results=[],samples=[],pass=(name,data={})=>{results.push({name,status:'passed',...data});console.log('PASS',name,JSON.stringify(data))};
const rect={left:0,top:0,width:960,height:640};canvas.getBoundingClientRect=()=>rect;canvas.width=1920;canvas.height=1280;Q.ART.ready=false;let frames=0;
for(const [i,biome]of [process.argv[2]||'desert'].entries()){
 Q.reset();const b=Q.makeBattle('campaign',0);Q.use(b);Object.assign(Q.WORLD,b.world);b.biome=biome;Q.ART.ready=false;const terrain=Q.generateTerrain(b.seed,biome,b.nodes);Q.useTestTerrain(terrain);const cache=Q.BACKDROP_TILES,builds=cache.builds;
 for(const [zoom,px,py]of [[1,.13,-.27],[1.47,-1,-1],[2.13,1,-1],[3,-1,1],[3,1,1]]){
  Q.camera.zoom=zoom;Q.camera.focus=null;Q.camera.drag={moved:true};Q.camera.panX=px*Q.WORLD.w;Q.camera.panY=py*Q.WORLD.h;const view=Q.battlefieldRect(),s=Math.min(view.width/Q.WORLD.w,view.height/Q.WORLD.h)*zoom;Q.clampCamera(view,s);Q.viewTransform={s,x:(view.width-Q.WORLD.w*s)/2+Q.camera.panX,y:(view.height-Q.WORLD.h*s)/2+Q.camera.panY};Q.drawTerrainBackground(2,0);
  const p=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;let dark=0,transparent=0,maxRun=0;
  for(let y=0;y<canvas.height;y++){let run=0;for(let x=0;x<canvas.width;x++){const at=(y*canvas.width+x)*4;if(p[at+3]<255)transparent++;if(p[at]<8&&p[at+1]<8&&p[at+2]<8){dark++;run++;maxRun=Math.max(maxRun,run)}else run=0}}
  assert.equal(transparent,0);assert(maxRun<48,biome+' black seam '+maxRun);samples.push({biome,zoom,darkPixels:dark,maxDarkRun:maxRun});frames++;
 }
 assert.equal(cache.builds-builds,1);pass(biome+' native map is fully painted at fractional zooms and legal extreme pans without black border seams',{frames:5,backdropBuilds:cache.builds-builds});
 Q.useTestTerrain(null);cache.source=null;if(cache.nativeImage){cache.nativeImage.width=cache.nativeImage.height=1;cache.nativeImage=null}terrain.width=terrain.height=1;global.gc?.();
}
fs.writeFileSync('qa/terrain-'+(process.argv[2]||'desert')+'-v47-results.json',JSON.stringify({version:'47.0.0',bundleSha256:crypto.createHash('sha256').update(fs.readFileSync('Iron-Front.html')).digest('hex'),passed:results.length,results,samples,note:'Native Canvas software raster tests at DPR 2; no browser GPU frame-pacing claim. Props are excluded to distinguish legitimate dark silhouettes from border seams.'},null,2)+'\n');})().catch(e=>{console.error(e);process.exit(1)});
