                                                                         
                                                                           
const BASE_PAINT_COLORS=new Map();
function basePaintColor(owner){
 if(!owner)return '#99998e';const color=armyTint(owner);if(BASE_PAINT_COLORS.has(color))return BASE_PAINT_COLORS.get(color);
 const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255),hi=Math.max(...rgb),lo=Math.min(...rgb),delta=hi-lo;let result=color;
 if(delta>.07){let h=hi===rgb[0]?(rgb[1]-rgb[2])/delta+(rgb[1]<rgb[2]?6:0):hi===rgb[1]?(rgb[2]-rgb[0])/delta+2:(rgb[0]-rgb[1])/delta+4;h/=6;const light=(hi+lo)/2,sat=clamp(delta/(1-Math.abs(2*light-1)),.48,.68),l=.57,c=(1-Math.abs(2*l-1))*sat,x=c*(1-Math.abs((h*6)%2-1)),m=l-c/2,parts=h<1/6?[c,x,0]:h<2/6?[x,c,0]:h<3/6?[0,c,x]:h<4/6?[0,x,c]:h<5/6?[x,0,c]:[c,0,x];result='#'+parts.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('')}
 BASE_PAINT_COLORS.set(color,result);if(BASE_PAINT_COLORS.size>64)BASE_PAINT_COLORS.delete(BASE_PAINT_COLORS.keys().next().value);return result;
}
function baseAccentWeights(p,w,h,cell,lod){
                                                                               
                                                                               
 const size=w*h,stride=w+1,integral=new Uint32Array((w+1)*(h+1)),raw=new Uint8Array(size),smooth=new Uint8Array(size),distance=new Uint16Array(size),weights=new Uint8Array(size);let opaque=0;
 for(let y=0;y<h;y++){let sum=0;for(let x=0;x<w;x++){const j=y*w+x,i=j*4,r=p[i],g=p[i+1],b=p[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b),luma=.2126*r+.7152*g+.0722*b;if(p[i+3]>128)opaque++;raw[j]=p[i+3]>96&&b-r>=Math.max(5,luma*.045)&&g-r>=Math.max(3,luma*.023)&&hi-lo>=7&&hi-lo<=55&&hi<200&&luma>=24?1:0;sum+=raw[j];integral[(y+1)*stride+x+1]=integral[y*stride+x+1]+sum}}
 const radius=Math.max(1,Math.round(4/lod)),width=Math.max(.85,cell*.010/lod);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const left=Math.max(0,x-radius),right=Math.min(w,x+radius+1),top=Math.max(0,y-radius),bottom=Math.min(h,y+radius+1),sum=integral[bottom*stride+right]-integral[top*stride+right]-integral[bottom*stride+left]+integral[top*stride+left],j=y*w+x;smooth[j]=sum>=(right-left)*(bottom-top)*.52?1:0;distance[j]=smooth[j]?60000:0}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=y*w+x;if(distance[j])distance[j]=Math.min(distance[j],x?distance[j-1]+1:1,y?distance[j-w]+1:1)}
 for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const j=y*w+x;if(distance[j])distance[j]=Math.min(distance[j],x<w-1?distance[j+1]+1:1,y<h-1?distance[j+w]+1:1)}
 let total=0;for(let j=0;j<size;j++)if(raw[j]&&smooth[j]){weights[j]=Math.round(clamp((width+1-distance[j])/1.25,0,1)*255);total+=weights[j]}
                                                                            
 const limit=opaque*.125*255,scale=total>limit?limit/total:1;if(scale<1)for(let j=0;j<size;j++)weights[j]=Math.round(weights[j]*scale);
 return weights;
}
function paintBaseFinish(c,im,sx,sy,sw,sh,owner,frame,cell,lod,key=''){
 const image=c.getImageData(0,0,sw,sh),p=image.data;repairBaseDeck(p,sw,sh,frame,cell,lod,key);enhanceBaseRelief(p,sw,sh,cell,lod,key.startsWith('front-base-'));const weights=owner?baseAccentWeights(p,sw,sh,cell,lod):null,color=armyTint(owner),rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),lo=Math.min(...rgb),chroma=Math.max(...rgb)-lo,unit=chroma>18?rgb.map(v=>(v-lo)/chroma):[0,0,0],unitY=unit[0]*.2126+unit[1]*.7152+unit[2]*.0722;
 for(let i=0,j=0;i<p.length;i+=4,j++){
  if(!p[i+3])continue;const r=p[i],g=p[i+1],b=p[i+2],y=.2126*r+.7152*g+.0722*b;
  if(!owner){const gray=Math.round(y);p[i]=p[i+1]=p[i+2]=gray;continue}
  const mask=weights[j]/255;if(!mask)continue;
  let strength=Math.min(78,y*.72+16);
                                                                     
  if(chroma>18)for(let k=0;k<3;k++){const direction=unit[k]-unitY;if(direction<0)strength=Math.min(strength,y/-direction);else if(direction>0)strength=Math.min(strength,(255-y)/direction)}
  for(let k=0;k<3;k++){const original=p[i+k],target=chroma>18?y+(unit[k]-unitY)*strength:y+(rgb[0]<128?-17:17);p[i+k]=Math.round(clamp(original+(target-original)*mask,0,255))}
 }
 c.putImageData(image,0,0);
}
function baseBadgeColors(owner){if(!owner)return{fill:'#17262cee',stroke:'#979c8b',ink:'#d4d2bd'};const fill=basePaintColor(owner),rgb=[1,3,5].map(i=>parseInt(fill.slice(i,i+2),16)/255),l=rgb.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);return{fill,stroke:'#102630',ink:l>.179?'#000000':'#ffffff'}}
function bakeFineGround(c,off,seed,biome){
 const tile=document.createElement('canvas');tile.width=tile.height=384;const t=tile.getContext('2d'),im=t.createImageData(384,384),random=rng(seed+71039);
 for(let i=0;i<im.data.length;i+=4){const n=random(),v=n<.5?35:235;im.data[i]=v;im.data[i+1]=v;im.data[i+2]=biome==='snow'?v:Math.max(0,v-9);im.data[i+3]=Math.floor(3+random()*12)}t.putImageData(im,0,0);
 c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=c.createPattern(tile,'repeat');c.globalAlpha=.48;c.fillRect(0,0,off.width,off.height);c.restore();
}
function paintEarthRoad(c,path,palette,seed,biome){
 const metrics=metricsFor(path),samples=[],random=rng(seed);for(let d=0;d<metrics.total;d+=4)samples.push(pathPoint(path,d,metrics));samples.push(pathPoint(path,metrics.total,metrics));
 const ribbon=(width,color,roughness)=>{const pairs=samples.map(p=>{const w=width/2+(random()-.5)*roughness;return{a:{x:p.x-Math.sin(p.angle)*w,y:p.y+Math.cos(p.angle)*w},b:{x:p.x+Math.sin(p.angle)*w,y:p.y-Math.cos(p.angle)*w}}});c.beginPath();pairs.forEach((p,i)=>i?c.lineTo(p.a.x,p.a.y):c.moveTo(p.a.x,p.a.y));for(let i=pairs.length-1;i>=0;i--)c.lineTo(pairs[i].b.x,pairs[i].b.y);c.closePath();c.fillStyle=color;c.fill()};
 ribbon(37,biome==='snow'?'#77756515':'#554c3420',4.8);ribbon(32,palette.road+'45',3.2);ribbon(28,palette.road+'e8',1.8);pathLine(c,path,biome==='urban'?'#adb4a815':'#e8d8af20',18);
 for(const side of [-8,8]){const pts=samples.map(p=>({x:p.x-Math.sin(p.angle)*side,y:p.y+Math.cos(p.angle)*side}));pathLine(c,pts,biome==='snow'?'#675f4d29':'#6b624b24',2.5)}
}
