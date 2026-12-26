from pathlib import Path
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1];sha=lambda b:hashlib.sha256(b).hexdigest();old=json.loads((R/'tests/scope-baseline-v26.json').read_text());current={p.name:sha(p.read_bytes()) for p in (R/'src').iterdir() if p.is_file()};changed={k for k in old if current.get(k)!=old[k]}
assert changed=={'index.html','assembled-game.js','arrivals-v9.js','motion.js','command-v11.js','flags-v14.js','interface-v24.css'},changed
assert current.keys()-old.keys()=={'nations-v27.js'}
count=0
with zipfile.ZipFile(R.parent/'Iron-Front-v26-Source.zip') as z:
 for n in z.namelist():
  if any(n.startswith('iron-front/'+p+'/') for p in ['rendered-assets/runtime-v17','rendered-assets/details-v21','rendered-assets/units-v26','fonts']) and not n.endswith('/'):
   assert (R/n.removeprefix('iron-front/')).read_bytes()==z.read(n),n;count+=1
report={'version':'27.0.0','bundleSha256':sha((R/'Iron-Front.html').read_bytes()),'passed':True,'changedModules':sorted(changed),'newModules':['nations-v27.js'],'unchangedSourceModules':len(old)-len(changed),'unchangedArtAndFontFiles':count,'baseTerrainCombatCaptureAIResearchAndSaveSourcesUnchanged':True,'note':'Convoy pacing/docking, Vatican identity and square flag handling, native UH-1 replacement. Existing v26 asset files and all gameplay catalog/research/combat/capture/missile/AI/save code remain exact; movement timing changes uniformly for all owners and is independent of quality.'}
(R/'tests/scope-v27-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
