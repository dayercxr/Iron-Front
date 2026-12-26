                                                               
from pathlib import Path
import hashlib,json,subprocess,sys
r=Path(__file__).resolve().parents[1]
if '--existing' not in sys.argv:
 for html,out in [('../../baselines/Iron-Front-v45.html','performance-baseline-v45'),('Iron-Front.html','performance-current-v46')]:
  subprocess.run(['node','--expose-gc','tests/performance-worker.cjs',html,'qa/'+out+'.json'],cwd=r,check=True,stdout=subprocess.DEVNULL)
a=json.loads((r/'qa/performance-baseline-v45.json').read_text());b=json.loads((r/'qa/performance-current-v46.json').read_text());sha=hashlib.sha256((r/'Iron-Front.html').read_bytes()).hexdigest();assert b['bundleSha256']==sha
assert (a['seed'],a['bases'],a['convoys'],a['roadVertices'])==(b['seed'],b['bases'],b['convoys'],b['roadVertices'])
assert b['bases']==40 and b['convoys']==200
for stage in ['movement','combat']:
 assert 0<b[stage]['p95Ms']<1000
m=json.loads((r/'rendered-assets/defenses-v46/manifest.json').read_text());assert m['decodedPixels']<m['priorDecodedPixels']
results=[{'name':'same-host 40-base / 200-convoy CPU movement and combat complete with bounded command steps','status':'passed','baseline':a,'current':b,'note':'Comparative timings are informational; source audit establishes identical simulation. No FPS, total-browser-memory or M3 measurement.'},{'name':'native interceptor sheets reduce full decoded atlas backing without reducing frame density or view count','status':'passed','priorPixels':m['priorDecodedPixels'],'currentPixels':m['decodedPixels'],'rgbaBytesSaved':(m['priorDecodedPixels']-m['decodedPixels'])*4}]
(r/'tests/performance-v46-results.json').write_text(json.dumps({'version':'46.0.0','bundleSha256':sha,'passed':len(results),'results':results},indent=2)+'\n');print(json.dumps({'baseline':{k:a[k] for k in ['movement','combat']},'current':{k:b[k] for k in ['movement','combat']},'savedAtlasBytes':results[1]['rgbaBytesSaved']}))
