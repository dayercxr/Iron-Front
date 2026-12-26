                                                                            
from pathlib import Path
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1];S=R/'src';sha=lambda b:hashlib.sha256(b).hexdigest()
allowed={'arrivals-v9.js','assembled-game.js','base-definition-v18.js','flags-v14.js','index.html','interface-v8.js','materials-v20.js','model-renderer.js','retina-v17.js','ui-v19.js','terrain-hd.js','research-v14.js'}
new={'interface-v21.css','interface-v21.js','base-details-v21.js','research-v21-config.js','missile-balance-v21.js','tank-details-v21.js'};changed=[];same=[]
original=json.loads((R/'tests/scope-baseline-v20.json').read_text())
for name,digest in original.items():
 p=S/name;assert p.exists(),name
 if digest==sha(p.read_bytes()):same.append(name)
 else:assert name in allowed,name;changed.append(name)
assert {p.name for p in S.iterdir() if p.is_file()}-original.keys()==new
protected=['motion.js','tactics.js','operations.js','theater.js','road-doctrine.js','persistence.js','balance-v12-config.js','balance-v14.js','research-depth-v14.js','survival-v16.js','topology-v16.js','ai-v12.js','silo-launch-v16.js','hardpoints-v19.js','deck-v20.js','audio-v9.js','audio-v11.js','pause-v14.js','training-v14.js']
assert all(n in same for n in protected)
report={'version':'21.0.0','bundleSha256':sha((R/'Iron-Front.html').read_bytes()),'passed':True,'baseline':'Preserved delivered Iron-Front-v20-Source.zip','changedModules':changed,'newModules':sorted(new),'unchangedModules':same,'protectedModules':protected,'note':'Core orders, vehicle combat, motion, AI, topology, save validation, hardpoints, launch effects, audio and restart/retire modules are byte-identical. New live overrides deliberately replace missile stats and the research catalog. Terrain changes its one-time readback hint; source art, geometry, paths and resolution remain unchanged.'}
(R/'tests/scope-v21-results.json').write_text(json.dumps(report,indent=2)+'\n');print('Protected modules identical:',len(protected))
