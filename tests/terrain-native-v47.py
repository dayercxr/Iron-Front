                                                                                 
from pathlib import Path
import subprocess,json,hashlib
r=Path(__file__).resolve().parents[1];results=[];samples=[];sha=hashlib.sha256((r/'Iron-Front.html').read_bytes()).hexdigest()
for biome in ['desert','green','snow','ash','urban','coast']:
 subprocess.run(['node','--expose-gc','tests/terrain-native-v47.cjs',biome],cwd=r,check=True)
 d=json.loads((r/f'qa/terrain-{biome}-v47-results.json').read_text());assert d['bundleSha256']==sha and d['passed']==1;results+=d['results'];samples+=d['samples']
(r/'tests/terrain-native-v47-results.json').write_text(json.dumps({'version':'47.0.0','bundleSha256':sha,'passed':len(results),'results':results,'samples':samples,'note':'Each biome tested in an isolated native Canvas process to bound the software raster backend; no browser GPU timing claim.'},indent=2)+'\n')
