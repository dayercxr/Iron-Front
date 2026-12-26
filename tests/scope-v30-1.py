                                                                              
from pathlib import Path
import json,hashlib,re,zipfile
R=Path(__file__).resolve().parents[1];sha=lambda b:hashlib.sha256(b).hexdigest()
old=json.loads((R/'tests/scope-baseline-v30.json').read_text());current={p.name:sha(p.read_bytes()) for p in (R/'src').iterdir() if p.is_file()};changed={k for k in old if current.get(k)!=old[k]}
assert changed=={'index.html','assembled-game.js'},changed
assert current.keys()-old.keys()=={'interface-v30-1.css'}
html=(R/'Iron-Front.html').read_text();base=(R/'../../deliverables/Iron-Front-v30.html').resolve().read_text()
script=lambda s:s.split('<script>',1)[1].rsplit('</script>',1)[0]
assert script(html).replace("version:'30.1.0'","version:'30.0.0'")==script(base),'Runtime changed beyond its release marker'
assert html.split('<style>',1)[0]==base.split('<style>',1)[0]
assert (R/'src/assembled-game.js').read_text().replace("version:'30.1.0'","version:'30.0.0'").encode().count(b"version:'30.0.0'")==1
with zipfile.ZipFile(R/'../../deliverables/Iron-Front-v30-Source.zip') as z:
 manifest=json.loads(z.read('iron-front/SOURCE-MANIFEST.json'));assets=0
 for path,data in manifest.items():
  if path.startswith('fonts/') or path.startswith('rendered-assets/'):
   assert sha((R/path).read_bytes())==data['sha256'],path;assets+=1
report={'version':'30.1.0','bundleSha256':sha(html.encode()),'baselineBundleSha256':sha(base.encode()),'passed':True,'changedSourceModules':sorted(changed),'newSourceModules':sorted(current.keys()-old.keys()),'runtimeJavaScriptByteExactApartFromReleaseMarker':True,'allExistingStylesheetsByteExact':True,'unchangedNativeArtAndFontFiles':assets,'note':'A final appended CSS layer fixes campaign status sizing. Every JavaScript function, gameplay/renderer setting, native asset and font is exact to the delivered v30 baseline. The 18 v30 regression reports remain historical baseline evidence; they are not relabeled as v30.1 runs.'}
(R/'tests/scope-v30-1-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
