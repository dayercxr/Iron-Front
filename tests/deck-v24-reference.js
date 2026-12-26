                                                                               
                                                                              
                                                                              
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
 const type=match[1],family=Number(match[2]),k=cell/lod/17.5,sy=Math.sqrt(.75),ox=frame.ox/lod,oy=frame.oy/lod,centre=cell/lod/2,plane=.106,source=new Uint8ClampedArray(p),points=type==='missile'?[[-2.95,-1.99],[2.95,-1.99]]:[[-2.45,-1.69],[2.45,-1.69]],project=(x,y)=>[Math.round(centre+x*k-ox),Math.round(centre-y*k*sy-plane*k*.5-oy)],inside=(x,y)=>points.some(a=>Math.hypot(x-a[0],y-a[1])<.80);
 const offsets=[[0,-1.05],[0,1.05],[-1.05,0],[1.05,0],[-.85,-.85],[.85,-.85],[-.85,.85],[.85,.85],[0,-1.55],[-1.55,0],[1.55,0]],fallback=[[.9,-2.85],[family===1?.6:0,-1.55],[family===1?1.12:.52,-1.05],[0,-2.3]],sample=(x,y)=>{const[a,b]=project(x,y);return a>=0&&b>=0&&a<w&&b<h?(b*w+a)*4:-1},valid=(i,c)=>{if(i<0||source[i+3]<250)return false;const lo=Math.min(source[i],source[i+1],source[i+2]),hi=Math.max(source[i],source[i+1],source[i+2]),l=(source[i]+source[i+1]+source[i+2])/3;if((c===0||c===1)&&hi-lo>12)return false;if((c===0||c===1)&&i>=w*4&&i<(h-1)*w*4){for(const d of [-w,-1,1,w]){const k=i+d*4;if(Math.abs((source[k]+source[k+1]+source[k+2])/3-l)>14)return false}}return hi-lo<25&&(c===2?l>165:c===1?l>45&&l<130:c===3?l>45&&l<140:l>105&&l<180)};
 for(const[cx,cy]of points){const[a,b]=project(cx,cy),r=Math.ceil(k*.74);for(let py=Math.max(0,b-r);py<Math.min(h,b+r+1);py++)for(let px=Math.max(0,a-r);px<Math.min(w,a+r+1);px++){
  const i=(py*w+px)*4;if(source[i+3]<250)continue;const x=(px+ox-centre)/k,y=-(py+oy-centre+plane*k*.5)/(k*sy),dist=Math.hypot(x-cx,y-cy);if(dist>.71)continue;const c=deckClass(type,family,x,y);let donor=-1;
  for(const[dx,dy]of offsets){const xx=x+dx,yy=y+dy;if(Math.hypot(xx,yy)>4.05||Math.abs(xx)>3.15||yy>-.48||yy< -3.18||inside(xx,yy)||deckClass(type,family,xx,yy)!==c)continue;const q=sample(xx,yy);if(valid(q,c)){donor=q;break}}
  if(donor<0){const f=fallback[c];donor=sample(f[0],f[1]);if(donor<0)continue}
  const blend=Math.min(1,Math.max(0,(.71-dist)/.055));for(let ch=0;ch<3;ch++)p[i+ch]=Math.round(source[i+ch]*(1-blend)+source[donor+ch]*blend);
 }}
}
