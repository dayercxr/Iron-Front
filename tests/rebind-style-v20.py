                                                                           
                                                                              
                                                                                
   
from pathlib import Path
import hashlib,json,re,sys
R=Path(__file__).resolve().parents[1];sha=lambda b:hashlib.sha256(b).hexdigest();P=R/'qa/style-rebuild-proof.json';html=(R/'Iron-Front.html').read_bytes();script=re.search(rb'<script>([\s\S]*)</script>',html)[1]
if sys.argv[1]=='before':
 P.write_text(json.dumps({'priorBundleSha256':sha(html),'scriptSha256':sha(script)},indent=2)+'\n');print('Recorded validated JS identity')
else:
 proof=json.loads(P.read_text());assert sha(script)==proof['scriptSha256'],'Executable JavaScript changed; rerun Native suites'
 for f in ['validation-results.json','presentation-v20-results.json','command-v20-results.json']:
  p=R/'tests'/f;d=json.loads(p.read_text());assert d['bundleSha256']==proof['priorBundleSha256'],f;assert d['passed']==len(d['results']) and all(x['status']=='passed' for x in d['results']),f
  d['validatedJavaScriptSha256']=proof['scriptSha256'];d['priorBundleSha256']=proof['priorBundleSha256'];d['bundleSha256']=sha(html);d['scope']='These Native Canvas/harness checks extract only the script, and do not load CSS. The final dispatch font/grid correction changed CSS only; the tested script and embedded art are byte-identical. Browser layout checks bind directly to the final whole HTML.';p.write_text(json.dumps(d,indent=2)+'\n')
 for p in (R/'qa/core-resume').glob('*.json'):
  d=json.loads(p.read_text());assert d['bundleSha256']==proof['priorBundleSha256'];d['bundleSha256']=sha(html);d['validatedJavaScriptSha256']=proof['scriptSha256'];d['priorBundleSha256']=proof['priorBundleSha256'];p.write_text(json.dumps(d,indent=2)+'\n')
 proof['bundleSha256']=sha(html);proof['passed']=True;(R/'tests/style-validation-v20.json').write_text(json.dumps(proof,indent=2)+'\n');print('Exact JS identity verified; Native evidence retained, new CSS requires browser gate')
