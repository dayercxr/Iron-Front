from pathlib import Path
import re,json,base64
R=Path(__file__).resolve().parent;SRC=R/'src'
def remove_function(code,name):
    m=re.search(r'^function '+re.escape(name)+r'\(',code,re.M)
    if not m:raise ValueError('Missing function '+name)
    after=re.search(r'^function |^async function |^try\{const raw=|^canvas\.addEventListener|^document\.addEventListener|^\$\(',code[m.end():],re.M)
    end=m.end()+after.start() if after else len(code);return code[:m.start()]+code[end:]
def replace_function(code,name,replacement):
    m=re.search(r'^function '+re.escape(name)+r'\(',code,re.M);start=m.start()
    rest=remove_function(code,name);return rest[:start]+replacement+'\n'+rest[start:]
js=(SRC/'legacy-engine.js').read_text()
js=js.replace("KEY='ironfront.reclamation.v1'","KEY='ironfront.reclamation.v9'")
js=js.replace("profile.bestWave=Math.max(profile.bestWave,battle.mode==='survival'?battle.wave:0);",'')
js=js.replace("function endBattle(win){","function endBattle(win){if(win&&battle?.mode==='survival'){resolveTheaterOutcome(0);return}",1)
js=js.replace('You held the theater through wave ${battle.wave}. Earned wave rewards and research remain with your campaign.','Reached level ${battle.wave}. Cleared ${battle.clearedWaves||0} levels. Earned credits and research are kept.').replace('PERSONAL RECORD · WAVE ${profile.bestWave}','HIGHEST LEVEL CLEARED · ${profile.bestWave}')
advancements=(SRC/'advancements.js').read_text()
for name in ['counterStats','counterCost','installCountermeasure','aiCountermeasure','missilePoint']:advancements=remove_function(advancements,name)
js=re.sub(r'const TECH=\[[\s\S]*?\n\];',((SRC/'vehicles-tech.js').read_text()+'\n'+advancements+'\n'+(SRC/'catalogue-v9.js').read_text()+'\n'+(SRC/'catalogue-v10.js').read_text()+'\n'+(SRC/'command-v11.js').read_text()+'\n'+(SRC/'research-v11.js').read_text()+'\n'+(SRC/'balance-v12-config.js').read_text()+'\n'+(SRC/'research-depth-v14.js').read_text()+'\n'+(SRC/'singapore-v26.js').read_text()+'\n'+(SRC/'nations-v27.js').read_text()+'\n'+(SRC/'research-v21-config.js').read_text()+'\n'+(SRC/'catalogue-v30.js').read_text()+'\n'+(SRC/'missile-config-v22.js').read_text()+'\n'+(SRC/'motion.js').read_text()+'\n'+(SRC/'road-doctrine.js').read_text()+'\n'+(SRC/'topology-v16.js').read_text()),js,count=1)
default="const DEFAULT=()=>bindSaveSlots({version:9,credits:240,intel:6,tech:[],completed:[],bestWave:0,wins:0,equipped:{tank:'abrams',heli:'huey',missile:'trident'},settings:{uiScale:1,uiVolume:.8,movementVolume:1,difficulty:'balanced',quality:'high',sound:true,volume:.35,wrecks:true,ambience:true},command:defaultCommand(),saves:{campaign:null,survival:null},lastMode:'campaign'});"
js=re.sub(r'^const DEFAULT=.*?;\n',default+'\n',js,count=1,flags=re.M)
js=js.replace('const MISSIONS=[',"TYPES.entry={name:'Enemy staging base',rate:0,cap:0,short:'STAGING'};\nconst MISSIONS=[",1)
theater=(SRC/'theater.js').read_text();cut=theater.index('function fieldBase(');js=js.replace('const DIFF=',theater[:cut]+'\n'+(SRC/'operations.js').read_text().split('function baseKind(')[0]+'\nconst DIFF=',1)
js=replace_function(js,'validProfile',(SRC/'save-slots-v31.js').read_text()+'\n'+(SRC/'persistence.js').read_text())
for name in ['pathFor','totalLength']:js=remove_function(js,name)
a=js.rindex('function onPath(');z=js.index('\n',a);js=js[:a]+js[z+1:]
old=(R/'art-source/classic_renderer.js').read_text()
terrain=(SRC/'terrain-v17.js').read_text()+'\n'+(SRC/'terrain-hd.js').read_text()+'\n'+(SRC/'terrain-surround-v23.js').read_text()

flags=old[old.index('function hexPath'):old.index('function drawFlag')]

effects=(SRC/'battle-effects.js').read_text()

renderer=(SRC/'arrivals-v9.js').read_text()+'\n'+(SRC/'wrecks-v10.js').read_text()+'\n'+remove_function(remove_function((SRC/'model-renderer.js').read_text(),'drawFlag'),'drawTheaterMissiles')+'\n'+(SRC/'hardpoints-v19.js').read_text()+'\n'+(SRC/'garrisons-v22.js').read_text()+'\n'+(SRC/'tank-details-v21.js').read_text()+'\n'+(SRC/'tank-finish-v32.js').read_text()+'\n'+(SRC/'retina-v17.js').read_text()+'\n'+(SRC/'base-foundations-v13.js').read_text()+'\n'+(SRC/'polish-v14.js').read_text()+'\n'+(SRC/'base-details-v21.js').read_text()+'\n'+(SRC/'base-definition-v18.js').read_text()+'\n'+(SRC/'readability-v15.js').read_text()+'\n'+(SRC/'deck-v20.js').read_text()+'\n'+(SRC/'materials-v20.js').read_text()+'\n'+(SRC/'silo-launch-v22.js').read_text()+'\n'+terrain+'\n'+flags+'\n'+effects
a=js.index('const ART = {ready:false};');b=js.index('function capacity(',a);js=js[:a]+renderer+'\n'+js[b:]
a=js.index('function capacity(');b=js.index('function activateBattle(',a);js=js[:a]+(SRC/'tactics.js').read_text()+'\n'+theater[cut:]+'\nfunction baseKind('+(SRC/'operations.js').read_text().split('function baseKind(',1)[1]+'\n'+js[b:]
for name in ['showResearch','research','showManual','updateHUD','doStrike','reinforce','showBrief','selectAt','armStrike','makeNodes','showSettings','initAudio','tone','toggleSound','togglePause']:js=remove_function(js,name)
arsenal=(SRC/'arsenal-ui.js').read_text()+'\n'+(SRC/'strategic-ui.js').read_text()
for name in ['updateHUD','showManual','doStrike','showResearch','research','showGarage','equipVehicle','showMissileGarage','equipMissile','counterPanel','counterPortrait']:arsenal=remove_function(arsenal,name)
interface=(SRC/'interface-v8.js').read_text()
for name in ['showResearch','jumpTechnology']:interface=remove_function(interface,name)
interface+='\n'+(SRC/'research-v14.js').read_text()+'\n'+(SRC/'arsenal-v9.js').read_text()+'\n'+(SRC/'defenses-v10.js').read_text()+'\n'+(SRC/'settings-v9.js').read_text()+'\n'+remove_function((SRC/'audio-v9.js').read_text(),'updateSoundscape')+'\n'+(SRC/'audio-v11.js').read_text()+'\n'+(SRC/'training-v14.js').read_text()+'\n'+(SRC/'pause-v14.js').read_text()+'\n'+(SRC/'loading-v14.js').read_text()+'\n'+(SRC/'home-v16.js').read_text()+'\n'+(SRC/'survival-v16.js').read_text()+'\n'+(SRC/'survival-v33.js').read_text()+'\n'+(SRC/'ui-v19.js').read_text()
js=js.replace('function openModal(', arsenal+'\n'+interface+'\n'+(SRC/'theater-ui.js').read_text().replace('Field manual</h2>','Field manual</h2>')+'\nfunction openModal(',1)
js=js.replace('function activateBattle(b){battle=b;','function activateBattle(b){battle=prepareBattle(b);resetCamera();ARRIVAL_VISUALS.length=0;WRECK_VISUALS.length=0;hover=null;pointer.down=false;',1)
loading="function loadBattle(b){ART.preparingBattle=b;openModal('<section class=\"panel loading-panel\" data-loading=\"true\"><i class=\"loading-indicator\" aria-hidden=\"true\"></i><h2 id=\"modalTitle\">Loading…</h2></section>');const token=ART.dialogToken;artReady.then(()=>ensureBattleArt(b)).then(()=>warmBattleArt(b)).then(()=>token===ART.dialogToken?prepareBattleScenery(b):false).then(()=>{if(token===ART.dialogToken)requestAnimationFrame(()=>{if(token===ART.dialogToken)activateBattle(b)})})}"
js=replace_function(js,'loadBattle',loading)
js=js.replace('terrain=generateTerrain(b.seed,b.biome,b.nodes);','terrain=preparedScenery(b)||generateTerrain(b.seed,b.biome,b.nodes);')
js=js.replace("else if(act==='manual')", "else if(act==='survivaladvance'){if(battle?.waveCleared)advanceSurvivalTheater()}else if(act==='survivalrecover')resumeSurvivalRecovery();else if(act==='selecttech')selectTechnology(b.dataset.tech);else if(act==='treezoom')researchZoom(Number(b.dataset.scale));else if(act==='treefit')researchZoom(1,true);else if(act==='treelinks')toggleResearchLinks();else if(act==='treenext')nextResearchProgram();else if(act==='arsenal')showArsenal(b.dataset.kind,b.dataset.model);else if(act==='settings')showSettings();else if(act==='resetrequest')showResetConfirmation();else if(act==='resetconfirm')resetAllProgress();else if(act==='branch')showResearch(Number(b.dataset.branch));else if(act==='techjump')jumpTechnology(b.dataset.tech);else if(act==='garage')showGarage(b.dataset.kind);else if(act==='equip')equipVehicle(b.dataset.vehicle);else if(act==='armory')showGunShop();else if(act==='equipmissile')equipMissile(b.dataset.model);else if(act==='counter'){if(installCountermeasure())showGunShop()}else if(act==='gun'){if(installGun(b.dataset.gun))showGunShop();else toast('Insufficient supply or research prerequisites.')}else if(act==='manual')")
js=js.replace("if(modalOpen){if($('modal').querySelector('[data-loading]'))","if(modalOpen){if($('modal').querySelector('.pause-panel')&&(e.code==='Space'||e.key==='Escape')){e.preventDefault();resumeOperation();return}if($('modal').querySelector('[data-loading]'))")
js=js.replace("if(e.code==='Space'){e.preventDefault();", "if(e.code==='Space'){if(e.target.tagName==='BUTTON')return;e.preventDefault();")
js=js.replace('let best=95;','let best=128;').replace('f.size>3e6','f.size>16e6')
js=js.replace('const columns=n<=9?3:4,','const columns=n<=9?3:n<=12?4:5,').replace('y=175+row*(590/Math.max(1,rows-1))+(random()-.5)*55','y=225+row*(475/Math.max(1,rows-1))+(random()-.5)*36').replace('if(Math.abs(x-riverX(y,m.seed))<90)', 'if(hasRiver(m.seed)&&Math.abs(x-riverX(y,m.seed))<90)')
js=js.replace("$('homePortrait').style.backgroundImage='url('+ART_PACK.tanks+')';", "$('homePortrait').style.backgroundImage='url('+vehiclePortrait(profile.equipped.tank)+')';")
js=js.replace("const artReady=preloadArt().then(()=>{", "const artReady=Promise.all([preloadArt(),document.fonts?.ready||Promise.resolve()]).then(()=>{")
js=js.replace("version:'2.0.0'","version:'1.0.0'")
js=js.replace('Lower quality reduces pixel density and effects.', 'High uses native Retina rendering and HD artwork. Balanced and Low reduce pixel density and effects.').replace('VERSION 1.0</span>', 'SAVE FORMAT 2</span>')
extra="""$('gunBtn').onclick=showGunShop;$('loadoutBtn').onclick=()=>showGarage();
document.addEventListener('keydown',e=>{if(home||modalOpen||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='4'||e.key.toLowerCase()==='g')showGunShop();if(e.key.toLowerCase()==='v')showGarage()});
"""
extra+="setupTheaterControls();setupAudio();setupTutorial();applyCommandIdentity();setupCommandUX();$('armyCommandBtn').onclick=showCommandIdentity;\n"
js=js.replace('mapNodes=makeNodes({...MISSIONS[0]',extra+'mapNodes=makeNodes({...MISSIONS[0]',1)
js=js.replace("function riverX(y,seed){return 805+", "function riverX(y,seed){return WORLD.w*.503+")
js=js.replace("mapNodes=makeNodes({...MISSIONS[0],n:12,enemy:4,seed:410});", "Object.assign(WORLD,{w:1800,h:1050});mapNodes=makeNodes({...MISSIONS[0],n:12,rivals:1,world:{w:1800,h:1050},seed:410});assignBaseAppearances({nodes:mapNodes,seed:410});")
js=js.replace("selectAt(hover,e.shiftKey)","selectAt(hover,e.shiftKey,{x:pointer.worldX,y:pointer.worldY})")
js=js.replace("selected=friendly().map(n=>n.id)","selected=friendly().filter(fieldBase).map(n=>n.id)")
a=js.index("signal(`${n.name}, ${n.owner===1?'allied'");z=js.index(";",a);js=js[:a]+"signal(describeBase(n)+' Enter to select or dispatch.')"+js[z:]
js=js.replace("if(!n||n.owner!==1||n.level>=3", "if(!n||n.owner!==1||n.type==='entry'||n.level>=3")
js=js.replace("function setHomeUI(on){", "function setHomeUI(on){$('tutorialBtn').classList.toggle('hidden',!on);$('factionPanel').classList.toggle('hidden',on);$('homeScreen').classList.toggle('has-save',!!profile.battle);$('zoomControls').classList.toggle('hidden',on);")
js=js.replace("SAVE FORMAT 2", "SAVE FORMAT 9")
js=js.replace("function goHome(){", "function goHome(){if(TRAINING.active){exitTutorial();return}ARRIVAL_VISUALS.length=0;WRECK_VISUALS.length=0;cleanupDialogObservers();setMainTab('operations');")
                                                                             
                                                                              
js=js.replace("terrain=generateTerrain(battle?battle.seed:410,battle?battle.biome:'desert',currentNodes());", "terrain=null;")
js=js.replace("$('homePortrait').style.backgroundImage='url('+vehiclePortrait(profile.equipped.tank)+')';", "")
js=js.replace('async function toggleFullscreen(', 'function toggleFullscreen(')
browser=(SRC/'browser-integration.js').read_text()
for name in ['save','toggleFullscreen','exportSave']:js=remove_function(js,name)

js=js.replace('function openModal(',browser+'\nfunction openModal(',1)

js=js.replace("else if(act==='import')$('importInput').click()","else if(act==='import')requestImport()")
js=js.replace("Automatic saves stay in this browser on this device.","Automatic saves stay in this browser on this device.")
js=js.replace('Open the downloaded HTML in Chrome, Edge, or Safari. Fullscreen availability depends on the browser and preview permissions. No network connection or account is required.','Open the downloaded HTML directly in Chrome, Edge, or Safari. Press F for full screen. No network connection or account is required.')
js=js.replace("ready:artReady,inspect:","ready:artReady,importSaveText,inspect:")
js=js.replace('function openModal(html){','function openModal(html){cleanupDialogObservers();ART.dialogToken=(ART.dialogToken||0)+1;')
js=js.replace('function showOperations(){',"function showOperations(){setMainTab('operations');",1)
js=js.replace('function closeModal(){','function closeModal(){if($(\'modal\').querySelector(\'.pause-panel\')){resumeOperation();return}if(!home&&battle&&resumeBeforeModal&&!$(\'modal\').querySelector(\'[data-report]\')&&!$(\'modal\').querySelector(\'[data-loading]\')){showPauseScreen();return}cleanupDialogObservers();resetIntent=null;',1)
js=js.replace("$('continueBtn').classList.toggle('hidden',!profile.battle)}","$('continueBtn').classList.toggle('hidden',!profile.battle);updateSoundButton();updateHomeBrief()}")
js=js.replace("if(audioMaster&&profile.settings.sound)audioMaster.gain.setTargetAtTime(profile.settings.volume*.35,soundCtx.currentTime,.03);",'updateAudioVolume();')
js=js.replace("tone(win?'capture':'warning')","tone(win?'victory':'defeat')")
js=js.replace('starTime+=realDt;draw(realDt,starTime);','starTime+=realDt;updateSoundscape(realDt);draw(realDt,starTime);tickTutorial();updateTutorialTarget();')
js=js.replace("$('loadoutBtn').onclick=()=>showGarage();","$('loadoutBtn').onclick=()=>showArsenal();$('arsenalNav').onclick=()=>showArsenal();")
js=js.replace("if(installCountermeasure())showGunShop()","if(installCountermeasure(b.dataset.model))showGunShop()")
js=js.replace("if(e.target.id==='volumeRange'){","if(e.target.id==='movementRange'){profile.settings.movementVolume=clamp(Number(e.target.value),.5,1.5);updateSoundscape(.2);save()}if(e.target.id==='volumeRange'){")
js=js.replace("else if(act==='sound')", "else if(act==='wrecks')toggleWrecks();else if(act==='sound')")
js=replace_function(js,'fortifyCost',"function fortifyCost(n){return n?Math.floor(upgradeValue('economy','fortCost',(65+n.level*45)*(has('engineering')?.8:1),1)):0}")
js=js.replace("else if(act==='wrecks')","else if(act==='identity')showCommandIdentity();else if(act==='armycolor')setArmyColorDraft(b.dataset.color);else if(act==='armyapply')applyCommandDraft();else if(act==='ambience')toggleAmbience();else if(act==='wrecks')")
js=js.replace('home=false;paused=false;modalOpen=false;selected=[];speed=1;', 'home=false;paused=false;modalOpen=false;selected=[];applyCommandIdentity();speed=1;')
js=js.replace('const p=validProfile(JSON.parse(await f.text()));battle=null;profile=p;', 'const p=validProfile(JSON.parse(await f.text()));discardTutorial();battle=null;profile=p;')
js=js.replace('profile=p;goHome();', 'profile=p;applyCommandIdentity();goHome();')
replacement=(SRC/'balance-v14.js').read_text()+'\n'+(SRC/'ai-v12.js').read_text()
for name in re.findall(r'^function (\w+)\(',replacement,re.M):
    if re.search(r'^function '+name+r'\(',js,re.M):js=remove_function(js,name)
js=js.replace('function activateBattle(',(SRC/'flags-v14.js').read_text()+'\nfunction activateBattle(',1)
js=js.replace('function activateBattle(',replacement+'\nfunction activateBattle(',1)
interface21=(SRC/'interface-v21.js').read_text()
interface22=(SRC/'interface-v22.js').read_text()
for name in re.findall(r'^function (\w+)\(',interface22,re.M):
    if re.search(r'^function '+name+r'\(',interface21,re.M):interface21=remove_function(interface21,name)
interface23=(SRC/'interface-v23.js').read_text()+'\n'+(SRC/'interface-v24.js').read_text()
for name in re.findall(r'^function (\w+)\(',interface23,re.M):
    if re.search(r'^function '+name+r'\(',interface21,re.M):interface21=remove_function(interface21,name)
    if re.search(r'^function '+name+r'\(',interface22,re.M):interface22=remove_function(interface22,name)
overrides21=interface21+'\n'+interface22+'\n'+interface23+'\n'+(SRC/'missiles-v22.js').read_text()+'\n'+(SRC/'ai-missiles-v23.js').read_text()+'\n'+(SRC/'render-pool-v32.js').read_text()+'\n'+(SRC/'presentation-v30.js').read_text()+'\n'+(SRC/'combat-v35.js').read_text()+'\n'+(SRC/'unit-sampling-v36.js').read_text()+'\n'+(SRC/'unit-views-v37.js').read_text()+'\n'+(SRC/'road-bearing-v45.js').read_text()+'\n'+(SRC/'research-copy-v47.js').read_text()+'\n'+(SRC/'research-previews-v47.js').read_text()
for name in re.findall(r'^function (\w+)\(',overrides21,re.M):
    if re.search(r'^function '+name+r'\(',js,re.M):js=remove_function(js,name)
js=js.replace('function activateBattle(',overrides21+'\nfunction activateBattle(',1)
js=js.replace('setupCommandUX();','setupCommandUX();setupInterfaceV21();setupInterfaceV22();setupCampaignV31();',1)
js=js.replace('launchVersion:1,tx:x', 'launchVersion:1,launchTimeScale:.60,tx:x')
js=js.replace('site.missileNextFire=battle.time+1.0;', 'site.missileNextFire=battle.time+1/.60;')
js=js.replace("function openModal(html){","function openModal(html){syncDedicatedScreen(html.includes('dedicated-screen'));$('modal').classList.toggle('pause-overlay',html.includes('pause-overlay-panel'));hideGameTooltip();",1)
js=js.replace('modalOpen=false;paused=resumeBeforeModal;', 'syncDedicatedScreen(false);modalOpen=false;paused=resumeBeforeModal;')
js=js.replace('function goHome(){','function goHome(){ART.preparingBattle=null;syncDedicatedScreen(false);',1)
js=js.replace('function activateBattle(b){','function activateBattle(b){ART.preparingBattle=null;syncDedicatedScreen(false);',1)
js=js.replace('function draw(dt,time){',"function draw(dt,time){if(modalOpen&&$('modal').querySelector('[data-loading]'))return;if(modalOpen&&$('modal').classList.contains('workspace-open'))return;if(pauseBackgroundShouldSkip(time))return;if(modalOpen&&$('modal').classList.contains('pause-overlay')){dt=0;time=PAUSE_BACKDROP.time;}",1)
(SRC/'assembled-game.js').write_text(js)
runtime=json.loads((R/'rendered-assets/runtime-v17/manifest.json').read_text());pack={key:'data:image/webp;base64,'+base64.b64encode((R/'rendered-assets/runtime-v17'/f'{key}.webp').read_bytes()).decode() for key in runtime['physical']};meta={**runtime['logical'],**runtime['physical']}
details=json.loads((R/'rendered-assets/details-v21/manifest.json').read_text());meta.update(details['physical'])
for key in details['physical']:pack[key]='data:image/png;base64,'+base64.b64encode((R/'rendered-assets/details-v21'/(key+'-crop.png')).read_bytes()).decode()
units=json.loads((R/'rendered-assets/units-v26/manifest.json').read_text());meta.update(units['physical'])
for key in units['physical']:pack[key]='data:image/webp;base64,'+base64.b64encode((R/'rendered-assets/units-v26'/(key+'.webp')).read_bytes()).decode()
aviation=json.loads((R/'rendered-assets/aviation-v27/manifest.json').read_text());meta.update(aviation['physical'])
for key in aviation['physical']:pack[key]='data:image/webp;base64,'+base64.b64encode((R/'rendered-assets/aviation-v27'/(key+'.webp')).read_bytes()).decode()
newunits=json.loads((R/'rendered-assets/units-v30/manifest.json').read_text());meta.update(newunits['physical'])
for key in newunits['physical']:pack[key]='data:image/webp;base64,'+base64.b64encode((R/'rendered-assets/units-v30'/(key+'.webp')).read_bytes()).decode()
defenses=json.loads((R/'rendered-assets/defenses-v46/manifest.json').read_text());meta.update(defenses['physical'])
for key in defenses['physical']:pack[key]='data:image/webp;base64,'+base64.b64encode((R/'rendered-assets/defenses-v46'/(key+'.webp')).read_bytes()).decode()
guns47=json.loads((R/'rendered-assets/guns-v49/manifest.json').read_text());meta.update(guns47['physical'])
for key in guns47['physical']:pack[key]='data:image/webp;base64,'+base64.b64encode((R/'rendered-assets/guns-v49'/(key+'.webp')).read_bytes()).decode()
previews47=json.loads((R/'rendered-assets/research-previews-v47/manifest.json').read_text());previewpack={key:'data:image/webp;base64,'+base64.b64encode((R/'rendered-assets/research-previews-v47'/entry['file']).read_bytes()).decode() for key,entry in previews47['entries'].items()}
previews48=json.loads((R/'rendered-assets/research-previews-v49/manifest.json').read_text())
for key,entry in previews48['entries'].items():previewpack[key]='data:image/webp;base64,'+base64.b64encode((R/'rendered-assets/research-previews-v49'/entry['file']).read_bytes()).decode()
js=js.replace('(()=>{\n','(()=>{\nconst RESEARCH_PREVIEWS='+json.dumps(previewpack,separators=(',',':'))+';\n',1)
js=js.replace('(()=>{\n','(()=>{\nconst ART_PACK='+json.dumps(pack,separators=(',',':'))+';\nconst ART_META='+json.dumps(meta,separators=(',',':'))+';\n',1)
faces=[]
for filename,family,weight in [('IronFrontBody-Regular.woff','UIBody',400),('IronFrontBody-Bold.woff','UIBody',700),('IronFrontDisplay-Bold.woff','UIDisplay',700)]:
    data=base64.b64encode((R/'fonts'/filename).read_bytes()).decode();faces.append(f"@font-face{{font-family:{family};font-weight:{weight};font-style:normal;font-display:swap;src:url(data:font/woff;base64,{data}) format('woff')}}")
css='\n'.join(faces)+'\n'+(SRC/'legacy.css').read_text()+'\n'+(SRC/'command-theme.css').read_text()+'\n'+(SRC/'header-clearance.css').read_text()+'\n'+(SRC/'theater.css').read_text()+'\n'+(SRC/'interface-v8.css').read_text()+'\n'+(SRC/'interface-v9.css').read_text()+'\n'+(SRC/'interface-v11.css').read_text()+'\n'+(SRC/'interface-v14.css').read_text()+'\n'+(SRC/'presentation-v16.css').read_text()+'\n'+(SRC/'interface-v19.css').read_text()+'\n'+(SRC/'interface-v20.css').read_text()+'\n'+(SRC/'interface-v21.css').read_text()+'\n'+(SRC/'interface-v22.css').read_text()+'\n'+(SRC/'interface-v23.css').read_text()+'\n'+(SRC/'interface-v24.css').read_text()+'\n'+(SRC/'interface-v30.css').read_text()+'\n'+(SRC/'interface-v30-1.css').read_text()+'\n'+(SRC/'interface-v31.css').read_text()+'\n'+(SRC/'interface-v33.css').read_text()+'\n'+(SRC/'interface-v35.css').read_text()+'\n'+(SRC/'interface-v43.css').read_text()+'\n'+(SRC/'interface-v46.css').read_text()
css=css.replace("url('__TITLE_ART__')",'none')
html=(SRC/'index.html').read_text();html=html.replace('__CSS__',css).replace('__JS__',js)
html=html.replace('IRON FRONT — Classic Operations','IRON FRONT — Armored Command HD').replace('CLASSIC OPERATIONS','ARMORED COMMAND').replace('VERSION 2.0','VERSION 1.0.0').replace('CLASSIC TACTICAL STRATEGY','A NEW GENERATION OF TACTICAL COMMAND').replace('MODERN WARFARE','ARMOR. AVIATION. CONTROL.')
extra_buttons='<button id="gunBtn" disabled>⌖ Base guns <small id="gunStatus">INSTALL WEAPON · [4]</small></button><button id="loadoutBtn" disabled>▱ Loadout <small>CHOOSE CHASSIS · [V]</small></button>'
html=html.replace('<button id="strikeBtn"',extra_buttons+'<button id="strikeBtn"',1)
html=html.replace('<button id="strikeBtn"','<button id="missileBtn" disabled>↗ Missile <small id="missileStatus">CAPTURE A TRIANGLE · [5]</small></button><button id="strikeBtn"',1)
html=html.replace('<div id="homeShade"', '<details id="factionPanel" class="hidden"><summary>FACTIONS · GARRISON INTELLIGENCE</summary><div id="factionLegend"></div></details><div id="zoomControls" class="hidden"><button id="zoomOut" aria-label="Zoom out">−</button><span id="zoomLabel">100%</span><button id="zoomIn" aria-label="Zoom in">+</button><button id="zoomFit">FIT [0]</button></div><div id="homeShade"',1)

html=html.replace('<div id="modal"','<aside id="trainingGuide" class="tutorial-guide hidden" aria-live="polite"></aside><div id="tutorialTarget" class="tutorial-target hidden"></div><div id="modal"',1)
(R/'Iron-Front.html').write_text(html)
print('Built version 1.0.0:',len(html.encode()),'bytes,',len(pack),'embedded atlases')
