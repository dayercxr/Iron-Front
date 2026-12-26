from pathlib import Path
import subprocess,hashlib,json,zipfile,sys
r=Path(__file__).resolve().parents[1]
names=['research-defense','defense-art','armory','release','systems','mechanics','render','convoy','ai','survival','persistence','continuity','road-depth','bounds']
if '--audit-only' not in sys.argv:
 subprocess.run(['python','build.py'],cwd=r,check=True)
 for name in names:subprocess.run(['node','--expose-gc',f'tests/{name}-v46.cjs'],cwd=r,check=True)
 subprocess.run([sys.executable,'tests/performance-v46.py'],cwd=r,check=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
bundle=sha((r/'Iron-Front.html').read_bytes())
for name in names+['performance']:
 report=json.loads((r/f'tests/{name}-v46-results.json').read_text());assert report['bundleSha256']==bundle,name+' stale'
 assert report['passed']==len(report['results']) and all(x['status']=='passed' for x in report['results']),name+' failed'
allowed={'README.md','build.py','package.json','package-lock.json','package_browser.py','tests/harness.cjs','src/assembled-game.js','src/research-v14.js','src/defenses-v10.js'}
changes=[];preserved=protected=0
with zipfile.ZipFile(r/'../../baselines/Iron-Front-v45-Source.zip') as z:
 for item in z.namelist():
  if item.endswith('/') or item.endswith('SOURCE-MANIFEST.json'):continue
  rel=item.removeprefix('iron-front/');p=r/rel;assert p.is_file(),rel
  old=z.read(item);new=p.read_bytes();same=old==new
  if same:preserved+=1
  else:assert rel in allowed,rel;changes.append(rel)
  if rel.startswith(('rendered-assets/','fonts/','art-source/')) or rel.endswith('.css'):assert same,rel;protected+=1
 old=z.read('iron-front/src/defenses-v10.js');new=(r/'src/defenses-v10.js').read_bytes();assert old[:old.index(b'function hardwarePortrait(')]==new[:new.index(b'function hardwarePortrait(')],'Hardware combat/install rules changed'
 def fn(text,name):
  import re
  start=text.index('function '+name+'(');nextfn=re.search(r'\nfunction ',text[start+1:]);return text[start:start+1+nextfn.start()] if nextfn else text[start:].rstrip()
 old=z.read('iron-front/src/research-v14.js').decode();new=(r/'src/research-v14.js').read_text()
 for name in ['research','researchDetailMarkup','loadResearchPreview','selectTechnology','jumpTechnology','researchMatches','researchFocusIds','updateResearchFocus','toggleResearchLinks']:
  assert fn(old,name)==fn(new,name),name+' logic changed'
 assert fn(new,'researchLayout')==fn(old,'researchLayout').replace('local=TECH.filter(t=>branch<0||t.branch===branch)','local=researchVisiblePrograms(branch)')
report={'version':'46.0.0','bundleSha256':bundle,'passed':True,'baseline':'delivered V45 source ZIP','preservedFiles':preserved,'protectedExistingArtFontStyleFiles':protected,'changedExistingFiles':changes,'simulationMotionBalanceAIMapsSaveMaterialCachesAndArmorySourcesByteExact':True,'newArtwork':'two replacement atlases, six models x eight views, native 1024px; originals retained as historical source','researchEconomyPrerequisitesAndModuleEffectsPreserved':True}
(r/'tests/scope-v46-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
