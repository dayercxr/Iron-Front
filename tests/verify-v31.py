from pathlib import Path
import subprocess,os
r=Path(__file__).resolve().parents[1];os.chdir(r);(r/'qa').mkdir(exist_ok=True)
jobs=[('build',['python','build.py']),('systems',['node','tests/systems-v31.cjs']),('convoy',['node','tests/convoy-v31.cjs']),('movement',['node','tests/movement-v31.cjs']),('features',['node','tests/features-v31.cjs']),('release',['node','tests/release-v31.cjs']),('layout',['node','tests/layout-v31.cjs']),('flows',['node','tests/flows-v31.cjs']),('zoom',['node','tests/zoom-v31.cjs']),('scope',['python','tests/scope-v31.py'])]
for name,cmd in jobs:
 print('START',name,flush=True)
 with (r/'qa'/f'final-{name}-v31.log').open('w') as log:result=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
 if result.returncode:raise SystemExit('FAILED '+name+'; inspect qa/final-'+name+'-v31.log')
 print('PASS',name,flush=True)
print('ALL V31 CHECKS PASSED',flush=True)
