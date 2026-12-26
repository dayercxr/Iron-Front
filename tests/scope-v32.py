from pathlib import Path
import hashlib,json,zipfile
r=Path(__file__).resolve().parents[1];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();old=json.loads((r/'tests/scope-baseline-v31.json').read_text());cur={p.name:sha(p) for p in (r/'src').iterdir() if p.is_file()};changed={k for k,v in old.items() if cur.get(k)!=v};allowed={'assembled-game.js','index.html','loading-v14.js','model-renderer.js','presentation-v30.js','retina-v17.js','tank-details-v21.js'}
assert changed==allowed,changed^allowed
assert cur.keys()-old.keys()=={'render-pool-v32.js','tank-finish-v32.js'}
protected=['motion.js','arrivals-v9.js','road-doctrine.js','topology-v16.js','tactics.js','balance-v14.js','ai-v12.js','operations.js','theater.js','browser-integration.js','persistence.js','save-slots-v31.js','missiles-v22.js','missile-config-v22.js','ai-missiles-v23.js','flags-v14.js','garrisons-v22.js','hardpoints-v19.js','base-details-v21.js','base-definition-v18.js','materials-v20.js','terrain-hd.js','terrain-v17.js','terrain-surround-v23.js','catalogue-v30.js','research-v21-config.js']
for name in protected:assert cur[name]==old[name],name
styles=[name for name in old if name.endswith('.css')]
for name in styles:assert cur[name]==old[name],name
assets=0
with zipfile.ZipFile(r/'../../deliverables/Iron-Front-v31-Source.zip') as z:
 manifest=json.loads(z.read('iron-front/SOURCE-MANIFEST.json'))
 for name,d in manifest.items():
  if name.startswith(('rendered-assets/','fonts/')):assert sha(r/name)==d['sha256'],name;assets+=1
report={'version':'32.0.0','bundleSha256':sha(r/'Iron-Front.html'),'baselineBundleSha256':sha(r/'../../deliverables/Iron-Front-v31.html'),'passed':True,'changedSourceModules':sorted(changed),'newSourceModules':sorted(cur.keys()-old.keys()),'protectedModules':protected,'unchangedStylesheets':len(styles),'unchangedNativeArtAndFontFiles':assets,'note':'Simulation, convoy physics, parking, AI, maps, balance, save slots, research, base/terrain geometry, native encoded artwork and CSS stay exact to v31. Native tank decode finishing intentionally repairs roof labels and refines two Abrams engine decks. Renderer caches and loading preparation change only presentation scheduling.'}
(r/'tests/scope-v32-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
