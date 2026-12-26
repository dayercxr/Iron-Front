                                                                               
from pathlib import Path
import subprocess,os
root=Path(__file__).resolve().parents[1];os.chdir(root);(root/'qa').mkdir(exist_ok=True)
for name,cmd in [('build',['python','build.py']),('layout',['node','tests/layout-v30-1.cjs']),('scope',['python','tests/scope-v30-1.py'])]:
 print('START',name,flush=True)
 with (root/'qa'/('final-'+name+'-v30-1.log')).open('w') as log:r=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
 if r.returncode:raise SystemExit('FAILED '+name)
 print('PASS',name,flush=True)
