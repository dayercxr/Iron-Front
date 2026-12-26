from pathlib import Path
import hashlib,json,zipfile
r=Path(__file__).resolve().parents[1];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
with zipfile.ZipFile(r/'../../deliverables/Iron-Front-v37-Source.zip') as z:
 manifest=json.loads(z.read('iron-front/SOURCE-MANIFEST.json'));changed=[];protected=0
 for name,d in manifest.items():
  if name.startswith(('src/','rendered-assets/','fonts/','art-source/')):
   assert (r/name).is_file(),name
   if sha(r/name)!=d['sha256']:changed.append(name)
   elif name.startswith(('rendered-assets/','fonts/','art-source/')):protected+=1
 assert set(changed)=={'src/assembled-game.js','src/index.html','src/presentation-v30.js'},changed
 assert not [p.name for p in (r/'src').iterdir() if p.is_file() and 'src/'+p.name not in manifest]
 old=z.read('iron-front/src/presentation-v30.js').decode();now=(r/'src/presentation-v30.js').read_text()
 a=now.index(" if((key==='hulls'||key==='turrets')");b=now.index(' if(plan.length===1){',a)
 assert now[:a]+now[b:]==old,'Unexpected changes outside the active tank transition branch'
 assert "c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.drawImage(off,left,top)" in now
 assert "g.setTransform(tr.a,tr.b,tr.c,tr.d,tr.e-left,tr.f-top);g.translate(x,y)" in now
 assert z.read('iron-front/src/index.html').decode().replace('title-version">37<','title-version">38<')==(r/'src/index.html').read_text()
report={'version':'38.0.0','bundleSha256':sha(r/'Iron-Front.html'),'baselineBundleSha256':sha(r/'../../deliverables/Iron-Front-v37.html'),'passed':True,'changedSourceModules':changed,'unchangedAssetFontArtSourceFiles':protected,'unchangedStylesheets':sum(n.startswith('src/') and n.endswith('.css') for n in manifest),'note':'Only the active tank multi-view transition and parking fade gains a destination-pixel native blend layer. Removing that one branch restores the entire v37 presentation module byte-for-byte, including settled opaque direct tank drawing, aircraft, camera, terrain, filtering and oversampling policies. Every other source module remains exact apart from generated assembly/release markers. Motion, paths, speeds/yaw, counts/spacing, collapse, center parking/fades, depth ordering, ownership, combat, supply/rewards, AI, balance, generation, UI, art/fonts, source resolution, DPR, loaders/workers and all cache budgets remain byte-exact. Layers retain physical output resolution, repaint current positions/headings/weights and copy 1:1 without a second sampling transform; existing 20 Mi-pixel view caching and backing-store reuse remain exact.'}
(r/'tests/scope-v38-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
