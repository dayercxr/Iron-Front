                                                                             
                                                                              
function bakeTerrainRelief(c,seed,biome){
 const random=rng(seed+17291),arid=['desert','ash','coast'].includes(biome),snow=biome==='snow';
 for(let j=0;j<330;j++){
  const x=random()*WORLD.w,y=random()*WORLD.h,length=12+random()*68,angle=arid?-.23+(random()-.5)*.55:random()*Math.PI*2;
  c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(-length/2,0);c.bezierCurveTo(-length*.18,-2-random()*3,length*.22,2+random()*4,length/2,0);
  c.strokeStyle=snow?'#eff0e31b':biome==='green'?'#42563418':'#4b453014';c.lineWidth=.6+random()*2.2;c.stroke();
  c.translate(0,-1);c.strokeStyle=snow?'#65776e11':'#fff0c615';c.lineWidth=.4;c.stroke();c.restore();
 }
 if(biome==='urban')for(let j=0;j<110;j++){
  const x=random()*WORLD.w,y=random()*WORLD.h,w=13+random()*67,h=8+random()*39;c.save();c.translate(x,y);c.rotate((random()-.5)*.16);
  c.fillStyle=random()<.5?'#40494712':'#d5d9c80b';c.fillRect(-w/2,-h/2,w,h);c.strokeStyle='#333f3c26';c.lineWidth=.45;c.beginPath();c.moveTo(-w*.43,-h*.4);c.lineTo(-w*.16,-h*.10);c.lineTo(-w*.07,h*.05);c.lineTo(w*.2,h*.4);c.stroke();c.restore();
 }
                                                                             
 for(let j=0;j<11000;j++){
  const x=random()*WORLD.w,y=random()*WORLD.h,z=.25+random()*.8;
  c.fillStyle=snow?'#f3f3e832':biome==='green'?'#414f2e26':'#3d443326';c.fillRect(x,y+.35,z*1.8,z*.65);
  c.fillStyle=snow?'#73857a25':biome==='green'?'#c9cb7928':'#f0e2bd32';c.beginPath();c.moveTo(x,y);c.lineTo(x+z*1.5,y-.35);c.lineTo(x+z,y+.4);c.closePath();c.fill();
 }
}

