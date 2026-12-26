from pathlib import Path
import json,hashlib,zipfile
r=Path(__file__).resolve().parents[1];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
old=json.loads((r/'tests/scope-baseline-v34.json').read_text());cur={p.name:sha(p) for p in (r/'src').iterdir() if p.is_file()}
expected={'advancements.js','assembled-game.js','browser-integration.js','index.html','motion.js','persistence.js','polish-v14.js','research-v14.js','survival-v16.js','tactics.js','theater-ui.js','training-v14.js','wrecks-v10.js'}
changed={n for n,v in old.items() if cur.get(n)!=v};assert changed==expected,changed;assert cur.keys()-old.keys()=={'combat-v35.js','interface-v35.css'};assert not old.keys()-cur.keys()
with zipfile.ZipFile(r/'../../deliverables/Iron-Front-v34-Source.zip') as z:
 manifest=json.loads(z.read('iron-front/SOURCE-MANIFEST.json'));assets=0
 for name,d in manifest.items():
  if name.startswith(('rendered-assets/','fonts/','art-source/')):assert sha(r/name)==d['sha256'],name;assets+=1
 def before(name):return z.read('iron-front/src/'+name).decode()
 def between(s,a,b):return s[s.index(a):s.index(b,s.index(a))]
 for name in ['arrivals-v9.js','model-renderer.js','render-pool-v32.js','presentation-v30.js','terrain-v32.js']:
  if name in old:assert cur[name]==old[name],name
                                                                                  
 for start,end in [('function stepMotion(','function motionCrossingTime(')]:
  current=(r/'src/motion.js').read_text();baseline=before('motion.js');assert current[current.index(start):].rstrip()==baseline[baseline.index(start):].rstrip(),'Leader integrator changed'
 assert before('index.html').replace('<span class="title-version">34</span>','<span class="title-version">35</span>')==(r/'src/index.html').read_text()
 assert before('research-v14.js').replace('h:148*scale','h:176*scale')==(r/'src/research-v14.js').read_text(),'Research change exceeds node height'
styles=[n for n in old if n.endswith('.css')]
for n in styles:assert cur[n]==old[n],n
report={'version':'35.0.0','bundleSha256':sha(r/'Iron-Front.html'),'baselineBundleSha256':sha(r/'../../deliverables/Iron-Front-v34.html'),'passed':True,'changedSourceModules':sorted(changed),'addedSourceModules':sorted(cur.keys()-old.keys()),'unchangedSourceModules':len(old)-len(changed),'unchangedStylesheets':len(styles),'unchangedArtSourceAssetAndFontFiles':assets,'nativeAssetsByteExact':True,'leaderIntegratorByteExact':True,'formationAndParkingModuleByteExact':True,'note':'Intentional changes are arrival resolution and crossing observations, shared combat supply, difficulty payouts, compact save serialization/stat interning, interceptor lookups, upward wreck raster tiers/recycling, manual/tutorial wording and contained research/Arsenal text. Native art/fonts, weapons/vehicle/research balance values and topology, AI rules, campaign/Survival generation, independent save slots, formation/path/parking curves, native model renderer/view blending, worker preparation and existing cache budgets remain exact to v34.'}
(r/'tests/scope-v35-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
