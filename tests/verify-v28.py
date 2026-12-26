                                                                                   
from pathlib import Path
import subprocess,os
root=Path(__file__).resolve().parents[1];os.chdir(root);(root/'qa').mkdir(exist_ok=True)
jobs=[('build',['python','build.py']),('home-records',['node','tests/home-records-v28.cjs']),('convoy',['node','tests/convoy-v28.cjs']),('nation',['node','tests/nation-v28.cjs']),('features',['node','tests/features-v28.cjs']),('release',['node','tests/release-v28.cjs']),('art',['python','tests/art-audit-v28.py']),('scope',['python','tests/scope-v28.py']),('home',['node','tests/home-fit-v28.cjs']),('terrain',['node','tests/terrain-v28.cjs']),('vatican-browser',['node','tests/vatican-browser-v28.cjs']),('singapore-browser',['node','tests/singapore-browser-v28.cjs']),('browser',['node','tests/browser-v28.cjs']),('performance',['node','tests/performance-v28.cjs'])]
for name,cmd in jobs:
 print('START',name,flush=True)
 with (root/'qa'/('final-'+name+'-v28.log')).open('w') as log:result=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
 if result.returncode:raise SystemExit('FAILED '+name+'; inspect qa/final-'+name+'-v28.log')
 print('PASS',name,flush=True)
print('ALL_FINAL_CHECKS_COMPLETE',flush=True)
