from pathlib import Path
import subprocess,hashlib,json,zipfile,sys
r=Path(__file__).resolve().parents[1];names=['visual','armory','release','mechanics','bounds']
if '--audit-only' not in sys.argv:
 subprocess.run(['python','build.py'],cwd=r,check=True)
 for name in names:subprocess.run(['node','--expose-gc',f'tests/{name}-v48.cjs'],cwd=r,check=True)
 subprocess.run([sys.executable,'tests/assets-v48.py'],cwd=r,check=True)
sha=lambda b:hashlib.sha256(b).hexdigest();bundle=sha((r/'Iron-Front.html').read_bytes())
for name in names+['assets']:
 d=json.loads((r/f'tests/{name}-v48-results.json').read_text());assert d['bundleSha256']==bundle,name+' stale';assert d['passed']==len(d['results']) and all(x['status']=='passed' for x in d['results']),name+' failed'
allowed={'README.md','build.py','package.json','package-lock.json','package_browser.py','tests/harness.cjs','src/assembled-game.js'};changes=[];preserved=protected=0
with zipfile.ZipFile(r/'../../baselines/Iron-Front-v47-Source.zip') as z:
 for item in z.namelist():
  if item.endswith('/') or item.endswith('SOURCE-MANIFEST.json'):continue
  rel=item.removeprefix('iron-front/');p=r/rel;assert p.is_file(),rel;old=z.read(item);new=p.read_bytes();same=old==new
  if same:preserved+=1
  else:assert rel in allowed,rel;changes.append(rel)
  if rel.startswith(('rendered-assets/','fonts/','art-source/')) or rel.endswith('.css'):assert same,rel;protected+=1
 old=z.read('iron-front/src/assembled-game.js');new=(r/'src/assembled-game.js').read_bytes();assert old==new.replace(b"version:'48.0.0'",b"version:'47.0.0'"),'Executable logic changed beyond release identity'
report={'version':'48.0.0','bundleSha256':bundle,'passed':True,'baseline':'delivered V47 source ZIP','preservedFiles':preserved,'protectedExistingArtFontStyleFiles':protected,'changedExistingFiles':changes,'allExecutableJavaScriptByteExactApartFromReleaseMarker':True,'newArtwork':'18 conventional gun sheets x 16 native views and 3 refreshed research portraits','preserved':'all balance, research copy, mechanics, physics, saves, V47 preview loading, camera allocation reuse and terrain edges'}
(r/'tests/scope-v48-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
