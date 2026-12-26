                                                                             
                                                                               
                                                                         
                                                   
const BASE_INSTALLATION_LAYOUTS={
 hq:[{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90},{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90},{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90}],
 armor:[{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90},{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90},{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90}],
 relay:[{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90},{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90},{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90}],
 fort:[{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90},{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90},{left:[-2.40,-1.90],right:[2.40,-1.90],scale:.90}],
 air:[{left:[-3.70,-.90],right:[3.70,-.90],scale:.82,landing:[[0,-1.05,2.65]]},{left:[-3.70,-.90],right:[3.78,.50],scale:.82,landing:[[.60,-1.05,2.50]]},{left:[-3.50,-1.48],right:[3.50,-1.48],scale:.82,landing:[[-1.4,-.75,1.25],[1.4,-.75,1.25]]}],
 missile:[{left:[-2.95,-1.95],right:[2.95,-1.95],scale:.86},{left:[-2.95,-1.95],right:[2.95,-1.95],scale:.86},{left:[-2.95,-1.95],right:[2.95,-1.95],scale:.86}]
};
function baseInstallationLayout(n){return(BASE_INSTALLATION_LAYOUTS[n.type]||BASE_INSTALLATION_LAYOUTS.armor)[baseAppearance(n)]}
function baseMountScale(n){return baseInstallationLayout(n).scale}
function baseGunMuzzle(n,angle=n.gunAngle||0,offset=n.flashOffset||0){const p=gunPosition(n),scale=baseMountScale(n);return{x:p.x+(Math.cos(angle)*24-Math.sin(angle)*offset)*scale,y:p.y+(Math.sin(angle)*24+Math.cos(angle)*offset-6)*scale}}
