from pathlib import Path
import json,hashlib,zipfile
r=Path(__file__).resolve().parents[1]
sha=lambda b:hashlib.sha256(b).hexdigest()
allowed={'src/tactics.js','src/missiles-v22.js','src/unit-views-v37.js','src/assembled-game.js','build.py','package_browser.py','package.json','package-lock.json','README.md'}
changed=[];preserved=0;art=0
with zipfile.ZipFile(r/'../../upload/Iron-Front-v40-Source.zip') as z:
 for item in z.namelist():
  if item.endswith('/') or item.endswith('SOURCE-MANIFEST.json'):continue
  rel=item.removeprefix('iron-front/');p=r/rel
  assert p.is_file(),rel+' missing'
  same=sha(p.read_bytes())==sha(z.read(item))
  if not same:assert rel in allowed,'Unexpected modification: '+rel;changed.append(rel)
  else:preserved+=1
  if rel.startswith(('rendered-assets/','fonts/','art-source/')) or rel.endswith('.css'):
   assert same,rel+' art/style modified';art+=1
result={'version':'41.0.0','bundleSha256':sha((r/'Iron-Front.html').read_bytes()),'passed':True,'baseline':'supplied v40 source ZIP','preservedFiles':preserved,'protectedArtFontStyleFiles':art,'changedExistingFiles':changed}
(r/'tests/scope-v41-results.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result))
