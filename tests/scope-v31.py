                                                                                
from pathlib import Path
import json,hashlib,zipfile
r=Path(__file__).resolve().parents[1];sha=lambda b:hashlib.sha256(b).hexdigest()
old=json.loads((r/'tests/scope-baseline-v30.json').read_text());current={p.name:sha(p.read_bytes()) for p in (r/'src').iterdir() if p.is_file()};changed={k for k in old if current.get(k)!=old[k]}
allowed={'assembled-game.js','index.html','arsenal-v9.js','balance-v14.js','browser-integration.js','defenses-v10.js','interface-v21.js','interface-v22.js','interface-v23.js','legacy-engine.js','materials-v20.js','model-renderer.js','operations.js','pause-v14.js','persistence.js','presentation-v30.js','settings-v9.js','tactics.js','theater.js','training-v14.js'}
assert changed==allowed,changed^allowed
assert current.keys()-old.keys()=={'interface-v30-1.css','interface-v31.css','save-slots-v31.js'}
protected=['motion.js','arrivals-v9.js','road-doctrine.js','topology-v16.js','hardpoints-v19.js','base-details-v21.js','base-definition-v18.js','deck-v20.js','missiles-v22.js','missile-config-v22.js','ai-missiles-v23.js','flags-v14.js','garrisons-v22.js','tank-details-v21.js','terrain-hd.js','terrain-v17.js','terrain-surround-v23.js','catalogue-v30.js','research-v21-config.js','ai-v12.js','interface-v30.css']
for name in protected:assert current[name]==old[name],name
assets=0
with zipfile.ZipFile(r/'../../deliverables/Iron-Front-v30-Source.zip') as z:
 manifest=json.loads(z.read('iron-front/SOURCE-MANIFEST.json'))
 for path,data in manifest.items():
  if path.startswith('fonts/') or path.startswith('rendered-assets/'):
   assert sha((r/path).read_bytes())==data['sha256'],path;assets+=1
html=(r/'Iron-Front.html').read_bytes();report={'version':'31.0.0','bundleSha256':sha(html),'baselineBundleSha256':sha((r/'../../deliverables/Iron-Front-v30.html').read_bytes()),'passed':True,'changedSourceModules':sorted(changed),'newSourceModules':sorted(current.keys()-old.keys()),'protectedModules':protected,'unchangedNativeArtAndFontFiles':assets,'note':'Campaign generation and enemy campaign progression intentionally change for 50 missions. Approved convoy simulation/parking, routes, hardpoints, art, fonts, missile balance definitions, Survival AI and existing stylesheets remain byte exact.'}
(r/'tests/scope-v31-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
