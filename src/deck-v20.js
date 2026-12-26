                                                                               
                                                                              
                                                                              
function deckClass(type,family,x,y){
 if(type==='air'){
  const pads=family===2?[[-1.4,-.75,1.20,1.04],[1.4,-.75,1.20,1.04]]:[[family===1?.6:0,-1.05,2.45,2.12]];
  for(const[cx,cy,r,ring]of pads){const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);if(d<=r){const small=family===2,bar=small?.31:.52,half=small?.50:.85,thick=small?.055:.085,cross=small?.35:.59;
   if((Math.abs(Math.abs(dx)-bar)<thick&&Math.abs(dy)<half)||(Math.abs(dx)<cross&&Math.abs(dy)<thick))return 2;
   const angle=Math.atan2(dy,dx),phase=Math.abs(Math.atan2(Math.sin(angle*28),Math.cos(angle*28)))/28;
   if(Math.abs(d-ring)<(small?.019:.025)&&(small||phase<.115/ring))return 2;return 1}
  }
 }
 if([-2.6,0,2.6].some(v=>Math.abs(x-v)<.014)||[-2.3,.3,2.8].some(v=>Math.abs(y-v)<.014))return 3;return 0;
}
function repairBaseDeck(p,w,h,frame,cell,lod,key){
 const match=/^base-(hq|armor|air|relay|fort|missile)-(\d)-(\d)$/.exec(key);if(!match||!frame)return;
 const type=match[1],family=Number(match[2]),k=cell/lod/17.5,sy=Math.sqrt(.75),ox=frame.ox/lod,oy=frame.oy/lod,centre=cell/lod/2,plane=.106,source=new Uint8ClampedArray(p),points=type==='missile'?[[-2.95,-1.99],[2.95,-1.99]]:[[-2.45,-1.69],[2.45,-1.69]],radius=.98;
 const project=(x,y)=>[Math.round(centre+x*k-ox),Math.round(centre-y*k*sy-plane*k*.5-oy)],inside=(x,y)=>points.some(a=>Math.hypot(x-a[0],y-a[1])<1.09),sample=(x,y)=>{const[a,b]=project(x,y);return a>=0&&b>=0&&a<w&&b<h?(b*w+a)*4:-1};
 const valid=(i,c)=>{if(i<0||source[i+3]<250)return false;const r=source[i],g=source[i+1],b=source[i+2],l=(r+g+b)/3;if(Math.max(r,g,b)-Math.min(r,g,b)>(c===2?25:12))return false;if(c<2&&i>=w*4&&i<(h-1)*w*4)for(const d of [-w,-1,1,w]){const q=i+d*4;if(Math.abs((source[q]+source[q+1]+source[q+2])/3-l)>12)return false}return c===2?l>175:c===1?l>45&&l<115:c===3?l>45&&l<140:l>110&&l<180};
 const defaults=[[148,148,146],[70,73,68],[212,216,204],[86,88,82]],offsets=[[0,-1.15],[0,1.2],[-1.2,0],[1.2,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,-1.7],[-1.7,0],[1.7,0]];
 for(const[cx,cy]of points){
  const donors=[[],[],[],[]];for(let dy=-1.82;dy<=1.83;dy+=.14)for(let dx=-1.82;dx<=1.83;dx+=.14){const x=cx+dx,y=cy+dy,d=Math.hypot(dx,dy);if(d<1.10||d>1.82||Math.hypot(x,y)>4.1||Math.abs(x)>3.65||y>-.48||y< -3.25||inside(x,y))continue;const cl=deckClass(type,family,x,y),i=sample(x,y);if(valid(i,cl))donors[cl].push([dx,dy,source[i],source[i+1],source[i+2]])}
                                                                                     
  for(let cl=0;cl<4;cl++)if(donors[cl].length<6)for(let y=-3.15;y<-.48;y+=.13)for(let x=-3.15;x<3.16;x+=.13){if(inside(x,y)||deckClass(type,family,x,y)!==cl)continue;const i=sample(x,y);if(valid(i,cl))donors[cl].push([x-cx,y-cy,source[i],source[i+1],source[i+2]])}
  const fields=donors.map((ds,cl)=>{if(!ds.length)return defaults[cl].map(a=>[a,0,0]);const mx=ds.reduce((s,d)=>s+d[0],0)/ds.length,my=ds.reduce((s,d)=>s+d[1],0)/ds.length;let xx=0,xy=0,yy=0;for(const d of ds){xx+=(d[0]-mx)**2;xy+=(d[0]-mx)*(d[1]-my);yy+=(d[1]-my)**2}return [0,1,2].map(ch=>{const m=ds.reduce((s,d)=>s+d[ch+2],0)/ds.length;let xr=0,yr=0;for(const d of ds){xr+=(d[0]-mx)*(d[ch+2]-m);yr+=(d[1]-my)*(d[ch+2]-m)}const det=xx*yy-xy*xy,bx=det>.001?Math.max(-5,Math.min(5,(xr*yy-yr*xy)/det)):0,by=det>.001?Math.max(-5,Math.min(5,(yr*xx-xr*xy)/det)):0;return[m-bx*mx-by*my,bx,by]})});
  const field=(cl,ch,x,y)=>{const[a,b,c]=fields[cl][ch];return a+b*(x-cx)+c*(y-cy)},[a,b]=project(cx,cy),r=Math.ceil(k*(radius+.03));
  for(let py=Math.max(0,b-r);py<Math.min(h,b+r+1);py++)for(let px=Math.max(0,a-r);px<Math.min(w,a+r+1);px++){
   const i=(py*w+px)*4;if(source[i+3]<250)continue;const x=(px+ox-centre)/k,y=-(py+oy-centre+plane*k*.5)/(k*sy),dist=Math.hypot(x-cx,y-cy);if(dist>radius)continue;const cl=deckClass(type,family,x,y);let donor=-1,dx=0,dy=0;
   for(const[oX,oY]of offsets){const xx=x+oX,yy=y+oY;if(inside(xx,yy)||Math.hypot(xx,yy)>4.1||Math.abs(xx)>3.65||yy>-.48||yy< -3.25||deckClass(type,family,xx,yy)!==cl)continue;const q=sample(xx,yy);if(valid(q,cl)){donor=q;dx=oX;dy=oY;break}}
   const blend=Math.max(0,Math.min(1,(radius-dist)/.12));for(let ch=0;ch<3;ch++){const grain=donor<0?0:Math.max(-2.3,Math.min(2.3,source[donor+ch]-field(cl,ch,x+dx,y+dy))),tone=field(cl,ch,x,y)+grain;p[i+ch]=Math.round(source[i+ch]*(1-blend)+tone*blend)}
  }
 }
}
