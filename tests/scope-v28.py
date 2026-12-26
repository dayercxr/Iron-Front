from pathlib import Path
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1];sha=lambda b:hashlib.sha256(b).hexdigest();old=json.loads((R/'tests/scope-baseline-v27.json').read_text());current={p.name:sha(p.read_bytes()) for p in (R/'src').iterdir() if p.is_file()};changed={k for k in old if current.get(k)!=old[k]}
expected={'index.html','assembled-game.js','arrivals-v9.js','motion.js','command-v11.js','nations-v27.js','flags-v14.js','interface-v24.css','browser-integration.js','interface-v22.js','terrain-hd.js'}
assert changed==expected,(changed,expected-changed)
assert not current.keys()-old.keys()
assets=json.loads((R/'tests/scope-assets-baseline-v27.json').read_text());count=0
for name,digest in assets.items():
 assert sha((R/name).read_bytes())==digest,name;count+=1
report={'version':'28.0.0','bundleSha256':sha((R/'Iron-Front.html').read_bytes()),'passed':True,'changedModules':sorted(changed),'unchangedSourceModules':len(old)-len(changed),'unchangedArtAndFontFiles':count,'combatCaptureAIResearchAndMissileSourcesUnchanged':True,'note':'Restored v26 leader motion (removed v27 pacing), cosmetic column closure, consistent flag display format, visible level-based Survival records with save-time record retention, opaque native terrain edges. No art resolution, base design, weapon stats, collision or research change.'}
(R/'tests/scope-v28-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
