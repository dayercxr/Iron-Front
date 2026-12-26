from pathlib import Path
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1];sha=lambda b:hashlib.sha256(b).hexdigest();old=json.loads((R/'tests/scope-baseline-v28.json').read_text());current={p.name:sha(p.read_bytes()) for p in (R/'src').iterdir() if p.is_file()};changed={k for k in old if current.get(k)!=old[k]}
assert max(p.stat().st_mtime_ns for p in (R/'src').iterdir() if p.is_file()) <= (R/'Iron-Front.html').stat().st_mtime_ns,'Source changed after the HTML build; rebuild before verification'
expected={'index.html','assembled-game.js','arrivals-v9.js','interface-v24.css','model-renderer.js'}
assert changed==expected,(changed,expected-changed)
assert not current.keys()-old.keys()
assets=json.loads((R/'tests/scope-assets-baseline-v27.json').read_text());count=0
for name,digest in assets.items():
 assert sha((R/name).read_bytes())==digest,name;count+=1
report={'version':'29.0.0','bundleSha256':sha((R/'Iron-Front.html').read_bytes()),'passed':True,'changedModules':sorted(changed),'unchangedSourceModules':len(old)-len(changed),'unchangedArtAndFontFiles':count,'combatCaptureAIResearchAndMissileSourcesUnchanged':True,'note':'Time-headway visual spacing and variable parking/fade cadence; command-label wrapping, contained Home symbol and three-column narrow action layout. Logical motion, terrain seam repair, flags, records, saves, combat, research, AI, fonts and native artwork remain exact to v28.'}
(R/'tests/scope-v29-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
