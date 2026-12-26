let HOME_BRIEF_KEY='';
function updateHomeBrief(){
 if(!home)return;
 const b=profile.battle,key=[profile.completed.join(','),profile.bestWave,profile.tech.length,profile.equipped.tank,b?.seed,b?.wave,b?.time,profile.command.nation,ART.ready].join(':');if(key===HOME_BRIEF_KEY)return;HOME_BRIEF_KEY=key;
 $('homeScreen').classList.toggle('has-save',!!b);
 $('homeCampaignProgress').textContent=profile.completed.length+' / '+MISSIONS.length;
 $('homeRecord').textContent=String(profile.bestWave).padStart(2,'0');$('homeResearchCount').textContent=profile.tech.length+' / '+TECH.length;
 if(ART.ready){const portrait=vehiclePortrait(profile.equipped.tank);if(portrait)$('homePortrait').style.backgroundImage='url('+portrait+')'}
 $('homeVehicleName').textContent=VEHICLES[profile.equipped.tank]?.name||'M1 Abrams';
 $('homeResumeDetail').textContent=b?(b.mode==='survival'?'SURVIVAL / LEVEL '+b.wave:'CAMPAIGN / '+MISSIONS[b.mission].name.toUpperCase())+' · '+fmt(b.time):'NO OPERATION IN PROGRESS';
 $('homeResumeDetail').classList.toggle('hidden',!b);
}
