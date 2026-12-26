from pathlib import Path
import hashlib,json
R=Path(__file__).resolve().parents[1];S=R/'src';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();original=json.loads((R/'tests/scope-baseline-v21.json').read_text())
allowed={'arrivals-v9.js','model-renderer.js','arsenal-v9.js','base-definition-v18.js','battle-effects.js','index.html','assembled-game.js','hardpoints-v19.js'}
new={'interface-v22.js','interface-v22.css','garrisons-v22.js','missiles-v22.js','missile-config-v22.js','silo-launch-v22.js'};changed=[];same=[]
for name,digest in original.items():
 p=S/name;assert p.exists(),name
 if sha(p)==digest:same.append(name)
 else:assert name in allowed,name;changed.append(name)
assert {p.name for p in S.iterdir() if p.is_file()}-original.keys()==new
protected=['motion.js','tactics.js','operations.js','theater.js','road-doctrine.js','persistence.js','balance-v14.js','topology-v16.js','ai-v12.js','research-v21-config.js','deck-v20.js','materials-v20.js','retina-v17.js','tank-details-v21.js','flags-v14.js','pause-v14.js','training-v14.js']
assert all(n in same for n in protected)
report={'version':'22.0.0','bundleSha256':sha(R/'Iron-Front.html'),'passed':True,'baseline':'Delivered v21 source hashes','changedModules':changed,'newModules':sorted(new),'protectedModules':protected,'note':'Core movement, capture, AI, roads, save validation, non-missile combat, native decode/worker budgets, flags and tutorial are unchanged. Intentional changes are cosmetic convoy/garrison behavior, missile stats/impacts/launch timing, UI, material de-graining, and two small airfield hardpoint-clearance corrections.'}
(R/'tests/scope-v22-results.json').write_text(json.dumps(report,indent=2)+'\n');print('Protected modules:',len(protected))
