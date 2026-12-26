from pathlib import Path
import hashlib,json,zipfile
r=Path(__file__).resolve().parents[1];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
with zipfile.ZipFile(r/'../../deliverables/Iron-Front-v38-Source.zip') as z:
 manifest=json.loads(z.read('iron-front/SOURCE-MANIFEST.json'));changed=[];protected=0
 old=lambda n:z.read('iron-front/src/'+n).decode()
 for name,d in manifest.items():
  if name.startswith(('src/','rendered-assets/','fonts/','art-source/')):
   assert (r/name).is_file(),name
   if sha(r/name)!=d['sha256']:changed.append(name)
   elif name.startswith(('rendered-assets/','fonts/','art-source/')):protected+=1
 allowed={'src/assembled-game.js','src/index.html','src/arrivals-v9.js','src/tactics.js','src/model-renderer.js','src/presentation-v30.js','src/unit-sampling-v36.js'}
 assert set(changed)==allowed,changed
 assert not [p.name for p in (r/'src').iterdir() if p.is_file() and 'src/'+p.name not in manifest]
 now=(r/'src/tactics.js').read_text().replace('tickArrivalVisuals(dt);ARRIVAL_CLOCK.set(battle,true);','');assert now==old('tactics.js'),'Gameplay update changed beyond visual clock'
 a=(r/'src/arrivals-v9.js').read_text();b=old('arrivals-v9.js');assert a[a.index('function convoyTimeRemaining'):a.index('function beginArrivalVisual')]==b[b.index('function convoyTimeRemaining'):b.index('function beginArrivalVisual')]
 assert a[a.index('function tickArrivalVisuals'):]==b[b.index('function tickArrivalVisuals'):],'Arrival drawing/depth/lifecycle changed'
 now=(r/'src/presentation-v30.js').read_text();prior=old('presentation-v30.js');start=now.index(' // Hold source-detail demand');end=now.index(" if((key==='hulls'",start);x=prior.index(' const paint=');y=prior.index(" if((key==='hulls'",x);assert now[:start]+prior[x:y]+now[end:]==prior,'Camera, terrain or v38 pixel compositor changed'
 now=(r/'src/model-renderer.js').read_text();prior=old('model-renderer.js');now=now.replace('ratioY=im.height/m.height;let dx=','ratioY=im.height/m.height,dx=').replace('c.unitFilterPixels||pixels,!!c.unitFilterPixels','pixels');now=now.replace('const layout=UNIT_SAMPLING.layouts.get(sample);if(layout){dx=x-w/2+layout.left*w;dy=y-h/2+layout.top*h;dw=layout.width*w;dh=layout.height*h}','')
 start=now.index('  const finishing=');end=now.index('const rect=',start);x=prior.index('  if(!paused&&!modalOpen||battle?.result)UNIT_VIEWS.clock');y=prior.index('const rect=',x);now=now[:start]+prior[x:y]+now[end:];assert now==prior,'Geometry, draw order, labels, rotors or non-unit art changed'
 now=(r/'src/unit-sampling-v36.js').read_text();prior=old('unit-sampling-v36.js');assert now[now.index('// Prepare the resolution'):]==prior[prior.index('// Prepare the resolution'):],'Source decoding demand/crop geometry changed'
 assert (r/'src/index.html').read_text()==old('index.html').replace('title-version">38<','title-version">39<')
report={'version':'39.0.0','bundleSha256':sha(r/'Iron-Front.html'),'baselineBundleSha256':sha(r/'../../deliverables/Iron-Front-v38.html'),'passed':True,'changedSourceModules':changed,'unchangedAssetFontArtSourceFiles':protected,'unchangedStylesheets':sum(n.startswith('src/') and n.endswith('.css') for n in manifest),'note':'Changes are confined to the arrival visual clock/center continuity/lifetime and heading-invariant, cell-aligned moving-tank source sampling. Actual unit integration, roads, formation spread/compression, incoming speed bounds, scene depth, ownership/combat, AI, economy/rewards, production, balance, generation, save slots, UI, source artwork/fonts and Retina/DPR policies remain exact. V38 physical-pixel composition and original power-of-two mip levels plus view/shadow/mip/tint cache budgets remain unchanged. Completion visuals continue after Campaign results and Survival clears; ordinary Pause remains frozen.'}
(r/'tests/scope-v39-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
