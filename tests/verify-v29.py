                                                                                   
from pathlib import Path
import subprocess,os
root=Path(__file__).resolve().parents[1];os.chdir(root);(root/'qa').mkdir(exist_ok=True)
jobs=[('build',['python','build.py']),('home-records',['node','tests/home-records-v29.cjs']),('buttons',['node','tests/buttons-v29.cjs']),('convoy',['node','tests/convoy-v29.cjs']),('nation',['node','tests/nation-v29.cjs']),('features',['node','tests/features-v29.cjs']),('release',['node','tests/release-v29.cjs']),('art',['python','tests/art-audit-v29.py']),('scope',['python','tests/scope-v29.py']),('home',['node','tests/home-fit-v29.cjs']),('terrain',['node','tests/terrain-v29.cjs']),('vatican-browser',['node','tests/vatican-browser-v29.cjs']),('singapore-browser',['node','tests/singapore-browser-v29.cjs']),('browser',['node','tests/browser-v29.cjs']),('performance',['node','tests/performance-v29.cjs'])]
for name,cmd in jobs:
 print('START',name,flush=True)
 with (root/'qa'/('final-'+name+'-v29.log')).open('w') as log:result=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
 if result.returncode:raise SystemExit('FAILED '+name+'; inspect qa/final-'+name+'-v29.log')
 print('PASS',name,flush=True)
print('ALL_FINAL_CHECKS_COMPLETE',flush=True)
