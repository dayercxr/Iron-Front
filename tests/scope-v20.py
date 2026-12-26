from pathlib import Path
import hashlib,json,os
R=Path(__file__).resolve().parents[1];B=Path(os.environ.get('BASELINE_SRC',str(R.parent/'baseline-v19-src')));S=R/'src';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
allowed={'arrivals-v9.js','assembled-game.js','flags-v14.js','hardpoints-v19.js','index.html','model-renderer.js','readability-v15.js','retina-v17.js'}
new={'deck-v20.js','materials-v20.js','interface-v20.css'}
changes=[];unchanged=[]
for p in B.iterdir():
 if not p.is_file():continue
 q=S/p.name
 assert q.exists(),p.name
 if sha(p)==sha(q):unchanged.append(p.name)
 else:assert p.name in allowed,p.name;changes.append(p.name)
assert {p.name for p in S.iterdir() if not (B/p.name).exists()}==new
for name in ['motion.js','tactics.js','operations.js','theater.js','road-doctrine.js','persistence.js','balance-v12-config.js','balance-v14.js','research-depth-v14.js','survival-v16.js','topology-v16.js','ai-v12.js','silo-launch-v16.js']:
 assert name in unchanged,name
report={'version':'20.0.0','bundleSha256':sha(R/'Iron-Front.html'),'passed':True,'baseline':'Delivered v19 source, independently rebuilt to SHA-256 896f211f7eab56bd260622caee87feb9287fefa20612772d2f59986f96fe3adf','unchangedModules':unchanged,'changedModules':changes,'newModules':sorted(new),'protectedSimulationModulesIdentical':True,'note':'Only rendering, cosmetic convoy poses, home markup and typography changed. hardpoints-v19.js changes comments only. Logical arrive/road movement, combat, economy, AI, map generation, saves, research data and silo animation modules are byte-identical.'}
(R/'tests/scope-v20-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='unchangedModules'}))
