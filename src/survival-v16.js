                                                                               
                                                                
function theaterPresence(b=battle){
 const owners=new Set();for(const n of b.nodes)if(n.owner>0&&n.type!=='entry')owners.add(n.owner);
 for(const g of b.groups)if(g.n>0)owners.add(g.owner);
 for(const m of b.missiles||[])if(m.hp>0&&m.t<m.duration)owners.add(m.owner);
 for(const s of b.shots||[])if(s.t>=0&&s.t<s.duration)owners.add(s.owner);
 return owners;
}
function survivalOutlook(b=battle){const wave=b.wave+1,seed=(Number.isInteger(b.runSeed)?b.runSeed:b.seed)+wave*7919,rule=survivalMapRule(seed,wave);return{wave,seed,...rule,pressure:survivalPressure(wave,rule.bases)}}
function resolveTheaterOutcome(dt){
 const b=battle;if(!b||b.result||b.settled)return;const presence=theaterPresence(b),hostile=[...presence].some(owner=>owner>1);
 if(!presence.has(1)){endBattle(false);return}
 if(b.mode==='campaign'){if(!hostile)endBattle(true);return}
 if(!hostile&&!b.waveCleared){
  b.waveCleared=true;b.clearedWaves++;b.nextWave=12;const payout=completionReward(90+b.wave*22,b.wave%2===0?3:2,b),reward=payout.credits,intel=payout.intel;
  profile.credits+=reward;profile.intel+=intel;profile.bestWave=Math.max(profile.bestWave,b.wave);save();updateWallet();tone('victory');showSurvivalDebrief(reward,intel);return;
 }
 b.nextWave=Math.max(0,b.nextWave-dt);if(b.nextWave<=0)spawnWave();
}
function showSurvivalDebrief(reward=0,intel=0){
 if(!battle||battle.mode!=='survival'||!battle.waveCleared||battle.result)return;
 const b=battle,next=survivalOutlook(b);openModal(`<section class="panel survival-debrief" data-survival-debrief="true"><div class="eyebrow">ENDLESS SURVIVAL / THEATER SECURED</div><h2 id="modalTitle">Frontier ${String(b.wave).padStart(2,'0')} cleared.</h2><p>Every rival force has been eliminated. Your army holds the field.</p><div class="survival-payout"><span><b>+${reward}</b> CREDITS</span><span><b>+${intel}</b> INTELLIGENCE</span></div><div class="next-theater"><div><small>NEXT THEATER / LEVEL ${next.wave}</small><h3>${next.biome.toUpperCase()} FRONTIER</h3><p>${next.bases} bases · ${next.rivals} rival ${next.rivals===1?'army':'armies'} · ${next.types.map(t=>TYPES[t].name).join(' / ')}</p></div><div class="pressure-readout"><b>+${Math.round((next.pressure.production-1)*100)}%</b><small>RIVAL PRODUCTION<br>VERSUS LEVEL 1</small></div></div><p class="debrief-note">Research and equipment carry forward. Each frontier receives a fresh field supply allocation. The recovery clock pauses while an interface is open.</p><div class="row"><button class="primary" data-act="survivaladvance">Advance to level ${next.wave}</button><button class="secondary" data-act="research">Research</button><button class="secondary" data-act="arsenal">Arsenal</button><button class="secondary" data-act="survivalrecover">Return to field</button></div></section>`);
}
function resumeSurvivalRecovery(){if(!battle?.waveCleared||battle.result)return;cleanupDialogObservers();modalOpen=false;paused=false;$('modal').classList.add('hidden');$('pauseFlag').classList.add('hidden');$('pauseBtn').textContent='Ⅱ';save();updateHUD();canvas.focus({preventScroll:true})}
