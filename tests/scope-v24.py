from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[1];S=R/'src';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
original=json.loads((R/'tests/scope-baseline-v23.json').read_text());allowed={'arrivals-v9.js','pause-v14.js','interface-v21.js','interface-v22.js','interface-v23.js','index.html','assembled-game.js'};new={'interface-v24.js','interface-v24.css'};changed=[];same=[]
for name,value in original.items():
 p=S/name;assert p.exists(),name
 if sha(p)==value:same.append(name)
 else:assert name in allowed,name;changed.append(name)
assert {p.name for p in S.iterdir() if p.is_file()}-original.keys()==new
protected=['motion.js','tactics.js','operations.js','theater.js','road-doctrine.js','persistence.js','topology-v16.js','ai-v12.js','ai-missiles-v23.js','missiles-v22.js','missile-config-v22.js','balance-v14.js','research-v21-config.js','materials-v20.js','retina-v17.js','model-renderer.js','terrain-hd.js','terrain-surround-v23.js','tank-details-v21.js','base-definition-v18.js','readability-v15.js','deck-v20.js','hardpoints-v19.js','garrisons-v22.js','flags-v14.js','silo-launch-v22.js','battle-effects.js','training-v14.js']
assert all(n in same for n in protected)
report={'version':'24.0.0','bundleSha256':sha(R/'Iron-Front.html'),'passed':True,'baseline':'Delivered v23 source hashes','changedModules':changed,'newModules':sorted(new),'protectedModules':protected,'note':'Only cosmetic convoy/parking, campaign resume entry routes, title and Pause presentation/lifecycle changed. Core movement, combat, captures, balance/AI, native art, terrain, save validation and worker budgets are exact v23 sources.'}
(R/'tests/scope-v24-results.json').write_text(json.dumps(report,indent=2)+'\n');print('Protected modules:',len(protected))
