from pathlib import Path
import subprocess,os,json,hashlib
r=Path(__file__).resolve().parents[1];os.chdir(r);(r/'qa').mkdir(exist_ok=True)
names=['continuity','continuity-browser','settling','shallow-browser','jitter','jitter-browser','render','sampling','crop','capture','mechanics','timing','convoy','survival','ai','systems','art','features','release','persistence','wrecks','sampling-browser','presentation-browser','convoy-browser','performance','scope']
jobs=[('build',['python','build.py'])]+[(n,['python' if n=='scope' else 'node','tests/'+n+'-v40.'+('py' if n=='scope' else 'cjs')]) for n in names]
reuse=set(filter(None,os.environ.get('REUSE_VERIFIED_REPORTS','').split(',')))
start=os.environ.get('VERIFY_FROM','build');at=[n for n,_ in jobs].index(start)
if at:
 bundle=hashlib.sha256((r/'Iron-Front.html').read_bytes()).hexdigest()
 for name,_ in jobs[1:at]:
  d=json.loads((r/'tests'/f'{name}-v40-results.json').read_text());assert d['bundleSha256']==bundle and d['passed'],name+' must pass on this bundle before resuming'
for name,cmd in jobs[at:]:
 if name in reuse:
  report=r/'tests'/f'{name}-v40-results.json';d=json.loads(report.read_text());assert d['bundleSha256']==hashlib.sha256((r/'Iron-Front.html').read_bytes()).hexdigest() and d['passed'] and all(x['status']=='passed' for x in d.get('results',[])),name+' cannot reuse a stale/failed report'
  assert report.stat().st_mtime_ns>=(r/cmd[1]).stat().st_mtime_ns,name+' test changed after verification'
  print('PASS',name,'(current verified report reused)',flush=True);continue
 print('START',name,flush=True)
 with (r/'qa'/f'final-{name}-v40.log').open('w') as log:p=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
 if p.returncode:raise SystemExit('FAILED '+name+'; inspect qa/final-'+name+'-v40.log')
 print('PASS',name,flush=True)
print('ALL V40 CHECKS PASSED',flush=True)
