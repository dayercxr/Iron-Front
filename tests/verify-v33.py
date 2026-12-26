from pathlib import Path
import subprocess,os,json,hashlib
r=Path(__file__).resolve().parents[1];os.chdir(r);(r/'qa').mkdir(exist_ok=True)
jobs=[('build',['python','build.py']),('survival',['node','tests/survival-v33.cjs']),('ai',['node','tests/ai-v33.cjs']),('systems',['node','tests/systems-v33.cjs']),('art',['node','tests/art-v33.cjs']),('convoy',['node','tests/convoy-v33.cjs']),('movement',['node','tests/movement-v33.cjs']),('features',['node','tests/features-v33.cjs']),('release',['node','tests/release-v33.cjs']),('flows',['node','tests/flows-v33.cjs']),('survival-browser',['node','tests/survival-browser-v33.cjs']),('dropdowns',['node','tests/dropdowns-v33.cjs']),('zoom',['node','tests/zoom-v33.cjs']),('performance',['node','tests/performance-v33.cjs']),('scope',['python','tests/scope-v33.py'])]
                                                                              
start=os.environ.get('VERIFY_FROM','build');at=[n for n,_ in jobs].index(start)
if at:
 bundle=hashlib.sha256((r/'Iron-Front.html').read_bytes()).hexdigest()
 for name,_ in jobs[1:at]:
  report=json.loads((r/'tests'/f'{name}-v33-results.json').read_text());assert report['bundleSha256']==bundle and report['passed'],name+' must pass on this bundle before resuming'
for name,cmd in jobs[at:]:
 print('START',name,flush=True)
 with (r/'qa'/f'final-{name}-v33.log').open('w') as log:p=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
 if p.returncode:raise SystemExit('FAILED '+name+'; inspect qa/final-'+name+'-v33.log')
 print('PASS',name,flush=True)
print('ALL V33 CHECKS PASSED',flush=True)
