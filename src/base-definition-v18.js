                                                                           
                                                                             
                                                                               
function enhanceBaseRelief(p,w,h,cell,lod,foreground=false){
 smoothBaseMaterials(p,w,h);
 const stride=w+1,size=stride*(h+1),light=new Float64Array(size),coverage=new Float64Array(size);
 for(let y=0;y<h;y++){let sum=0,alpha=0;for(let x=0;x<w;x++){const i=(y*w+x)*4,a=p[i+3]/255;sum+=(p[i]*.2126+p[i+1]*.7152+p[i+2]*.0722)*a;alpha+=a;const j=(y+1)*stride+x+1;light[j]=light[j-stride]+sum;coverage[j]=coverage[j-stride]+alpha}}
 const fine=Math.max(1,Math.round(cell*.0022/lod)),broad=Math.max(2,Math.round(cell*.013/lod));
 const mean=(x,y,r,fallback)=>{const x0=Math.max(0,x-r),x1=Math.min(w,x+r+1),y0=Math.max(0,y-r),y1=Math.min(h,y+r+1),a=y0*stride+x0,b=y0*stride+x1,c=y1*stride+x0,d=y1*stride+x1,count=coverage[d]-coverage[b]-coverage[c]+coverage[a];return count>.01?(light[d]-light[b]-light[c]+light[a])/count:fallback};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!p[i+3])continue;const l=p[i]*.2126+p[i+1]*.7152+p[i+2]*.0722;
                                                                            
                                                                             
  const detail=(l-mean(x,y,fine,l))*.04+(l-mean(x,y,broad,l))*(foreground?.35:.30),tone=(l-105)*.13+2,delta=clamp(detail+tone,-19,22);
  for(let k=0;k<3;k++)p[i+k]=clamp(Math.round(p[i+k]+delta),0,255);
 }
}

                                                                          
                                                                              
                                                              
function smoothBaseMaterials(p,w,h){
 const source=new Uint8ClampedArray(p),offsets=[-w-1,-w,-w+1,-1,1,w-1,w,w+1];
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;if(source[i+3]<240)continue;const l=source[i]*.2126+source[i+1]*.7152+source[i+2]*.0722;let weight=4,r=source[i]*4,g=source[i+1]*4,b=source[i+2]*4,lo=l,hi=l;
  for(const d of offsets){const k=i+d*4;if(source[k+3]<240)continue;const v=source[k]*.2126+source[k+1]*.7152+source[k+2]*.0722;lo=Math.min(lo,v);hi=Math.max(hi,v);if(Math.abs(v-l)>12||Math.abs((source[k]-source[k+2])-(source[i]-source[i+2]))>10)continue;const q=Math.abs(d)===1||Math.abs(d)===w?1:.65;weight+=q;r+=source[k]*q;g+=source[k+1]*q;b+=source[k+2]*q}
  const mix=clamp((22-(hi-lo))/18,0,.46);if(!mix)continue;p[i]=Math.round(source[i]*(1-mix)+r/weight*mix);p[i+1]=Math.round(source[i+1]*(1-mix)+g/weight*mix);p[i+2]=Math.round(source[i+2]*(1-mix)+b/weight*mix);
 }
}
