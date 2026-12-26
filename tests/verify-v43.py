from pathlib import Path
import subprocess,hashlib,json,re,zipfile
r=Path(__file__).resolve().parents[1]
subprocess.run(['python','build.py'],cwd=r,check=True)
subprocess.run(['node','tests/release-v43.cjs'],cwd=r,check=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
current=(r/'Iron-Front.html').read_bytes();baseline=(r/'../../deliverables/Iron-Front-v42.html').read_bytes()
def without_style(s):
 a=s.index(b'<style>');b=s.index(b'</style>',a);return s[:a]+b'<style></style>'+s[b+8:]
assert without_style(current).replace(b"version:'43.0.0'",b"version:'42.0.0'")==without_style(baseline),'Non-style HTML or runtime logic changed'
allowed={'README.md','build.py','package.json','package-lock.json','package_browser.py','src/assembled-game.js'}
changed=[];preserved=0;protected=0
with zipfile.ZipFile(r/'../../deliverables/Iron-Front-v42-Source.zip') as z:
 for item in z.namelist():
  if item.endswith('/') or item.endswith('SOURCE-MANIFEST.json'):continue
  rel=item.removeprefix('iron-front/');p=r/rel;assert p.is_file(),rel
  same=sha(p.read_bytes())==sha(z.read(item))
  if not same:assert rel in allowed,rel;changed.append(rel)
  else:preserved+=1
  if rel.startswith(('rendered-assets/','fonts/','art-source/')) or rel.endswith('.css'):assert same,rel;protected+=1
report={'version':'43.0.0','bundleSha256':sha(current),'passed':True,'runtimeAndNonStyleHtmlByteExactExceptReleaseMarker':True,'preservedExistingFiles':preserved,'protectedOriginalArtFontStyles':protected,'changedExistingFiles':changed,'newStylesheet':'src/interface-v43.css','reviewCoverage':['Campaign mission list and chapter screen','Research viewport, navigation and inspector','Arsenal and base hardware','Settings and all three audio ranges','Nation selection, manual and pause content'],'browserValidation':'Chromium binary unavailable; rules and native-control compatibility reviewed; Canvas smoke regressions passed'}
(r/'tests/controls-v43-results.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))
