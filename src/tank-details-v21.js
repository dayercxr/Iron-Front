                                                                                 
                                                                               
                                                                                
                                                                           
const TANK_DETAIL_MESHES=new Map(),TANK_DETAIL_STATS={sheets:0,faces:0,repairedPixels:0};
function tankDetailMesh(model,part){const key=model+':'+part;if(TANK_DETAIL_MESHES.has(key))return TANK_DETAIL_MESHES.get(key);const faces=[],paint=[0,2,5,8,10].includes(model)?[151,143,116]:[111,126,99],edge=paint.map(v=>v+22),steel=[84,91,83],recess=[39,47,43],optic=[62,97,105];
 const box=(x,y,z,w,d,h,color=paint)=>{const X=[x-w/2,x+w/2],Y=[y-d/2,y+d/2],Z=[z,z+h],p=[ [X[0],Y[0],Z[0]],[X[1],Y[0],Z[0]],[X[1],Y[1],Z[0]],[X[0],Y[1],Z[0]],[X[0],Y[0],Z[1]],[X[1],Y[0],Z[1]],[X[1],Y[1],Z[1]],[X[0],Y[1],Z[1]] ];for(const[idx,n]of [[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[0,1,5,4],[0,-1,0]],[[3,7,6,2],[0,1,0]]])faces.push({p:idx.map(i=>p[i]),n,color})};
 const light=model===1,width=light?1.35:({5:1.87,8:1.82,9:1.60,10:1.63})[model]||1.70,length=({1:6.2,5:8.2,8:8,9:7,10:7.4})[model]||7.8;
 if(part==='hull'){
  const z=model<3?(light?1.24:1.60):1.22;
                                                                            
  for(const sy of [-1,1]){for(let j=0;j<(light?4:6);j++){const x=-length*.37+j*length*.74/(light?3:5);box(x,sy*(width+.02),z-.08,length*(light?.17:.115),.30,.07,paint);box(x,sy*(width+.02),z-.005,.15,.18,.035,edge);for(const dx of [-1,1])box(x+dx*length*.043,sy*(width+.02),z+.032,.045,.055,.018,steel)}
   box(-length*.32,sy*width*.64,z+.01,.85,.38,.10,paint);for(const x of [-length*.36,-length*.29])box(x,sy*width*.64,z+.11,.045,.40,.025,steel);
                                                             
   box(length*.39,sy*width*.69,z-.03,.25,.30,.10,steel);box(length*.405,sy*width*.69,z+.07,.10,.19,.025,optic);
  }
  if(model===0||model===2){
                                                                                               
   box(-2.45,0,2.045,1.85,2.60,.055,paint);for(let j=0;j<18;j++)box(-3.28+j*.098,0,2.101,.035,2.40,.018,recess);for(const sy of [-1,1])box(-2.45,sy*1.265,2.123,1.88,.035,.018,edge);
  }
  if(model>=3){box(-length*.30,0,z+.015,1.33,width*1.05,.045,steel);for(let j=0;j<12;j++)box(-length*.37+j*.105,0,z+.065,.039,width*.92,.026,recess);for(const sy of [-1,1])box(-length*.30,sy*width*.50,z+.095,1.36,.035,.018,edge)}
  for(const sy of [-1,1])for(let j=0;j<3;j++){const x=length*.23+j*.18;box(x,sy*.55,z+.01,.14,.37,.043,steel);box(x,sy*.55,z+.054,.065,.28,.017,recess)}
 }else{
                                                                             
  const z=model<3?(light?2.14:2.59):2.40,back=model===9?-1.30:light?-1.30:-1.72,spread=light?.72:1.02;
  for(const sy of [-1,1]){box(back,sy*spread,z-.04,.62,.37,.14,paint);box(back,sy*spread,z+.10,.66,.39,.032,edge);for(const x of [back-.17,back+.17])box(x,sy*spread,z+.133,.035,.40,.025,steel);
   if(model>=3){for(let j=0;j<3;j++)box(.10+j*.23,sy*1.02,z-.13,.16,.27,.18,paint);box(-.55,sy*.96,z+.015,.46,.07,.034,steel);for(const x of [-.73,-.37])box(x,sy*.96,z+.05,.04,.10,.025,edge)}
  }
  if(model>=3){const ox=({7:-.55,8:-.80,9:-.65,10:-.45})[model]||-.65;box(ox,-.25,z+.02,.37,.26,.15,steel);box(ox+.04,-.25,z+.17,.29,.20,.035,optic);box(back+.45,.15,z+.025,.47,.37,.04,paint);for(let j=0;j<4;j++)box(back+.29+j*.10,.15,z+.065,.035,.29,.015,recess)}
 }
 TANK_DETAIL_MESHES.set(key,faces);return faces;
}
function enhanceTankSheet(key,source,meta,factor){const match=/^(hulls|turrets)-(\d+)$/.exec(key);if(!match)return source;const model=Number(match[2]);if(model>10)return source;const part=match[1]==='hulls'?'hull':'turret',faces=tankDetailMesh(model,part),out=document.createElement('canvas');out.width=source.width;out.height=source.height;const c=out.getContext('2d');c.drawImage(source,0,0);TANK_DETAIL_STATS.repairedPixels+=restoreTankStencil(c,meta,model,part);c.globalCompositeOperation='source-atop';const rx=out.width/meta.width,ry=out.height/meta.height,k=meta.cell/17;
 for(let index=0;index<meta.count;index++){const f=meta.frames[index],a=index*Math.PI*2/(meta.angles||16),theta=-Math.atan2(Math.sin(a)/Math.sqrt(.75),Math.cos(a)),co=Math.cos(theta),si=Math.sin(theta),rot=p=>[co*p[0]-si*p[1],si*p[0]+co*p[1],p[2]],polygons=[];
  for(const face of faces){const n=rot(face.n);if(n[2]*Math.sqrt(.75)-n[1]*.5<=0)continue;const ps=face.p.map(rot),depth=ps.reduce((s,p)=>s+(-p[1]*.5+p[2]*Math.sqrt(.75)),0)/ps.length,shade=.67+.33*Math.max(0,(-n[0]*.34-n[1]*.49+n[2]*.80));polygons.push({ps,depth,color:'rgb('+face.color.map(v=>Math.round(v*shade)).join(',')+')'})}
  polygons.sort((a,b)=>a.depth-b.depth);c.save();c.beginPath();c.rect(f.x*rx,f.y*ry,f.w*rx,f.h*ry);c.clip();c.setTransform(rx,0,0,ry,(f.x-f.ox+meta.cell/2)*rx,(f.y-f.oy+meta.cell/2)*ry);
  for(const p of polygons){c.beginPath();p.ps.forEach((v,i)=>{const x=v[0]*k,y=(-v[1]*Math.sqrt(.75)-v[2]*.5)*k;i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.fillStyle=p.color;c.fill();TANK_DETAIL_STATS.faces++}c.restore();
 }
 TANK_DETAIL_STATS.sheets++;return out;
}
