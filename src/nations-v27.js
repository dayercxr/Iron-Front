                                                                                  
NATIONS.vatican={name:'Vatican City',short:'VAT',doctrine:'Protective detail',desc:'+5% tank protection; mobile weapon reload takes 4% longer.',armor:1.05,reload:1.04};
function drawVaticanFlag(c,x,y,w,h){
                                                                             
 c.save();c.translate(x,y);c.scale(w/30,h/20);c.fillStyle='#f4d13f';c.fillRect(0,0,15,20);c.fillStyle='#ffffff';c.fillRect(15,0,15,20);c.translate(7.5,0);
                                                                          
 const key=(angle,metal)=>{c.save();c.translate(15,10);c.rotate(angle);c.lineJoin='round';c.lineCap='round';c.strokeStyle='#5d625e';c.lineWidth=.17;c.fillStyle=metal;c.beginPath();c.moveTo(-.23,3.12);c.lineTo(-.23,-2.7);c.lineTo(-.62,-2.7);c.lineTo(-.62,-3.85);c.lineTo(.83,-3.85);c.lineTo(.83,-3.45);c.lineTo(.38,-3.45);c.lineTo(.38,-3.09);c.lineTo(.83,-3.09);c.lineTo(.83,-2.7);c.lineTo(.23,-2.7);c.lineTo(.23,3.12);c.closePath();c.fill();c.stroke();c.beginPath();c.arc(0,4,.91,0,Math.PI*2);c.arc(0,4,.49,0,Math.PI*2,true);c.fill('evenodd');c.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/2;c.beginPath();c.arc(Math.cos(a)*.91,4+Math.sin(a)*.91,.19,0,Math.PI*2);c.fill();c.stroke()}c.restore()};
 key(-.72,'#c4cbca');key(.72,'#d8b14b');
 c.strokeStyle='#aa3e40';c.lineWidth=.17;c.beginPath();c.moveTo(12.5,13.1);c.bezierCurveTo(12.7,14.7,17.3,14.7,17.5,13.1);c.moveTo(15,14);c.lineTo(15,16.1);c.stroke();c.fillStyle='#aa3e40';c.beginPath();c.moveTo(15,15.6);c.lineTo(14.75,16.4);c.lineTo(15.25,16.4);c.closePath();c.fill();
 c.fillStyle='#eeeede';c.strokeStyle='#69706a';c.lineWidth=.14;c.beginPath();c.moveTo(13.7,8.8);c.bezierCurveTo(13.8,7.2,14.15,5.3,15,4.9);c.bezierCurveTo(15.85,5.3,16.2,7.2,16.3,8.8);c.quadraticCurveTo(15,9.4,13.7,8.8);c.fill();c.stroke();
 for(const[yy,rx]of[[6.1,.71],[7.2,.98],[8.35,1.22]]){c.fillStyle='#d8b14b';c.beginPath();c.ellipse(15,yy,rx,.20,0,0,Math.PI*2);c.fill();c.stroke();for(const dx of[-.5,0,.5]){c.fillStyle='#6c756d';c.fillRect(15+dx*rx-.05,yy-.04,.10,.08)}}
 c.strokeStyle='#69706a';c.lineWidth=.15;c.beginPath();c.moveTo(15,4.15);c.lineTo(15,5.1);c.moveTo(14.64,4.48);c.lineTo(15.36,4.48);c.stroke();
 c.strokeStyle='#c1a65b';c.lineWidth=.28;c.beginPath();c.moveTo(13.82,8.7);c.lineTo(13.1,10.25);c.moveTo(16.18,8.7);c.lineTo(16.9,10.25);c.stroke();c.restore();
}
