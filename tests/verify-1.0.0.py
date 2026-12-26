from pathlib import Path
import subprocess,hashlib,json,sys
r=Path(__file__).resolve().parents[1]
names=['visual','armory','release','mechanics','bounds','ai','survival','systems']
if '--audit-only' not in sys.argv:
 subprocess.run([sys.executable,'build.py'],cwd=r,check=True)
 (r/'qa').mkdir(exist_ok=True)
 for name in names:subprocess.run(['node','--expose-gc',f'tests/{name}-1.0.0.cjs'],cwd=r,check=True)
 subprocess.run([sys.executable,'tests/assets-1.0.0.py'],cwd=r,check=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
bundle=sha(r/'Iron-Front.html');total=0
for name in names+['assets']:
 d=json.loads((r/f'tests/{name}-1.0.0-results.json').read_text())
 assert d['version']=='1.0.0' and d['bundleSha256']==bundle,name+' stale'
 assert d['passed']==len(d['results']) and all(x['status']=='passed' for x in d['results']),name+' failed'
 total+=d['passed']
reference=json.loads((r/'tests/reference-1.0.0.json').read_text())
assert sha(r/'src/assembled-game.js')==reference['assembledSourceSha256']
assert not list(r.glob('*Handover*'))
assert '<span class="title-version">1.0.0</span>' in (r/'Iron-Front.html').read_text()
report={'version':'1.0.0','bundleSha256':bundle,'passed':True,'checks':total,'reference':'V49 gameplay and artwork','executableSourceSha256':reference['assembledSourceSha256'],'allEmbeddedArtworkIdentical':True,'handoverDocuments':0,'backend':'native Canvas and instrumented DOM; no new live-browser or target-Mac timing measurement'}
(r/'tests/scope-1.0.0-results.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))
