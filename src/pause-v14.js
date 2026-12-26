function showPauseScreen(){
 if(home||!battle||battle.result)return;paused=true;resumeBeforeModal=true;targeting=false;$('crosshair').style.display='none';$('strikeBtn').classList.remove('armed');const own=battle.nodes.filter(n=>n.owner===1).length,rivals=new Set(battle.nodes.filter(n=>n.owner>1).map(n=>n.owner)).size;
 openModal(`<section class="panel pause-panel pause-overlay-panel"><div class="pause-heading"><div><span class="eyebrow">TACTICAL HOLD</span><h2 id="modalTitle">Paused</h2></div><button class="close" data-act="close" aria-label="Resume operation">×</button></div><div class="pause-content"><p class="pause-subtitle">${TRAINING.active?'Field school / First command':battle.mode==='survival'?'Endless frontier / Level '+battle.wave:MISSIONS[battle.mission].name}</p><div class="pause-readout"><div><b>${String(Math.floor(battle.time/60)).padStart(2,'0')}:${String(Math.floor(battle.time%60)).padStart(2,'0')}</b><span>ELAPSED</span></div><div><b>${own} / ${battle.nodes.length}</b><span>BASES CONTROLLED</span></div><div><b>${Math.floor(battle.supply)}</b><span>FIELD SUPPLY</span></div><div><b>${rivals}</b><span>RIVAL COMMANDS</span></div></div><div class="pause-main"><button id="resumeOperation" class="primary">Resume operation <span>SPACE / ESC</span></button><div><button class="secondary" data-act="settings">Settings</button><button class="secondary" data-act="manual">Field manual</button>${TRAINING.active?'':'<button class="secondary" data-act="research">Research</button><button class="secondary" data-act="arsenal">Arsenal</button>'}</div></div><div class="pause-shortcuts"><span><kbd>Q</kbd> Dispatch fraction</span><span><kbd>R</kbd> Focus selection</span><span><kbd>0</kbd> Fit battlefield</span><span><kbd>F</kbd> Full screen</span></div><div class="pause-restart">${TRAINING.active?'':`<button id="pauseRestart" class="secondary">${battle.mode==='survival'?'Retire from survival':'Restart mission'}</button><span>${battle.mode==='survival'?'End this run and begin again at level 1.':'Return to this operation’s starting positions.'}</span>`}</div><div class="pause-bottom"><span>${TRAINING.active?'Training does not replace your campaign.':'Progress saved · your operation is ready to resume.'}</span><button id="pauseHome" class="secondary small">${TRAINING.active?'Exit exercise':'Save & return to menu'}</button></div></div></section>`);
 $('pauseFlag').classList.add('hidden');$('pauseBtn').textContent='▶';$('pauseBtn').setAttribute('aria-label','Resume operation');$('resumeOperation').onclick=resumeOperation;if(!TRAINING.active)$('pauseRestart').onclick=showOperationRestart;$('pauseHome').onclick=()=>{if(TRAINING.active)exitTutorial();else goHome()};save();updateHUD();
}
function resumeOperation(){syncDedicatedScreen(false);if(!battle||home||battle.result)return;modalOpen=false;paused=false;resumeBeforeModal=false;cleanupDialogObserversSafe();$('modal').classList.add('hidden');$('pauseFlag').classList.add('hidden');$('pauseBtn').textContent='Ⅱ';$('pauseBtn').setAttribute('aria-label','Pause operation');lastFrame=performance.now();canvas.focus({preventScroll:true});updateHUD()}
function cleanupDialogObserversSafe(){cleanupDialogObservers();resetIntent=null;ART.dialogToken=(ART.dialogToken||0)+1}
function togglePause(){if(home||battle?.result)return;if(modalOpen){if($('modal').innerHTML.includes('pause-panel'))resumeOperation();return}if(paused)resumeOperation();else showPauseScreen()}

                                                                                
                                                            
let operationRestartIntent=null;
function showOperationRestart(){
 if(home||!battle||battle.result||TRAINING.active)return;
 const survival=battle.mode==='survival';
 openModal(`<section class="panel pause-panel pause-overlay-panel operation-confirm-panel">${panelHead(survival?'END SURVIVAL RUN':'RESTART OPERATION',survival?'Retire from the frontier?':'Start this mission over?')}<p>${survival?'Your current streak will end. Your next survival run starts at level 1. Your best record, research, equipment and rewards already earned are kept.':'This battlefield will return to its original starting positions. Orders, captures and field supply from this attempt will be reset. Your research, credits, equipment and campaign records are kept.'}</p><div class="row"><button id="keepOperation" class="primary">Back to pause menu</button><button id="confirmOperationRestart" class="danger">${survival?'Retire and return to command':'Restart mission'}</button></div></section>`);
 operationRestartIntent={battle,token:ART.dialogToken};$('keepOperation').onclick=showPauseScreen;$('confirmOperationRestart').onclick=restartOrRetireOperation;
}
function restartOrRetireOperation(){
 const intent=operationRestartIntent,old=battle;if(!intent||intent.battle!==old||intent.token!==ART.dialogToken||home||!modalOpen||!paused||!old||old.result||TRAINING.active)return false;
 operationRestartIntent=null;
 if(old.mode==='campaign'){
  const fresh=makeBattle('campaign',old.mission,{nation:old.nation,commandNations:old.commandNations,difficulty:old.difficulty});
  battle=null;profile.saves.campaign=fresh;profile.lastMode='campaign';selected=[];hover=null;targeting=false;focusBase=-1;selectionBox=null;effects=[];trails=[];ARRIVAL_VISUALS.length=0;WRECK_VISUALS.length=0;resumeBeforeModal=false;save();loadBattle(fresh);
 }else{
  old.result='retired';old.settled=true;battle=null;clearOperation('survival');selected=[];hover=null;targeting=false;focusBase=-1;selectionBox=null;effects=[];trails=[];ARRIVAL_VISUALS.length=0;WRECK_VISUALS.length=0;resumeBeforeModal=false;resetCamera();save();goHome();toast('Survival run retired. The next run starts at level 1.');
 }
 return true;
}
