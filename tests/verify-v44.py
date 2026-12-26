from pathlib import Path
import subprocess,hashlib,json,zipfile
r=Path(__file__).resolve().parents[1]
subprocess.run(['python','build.py'],cwd=r,check=True)
for name in ['armory','release']:
 subprocess.run(['node','--expose-gc','tests/'+name+'-v44.cjs'],cwd=r,check=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
html=(r/'Iron-Front.html').read_bytes()
allowed={'README.md','build.py','package.json','package-lock.json','package_browser.py','src/assembled-game.js','src/arsenal-ui.js','src/arsenal-v9.js','src/model-renderer.js'}
changes=[];preserved=0;protected=0
with zipfile.ZipFile(r/'../../baselines/Iron-Front-v43-Source.zip') as z:
 for item in z.namelist():
  if item.endswith('/') or item.endswith('SOURCE-MANIFEST.json'):continue
  rel=item.removeprefix('iron-front/');p=r/rel;assert p.is_file(),rel
  old=z.read(item);new=p.read_bytes();same=old==new
  if not same:assert rel in allowed,rel;changes.append(rel)
  else:preserved+=1
  if rel.startswith(('rendered-assets/','fonts/','art-source/')) or rel.endswith('.css'):assert same,rel;protected+=1
  if rel=='src/model-renderer.js':assert new==old.replace(b'...ART.frameUse,...(!home',b'...ART.frameUse,...(ART.armoryPins||[]),...(!home')
  if rel=='src/arsenal-v9.js':assert new==old.replace(b'function cleanupDialogObservers(){',b'function cleanupDialogObservers(){ART.armoryPins=null;')
                                                                                         
 old=z.read('iron-front/src/arsenal-ui.js');new=(r/'src/arsenal-ui.js').read_bytes();marker=b'\nfunction gunPortrait('
 assert old[old.index(marker):]==new[new.index(marker):]
 a=old.index(b'function showGunShop(');assert old[:a]==new[:a]
 original=old[old.index(b'  openModal(`',a)+len(b'  openModal('):old.index(b'\nfunction gunPortrait(',a)].strip()[:-3].rstrip()
 current=new[new.index(b'function gunShopMarkup(n){return ')+len(b'function gunShopMarkup(n){return '):new.index(b'\nfunction armoryImageReady(')].rstrip()[:-1]
 assert original==current,'Armory markup or card/stat rules changed'
report={'version':'44.0.0','bundleSha256':sha(html),'passed':True,'baseline':'recovered delivered v43 source ZIP','preservedFiles':preserved,'protectedArtFontStyleFiles':protected,'changedExistingFiles':changes,'simulationBalanceSaveAndRenderingSourcesPreserved':True,'renderCacheChange':'temporary armory atlas pins only','originalPortraitRendererPreserved':True}
(r/'tests/scope-v44-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
