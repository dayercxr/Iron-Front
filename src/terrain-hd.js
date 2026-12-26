function hasRiver(seed){return seed%4===1}
function generateTerrain(seed,biome,nodes){
  const rand=rng(seed+97),ratio=2.25,off=document.createElement('canvas');off.width=Math.ceil(WORLD.w*ratio);off.height=Math.ceil(WORLD.h*ratio);
  const c=off.getContext('2d',{alpha:false,willReadFrequently:true});c.scale(ratio,ratio);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const palettes={snow:{base:[196,200,190],road:'#a69d86',dark:'#75796a',grass:'#666f5048'},green:{base:[139,142,91],road:'#a99b74',dark:'#75745c',grass:'#6c783943'},desert:{base:[184,163,117],road:'#cbb688',dark:'#8e8263',grass:'#82744535'},ash:{base:[107,103,93],road:'#87816f',dark:'#555950',grass:'#5c65422a'},urban:{base:[132,135,129],road:'#626b69',dark:'#555c58',grass:'#6c78391a'},coast:{base:[176,178,132],road:'#bdaf82',dark:'#73816c',grass:'#69814d42'}};const colors=palettes[biome]||palettes.desert;
                                                                          
                                                                           
  c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle='rgb('+colors.base.join(',')+')';c.fillRect(0,0,off.width,off.height);c.restore();

                                                                                        
  const tw=Math.round(WORLD.w*.875),th=Math.round(WORLD.h*.875),small=document.createElement('canvas');small.width=tw;small.height=th;const sc=small.getContext('2d'),data=sc.createImageData(tw,th);
  for(let yy=0;yy<th;yy++)for(let xx=0;xx<tw;xx++){
    const x=xx/ .875,y=yy/ .875,n=fbm(x/230,y/230,seed),sand=noise(x/36,y/36,seed+3),i=(yy*tw+xx)*4;
    let patch=(n-.48)*29+(sand-.5)*8,grit=(rand()-.5)*9;
    for(let k=0;k<3;k++)data.data[i+k]=colors.base[k]+patch+grit+(k===2?(n-.5)*-13:0);
    data.data[i+3]=255;
  }
  sc.putImageData(data,0,0);c.drawImage(small,0,0,WORLD.w,WORLD.h);
  for(let i=0;i<58000;i++){const x=rand()*WORLD.w,y=rand()*WORLD.h,r=rand();c.fillStyle=r<.45?'#382e1c19':r<.80?'#fff5d51c':'#796c4520';c.fillRect(x,y,r<.05?2.4:1,.7+rand()*1.1)}
                                                                                        
  for(let j=0;j<85;j++){
    let x=rand()*WORLD.w,y=rand()*WORLD.h;c.beginPath();c.moveTo(x,y);
    for(let k=0;k<7;k++){x+=8+rand()*15;y+=rand()*12-5;c.lineTo(x,y)}
    c.lineWidth=.5+rand()*1.3;c.strokeStyle=biome==='snow'?'#77756113':'#8a774815';c.stroke();
  }

  if(biome==='coast'){const sea=c.createLinearGradient(0,0,105,0);sea.addColorStop(0,'#426f74');sea.addColorStop(.56,'#6e9a95');sea.addColorStop(.70,'#b9c5a0');sea.addColorStop(1,'#bdba8900');c.fillStyle=sea;c.fillRect(0,0,105,WORLD.h);for(let j=0;j<100;j++){const y=rand()*WORLD.h;c.strokeStyle='#e9edd07a';c.lineWidth=.6;c.beginPath();c.moveTo(58,y);c.quadraticCurveTo(72,y+12,61,y+27);c.stroke()}}
  bakeTerrainRelief(c,seed,biome);bakeFineGround(c,off,seed,biome);
  const groundCopy=document.createElement('canvas');groundCopy.width=off.width;groundCopy.height=off.height;groundCopy.getContext('2d').drawImage(off,0,0);
  if(hasRiver(seed)){
    let pts=[];for(let y=-40;y<WORLD.h+40;y+=7)pts.push({x:riverX(y,seed),y});
    pathLine(c,pts,'#636c4a66',67);pathLine(c,pts,'#777958',43);pathLine(c,pts,'#526e65',30);pathLine(c,pts,'#729183',23);
    for(let i=0;i<220;i++){const y=rand()*WORLD.h,x=riverX(y,seed)+(rand()-.5)*22;c.strokeStyle='#d5dfb92f';c.lineWidth=.7;c.beginPath();c.moveTo(x,y);c.lineTo(x-2,y+5+rand()*14);c.stroke()}
  }
                                                                                     
  const roadEdges=(battle&&battle.seed===seed&&battle.nodes===nodes?battle.roadGraph:graphFor(nodes,seed)).edges;roads=roadEdges.map(e=>e.path);
  roads.forEach((pts,i)=>paintEarthRoad(c,pts,colors,seed+191+i*157,biome));
                                                                               
  for(const pts of roads)for(let j=1;j<pts.length;j++){
    const a=pts[j-1],b=pts[j],len=dist(a,b),dx=(b.x-a.x)/len,dy=(b.y-a.y)/len;
    for(let i=0;i<len*2.6;i++){const t=rand(),side=(rand()-.5)*29,x=a.x+(b.x-a.x)*t-dy*side,y=a.y+(b.y-a.y)*t+dx*side;
      c.fillStyle=rand()<.45?'#51452c32':'#f5e0b344';ellipse(c,x,y,.25+rand()*.6,.18+rand()*.35,c.fillStyle)}
    for(let t=5;t<len;t+=5.8)for(const side of [-9,9]){const x=a.x+dx*t-dy*side,y=a.y+dy*t+dx*side;
      c.strokeStyle=biome==='snow'?'#655d4538':'#5b4b3030';c.lineWidth=.6;c.beginPath();c.moveTo(x-dy*1.65,y+dx*1.65);c.lineTo(x+dy*1.65,y-dx*1.65);c.stroke()}
  }
  paintRoadEntrances(c,nodes,roadEdges,biome);
  if(hasRiver(seed))for(const y of bridgeYs()){const x=riverX(y,seed);c.save();c.translate(x,y);c.fillStyle='#222f2766';c.fillRect(-49,9,98,38);c.fillStyle='#8e8e77';c.fillRect(-47,-20,94,40);c.fillStyle='#d0c29d';c.fillRect(-48,-21,96,3);c.fillRect(-48,19,96,3);for(let i=-44;i<48;i+=6){c.fillStyle='#3e4a3f33';c.fillRect(i,-17,1,35)}c.restore()}
  if(hasRiver(seed))for(const y of bridgeYs()){const x=riverX(y,seed);c.save();c.translate(x,y);
    for(const sy of [-1,1]){c.strokeStyle='#343e37';c.lineWidth=1.3;c.beginPath();c.moveTo(-48,sy*22);c.lineTo(48,sy*22);c.stroke();
      for(let k=-45;k<=45;k+=9){c.fillStyle='#d7d1b2';c.fillRect(k,sy*22-1,1.2,2);c.strokeStyle='#3e4b42';c.lineWidth=.7;c.beginPath();c.moveTo(k,sy*22);c.lineTo(k+8,sy*26);c.lineTo(k+9,sy*22);c.stroke()}}
    c.fillStyle='#292e2940';for(let k=-42;k<44;k+=7)c.fillRect(k,-18,.65,36);c.restore()}
  const roadDist=roadDistanceQuery(roads);
  for(let i=0;i<2800;i++){const x=rand()*WORLD.w,y=rand()*WORLD.h;if(nodes.some(n=>Math.hypot(x-n.x,y-n.y)<105)||roadDist(x,y)<23||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<30))continue;
    const fertile=biome==='green'||biome==='coast'||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<110);
    if(fertile&&rand()<.62){c.strokeStyle=biome==='snow'?'#6a725b31':'#49552b45';c.lineWidth=.45;for(let k=0;k<3;k++){const dx=(rand()-.5)*5,h=2+rand()*4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.4,y-h*.5,x+dx,y-h);c.stroke()}}
    else{ellipse(c,x+.4,y+.7,.7+rand(),.45,'#3d392020');ellipse(c,x,y,.5+rand()*.7,.38,biome==='snow'?'#aaa99568':'#92826272')}
  }
  for(const n of nodes)paintFoundation(c,n,biome,ratio,n.type==='missile'?1:nodes.length>14?.94:1);
  const objects=[];
  for(let i=0;i<195;i++){
    const x=rand()*WORLD.w,y=rand()*WORLD.h;if(nodes.some(n=>Math.hypot(x-n.x,y-n.y)<135)||roadDist(x,y)<57||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<35))continue;
    const h=fbm(x/260,y/260,seed+11);
    if(biome==='urban'&&rand()<.72){objects.push({x,y,index:8+Math.floor(rand()*4),size:170+rand()*90})}else if(h>.52){objects.push({x,y,index:Math.floor(rand()*5),size:110+rand()*116})}
    else if((biome==='green'||biome==='coast'||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<150)||rand()<.23)&&rand()<.7){objects.push({x,y,index:5+Math.floor(rand()*3),size:112+rand()*45})}
  }
  for(let i=0;i<8;i++){
    const x=100+rand()*(WORLD.w-200),y=110+rand()*(WORLD.h-220);
    if(nodes.some(n=>Math.hypot(x-n.x,y-n.y)<150)||roadDist(x,y)<50||(hasRiver(seed)&&Math.abs(x-riverX(y,seed))<100))continue;
    objects.push({x,y,index:8+Math.floor(rand()*4),size:150+rand()*70});
  }
                                                                          
                                                                                
  for(let i=objects.length-1;i>=0;i--){const o=objects[i],radius=o.index>=8&&o.index<12?o.size*.31:o.index<5?o.size*.28:o.size*.13;if(nodes.some(n=>Math.hypot(o.x-n.x,o.y-n.y)<105+radius)||roadDist(o.x,o.y)<20+radius||(hasRiver(seed)&&Math.abs(o.x-riverX(o.y,seed))<22+radius))objects.splice(i,1)}
  objects.sort((a,b)=>a.y-b.y);
  const tile=document.createElement('canvas');tile.width=tile.height=1024;const tc=tile.getContext('2d'),sx=Math.floor((groundCopy.width-512)/2),sy=Math.floor((groundCopy.height-512)/2);tc.imageSmoothingEnabled=false;for(let y=0;y<2;y++)for(let x=0;x<2;x++){tc.save();tc.translate(x?1024:0,y?1024:0);tc.scale(x?-1:1,y?-1:1);tc.drawImage(groundCopy,sx,sy,512,512,0,0,512,512);tc.restore()}

  const padded=document.createElement('canvas');padded.width=Math.ceil((WORLD.w+800)*ratio);padded.height=Math.ceil((WORLD.h+360)*ratio);padded.pixelRatio=ratio;padded.padX=400;padded.padY=180;
  const pc=padded.getContext('2d',{alpha:false});
                                                                            
                                                                                 
  pc.fillStyle=pc.createPattern(tile,'repeat');pc.fillRect(0,0,padded.width,padded.height);pc.scale(ratio,ratio);pc.translate(400,180);
  for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){pc.save();pc.translate(xx*WORLD.w,yy*WORLD.h);pc.scale(xx?-1:1,yy?-1:1);pc.drawImage(groundCopy,xx?-WORLD.w:0,yy?-WORLD.h:0,WORLD.w,WORLD.h);pc.restore()}
  blendTerrainSurround(pc,tile,ratio,400,180);paintTerrainContinuation(pc,seed,biome,-400,-180,WORLD.w+400,WORLD.h+180);
  pc.drawImage(off,0,0,WORLD.w,WORLD.h);
  if(ART.ready)for(const o of objects){
    const index=biome==='snow'&&o.index>=5&&o.index<=7?12+(Math.floor(o.x)%2):o.index;
    pc.save();pc.translate(o.x+5,o.y+13);if(index>=5&&index<=7||index>=12)pc.scale(1,.43);shadowSprite(pc,'props',index,0,0,o.size,.20);pc.restore();sprite(pc,'props',index,o.x,o.y,o.size);
  }
  padded.groundTile=tile;padded.surroundSeed=seed;padded.surroundBiome=biome;for(const scratch of [off,groundCopy,small])scratch.width=scratch.height=1;return padded;
}
