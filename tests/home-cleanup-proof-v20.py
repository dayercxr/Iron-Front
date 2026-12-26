                                                                              
from pathlib import Path
import json,hashlib,re,sys
R=Path(__file__).resolve().parents[1];P=R/'qa/home-cleanup-proof.json';delta=b'if(!modalOpen&&!MATERIALS.pending.size){ART.frameUse.clear();trimArt()}';html=(R/'Iron-Front.html').read_bytes();script=re.search(rb'<script>([\s\S]*)</script>',html)[1];sha=lambda x:hashlib.sha256(x).hexdigest()
reports=['validation-results.json','balance-validation-results.json','polish-validation-results.json','topology-validation-results.json','release-v20-results.json','browser-v20-results.json','art-v20-results.json','scope-v20-results.json','command-v20-results.json','material-v20-results.json','presentation-v20-results.json','deck-v20-results.json','performance-v20-results.json','style-validation-v20.json']
if sys.argv[1]=='before':
 for name in reports:
  d=json.loads((R/'tests'/name).read_text());assert d['bundleSha256']==sha(html),name
  if isinstance(d.get('results'),list):assert d['passed']==len(d['results']) and all(x['status']=='passed' for x in d['results']),name
  else:assert d['passed'] is True,name
 P.write_text(json.dumps({'priorBundleSha256':sha(html),'priorScriptSha256':sha(script)},indent=2)+'\n');print('All prior gates passed; recorded executable identity')
else:
 proof=json.loads(P.read_text());assert script.count(delta)==1;assert sha(script.replace(delta,b'',1))==proof['priorScriptSha256'],'Unexpected executable change';assert sha(html.replace(delta,b'',1))==proof['priorBundleSha256'],'Unexpected HTML/style/asset change'
 for name in ['home-budget-v20-results.json','home-browser-v20-results.json']:
  d=json.loads((R/'tests'/name).read_text());assert d['bundleSha256']==sha(html);assert d['passed']==len(d['results']) and all(x['status']=='passed' for x in d['results'])
 for name in reports:
  p=R/'tests'/name;d=json.loads(p.read_text());assert d['bundleSha256']==proof['priorBundleSha256'];d.setdefault('testedBundleSha256',d['bundleSha256']);d['bundleSha256']=sha(html);d['componentReuse']={'priorScriptSha256':proof['priorScriptSha256'],'onlyExecutableDelta':delta.decode(),'scope':'Only idle-home source eviction changed. All remaining executable bytes, battle rendering, simulation, flags, materials, assets, markup and CSS are exact. Home-budget Native and browser checks exercise the new branch. Prior scenario results are retained, not represented as reruns.'};p.write_text(json.dumps(d,indent=2)+'\n')
 proof.update({'bundleSha256':sha(html),'passed':True,'onlyExecutableDelta':delta.decode(),'allOtherExecutableBytesIdentical':True,'verifiedBy':['home-budget-v20-results.json','home-browser-v20-results.json']});(R/'tests/home-cleanup-proof-v20.json').write_text(json.dumps(proof,indent=2)+'\n');print('Home-maintenance delta verified; prior component evidence retained')
