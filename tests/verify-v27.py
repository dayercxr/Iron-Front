                                                                 
                                                                          
                                                                                 
   
from pathlib import Path
import subprocess,os
root=Path(__file__).resolve().parents[1];os.chdir(root);(root/'qa').mkdir(exist_ok=True)
jobs=[('build',['python','build.py']),('convoy',['node','tests/convoy-v27.cjs']),('nation',['node','tests/nation-v27.cjs']),('features',['node','tests/features-v27.cjs']),('release',['node','tests/release-v27.cjs']),('art',['python','tests/art-audit-v27.py']),('scope',['python','tests/scope-v27.py']),('home',['node','tests/home-fit-v27.cjs']),('vatican-browser',['node','tests/vatican-browser-v27.cjs']),('singapore-browser',['node','tests/singapore-browser-v27.cjs']),('browser',['node','tests/browser-v27.cjs']),('aircraft',['node','tests/aircraft-review-v27.cjs']),('performance',['node','tests/performance-v27.cjs'])]
for name,cmd in jobs:
 print('START',name,flush=True)
 with (root/'qa'/('final-'+name+'-v27.log')).open('w') as log:result=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
 if result.returncode:raise SystemExit('FAILED '+name+'; inspect qa/final-'+name+'-v27.log')
 print('PASS',name,flush=True)
print('ALL_FINAL_CHECKS_COMPLETE',flush=True)
