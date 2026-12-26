from pathlib import Path
import subprocess,hashlib,json,sys
r=Path(__file__).resolve().parents[1]
names=['impact-motion','mechanics','systems','features','release','persistence','art','wrecks','sampling','render','convoy','ai','survival','continuity','scope']
subprocess.run(['python','build.py'],cwd=r,check=True)
for name in names:
 print('START',name,flush=True)
 subprocess.run(['python' if name=='scope' else 'node','tests/'+name+'-v41.'+('py' if name=='scope' else 'cjs')],cwd=r,check=True)
print('ALL V41 CHECKS PASSED',flush=True)
