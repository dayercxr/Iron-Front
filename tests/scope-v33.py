from pathlib import Path
import hashlib,json,zipfile,re
r=Path(__file__).resolve().parents[1];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();old=json.loads((r/'tests/scope-baseline-v32.json').read_text());cur={p.name:sha(p) for p in (r/'src').iterdir() if p.is_file()};changed={k for k,v in old.items() if cur.get(k)!=v};allowed={'assembled-game.js','index.html','ai-v12.js','browser-integration.js','command-v11.js','interface-v22.js','persistence.js','settings-v9.js','survival-v16.js','theater.js','topology-v16.js'}
assert changed==allowed,changed^allowed
assert cur.keys()-old.keys()=={'survival-v33.js','interface-v33.css'}
protected=['motion.js','arrivals-v9.js','road-doctrine.js','tactics.js','balance-v14.js','operations.js','save-slots-v31.js','missiles-v22.js','missile-config-v22.js','ai-missiles-v23.js','flags-v14.js','garrisons-v22.js','hardpoints-v19.js','base-details-v21.js','base-definition-v18.js','materials-v20.js','terrain-hd.js','terrain-v17.js','terrain-surround-v23.js','catalogue-v30.js','research-v21-config.js','render-pool-v32.js','tank-finish-v32.js','presentation-v30.js','retina-v17.js','loading-v14.js','model-renderer.js']
for name in protected:assert cur[name]==old[name],name
styles=[name for name in old if name.endswith('.css')]
for name in styles:assert cur[name]==old[name],name
assets=0
with zipfile.ZipFile(r/'../../deliverables/Iron-Front-v32-Source.zip') as z:
 manifest=json.loads(z.read('iron-front/SOURCE-MANIFEST.json'))
 baselineTopology=z.read('iron-front/src/topology-v16.js').decode();currentTopology=(r/'src/topology-v16.js').read_text()
 def funcs(s):
  starts=list(re.finditer(r'^function (\w+)\(',s,re.M));return {m[1]:s[m.start():(starts[i+1].start() if i+1<len(starts) else len(s))] for i,m in enumerate(starts)}
 before,after=funcs(baselineTopology),funcs(currentTopology)
 for name in before:
  if name!='survivalMapRule':assert after[name]==before[name],name+' changed geometry'

 for name,d in manifest.items():
  if name.startswith(('rendered-assets/','fonts/')):assert sha(r/name)==d['sha256'],name;assets+=1
report={'version':'33.0.0','bundleSha256':sha(r/'Iron-Front.html'),'baselineBundleSha256':sha(r/'../../deliverables/Iron-Front-v32.html'),'passed':True,'changedSourceModules':sorted(changed),'newSourceModules':sorted(cur.keys()-old.keys()),'protectedModules':protected,'unchangedStylesheets':len(styles),'unchangedNativeArtAndFontFiles':assets,'note':'Convoy motion, parking, rendering, texture workers, native artwork, base/terrain/road geometry, balance statistics, research and separate save-slot structure stay exact to v32. Survival progression, seeded rival assignment, fresh supply, cleared-only records, save validation and AI decisions are intentionally changed. Existing CSS remains exact; one contained-dropdown stylesheet is added. Campaign generation is checked separately against all 150 v32 fingerprints.'}
(r/'tests/scope-v33-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
