let campaignPage=0;
                                                                               
function updateHomeBrief(){
 if(!home)return;const b=profile.battle;$('homeScreen').classList.toggle('has-save',!!b);$('homeResumeDetail').textContent=b?(b.mode==='survival'?'Survival · '+b.wave:MISSIONS[b.mission].name):'';$('homeResumeDetail').classList.toggle('hidden',!b);$('armyCommandBtn').textContent=(NATIONS[profile.command.nation]?.short||'USA')+' Command';
}
function showOperations(page=null){
 const active=savedOperation('campaign');if(!Number.isInteger(page))page=Math.floor((active?.mission??Math.min(49,profile.completed.length))/10);campaignPage=clamp(page,0,4);
 const first=campaignPage*10;
 setMainTab('operations');openModal(`<section class="panel campaign-screen"><div class="campaign-heading"><div><span class="eyebrow">IRON FRONT</span><h2 id="modalTitle">Campaign</h2></div><label>Difficulty <select id="difficultySelect" aria-label="Difficulty">${Object.keys(DIFF).map(k=>`<option value="${k}" ${k===profile.settings.difficulty?'selected':''}>${k[0].toUpperCase()+k.slice(1)}</option>`).join('')}</select></label><button class="close" data-act="close" aria-label="Back to main menu">×</button></div><nav class="campaign-chapters" aria-label="Campaign operations">${Array.from({length:5},(_,i)=>`<button class="secondary small ${i===campaignPage?'active':''}" data-campaign-page="${i}" aria-current="${i===campaignPage?'page':'false'}">${String(i*10+1).padStart(2,'0')}–${(i+1)*10}</button>`).join('')}</nav><div class="campaign-missions">${MISSIONS.slice(first,first+10).map((m,j)=>{const i=first+j,done=profile.completed.includes(i),resumable=active?.mission===i,locked=!resumable&&i>0&&!profile.completed.includes(i-1);return`<button class="campaign-mission ${resumable?'in-progress':''} ${done?'complete':''} ${locked?'locked':'available'}" data-act="brief" data-id="${i}" ${locked?'disabled':''}><span class="campaign-number">${String(i+1).padStart(2,'0')}</span><span class="campaign-name">${m.name}</span><span class="campaign-state">${resumable?'Resume':done?'✓':locked?'Locked':'→'}</span></button>`}).join('')}</div><footer class="campaign-footer"><span>${profile.completed.length} / ${MISSIONS.length} completed</span><button class="secondary small" data-act="close">Back</button></footer></section>`);
}
function setupCampaignV31(){
 $('modal').addEventListener('click',e=>{const b=e.target.closest?.('[data-campaign-page]');if(b&&!b.disabled)showOperations(Number(b.dataset.campaignPage))});
}
function showBrief(mode,mission=0){
 if(!profile.battle){loadBattle(makeBattle(mode,mission));return}
 const title=mode==='survival'?'New survival run':MISSIONS[mission].name;openModal(`<section class="panel deployment-confirm"><h2 id="modalTitle">${title}</h2><p>This will replace your current battle.</p><div class="row"><button class="secondary" data-act="${mode==='campaign'?'operations':'close'}">Cancel</button><button class="primary" data-act="start" data-mode="${mode}" data-id="${mission}">Start</button></div></section>`);
}
function commandSafeArea(width=canvas.getBoundingClientRect().width){return COMMAND_UI.bottom||(width<800?132:108)}
function measureCommandDock(){const rect=$('commandBar').getBoundingClientRect?.();if(rect?.height>0&&!home){COMMAND_UI.bottom=Math.ceil(rect.height+22);document.documentElement.style?.setProperty?.('--dock-space',COMMAND_UI.bottom+'px')}}
function refreshSelectionPortrait(n){}
function setupInterfaceV21(){
 $('mapToggleBtn').onclick=()=>{const el=$('tacticalOverview');el.classList.toggle('expanded');$('mapToggleBtn').setAttribute('aria-expanded',String(el.classList.contains('expanded')))};
 const summary=$('factionPanel')?.querySelector('summary');if(summary)summary.textContent='Factions';$('homeBtn').innerHTML='<span aria-hidden="true">‹</span>';
 $('app').classList.add('interface-v21');
}

function refreshCommandInterface(){
 refreshCommandInterfaceLegacy();if(!battle||home)return;const n=battle.nodes[selected[0]];$('dispatchKind').textContent=n?.type==='missile'?'Salvo':'Send';if(n){$('selectionFort').textContent=TYPES[n.type].short+(n.level?' · '+fortLabel(n.level):'');const cap=selected.reduce((s,id)=>s+capacity(battle.nodes[id]),0);$('selectedCapacity').textContent='/ '+cap}
 for(const id of ['upgradeCost','strikeCost','reinforceCost','gunStatus','missileStatus']){const el=$(id);el.textContent=el.textContent.replace(/ SUPPLY/g,'').replace(/ SEC/g,'s').replace(/NO BATTERY|SELECT BASE/g,'—').replace('INSTALL SYSTEM','Install')}
}
