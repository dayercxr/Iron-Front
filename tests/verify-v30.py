                                                                                   
from pathlib import Path
import subprocess,os
root=Path(__file__).resolve().parents[1];os.chdir(root);(root/'qa').mkdir(exist_ok=True)
jobs=[('build',['python','build.py']),('movement',['node','tests/movement-v30.cjs']),('roster',['node','tests/roster-v30.cjs']),('europe-browser',['node','tests/europe-browser-v30.cjs']),('home-records',['node','tests/home-records-v30.cjs']),('buttons',['node','tests/buttons-v30.cjs']),('convoy',['node','tests/convoy-v30.cjs']),('nation',['node','tests/nation-v30.cjs']),('features',['node','tests/features-v30.cjs']),('release',['node','tests/release-v30.cjs']),('art',['python','tests/art-audit-v30.py']),('scope',['python','tests/scope-v30.py']),('home',['node','tests/home-fit-v30.cjs']),('terrain',['node','tests/terrain-v30.cjs']),('vatican-browser',['node','tests/vatican-browser-v30.cjs']),('singapore-browser',['node','tests/singapore-browser-v30.cjs']),('browser',['node','tests/browser-v30.cjs']),('zoom-browser',['node','tests/zoom-browser-v30.cjs']),('performance',['node','tests/performance-v30.cjs'])]
for name,cmd in jobs:
 print('START',name,flush=True)
 with (root/'qa'/('final-'+name+'-v30.log')).open('w') as log:result=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
 if result.returncode:raise SystemExit('FAILED '+name+'; inspect qa/final-'+name+'-v30.log')
 print('PASS',name,flush=True)
print('ALL_FINAL_CHECKS_COMPLETE',flush=True)
