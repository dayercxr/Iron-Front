                                                                  
function missileStats(owner,b=battle,p=profile,modelId=null){const h=id=>teamHas(owner,id,b,p),v=MISSILE_MODELS[modelId||defaultMissile(owner,b,p)]||MISSILE_MODELS.trident;return applyMissileModules({model:v.id,damage:(7.2+(h('warhead1')?.55:0)+(h('warhead2')?.70:0)+(h('terminal')?.45:0))*v.damage,capacity:3+(h('magazines')?1:0)+(h('hardensilos')?1:0),production:(1/(MISSILE_CYCLES[v.id]||50))*(h('fabrication')?1.15:1),flightSpeed:.60*v.speed*(h('booster1')?1.10:1)*(h('booster2')?1.12:1)*(h('terminal')?1.05:1),radius:(62+(h('blastcontrol')?8:0))*v.radius,hp:v.hp+(h('evasivebus')?.20:0),penetration:v.penetration},owner,b,p)}
function updateMissiles(dt){
 for(let remaining=dt;remaining>0;){const step=Math.min(.04,remaining);remaining-=step;for(const m of battle.missiles){if(!Number.isFinite(m.hp))m.hp=1;if(m.t<0&&m.t+step>=0)playSound('missile',m.x,m.y,.7);m.t+=step}updateCountermeasures(step);updateInterceptors(step);
  for(const m of battle.missiles){if(m.hp<=0||m.t+1e-9<m.duration)continue;
   for(const g of battle.groups){if(g.owner===m.owner||g.n<=0)continue;const p=convoyPose(g,0)||onPath(g,g.p),d=Math.hypot(p.x-m.tx,p.y-m.ty);if(d<=m.radius)damageGroup(g,m.damage*(.4+.6*(1-d/m.radius)),m.owner)}
   for(const n of battle.nodes){if(n.owner===m.owner||n.type==='entry')continue;const d=Math.hypot(n.x-m.tx,n.y-m.ty);if(d>m.radius)continue;const damage=n.type==='missile'?1:m.damage*(.4+.6*(1-d/m.radius))/missileProtection(n,m.penetration||0),lost=Math.min(n.units,damage);n.units=Math.max(0,n.units-lost);n.disabledUntil=Math.max(n.disabledUntil||0,battle.time+4);revealGarrison(m.owner,n);if(m.owner===1)battle.kills+=lost}
   scarAt(m.tx,m.ty,'crater',29);addEffect(m.tx,m.ty,'missileHit',m.owner);strikeShake=4;
  }battle.missiles=battle.missiles.filter(m=>m.hp>0&&m.t+1e-9<m.duration);
 }
}
{
 MISSILE.burstInterval=.14/.60;
 const patch=(id,x)=>Object.assign(TECH.find(t=>t.id===id),x);
 patch('warhead1',{desc:'+0.55 basic missile damage: 7.2 → 7.75 before model modifiers.'});patch('warhead2',{desc:'+0.70 basic missile damage. Applies to troop damage; silo hits always remove one missile.'});patch('terminal',{desc:'+0.45 basic missile damage and +5% flight speed. Silo hits always remove one missile.'});
 patch('fabrication',{desc:'+15% missile production. The standard unfortified ATACMS cycle becomes 43.5 seconds.'});patch('booster1',{desc:'+10% missile flight speed.'});patch('booster2',{desc:'A further +12% missile flight speed.'});patch('blastcontrol',{desc:'+8 basic missile blast radius: 62 → 70 before model modifiers.'});patch('evasivebus',{desc:'+0.20 interception resilience for newly launched missiles.'});
 for(const row of RESEARCH_MODULES_V21){if(row[0]==='qualityAssembly'){row[6]=1.08;const m=MODULE_INDEX.get('missile:production').find(m=>m.id===row[0]);m.value=1.08;patch(row[0],{desc:'+8% missile production; stacks with the assembly line.'})}if(row[0]==='precisionFuzing'){row[6]=1.04;MODULE_INDEX.get('missile:damage').find(m=>m.id===row[0]).value=1.04;patch(row[0],{desc:'+4% missile damage to troops and ordinary bases. Silo hits remain one missile.'})}}
}
