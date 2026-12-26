                                                                                      
const TRAINING={active:false,phase:0,original:null,returnHome:true,token:0,complete:false};
const TRAINING_LESSONS=[
 ['Select your command post','Click the highlighted tank base. Its garrison belongs to you; opposing garrison counts stay hidden until an assault arrives.',0],
 ['Take the crossroads','Choose 100% in Dispatch strength, then click CROSSROADS. Tanks follow the road and stop at the next base. Watch the convoy secure it.',1],
 ['Build a strongpoint','Select CROSSROADS and click Fortify. Fortification increases capacity, generation and protection against assaults and missile strikes.',1],
 ['Control the air','Select FLIGHT COMMAND, choose 100%, then click LANDING ZONE. Aircraft can fly directly. Tank and air garrisons keep their own unit types.',5],
 ['Secure the missile silo','Training resupply has brought CROSSROADS to 20 tanks. Send 100% to SILO. Each defending missile requires 12 capture strength; survivors return home.',3],
 ['Launch a precision salvo','Select SILO, choose 100%, then click REDOUBT. Missile stockpiles regenerate slowly. Fortifications and interception systems resist strikes.',3],
 ['Finish the exercise','Select CROSSROADS and send your tanks to REDOUBT. Successful survivors park and join the new garrison. Every faction earns 1 field supply per enemy unit destroyed in transit or missile intercepted. Failed base assaults and garrison losses grant no combat supply.',4],
 ['Command qualified','You captured the theater. Research unlocks new platforms, modules and fortifications; Arsenal lets you equip models with different tactical roles. Harder difficulties pay greater completion rewards. Your real operation and resources are preserved.',null]
];
async function startTutorial(){
 if(TRAINING.active)return;TRAINING.original=battle;TRAINING.returnHome=home;TRAINING.profileBattle=profile.battle;TRAINING.lastMode=profile.lastMode;TRAINING.phase=0;TRAINING.complete=false;TRAINING.active=true;const token=++TRAINING.token;
 const b=makeBattle('campaign',0);b.training=true;b.nodes=[
  [280,330,1,'armor',14,'COMMAND POST'],[670,330,0,'armor',3,'CROSSROADS'],[1120,300,0,'air',2,'LANDING ZONE'],[1010,700,0,'missile',1,'SILO'],[1510,650,2,'armor',5,'REDOUBT'],[330,740,1,'air',8,'FLIGHT COMMAND']
 ].map(([x,y,owner,type,units,name],id)=>({id,x,y,owner,type,units,name,level:0,appearance:id%3,gun:null,gunLevel:0,gunCooldown:0,disabledUntil:0,captured:false}));
 b.world={w:1800,h:1050};b.biome='green';b.groups=[];b.shots=[];b.missiles=[];b.interceptors=[];b.supply=100;b.roadGraph={edges:[[0,1],[1,3],[1,4],[0,5],[1,2]].map(([a,z])=>({a,b:z,path:[{x:b.nodes[a].x,y:b.nodes[a].y},{x:b.nodes[z].x,y:b.nodes[z].y}],length:dist(b.nodes[a],b.nodes[z])}))};
 assignCommandNations(b);for(const owner of b.factions.filter(i=>i>1)){const state=b.states[owner]||(b.states[owner]={});state.aiClock=1e9}
 try{await ensureBattleArt(b);if(!TRAINING.active||token!==TRAINING.token)return;activateBattle(b);$('missionCode').textContent='FIELD SCHOOL / GUIDED EXERCISE';$('missionTitle').textContent='First command';$('missionObjective').textContent='FOLLOW THE FIELD INSTRUCTOR';setFraction(1);renderTutorial()}catch(e){exitTutorial();toast('The exercise could not load. Please try again.')}
}
function renderTutorial(){if(!TRAINING.active)return;const [title,text]=TRAINING_LESSONS[TRAINING.phase];$('trainingGuide').innerHTML=`<div class="tutorial-kicker">FIELD INSTRUCTOR <span>${Math.min(7,TRAINING.phase+1)} / 7</span></div><div class="tutorial-progress">${TRAINING_LESSONS.slice(0,7).map((_,i)=>`<i class="${i<=TRAINING.phase?'done':''}"></i>`).join('')}</div><h2>${title}</h2><p>${text}</p><div class="tutorial-actions"><button id="tutorialExit" class="secondary small">${TRAINING.phase===7?'Return to command':'Exit exercise'}</button>${TRAINING.phase===7?'<strong>EXERCISE COMPLETE</strong>':'<span>Complete the action to continue</span>'}</div>`;$('trainingGuide').classList.remove('hidden');$('tutorialExit').onclick=exitTutorial;updateTutorialTarget()}
function tickTutorial(){
 if(!TRAINING.active||TRAINING.phase>=7||home||modalOpen)return;const b=battle,p=TRAINING.phase,done=p===0?selected.includes(0):p===1?b.nodes[1].owner===1:p===2?b.nodes[1].level>0:p===3?b.nodes[2].owner===1:p===4?b.nodes[3].owner===1:p===5?b.nodes[4].units<3&&!b.missiles.length:b.nodes[4].owner===1;
 if(!done)return;TRAINING.phase++;if(TRAINING.phase===4){b.nodes[1].units=20;b.supply=120}if(TRAINING.phase===5){b.nodes[3].units=2;selected=[3]}if(TRAINING.phase===6)b.nodes[1].units=Math.max(14,b.nodes[1].units);if(TRAINING.phase===7){TRAINING.complete=true;profile.tutorialCompleted=true;save()}renderTutorial();tone('order');
}
function updateTutorialTarget(){const ring=$('tutorialTarget');if(!TRAINING.active||home||modalOpen||paused){ring.classList.add('hidden');return}const id=TRAINING_LESSONS[TRAINING.phase][2],n=battle.nodes[id];if(id===null||!n){ring.classList.add('hidden');return}const r=canvas.getBoundingClientRect();$('trainingGuide').style.left=n.x<battle.world.w*.5?'auto':'24px';$('trainingGuide').style.right=n.x<battle.world.w*.5?'24px':'auto';ring.classList.remove('hidden');ring.style.left=(r.left+n.x*transform.s+transform.x)+'px';ring.style.top=(r.top+n.y*transform.s+transform.y)+'px';ring.style.width=ring.style.height=(174*transform.s)+'px'}
function exitTutorial(){
 if(!TRAINING.active)return;TRAINING.active=false;TRAINING.token++;$('trainingGuide').classList.add('hidden');$('tutorialTarget').classList.add('hidden');const original=TRAINING.original,wasHome=TRAINING.returnHome;profile.lastMode=TRAINING.lastMode;battle=original;TRAINING.original=null;
 if(original&&!original.result&&!wasHome){activateBattle(original);togglePause()}else goHome();save();
}
function setupTutorial(){
 $('tutorialBtn').onclick=startTutorial;
 $('modal').addEventListener('click',e=>{const b=e.target.closest?.('[data-act]');if(!b||b.disabled)return;if(b.dataset.act==='tutorial')startTutorial();if(b.dataset.act==='pausemenu')showPauseScreen()});
}

function discardTutorial(){if(!TRAINING.active)return;TRAINING.active=false;TRAINING.token++;TRAINING.original=null;TRAINING.profileBattle=null;$('trainingGuide').classList.add('hidden');$('tutorialTarget').classList.add('hidden')}
