                                                                       
const PAUSE_BACKDROP={key:'',time:0};
function pauseBackgroundShouldSkip(time){
 if(!modalOpen||!$('modal').classList.contains('pause-overlay')){PAUSE_BACKDROP.key='';return false}
 const r=canvas.getBoundingClientRect(),key=[r.width,r.height,window.devicePixelRatio,profile.settings.quality,camera.zoom,camera.panX,camera.panY,MATERIALS.builds,ART.textureBytes,ART.dialogToken].join(':');
 if(!PAUSE_BACKDROP.key)PAUSE_BACKDROP.time=time;if(PAUSE_BACKDROP.key===key)return true;PAUSE_BACKDROP.key=key;return false;
}
                                                                                  
const HOME_TANK_PREVIEWS=new Map();
function homeTankPortrait(id){
 const source=vehiclePortrait(id);if(!source)return Promise.resolve('');
 const hit=HOME_TANK_PREVIEWS.get(id);if(hit?.source===source){HOME_TANK_PREVIEWS.delete(id);HOME_TANK_PREVIEWS.set(id,hit);return hit.promise}
 const entry={source,promise:null,bounds:null};
 entry.promise=(async()=>{
  const im=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('Could not frame '+id));image.src=source});
  const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,off=document.createElement('canvas');off.width=w;off.height=h;
  const c=off.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);const pixels=c.getImageData(0,0,w,h).data;let left=w,top=h,right=0,bottom=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1)}
  if(right<=left||bottom<=top){off.width=off.height=1;return source}
  left=Math.max(0,left-4);top=Math.max(0,top-4);right=Math.min(w,right+4);bottom=Math.min(h,bottom+4);const width=right-left,height=bottom-top;
  entry.bounds={left,top,width,height,sourceWidth:w,sourceHeight:h};off.width=width;off.height=height;const crop=off.getContext('2d');crop.imageSmoothingEnabled=false;crop.drawImage(im,left,top,width,height,0,0,width,height);
  const url=off.toDataURL('image/png');off.width=off.height=1;return url;
 })().catch(error=>{if(HOME_TANK_PREVIEWS.get(id)===entry)HOME_TANK_PREVIEWS.delete(id);throw error});
 HOME_TANK_PREVIEWS.set(id,entry);while(HOME_TANK_PREVIEWS.size>3)HOME_TANK_PREVIEWS.delete(HOME_TANK_PREVIEWS.keys().next().value);return entry.promise;
}
