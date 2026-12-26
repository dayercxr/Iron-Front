                                                                                      
import slicer,qt,json,time,hashlib,tempfile,re
from pathlib import Path
R=Path(__file__).resolve().parents[1];original=(R/'Iron-Front.html').read_text();folder=Path(tempfile.mkdtemp(prefix='iron-front-v20-browser-'));start=time.monotonic();stage=0;busy=False
prior=(R/'tests/browser-topology.py').read_text();poly=eval(re.search(r'^poly=(.*)$',prior,re.M).group(1))
hooks=r"""
window.presentationQA={scene:async(name)=>{
 if(name==='home'||name==='home-narrow'||name==='home-resume'){if(name==='home-resume')profile.battle=makeBattle('campaign',2);goHome();updateHomeBrief();await document.fonts.ready;return{home:!document.getElementById('homeScreen').classList.contains('hidden'),columns:getComputedStyle(document.getElementById('homeScreen')).gridTemplateColumns,progress:document.getElementById('homeCampaignProgress').textContent,overflow:document.body.scrollWidth>innerWidth,continueVisible:!document.getElementById('continueBtn').classList.contains('hidden'),resumeText:document.getElementById('homeResumeDetail').textContent,continueTop:document.getElementById('continueBtn').getBoundingClientRect().top,campaignTop:document.getElementById('deployBtn').getBoundingClientRect().top,survivalTop:document.getElementById('survivalBtn').getBoundingClientRect().top}}
 if(name==='silos'){
  const b=makeBattle('campaign',4);b.nodes=[0,1,2].map((v,i)=>({id:i,x:350+i*600,y:500,owner:1,units:3,level:3,type:'missile',appearance:v,name:'LAUNCH SITE',missileNextFire:0,disabledUntil:0}));battle=b;home=false;paused=true;modalOpen=false;selected=[];await ensureBattleArt(b);for(const n of b.nodes)launchMissile(n.id,n.x+320,n.y+100,1,.5);
  document.body.appendChild(canvas);for(const el of document.body.children)if(el!==canvas)el.style.display='none';Object.assign(canvas.style,{position:'fixed',left:0,top:0,width:'1920px',height:'1600px',zIndex:99999});
  draw=function(){canvas.width=1920;canvas.height=1600;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#142528';ctx.fillRect(0,0,1920,1600);ctx.fillStyle='#e6d7af';ctx.font='700 52px UIDisplay';ctx.fillText('SILO LAUNCH / ACTUAL GAME RENDERER',62,75);ctx.font='22px UIBody';ctx.fillStyle='#a8bdb2';ctx.fillText('Central shaft, paired tubes and vertical-launch cells — emergence, ascent and pitch-over',62,119);
   for(let row=0;row<3;row++)for(let col=0;col<3;col++){const n=b.nodes[col],m=b.missiles[col],x=55+col*620,y=165+row*465;ctx.fillStyle='#b8a375';ctx.fillRect(x,y,590,440);ctx.save();ctx.translate(x+295,y+250);ctx.scale(2.15,2.15);transform={s:2.15,x:0,y:0};ctx.translate(-n.x,-n.y);const under=foundationArt(n,'desert').under;ctx.drawImage(under,n.x-128,n.y-128,256,256);m.t=[.08,.25,.52][row];for(const other of b.missiles)if(other!==m)other.t=-1;drawBase(n,1.65);drawTheaterMissiles();ctx.restore();ctx.fillStyle='#1d3334';ctx.font='700 23px UIBody';ctx.fillText(['IGNITION / 0.08s','ASCENT / 0.25s','PITCH-OVER / 0.52s'][row],x+20,y+32)}
  };draw();return{ports:b.nodes.map(n=>siloLaunchPorts(n).length),missiles:b.missiles.length};
 }
 if(name==='advance'){const prior=survivalOutlook(battle);document.querySelector('[data-act=survivaladvance]').click();const since=performance.now();while(modalOpen&&performance.now()-since<30000)await new Promise(r=>setTimeout(r,80));return{loaded:!modalOpen&&!home,wave:battle.wave,expectedWave:prior.wave,seed:battle.seed,expectedSeed:prior.seed,bases:battle.nodes.length,expectedBases:prior.bases,rivals:battle.factions.length-1,expectedRivals:prior.rivals,supply:battle.supply}}
 if(name==='debrief'){goHome();const b=makeBattle('survival',0,{seed:110,wave:5});await ensureBattleArt(b);activateBattle(b);for(const n of b.nodes)if(n.owner>1)n.owner=0;b.groups=[];b.missiles=[];b.shots=[];simulate(.01);return{cleared:b.waveCleared,recovery:b.nextWave,modal:!!document.querySelector('[data-survival-debrief]'),text:document.getElementById('modal').textContent}}
}};
"""
qa=folder/'game.html';qa.write_text(original.replace('<script>','<script>'+poly+'</script><script>',1).replace('window.IronFront=Object.freeze(',hooks+'window.IronFront=Object.freeze(',1))
w=slicer.qSlicerWebWidget();w.size=qt.QSize(1512,982);w.show();report={'bundleSha256':hashlib.sha256(original.encode()).hexdigest(),'engine':'QtWebEngine / Chromium 83 with QA-only polyfills','checks':[],'screenshots':[]};scenes=['home','home-narrow','home-resume','debrief','advance','silos']
def finish(ok):
 report['passed']=ok;(R/'tests/presentation-browser-results.json').write_text(json.dumps(report,indent=2));print('PRESENTATION_REPORT',json.dumps(report),flush=True);slicer.app.quit()
def run(js):w.evalJS(js)
def nextScene():
 global busy
 if stage==len(scenes):finish(True);return
 w.size=qt.QSize(600,900) if scenes[stage]=='home-narrow' else qt.QSize(1920,1600) if scenes[stage]=='silos' else qt.QSize(1512,982)
 busy=True;run("window.sceneDone=null;presentationQA.scene('"+scenes[stage]+"').then(d=>window.sceneDone=d).catch(e=>{browserErrors.push(String(e.stack));window.sceneDone={error:String(e)}});'scene'")
def evaluate(js,value):
 global stage,busy
 try:d=json.loads(value)
 except:return
 if not isinstance(d,dict):return
 if d.get('errors'):report['error']=d;finish(False);return
 if d.get('boot'):
  if d.get('ready') and not busy:nextScene()
  return
 if not d.get('done') or busy is not True:return
 busy='capture';scene=d['done'];name=scenes[stage]
 if name.startswith('home'):assert scene['home'] and not scene['overflow']
 if name=='home-resume':assert scene['continueVisible'] and 'CAMPAIGN' in scene['resumeText'] and scene['continueTop']<scene['campaignTop'] and abs(scene['campaignTop']-scene['survivalTop'])<1
 if name=='advance':assert scene['loaded'] and scene['wave']==scene['expectedWave'] and scene['seed']==scene['expectedSeed'] and scene['bases']==scene['expectedBases'] and scene['rivals']==scene['expectedRivals'] and 45<=scene['supply']<=150
 if name=='debrief':assert scene['cleared'] and scene['modal'] and scene['recovery']==12
 if name=='silos':assert scene['ports']==[1,2,9] and scene['missiles']==3
 report['checks'].append({'scene':name,**scene})
 def capture():
  global stage
  p=folder/(name+'.png');w.grab().save(str(p));report['screenshots'].append(str(p));print('CAPTURED',str(p),flush=True);stage+=1;nextScene()
 qt.QTimer.singleShot(800,capture)
def poll():
 if time.monotonic()-start>300:report['timeout']=True;finish(False);return
 if busy is True:run('JSON.stringify({done:window.sceneDone,errors:browserErrors})')
 elif not busy:run("JSON.stringify({boot:true,ready:!!window.IronFront&&!document.getElementById('deployBtn').disabled,errors:window.browserErrors||[]})")
 qt.QTimer.singleShot(1500,poll)
w.connect('evalResult(QString,QString)',evaluate);w.url=qt.QUrl.fromLocalFile(str(qa)).toString();qt.QTimer.singleShot(2500,poll)
