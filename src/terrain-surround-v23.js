                                                                                            
function groundPattern(c,tile,ratio){const p=c.createPattern(tile,'repeat');p.setTransform?.({a:1/ratio,b:0,c:0,d:1/ratio,e:0,f:0});return p}
function blendTerrainSurround(c,tile,ratio,padX,padY){
 const x=padX*.55,y=padY*.55;
 paintTerrainFeather(c,tile,ratio,-padX,-padY,x,WORLD.h+padY*2,true,true);
 paintTerrainFeather(c,tile,ratio,WORLD.w+padX*.45,-padY,x,WORLD.h+padY*2,true,false);
 paintTerrainFeather(c,tile,ratio,-padX,-padY,WORLD.w+padX*2,y,false,true);
 paintTerrainFeather(c,tile,ratio,-padX,WORLD.h+padY*.45,WORLD.w+padX*2,y,false,false);
}
function paintTerrainFeather(c,tile,ratio,left,top,width,height,horizontal,reverse){
 if(width<=0||height<=0)return;const image=document.createElement('canvas');image.width=Math.ceil(width*ratio);image.height=Math.ceil(height*ratio);const t=image.getContext('2d');
 t.setTransform(ratio,0,0,ratio,-left*ratio,-top*ratio);t.fillStyle=groundPattern(t,tile,ratio);t.fillRect(left,top,width,height);
 t.setTransform(1,0,0,1,0,0);const w=image.width,h=image.height,gradient=horizontal?t.createLinearGradient(reverse?w:0,0,reverse?0:w,0):t.createLinearGradient(0,reverse?h:0,0,reverse?0:h);
 for(let i=0;i<=16;i++){const q=i/16;gradient.addColorStop(q,'rgba(0,0,0,'+(q*q*(3-2*q))+')')}
 t.globalCompositeOperation='destination-in';t.fillStyle=gradient;t.fillRect(0,0,w,h);c.save();c.drawImage(image,0,0,w,h,left,top,width,height);c.restore();
}

function paintTerrainContinuation(c,seed,biome,left,top,right,bottom){
 if(biome==='coast'){c.fillStyle='#426f74';c.fillRect(left,top,Math.max(0,-left),bottom-top);const sea=c.createLinearGradient(0,0,105,0);sea.addColorStop(0,'#426f74');sea.addColorStop(.56,'#6e9a95');sea.addColorStop(.70,'#b9c5a0');sea.addColorStop(1,'#bdba8900');c.fillStyle=sea;c.fillRect(0,top,105,bottom-top)}
 if(hasRiver(seed)){const pts=[],step=Math.max(7,Math.ceil((bottom-top)/1200));for(let y=Math.floor((top-40)/step)*step;y<=bottom+40;y+=step)pts.push({x:riverX(y,seed),y});pathLine(c,pts,'#636c4a66',67);pathLine(c,pts,'#777958',43);pathLine(c,pts,'#526e65',30);pathLine(c,pts,'#729183',23)}
}
function paintSurroundScenery(c,seed,biome,left,top,right,bottom){
 if(!ART.ready||![left,top,right,bottom].every(Number.isFinite)||right<=left||bottom<=top)return 0;const cell=260,items=[],cx=(left+right)/2,cy=(top+bottom)/2,minX=Math.floor(left/cell)-1,maxX=Math.ceil(right/cell)+1,minY=Math.floor(top/cell)-1,maxY=Math.ceil(bottom/cell)+1,stepX=Math.max(1,Math.ceil((maxX-minX+1)/30)),stepY=Math.max(1,Math.ceil((maxY-minY+1)/30));
 for(let gy=Math.ceil(minY/stepY)*stepY;gy<=maxY;gy+=stepY)for(let gx=Math.ceil(minX/stepX)*stepX;gx<=maxX;gx+=stepX){
  const random=rng(seed+gx*73856093+gy*19349663+719),chance=random();if(chance>.43)continue;const x=(gx+.2+random()*.6)*cell,y=(gy+.2+random()*.6)*cell;
  if(x>=-120&&x<=WORLD.w+120&&y>=-120&&y<=WORLD.h+120)continue;if(biome==='coast'&&x<110||hasRiver(seed)&&Math.abs(x-riverX(y,seed))<65)continue;
  const trees=random()<(biome==='green'||biome==='snow'||biome==='coast'?.62:.18),index=trees?(biome==='snow'?12+Math.floor(random()*2):5+Math.floor(random()*3)):Math.floor(random()*5),size=120+random()*80;items.push({x,y,index,size,d:(x-cx)**2+(y-cy)**2})}
 const visible=items.sort((a,b)=>a.d-b.d).slice(0,160).sort((a,b)=>a.y-b.y);for(const{x,y,index,size}of visible){c.save();c.translate(x+5,y+13);if(index>=5)c.scale(1,.43);shadowSprite(c,'props',index,0,0,size,.20);c.restore();sprite(c,'props',index,x,y,size)}return visible.length;
}
