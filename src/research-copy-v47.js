                                                                               
function reconcileResearchCopy(){
 const patch=(id,desc)=>{const t=TECH.find(t=>t.id===id);if(t)t.desc=desc};
 for(const t of TECH){
  const v=VEHICLES[t.vehicle]||MISSILE_MODELS[t.missile];
  if(v)t.desc=`Unlock ${v.name}, ${v.role.toLowerCase()}. ${v.weapon?v.weapon+'. ':''}${v.tradeoff||v.desc} Select this platform in Arsenal for future deployments.`;
  const gun=Object.values(GUNS).find(v=>v.unlock===t.id);if(gun)t.desc=`Unlock ${gun.name}. ${gun.desc} Install with field supply at an allied base. Base guns engage moving enemy convoys; they do not bombard bases or intercept tactical missiles.`;
  const counter=Object.values(DEFENSE_MODELS).find(v=>v.unlock===t.id);if(counter)t.desc=`Unlock ${counter.name} (missile-defense tier ${counter.level}). ${counter.desc} Install separately from the base gun; higher installation tiers require the preceding tier.`;
 }
 const targets={tank:'tank convoys',heli:'aircraft convoys',drone:'jet-powered autonomous aircraft',base:'allied bases',economy:'field support',gun:'base guns',counter:'missile-defense mounts',missile:'newly launched missiles'};
 const labels={range:'weapon range',accel:'acceleration',armor:'protection',turn:'aiming speed',capacity:'unit capacity',fortCost:'fortification cost',reserves:'reinforcement units',supply:'passive supply income',reload:'reload time',blast:'blast-protection bonus',production:'production rate',damage:'damage',penetration:'blast-protection penetration',radius:'blast radius'};
 for(const [key,entries] of MODULE_INDEX){const [scope,stat]=key.split(':');for(const m of entries){if(!TECH.some(t=>t.id===m.id))continue;const percent=Math.round(Math.abs(m.value-1)*10000)/100,value=Math.round(m.value*10000)/10000;let text=m.op==='mul'?`${m.value<1?'Reduces':'Increases'} ${labels[stat]||stat} for ${targets[scope]||scope} by ${percent}%.`:`Adds ${stat==='penetration'?(Math.round(value*10000)/100)+' percentage points':value} to ${labels[stat]||stat} for ${targets[scope]||scope}.`;
  if(scope==='base'&&stat==='capacity')text='Adds '+value+' unit capacity at tank and aircraft bases with fortification I or higher. Tier-0 capacities stay 15 tanks / 10 aircraft.';
  if(scope==='base'&&stat==='blast')text='Adds '+value+' to the allied base blast-protection bonus, before missile penetration is applied.';
  if(scope==='economy'&&stat==='reserves')text='Adds '+value+' unit to the Reinforce order, limited by the receiving base capacity.';
  if(scope==='drone')text+=' This applies to jet-powered drones, not rotor-driven helicopters.';
  if(scope==='missile'&&stat==='production')text='Increases missile production rate by '+percent+'%. Stacks multiplicatively with fabrication; shorter cycles still depend on missile model and fortification.';
  if(scope==='missile'&&stat==='damage')text+=' Missile-base impacts still remove one stockpiled missile per hit.';
  patch(m.id,text);
 }}
 const copy={
  precision:'Raises air-support base damage from 3.5 to 5 before blast protection, and weapon suppression from 2.5 to 5 seconds.',
  signals:'Reduces air-support cooldown by 15% and adds 2 seconds of weapon suppression.',
  sentry:'Reduces gun installation, gun upgrade and missile-defense installation costs by 10%, rounded down.',
  emplacements:'Adds 0.02 to the garrison-defense factor per fortification tier. Does not change missile interception.',
  reactivedefense:'Increases garrison defense by 8%. Gun installation or upgrades restore at most one unit at tank or aircraft bases, without exceeding capacity.',
  reserves:'Adds up to 2 starting units per allied field base, subject to capacity. Raises the Reinforce order from 4 to 6 units before transport upgrades.',
  recovery:'The first player capture of each base grants 17 field supply instead of 12. Repeated captures do not repeat this award.',
  salvage:'Destroying an enemy convoy in transit grants 3 extra supply. This is separate from normal combat supply; base-assault losses do not grant this bonus.',
  logistics:'Increases allied tank and aircraft production rates by 10%. Does not speed missile production.',
  avionics:'Aircraft assaults bypass half of the target fortification-defense bonus. Cross-type and missile-site capture penalties still apply.',
  hardpoint:'Allows base guns to be upgraded to level III. Level II is available without this research; upgrades still cost field supply.',
  autonomousFortress:'Allows fortification V upgrades with field supply: increased storage, production and capture/blast protection, plus armored remote hardpoints. Fortification VI requires Networked citadels.',
  networkedCitadels:'Allows fortification VI upgrades with field supply: the highest fortification tier, with greater capacity, production and capture/blast protection, plus protected command and sensor structures.',
  fabrication:'Increases missile production rate by 15%. An unfortified standard ATACMS cycle falls from 50 to about 43.5 seconds before other research and national modifiers.',
  warhead1:'Adds 0.55 to the basic missile payload: 7.2 to 7.75 before model and research modifiers. Blast damage falls with distance; missile-site impacts remove one stockpiled missile.',
  warhead2:'Adds a further 0.70 to the basic missile payload before model and research modifiers. Missile-site impacts still remove one stockpiled missile.',
  terminal:'Adds 0.45 to the basic missile payload and increases flight speed by 5%. Does not speed production; missile-site impacts remove one stockpiled missile.',
  blastarmor:'Adds 0.15 to the base blast-protection bonus before missile penetration. Does not install an interception mount.',
  redundancy:'Increases missile-defense mount damage by 12% and adds 25 range after the radar range multiplier.',
  counterradar:'Increases missile-defense mount range by 10%; additive range upgrades apply afterward.'
 };
 for(const [id,text] of Object.entries(copy))patch(id,text);
 for(const t of TECH)if(typeof t.desc!=='string'||!t.desc.trim())throw Error('Missing research description: '+t.id);
}
reconcileResearchCopy();
