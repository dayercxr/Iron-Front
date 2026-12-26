                                                                       
                                                                                 
NATIONS.singapore={name:'Singapore',short:'SGP',doctrine:'Networked manoeuvre',desc:'+8 mobile weapon range; mobile capture strength reduced by 4%.',range:8,capture:.96};
Object.assign(VEHICLES,{
 leopard2sg:{id:'leopard2sg',kind:'tank',art:11,name:'Leopard 2SG',country:'Singapore',origin:'SGP',role:'Protected assault tank',unlock:'leopard2sg',weapon:'120 mm L44 cannon',damage:1.11,armor:1.192,speed:60,range:158,reload:1.85,burst:1,style:'shell',capture:1.055,size:1.01,turn:2.7,muzzle:34,blades:0,yaw:1.35,accel:29,sidegrade:true,tradeoff:'More protection than the 2A7; shorter reach, slower travel and lower sustained fire.',desc:'A substantial tracked hull, modular armor cheeks, L44 cannon and protected bustle. A resilient assault platform for contested approaches.'},
 hunter:{id:'hunter',kind:'tank',art:12,name:'Hunter AFV',country:'Singapore',origin:'SGP',role:'Tracked fire-support AFV',unlock:'hunter',weapon:'30 mm autocannon · three-round burst',damage:.62,armor:.90,speed:77,range:149,reload:.88,burst:3,style:'tracer',capture:.94,size:.94,turn:3.4,muzzle:22,blades:0,yaw:1.90,accel:39,sidegrade:true,tradeoff:'Quick movement and short three-round bursts; lighter protection and less capture strength than a battle tank.',desc:'A six-wheel tracked chassis with angular armor, a compact remote turret and panoramic optics. A mobile fire-support vehicle, rather than a main battle tank.'}
});
TECH.push(
 {id:'hunter',branch:0,title:'Hunter AFV program',desc:'Alternative platform: mobile autocannon fire support with light protection and reduced capture strength.',cr:280,int:4,pre:['m8'],vehicle:'hunter',sidegrade:true},
 {id:'leopard2sg',branch:0,title:'Leopard 2SG program',desc:'Alternative platform: protected assault, trading the 2A7’s mobility and reach for armor.',cr:340,int:5,pre:['leopard'],vehicle:'leopard2sg',sidegrade:true}
);
