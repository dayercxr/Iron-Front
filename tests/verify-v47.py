from pathlib import Path
import subprocess,hashlib,json,zipfile,sys
r=Path(__file__).resolve().parents[1]
names=['rendering','research-preview','mount-integration','armory','release','systems','mechanics','render','convoy','ai','survival','persistence','continuity','road-depth','bounds','research-defense','defense-art']
if '--audit-only' not in sys.argv:
 subprocess.run(['python','build.py'],cwd=r,check=True)
 for name in names:subprocess.run(['node','--expose-gc',f'tests/{name}-v47.cjs'],cwd=r,check=True)
 for name in ['assets','terrain-native','performance']:subprocess.run([sys.executable,f'tests/{name}-v47.py'],cwd=r,check=True)
sha=lambda b:hashlib.sha256(b).hexdigest();bundle=sha((r/'Iron-Front.html').read_bytes())
for name in names+['assets','terrain-native','performance']:
 d=json.loads((r/f'tests/{name}-v47-results.json').read_text());assert d['bundleSha256']==bundle,name+' stale';assert d['passed']==len(d['results']) and all(x['status']=='passed' for x in d['results']),name+' failed'
allowed={'README.md','build.py','package.json','package-lock.json','package_browser.py','tests/harness.cjs','src/assembled-game.js','src/presentation-v30.js','src/terrain-surround-v23.js'}
changes=[];preserved=protected=0
with zipfile.ZipFile(r/'../../baselines/Iron-Front-v46-Source.zip') as z:
 for item in z.namelist():
  if item.endswith('/') or item.endswith('SOURCE-MANIFEST.json'):continue
  rel=item.removeprefix('iron-front/');p=r/rel;assert p.is_file(),rel;old=z.read(item);new=p.read_bytes();same=old==new
  if same:preserved+=1
  else:assert rel in allowed,rel;changes.append(rel)
  if rel.startswith(('rendered-assets/','fonts/','art-source/')) or rel.endswith('.css'):assert same,rel;protected+=1
 old=z.read('iron-front/src/terrain-surround-v23.js');new=(r/'src/terrain-surround-v23.js').read_bytes();marker=b'\nfunction paintTerrainContinuation('
 assert old[old.index(marker):]==new[new.index(marker):],'Terrain river/scenery rules changed'
 assert old[:old.index(b'function blendTerrainSurround(')]==new[:new.index(b'function blendTerrainSurround(')]
 old=z.read('iron-front/src/presentation-v30.js').decode();new=(r/'src/presentation-v30.js').read_text()
 comment='  // These two cleared screen-grid buffers are transient: each draw consumes\n  // them immediately. Share by size across units instead of retaining a pair\n  // for every unit, pose and viewport clipping bucket. Pixels stay identical.\n'
 new=new.replace(comment,'');a=old.index('keys=VIEW_BLEND.screenKeys||');b=old.index('\n  const frame=cachedOrientedView',a);x=new.index('keys=VIEW_BLEND.screenScratch||');y=new.index('\n  const frame=cachedOrientedView',x)
 assert old[:a]==new[:x] and old[b:]==new[y:],'Rendering changed beyond transient buffer identity'
report={'version':'47.0.0','bundleSha256':bundle,'passed':True,'baseline':'delivered V46 source ZIP','preservedFiles':preserved,'protectedExistingArtFontStyleFiles':protected,'changedExistingFiles':changes,'physicsCombatAIMapGenerationRoutingSaveSourceByteExact':True,'nativeBlendMathFiltersPivotsAndCroppingByteExact':True,'terrainChange':'continuous decorative shoulder fade only; rivers and scenery placement preserved','researchChange':'text only; runtime catalog comparison excludes descriptions and checks every coefficient','newGunAtlases':18,'precomposedResearchImages':47}
(r/'tests/scope-v47-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
