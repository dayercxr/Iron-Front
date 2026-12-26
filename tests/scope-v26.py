from pathlib import Path
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1];sha=lambda b:hashlib.sha256(b).hexdigest()
baseline=json.loads((R/'tests/scope-baseline-v25.json').read_text());current={p.name:sha(p.read_bytes()) for p in (R/'src').iterdir() if p.is_file()}
changed={k for k in baseline if current.get(k)!=baseline[k]};added=current.keys()-baseline.keys()
allowed={'interface-v22.js','interface-v24.js','interface-v24.css','index.html','assembled-game.js','motion.js','arrivals-v9.js','command-v11.js','research-v21-config.js','research-v14.js','arsenal-v9.js'}
assert changed==allowed,(changed,allowed);assert added=={'singapore-v26.js'},added
for name in ['tactics.js','persistence.js','missiles-v22.js','balance-v14.js','hardpoints-v19.js','base-definition-v18.js','garrisons-v22.js','ai-v12.js','ai-missiles-v23.js','road-doctrine.js','theater.js','deck-v20.js','terrain-hd.js','readability-v15.js','materials-v20.js','tank-details-v21.js','retina-v17.js']:
 assert current[name]==baseline[name],name
count=0
with zipfile.ZipFile(R.parent/'Iron-Front-v25-Source.zip') as z:
 for n in z.namelist():
  if any(n.startswith('iron-front/'+folder+'/') for folder in ['rendered-assets/runtime-v17','rendered-assets/details-v21','fonts']) and not n.endswith('/'):
   p=R/n.removeprefix('iron-front/');assert p.read_bytes()==z.read(n),n;count+=1
report={'version':'26.0.0','bundleSha256':sha((R/'Iron-Front.html').read_bytes()),'passed':True,'changedModules':sorted(changed),'addedModules':sorted(added),'unchangedSourceModules':len(baseline)-len(changed),'unchangedProductionAssetsAndFonts':count,'baseGeometryMountsTerrainAndMaterialsUnchanged':True,'combatCaptureMissileAIAndPersistenceSourcesUnchanged':True,'note':'New catalogue hooks and doctrine, home-only framing, bounded convoy motion/parking and research connection routing. Existing base art, hardpoint geometry, terrain, quality controls and core damage/capture/save systems remain exact v25.'}
(R/'tests/scope-v26-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
