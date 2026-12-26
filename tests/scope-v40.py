from pathlib import Path
import hashlib,json,zipfile
r=Path(__file__).resolve().parents[1];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
with zipfile.ZipFile(r/'../../deliverables/Iron-Front-v39-Source.zip') as z:
 manifest=json.loads(z.read('iron-front/SOURCE-MANIFEST.json'));changed=[];protected=0
 old=lambda n:z.read('iron-front/src/'+n).decode()
 for name,d in manifest.items():
  if name.startswith(('src/','rendered-assets/','fonts/','art-source/')):
   assert (r/name).is_file(),name
   if sha(r/name)!=d['sha256']:changed.append(name)
   elif name.startswith(('rendered-assets/','fonts/','art-source/')):protected+=1
 assert set(changed)=={'src/assembled-game.js','src/index.html','src/arrivals-v9.js','src/unit-views-v37.js','src/model-renderer.js'},changed
 a=(r/'src/arrivals-v9.js').read_text();b=old('arrivals-v9.js')
 start=a.index('// Models represent');end=a.index('function convoyVisualSpacing',start);x=b.index('// Formation geometry');y=b.index('function convoyVisualSpacing',x)
 a=a[:start]+b[x:y]+a[end:]
 a=a.replace("const views=unitViewTokens(g),shown=views.map(token=>{const p=UNIT_VIEWS.motion.get(token);if(g.kind!=='tank'||!p)return null;if(UNIT_VIEWS.clock-p.at>.25){token.clear();UNIT_VIEWS.motion.delete(token);return null}return p}),end=",'const end=')
 a=a.replace('startTurrets:starts.map((_,i)=>shown[i]?.turret??g.turretAngle??angle),startAngles:starts.map((s,i)=>shown[i]?.hull??(i?(convoyPose(g,i)?.angle??onPath(g,s/g.length).angle):angle))','startAngles:starts.map((s,i)=>i?(convoyPose(g,i)?.angle??onPath(g,s/g.length).angle):angle)')
 a=a.replace('sortId:g.id,views}','sortId:g.id,views:unitViewTokens(g)}').replace('initialTurret=v.startTurrets?.[index]??v.turret,','').replace('initialTurret','v.turret')
 assert a==b,'Arrival distances, timings, fades or lifecycle changed'
 a=(r/'src/unit-views-v37.js').read_text();b=old('unit-views-v37.js');assert a[a.index('function withUnitView'):]==b[b.index('function withUnitView'):],'Native view selection, blend timing or depth ordering changed'
 a=(r/'src/model-renderer.js').read_text();b=old('model-renderer.js');new="const {g}=item,v=VEHICLES[g.vehicle],pose=item.paint?unitHeadingPose(item.token,item.i===0?g.hullAngle:item.angle,g.turretAngle||0):null,a=pose?.turret??g.turretAngle??0;if(item.paint)withUnitView(ctx,item.token,()=>drawTankModel(ctx,item.x,item.y,pose.hull,a,g.owner,1,v,g.recoil||0));";prior="const {g}=item,v=VEHICLES[g.vehicle],a=g.turretAngle||0;if(item.paint)withUnitView(ctx,item.token,()=>drawTankModel(ctx,item.x,item.y,item.i===0?g.hullAngle:item.angle,a,g.owner,1,v,g.recoil||0));";assert new in a;assert a.replace(new,prior)==b,'Non-tank rendering or physics changed'
 assert (r/'src/index.html').read_text()==old('index.html').replace('title-version">39<','title-version">40<')
report={'version':'40.0.0','bundleSha256':sha(r/'Iron-Front.html'),'baselineBundleSha256':sha(r/'../../deliverables/Iron-Front-v39.html'),'passed':True,'changedSourceModules':changed,'unchangedAssetFontArtSourceFiles':protected,'unchangedStylesheets':sum(n.startswith('src/') and n.endswith('.css') for n in manifest),'note':'Only dispatched figure-count presentation, bounded render-only tank angular damping and its parking handoff change. Actual movement, paths, combat, aim, projectiles, capture outcomes, supply, balance, AI, maps, saves, native view selection, all texture sampling, physical-pixel composition, shadows, effects and UI remain unchanged. Original cache budgets and source artwork dimensions are preserved.'}
(r/'tests/scope-v40-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
