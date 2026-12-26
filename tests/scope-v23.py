from pathlib import Path
import hashlib,json
R=Path(__file__).resolve().parents[1];S=R/'src';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();original=json.loads((R/'tests/scope-baseline-v22.json').read_text())
allowed={'arrivals-v9.js','arsenal-v9.js','command-v11.js','defenses-v10.js','research-v14.js','interface-v22.js','index.html','assembled-game.js','pause-v14.js','model-renderer.js','terrain-hd.js','readability-v15.js','deck-v20.js','theater-ui.js','balance-v14.js','missiles-v22.js','missile-config-v22.js'}
new={'interface-v23.js','interface-v23.css','ai-missiles-v23.js','terrain-surround-v23.js'};changed=[];same=[]
for name,digest in original.items():
 p=S/name;assert p.exists(),name
 if sha(p)==digest:same.append(name)
 else:assert name in allowed,name;changed.append(name)
assert {p.name for p in S.iterdir() if p.is_file()}-original.keys()==new
protected=['motion.js','tactics.js','operations.js','theater.js','road-doctrine.js','persistence.js','topology-v16.js','ai-v12.js','research-v21-config.js','materials-v20.js','retina-v17.js','tank-details-v21.js','flags-v14.js','training-v14.js','silo-launch-v22.js','garrisons-v22.js','base-definition-v18.js','hardpoints-v19.js','battle-effects.js']
assert all(n in same for n in protected)
report={'version':'23.0.0','bundleSha256':sha(R/'Iron-Front.html'),'passed':True,'baseline':'Delivered v22 source hashes','changedModules':changed,'newModules':sorted(new),'protectedModules':protected,'note':'Intentional changes: interface presentation, cosmetic convoy timing, complete edge scenery, missile production cycles and silo fortification production, bounded missile AI targeting. Core routing, movement, capture, mobile AI, damage rules, native assets, worker budgets and training remain unchanged.'}
(R/'tests/scope-v23-results.json').write_text(json.dumps(report,indent=2)+'\n');print('Protected modules:',len(protected))
