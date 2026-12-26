                                                                                               
import slicer,qt,json,time,hashlib,tempfile
from pathlib import Path
R=Path(__file__).resolve().parents[1];original=(R/'Iron-Front.html').read_text();folder=Path(tempfile.mkdtemp(prefix='iron-front-v16-maps-'));start=time.monotonic();stage=0;busy=False
poly="localStorage.removeItem('ironfront.reclamation.v1');if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:function(n){return this[n<0?this.length+n:n]}});if(!Object.hasOwn)Object.hasOwn=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)};if(!window.structuredClone)window.structuredClone=function(o){return JSON.parse(JSON.stringify(o))};if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Number(r)||0;r=Math.min(r,w/2,h/2);this.moveTo(x+r,y);this.lineTo(x+w-r,y);this.quadraticCurveTo(x+w,y,x+w,y+r);this.lineTo(x+w,y+h-r);this.quadraticCurveTo(x+w,y+h,x+w-r,y+h);this.lineTo(x+r,y+h);this.quadraticCurveTo(x,y+h,x,y+h-r);this.lineTo(x,y+r);this.quadraticCurveTo(x,y,x+r,y);return this};window.browserErrors=[];addEventListener('error',e=>browserErrors.push(String(e.message)));addEventListener('unhandledrejection',e=>browserErrors.push(String(e.reason)));"
hooks="""window.mapTest={scene:async(spec)=>{let b;if(spec.mission!==undefined)b=makeBattle('campaign',spec.mission);else{let seed=100;for(;seed<100000;seed++){const r=survivalMapRule(seed,spec.wave);if(r.bases===spec.count&&(spec.river===undefined||hasRiver(seed)===spec.river)&&r.types.includes('armor'))break}b=makeBattle('survival',0,{seed,wave:spec.wave})}await ensureBattleArt(b);activateBattle(b);const source=b.nodes.find(n=>n.owner===1&&baseKind(n)==='tank'),edge=source&&b.roadGraph.edges.find(e=>e.a===source.id||e.b===source.id);if(edge)dispatch([source.id],edge.a===source.id?edge.b:edge.a,.5);for(let i=0;i<60;i++)simulate(.05);paused=true;draw(0,2);const originalRoads=JSON.stringify(b.roadGraph);save();const p=validProfile(JSON.parse(localStorage.getItem(KEY)));return{mode:b.mode,seed:b.seed,wave:b.wave,bases:b.nodes.length,rivals:b.factions.length-1,biome:b.biome,world:b.world,roads:b.roadGraph.edges.length,curved:b.roadGraph.edges.filter(e=>e.path.some(q=>pointSegmentDistance(q,b.nodes[e.a],b.nodes[e.b])>9)).length,isolated:b.nodes.filter(n=>baseKind(n)==='tank'&&!b.roadGraph.edges.some(e=>e.a===n.id||e.b===n.id)).length,moving:b.groups.length,saveRetainsRoads:JSON.stringify(p.battle.roadGraph)===originalRoads};}};"""
html=original.replace('<script>','<script>'+poly+'</script><script>',1).replace('window.IronFront=Object.freeze(',hooks+'window.IronFront=Object.freeze(',1);qa=folder/'game.html';qa.write_text(html)
w=slicer.qSlicerWebWidget();w.size=qt.QSize(1512,982);w.show();report={'version':'15.1.0','bundleSha256':hashlib.sha256(original.encode()).hexdigest(),'engine':'QtWebEngine 5.15 / Chromium 83 with compatibility polyfills for QA only','checks':[],'screenshots':[],'notMeasured':'Apple M3 Pro GPU FPS or physical audio'}
scenes=[{'count':7,'wave':1,'river':True},{'count':13,'wave':15,'river':False},{'count':22,'wave':1,'river':False},{'count':40,'wave':15,'river':True},{'mission':0},{'mission':4}]
def run(js):w.evalJS(js)
def finish(ok):report['passed']=ok;(R/'tests/browser-topology-results.json').write_text(json.dumps(report,indent=2));print('MAP_BROWSER_REPORT',json.dumps({'passed':ok,'folder':str(folder),'checks':len(report['checks'])}),flush=True);slicer.app.quit()
def nextScene():
 global busy
 if stage>=len(scenes):finish(True);return
 busy=True;run("window.sceneDone=null;mapTest.scene("+json.dumps(scenes[stage])+").then(d=>window.sceneDone=d).catch(e=>{browserErrors.push(String(e.stack));window.sceneDone={error:String(e)}});'scene'")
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
 busy='capture';scene=d['done'];assert scene['isolated']==0 and scene['curved']>0 and scene['saveRetainsRoads'];assert scene['bases']==scenes[stage].get('count',scene['bases']);report['checks'].append(scene);print('MAP',json.dumps(scene),flush=True)
 def capture():
  global stage
  p=folder/(str(stage)+'-'+scene['mode']+'-'+str(scene['bases'])+'.png');w.grab().save(str(p));report['screenshots'].append(str(p));stage+=1;nextScene()
 qt.QTimer.singleShot(1000,capture)
def poll():
 if time.monotonic()-start>420:report['timeout']=True;finish(False);return
 if busy is True:run("JSON.stringify({done:window.sceneDone,errors:browserErrors})")
 elif not busy:run("JSON.stringify({boot:true,ready:!!window.IronFront&&!document.getElementById('deployBtn').disabled,errors:window.browserErrors||[]})")
 qt.QTimer.singleShot(1800,poll)
w.connect('evalResult(QString,QString)',evaluate);w.url=qt.QUrl.fromLocalFile(str(qa)).toString();qt.QTimer.singleShot(3000,poll)
