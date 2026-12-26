from pathlib import Path
import subprocess,os,json,hashlib
r=Path(__file__).resolve().parents[1];os.chdir(r);(r/'qa').mkdir(exist_ok=True)
jobs=[('build',['python','build.py']),('systems',['node','tests/systems-v32.cjs']),('art',['node','tests/art-v32.cjs']),('convoy',['node','tests/convoy-v32.cjs']),('movement',['node','tests/movement-v32.cjs']),('features',['node','tests/features-v32.cjs']),('release',['node','tests/release-v32.cjs']),('flows',['node','tests/flows-v32.cjs']),('zoom',['node','tests/zoom-v32.cjs']),('performance',['node','tests/performance-v32.cjs']),('scope',['python','tests/scope-v32.py'])]
                                                                              
start=os.environ.get('VERIFY_FROM','build');at=[n for n,_ in jobs].index(start)
if at:
 bundle=hashlib.sha256((r/'Iron-Front.html').read_bytes()).hexdigest()
 for name,_ in jobs[1:at]:
  report=json.loads((r/'tests'/f'{name}-v32-results.json').read_text());assert report['bundleSha256']==bundle and report['passed'],name+' must pass on this bundle before resuming'
for name,cmd in jobs[at:]:
 print('START',name,flush=True)
 with (r/'qa'/f'final-{name}-v32.log').open('w') as log:p=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
 if p.returncode:raise SystemExit('FAILED '+name+'; inspect qa/final-'+name+'-v32.log')
 print('PASS',name,flush=True)
print('ALL V32 CHECKS PASSED',flush=True)
