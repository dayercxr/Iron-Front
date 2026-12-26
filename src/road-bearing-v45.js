                                                                           
                                                                                 
                                                                               
                                                                             
function roadBearingField(path){
 const cache=roadBearingField.cache||(roadBearingField.cache=new WeakMap());let field=cache.get(path);if(field)return field;
 const m=metricsFor(path),x=[],y=[];let last=null;
 const add=(d,a)=>{if(!Number.isFinite(a))a=last??0;const angle=last===null?a:last+Math.atan2(Math.sin(a-last),Math.cos(a-last));if(x.length&&d<=x.at(-1)+1e-9){y[y.length-1]=angle;last=angle;return}x.push(d);y.push(angle);last=angle};
 const endpoint=d=>{const a=pathPoint(path,d-10,m),b=pathPoint(path,d+10,m);return Math.hypot(b.x-a.x,b.y-a.y)>.001?Math.atan2(b.y-a.y,b.x-a.x):m.angles[0]||0};
 add(0,endpoint(0));
 for(let i=0;i<m.angles.length;i++){const from=m.cumulative[i],to=m.cumulative[i+1],length=to-from;if(length<1e-8)continue;const inset=Math.min(24,length*.5);add(from+inset,m.angles[i]);if(length>48+1e-8)add(to-inset,m.angles[i])}
 if(m.total>0)add(m.total,endpoint(m.total));const slopes=new Float64Array(x.length);
 for(let i=1;i<x.length-1;i++){const a=x[i]-x[i-1],b=x[i+1]-x[i],u=(y[i]-y[i-1])/a,v=(y[i+1]-y[i])/b;if(u*v>0){const w1=2*b+a,w2=b+2*a;slopes[i]=(w1+w2)/(w1/u+w2/v)}}
 field={x:Float64Array.from(x),y:Float64Array.from(y),slopes,total:m.total};cache.set(path,field);return field;
}
function smoothRoadBearing(path,d,fallback=0){
 const f=roadBearingField(path),n=f.x.length;if(n<2)return f.y[0]??fallback;d=clamp(d,0,f.total);let lo=1,hi=n-1;while(lo<hi){const mid=(lo+hi)>>1;if(f.x[mid]<d)lo=mid+1;else hi=mid}const i=lo-1,h=f.x[lo]-f.x[i],t=h?(d-f.x[i])/h:0,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*f.y[i]+(t3-2*t2+t)*h*f.slopes[i]+(-2*t3+3*t2)*f.y[lo]+(t3-t2)*h*f.slopes[lo];
}
function convoyPathHeading(g,arc,fallback=0){
 if(g.kind==='tank')return smoothRoadBearing(g.path,arc,fallback);
 const m=metricsFor(g.path),a=pathPoint(g.path,arc-10,m),b=pathPoint(g.path,arc+10,m);return Math.hypot(b.x-a.x,b.y-a.y)>.001?Math.atan2(b.y-a.y,b.x-a.x):fallback;
}
function convoyHullBearing(g){
 const physical=g.hullAngle,look=clamp(9+(g.currentSpeed||0)*.13,9,22),target=smoothRoadBearing(g.path,g.p*g.length+look*.25,physical),difference=Math.atan2(Math.sin(target-physical),Math.cos(target-physical)),q=clamp((Math.abs(difference)-Math.PI/360)/(Math.PI/180),0,1),blend=1-q*q*q*(10+q*(-15+6*q));
                                                                           
                                                                                
 return physical+difference*blend;
}
