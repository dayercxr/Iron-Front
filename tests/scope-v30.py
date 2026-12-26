from pathlib import Path
import hashlib,json
R=Path(__file__).resolve().parents[1];sha=lambda b:hashlib.sha256(b).hexdigest()
old=json.loads((R/'tests/scope-baseline-v29.json').read_text());current={p.name:sha(p.read_bytes()) for p in (R/'src').iterdir() if p.is_file()}
changed={k for k in old if current.get(k)!=old[k]}
expected={'index.html','assembled-game.js','model-renderer.js','command-v11.js','research-v11.js','retina-v17.js','theater-ui.js','interface-v22.js'}
assert changed==expected,(changed,expected-changed)
assert current.keys()-old.keys()=={'catalogue-v30.js','presentation-v30.js','interface-v30.css'}
assert max(p.stat().st_mtime_ns for p in (R/'src').iterdir() if p.is_file())<=(R/'Iron-Front.html').stat().st_mtime_ns
assets=json.loads((R/'tests/scope-assets-baseline-v27.json').read_text())
for name,digest in assets.items():assert sha((R/name).read_bytes())==digest,name
                                                                           
a=R/'rendered-assets/aviation-v27';m=json.loads((a/'manifest.json').read_text())
for key,meta in m['physical'].items():assert sha((a/(key+'.webp')).read_bytes())==meta['sha256']
report={'version':'30.0.0','bundleSha256':sha((R/'Iron-Front.html').read_bytes()),'passed':True,'changedModules':sorted(changed),'newModules':sorted(current.keys()-old.keys()),'unchangedSourceModules':len(old)-len(changed),'unchangedArtAndFontFiles':len(assets)+1,'approvedConvoyMotionAndArrivalSourcesByteExact':True,'combatCaptureAIAndMissileSourcesByteExact':True,'note':'Scoped continuous renderer/camera, national flag display and roster/doctrine additions. Approved path physics, spacing, collapse, center-only parking, ordered fade, saves, combat, AI, missile balance and old native art remain byte-exact to v29.'}
(R/'tests/scope-v30-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
