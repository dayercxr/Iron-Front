from pathlib import Path
import json,hashlib,tempfile,shutil,subprocess,sys,zipfile,stat
r=Path(__file__).resolve().parent
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
subprocess.run([sys.executable,'tests/verify-1.0.0.py','--audit-only'],cwd=r,check=True)
names=json.loads((r/'SOURCE-FILES.json').read_text())
assert len(names)==len(set(names))
files=[]
for name in names:
 p=Path(name)
 assert not p.is_absolute() and '..' not in p.parts and (p==Path('.gitignore') or not any(x.startswith('.') for x in p.parts))
 assert 'handover' not in p.name.lower()
 p=r/p;assert p.is_file() and not p.is_symlink(),name;files.append(p)
manifest={str(p.relative_to(r)):{'bytes':p.stat().st_size,'sha256':sha(p)} for p in files}
(r/'SOURCE-MANIFEST.json').write_text(json.dumps(manifest,indent=2)+'\n')
bundle=sha(r/'Iron-Front.html')
privacy=json.loads((r/'tests/public-release-1.0.0-results.json').read_text())
assert privacy['passed'] and privacy['version']=='1.0.0' and privacy['bundleSha256']==bundle
with tempfile.TemporaryDirectory(prefix='iron-front-rebuild-') as tmp:
 clean=Path(tmp)/'iron-front';clean.mkdir()
 for p in files:
  dest=clean/p.relative_to(r);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,dest)
 subprocess.run([sys.executable,'build.py'],cwd=clean,check=True,capture_output=True)
 assert sha(clean/'Iron-Front.html')==bundle,'Clean build differs'
output=r.parent/'Iron-Front-1.0.0-Source.zip'
with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in files+[r/'SOURCE-MANIFEST.json']:
  info=zipfile.ZipInfo('iron-front/'+str(p.relative_to(r)),date_time=(1980,1,1,0,0,0))
  info.create_system=3;info.external_attr=(stat.S_IFREG|0o644)<<16
  z.writestr(info,p.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=6)
with zipfile.ZipFile(output) as z:assert z.testzip() is None
receipt={'archive':output.name,'files':len(files)+1,'bytes':output.stat().st_size,'bundleSha256':bundle,'cleanSourceRebuildByteIdentical':True,'archiveMetadataNormalized':True}
(r/'qa').mkdir(exist_ok=True);(r/'qa/package-1.0.0.json').write_text(json.dumps(receipt,indent=2)+'\n')
print(json.dumps(receipt))
