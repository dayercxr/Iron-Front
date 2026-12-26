from pathlib import Path
import subprocess,hashlib,json,zipfile,sys
r=Path(__file__).resolve().parents[1]
names=['smooth-memory','armory','release','systems','mechanics','render','convoy','ai','survival','persistence','continuity','road-depth','bounds']
                                                                              
if '--audit-only' not in sys.argv:
 subprocess.run(['python','build.py'],cwd=r,check=True)
 for name in names:subprocess.run(['node','--expose-gc',f'tests/{name}-v45.cjs'],cwd=r,check=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
bundle=sha((r/'Iron-Front.html').read_bytes())
for name in names:
 report=json.loads((r/f'tests/{name}-v45-results.json').read_text());assert report['bundleSha256']==bundle,name+' stale'
 assert report['passed']==len(report['results']) and all(x['status']=='passed' for x in report['results']),name+' failed'
allowed={'README.md','build.py','package.json','package-lock.json','package_browser.py','tests/harness.cjs','src/assembled-game.js','src/materials-v20.js','src/model-renderer.js','src/unit-views-v37.js'}
changes=[];preserved=protected=0
with zipfile.ZipFile(r/'../../baselines/Iron-Front-v44-Source.zip') as z:
 for item in z.namelist():
  if item.endswith('/') or item.endswith('SOURCE-MANIFEST.json'):continue
  rel=item.removeprefix('iron-front/');p=r/rel;assert p.is_file(),rel
  old=z.read(item);new=p.read_bytes();same=old==new
  if same:preserved+=1
  else:assert rel in allowed,rel;changes.append(rel)
  if rel.startswith(('rendered-assets/','fonts/','art-source/')) or rel.endswith('.css'):assert same,rel;protected+=1
 old=z.read('iron-front/src/model-renderer.js')
 expected=old.replace(b'unitHeadingPose(item.token,item.i===0?g.hullAngle:item.angle,g.turretAngle||0)',b'unitHeadingPose(item.token,item.i===0?convoyHullBearing(g):item.angle,g.turretAngle||0,item.i===0?g.hullAngle:item.angle)')
 assert (r/'src/model-renderer.js').read_bytes()==expected,'Unexpected renderer/depth/model change'
 old=z.read('iron-front/src/unit-views-v37.js').decode()
 expected=old.replace('function unitHeadingPose(token,hull,turret){','function unitHeadingPose(token,hull,turret,referenceHull=hull){').replace("unitHeadingAxis(state,'hull','hullRate',hull,24,Math.PI/120,dt);","unitHeadingAxis(state,'hull','hullRate',hull,24,Math.PI/120,dt,referenceHull);").replace('function unitHeadingAxis(state,key,rate,target,frequency,limit,dt){','function unitHeadingAxis(state,key,rate,target,frequency,limit,dt,reference=target){').replace(' if(Math.abs(next-goal)>limit){next=goal+Math.sign(next-goal)*limit;velocity=(next-state[key])/dt}'," const physical=reference===target?goal:state[key]+Math.atan2(Math.sin(reference-state[key]),Math.cos(reference-state[key]));\n if(Math.abs(next-physical)>limit){next=physical+Math.sign(next-physical)*limit;velocity=(next-state[key])/dt}")
 assert (r/'src/unit-views-v37.js').read_text()==expected,'Unexpected model pivot/view change'
report={'version':'45.0.0','bundleSha256':bundle,'passed':True,'baseline':'delivered v44 source ZIP','preservedFiles':preserved,'protectedArtFontStyleFiles':protected,'changedExistingFiles':changes,'physicalMotionRoadGenerationBalanceCombatSaveArmorySourcesByteExact':True,'rendererChange':'tank display heading arguments only; positions, depth and model drawing preserved','newRuntimeSource':'src/road-bearing-v45.js'}
(r/'tests/scope-v45-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
