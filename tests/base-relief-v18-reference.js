                                                                           
                                                                             
                                                                               
function enhanceBaseRelief(p,w,h,cell,lod,foreground=false){
 const stride=w+1,size=stride*(h+1),light=new Float64Array(size),coverage=new Float64Array(size);
 for(let y=0;y<h;y++){let sum=0,alpha=0;for(let x=0;x<w;x++){const i=(y*w+x)*4,a=p[i+3]/255;sum+=(p[i]*.2126+p[i+1]*.7152+p[i+2]*.0722)*a;alpha+=a;const j=(y+1)*stride+x+1;light[j]=light[j-stride]+sum;coverage[j]=coverage[j-stride]+alpha}}
 const fine=Math.max(1,Math.round(cell*.0022/lod)),broad=Math.max(2,Math.round(cell*.013/lod));
 const mean=(x,y,r,fallback)=>{const x0=Math.max(0,x-r),x1=Math.min(w,x+r+1),y0=Math.max(0,y-r),y1=Math.min(h,y+r+1),a=y0*stride+x0,b=y0*stride+x1,c=y1*stride+x0,d=y1*stride+x1,count=coverage[d]-coverage[b]-coverage[c]+coverage[a];return count>.01?(light[d]-light[b]-light[c]+light[a])/count:fallback};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!p[i+3])continue;const l=p[i]*.2126+p[i+1]*.7152+p[i+2]*.0722;
                                                                            
                                                                             
  const detail=(l-mean(x,y,fine,l))*.40+(l-mean(x,y,broad,l))*(foreground?.28:.20),tone=(l-105)*.13+2,delta=clamp(detail+tone,-19,22);
  for(let k=0;k<3;k++)p[i+k]=clamp(Math.round(p[i+k]+delta),0,255);
 }
}
