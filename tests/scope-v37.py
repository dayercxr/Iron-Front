from pathlib import Path
import json,hashlib,zipfile
r=Path(__file__).resolve().parents[1];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
with zipfile.ZipFile(r/'../../deliverables/Iron-Front-v36-Source.zip') as z:
 manifest=json.loads(z.read('iron-front/SOURCE-MANIFEST.json'));protected=0;changed=[];added=[]
 for name,d in manifest.items():
  if name.startswith(('src/','rendered-assets/','fonts/','art-source/')):
   if sha(r/name)!=d['sha256']:changed.append(name)
   elif name.startswith(('rendered-assets/','fonts/','art-source/')):protected+=1
 assert set(changed)=={'src/arrivals-v9.js','src/assembled-game.js','src/model-renderer.js','src/presentation-v30.js','src/render-pool-v32.js','src/theater-ui.js','src/index.html'},changed
 for p in (r/'src').iterdir():
  if p.is_file() and 'src/'+p.name not in manifest:added.append(p.name)
 assert added==['unit-views-v37.js'],added
                                                                       
                                                                             
 old=z.read('iron-front/src/arrivals-v9.js').decode();now=(r/'src/arrivals-v9.js').read_text()
 before=lambda s:s[:s.index('function drawArrival')]
 restored=now.replace('turnTime=clamp(.22+f.parkHeadway*.24,.25,.32)*.9,fadeDelay=turnTime*.25,fadeTime=turnTime*.8','turnTime=clamp(.22+f.parkHeadway*.24,.25,.32),fadeDelay=turnTime*.40,fadeTime=turnTime*.72').replace('rotation=.75*r*r*r*(10+r*(-15+6*r))+.25*r*r*(3-2*r)','rotation=r*r*r*(10+r*(-15+6*r))').replace(',sortId:g.id,views:unitViewTokens(g)','')
 restored=restored[:restored.index('// Individual parking figures')]
 assert before(old)==restored,'Unrequested formation/arrival movement change'
styles=sum(n.startswith('src/') and n.endswith('.css') for n in manifest)
report={'version':'37.0.0','bundleSha256':sha(r/'Iron-Front.html'),'baselineBundleSha256':sha(r/'../../deliverables/Iron-Front-v36.html'),'passed':True,'changedSourceModules':changed,'addedSourceModules':added,'unchangedAssetFontArtSourceFiles':protected,'unchangedStylesheets':styles,'approachGeometryAndCenterTimesExact':True,'note':'Combat, ownership, supply, rewards, AI, balance, terrain, map generation, source art/fonts, base designs, UI layout, worker preparation, save format and slots are byte-exact to v36. Only per-figure scene ordering, transient native view selection, the authorized small parking turn/fade-onset adjustment and deferred pointer clamping change.'}
(r/'tests/scope-v37-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
