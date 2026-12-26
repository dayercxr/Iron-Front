                                                                              
                                                                            
                                                                            
const UNIT_SAMPLING={builds:0,hits:0,layouts:new WeakMap()};
function unitFrameSample(key,index,im,m,f,owner,revision,sx,sy,sw,sh,sourceCell,pixels,aligned=false){
 const factor=Math.max(1,2**Math.floor(Math.log2(Math.max(1,sourceCell/Math.max(1,pixels*2))))),tinted=m.teamTint&&(owner!==1||armyTint(1)!=='#91c9f5')||owner>2;
 if(factor===1&&!tinted)return null;
 const name=tinted?'tints':'mips',code=[key,index,revision,tinted?owner:0,tinted?armyTint(owner):'',factor,...(aligned?['cell-grid']:[])].join(':'),cache=ART[name];let image=cache?.get(code);
 if(image){cache.delete(code);cache.set(code,image);UNIT_SAMPLING.hits++;return image}
 const rx=sourceCell/m.cell,ry=im.height/m.height,pad=3,left=aligned?Math.floor(f.ox*rx/factor)-pad:0,top=aligned?Math.floor(f.oy*ry/factor)-pad:0,width=aligned?Math.ceil((f.ox+f.w)*rx/factor)+pad-left:Math.max(1,Math.ceil(sw/factor)),height=aligned?Math.ceil((f.oy+f.h)*ry/factor)+pad-top:Math.max(1,Math.ceil(sh/factor));image=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(width,height):document.createElement('canvas');image.width=width;image.height=height;const c=image.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const drawSource=()=>{if(aligned){c.save();c.setTransform(1/factor,0,0,1/factor,-left,-top);c.drawImage(im,sx,sy,sw,sh,f.ox*rx,f.oy*ry,sw,sh);c.restore()}else c.drawImage(im,sx,sy,sw,sh,0,0,image.width,image.height)};drawSource();

 if(tinted){c.globalCompositeOperation=owner===0?'saturation':'hue';c.fillStyle=owner===0?'#888888':armyTint(owner);c.fillRect(0,0,image.width,image.height);if(owner===1){const rgb=[1,3,5].map(i=>parseInt(armyTint(1).slice(i,i+2),16));if(Math.max(...rgb)-Math.min(...rgb)<18){c.globalCompositeOperation='saturation';c.fillStyle='#808080';c.fillRect(0,0,image.width,image.height);c.globalCompositeOperation=rgb[0]<110?'multiply':'screen';c.globalAlpha=rgb[0]<110?.35:.12;c.fillStyle=armyTint(1);c.fillRect(0,0,image.width,image.height)}}c.globalAlpha=1;c.globalCompositeOperation='destination-in';drawSource();c.globalCompositeOperation='source-over'}
 if(typeof image.transferToImageBitmap==='function'){try{const source=image;image=source.transferToImageBitmap();source.width=source.height=1}catch{}}
 if(aligned)UNIT_SAMPLING.layouts.set(image,{factor,left:left*factor/sourceCell,top:top*factor/(m.cell*ry),width:width*factor/sourceCell,height:height*factor/(m.cell*ry)});
 boundedSurfaceCache(name,code,image,16*1024*1024);UNIT_SAMPLING.builds++;return image;
}

                                                                           
                                                                          
function battleUnitRasterFactor(key,b){
 if(!key.startsWith('airframes-'))return 1;const meta=ART_META[key],index=Number(key.split('-')[1]),v=Object.values(VEHICLES).find(v=>v.kind==='heli'&&v.art===index),r=canvas.getBoundingClientRect(),fit=Math.min(r.width/b.world.w,Math.max(300,r.height-commandSafeArea(r.width))/b.world.h),dpr=clamp(window.devicePixelRatio||1,1,profile.settings.quality==='high'?2:profile.settings.quality==='balanced'?1.5:1);return rasterFactor(meta,130*(v?.size||1.2)*fit*dpr*3*1.06);
}

                                                                          
                                                                           
function orientedViewBounds(key,base,angle,w,pivotY,angles,lo,mix,density){
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;for(const index of mix===0?[lo]:mix===1?[lo+1]:[lo,lo+1]){const r=artCell(key,base+((index%angles)+angles)%angles),m=ART_META[r.key],f=m?.frames?.[r.index];if(!f){const e=w*.78+Math.abs(pivotY)*2;return{left:-Math.ceil(e*density+4),top:-Math.ceil(e*density+4),width:Math.ceil((e*2*density+8)/16)*16,height:Math.ceil((e*2*density+8)/16)*16}}const a=angle-index*Math.PI*2/angles,co=Math.cos(a),si=Math.sin(a),cx=-w/2+(f.ox+f.w/2)/m.cell*w,cy=-pivotY-w/2+(f.oy+f.h/2)/m.cell*w,hx=f.w/m.cell*w/2,hy=f.h/m.cell*w/2,x=co*cx-si/Math.sqrt(.75)*cy,y=pivotY+si*Math.sqrt(.75)*cx+co*cy,ex=Math.abs(co)*hx+Math.abs(si/Math.sqrt(.75))*hy,ey=Math.abs(si*Math.sqrt(.75))*hx+Math.abs(co)*hy;left=Math.min(left,x-ex);top=Math.min(top,y-ey);right=Math.max(right,x+ex);bottom=Math.max(bottom,y+ey)}left=Math.floor(left*density)-4;top=Math.floor(top*density)-4;return{left,top,width:Math.max(16,Math.ceil((Math.ceil(right*density)+4-left)/16)*16),height:Math.max(16,Math.ceil((Math.ceil(bottom*density)+4-top)/16)*16)};
}
