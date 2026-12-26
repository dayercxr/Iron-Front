                                                                              
from pathlib import Path
import hashlib,json,zipfile,tempfile,shutil,subprocess
if "version:'1.0.0'" in (Path(__file__).resolve().parent/'src/assembled-game.js').read_text():
 import runpy
 runpy.run_path(str(Path(__file__).resolve().parent/'package_release.py'),run_name='__main__')
 raise SystemExit
ROOT=Path(__file__).resolve().parent
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
html=ROOT/'Iron-Front.html';bundle=sha(html)
reports=['movement-v30-results.json','roster-v30-results.json','europe-browser-v30-results.json','zoom-browser-v30-results.json','release-v30-results.json','features-v30-results.json','convoy-v30-results.json','nation-v30-results.json','vatican-browser-v30-results.json','browser-v30-results.json','singapore-browser-v30-results.json','home-fit-v30-results.json','art-v30-results.json','scope-v30-results.json','performance-v30-results.json','home-records-v30-results.json','terrain-v30-results.json','buttons-v30-results.json']
release='v49' if "version:'49.0.0'" in html.read_text() else 'v48' if "version:'48.0.0'" in html.read_text() else 'v47' if "version:'47.0.0'" in html.read_text() else 'v46' if "version:'46.0.0'" in html.read_text() else 'v45' if "version:'45.0.0'" in html.read_text() else 'v44' if "version:'44.0.0'" in html.read_text() else 'v43' if "version:'43.0.0'" in html.read_text() else 'v42' if "version:'42.0.0'" in html.read_text() else 'v41' if "version:'41.0.0'" in html.read_text() else 'v40' if "version:'40.0.0'" in html.read_text() else 'v39' if "version:'39.0.0'" in html.read_text() else 'v38' if "version:'38.0.0'" in html.read_text() else 'v37' if "version:'37.0.0'" in html.read_text() else 'v36' if "version:'36.0.0'" in html.read_text() else 'v35' if "version:'35.0.0'" in html.read_text() else 'v34' if "version:'34.0.0'" in html.read_text() else 'v33' if "version:'33.0.0'" in html.read_text() else 'v32' if "version:'32.0.0'" in html.read_text() else 'v31' if "version:'31.0.0'" in html.read_text() else 'v30.1' if "version:'30.1.0'" in html.read_text() else 'v30'
if release=='v49':reports=[n+'-v49-results.json' for n in ['visual','assets','armory','release','mechanics','bounds','scope']]
if release=='v48':reports=[n+'-v48-results.json' for n in ['visual','assets','armory','release','mechanics','bounds','scope']]
if release=='v47':reports=[n+'-v47-results.json' for n in ['rendering', 'research-preview', 'assets', 'terrain-native', 'mount-integration', 'armory', 'release', 'systems', 'mechanics', 'render', 'convoy', 'ai', 'survival', 'persistence', 'continuity', 'road-depth', 'bounds', 'research-defense', 'defense-art', 'performance', 'scope']]
if release=='v46':reports=[n+'-v46-results.json' for n in ['research-defense','defense-art','armory','release','systems','mechanics','render','convoy','ai','survival','persistence','continuity','road-depth','bounds','performance','scope']]
if release=='v45':reports=[n+'-v45-results.json' for n in ['smooth-memory','armory','release','systems','mechanics','render','convoy','ai','survival','persistence','continuity','road-depth','bounds','scope']]
if release=='v44':reports=['armory-v44-results.json','release-v44-results.json','scope-v44-results.json']
if release=='v43':reports=['release-v43-results.json','controls-v43-results.json']
if release=='v42':reports=[n+'-v42-results.json' for n in ['road-images','road-depth','bounds','impact-motion','mechanics','systems','features','release','persistence','art','wrecks','render','convoy','ai','survival','continuity','scope']]
if release=='v41':reports=[n+'-v41-results.json' for n in ['impact-motion','mechanics','systems','features','release','persistence','art','wrecks','sampling','render','convoy','ai','survival','continuity','scope']]
if release=='v40':reports=[n+'-v40-results.json' for n in ['continuity','continuity-browser','settling','shallow-browser','jitter','jitter-browser','render','sampling','crop','capture','mechanics','timing','convoy','survival','ai','systems','art','features','release','persistence','wrecks','sampling-browser','presentation-browser','convoy-browser','performance','scope']]
if release=='v39':reports=[n+'-v39-results.json' for n in ['settling','shallow-browser','jitter','jitter-browser','render','sampling','crop','capture','mechanics','timing','convoy','survival','ai','systems','art','features','release','persistence','wrecks','sampling-browser','presentation-browser','convoy-browser','performance','scope']]
if release=='v38':reports=[n+'-v38-results.json' for n in ['jitter','jitter-browser','render','sampling','crop','capture','mechanics','timing','convoy','survival','ai','systems','art','features','release','persistence','wrecks','sampling-browser','presentation-browser','convoy-browser','performance','scope']]
if release=='v37':reports=[n+'-v37-results.json' for n in ['render','sampling','crop','capture','mechanics','timing','convoy','survival','ai','systems','art','features','release','persistence','wrecks','sampling-browser','presentation-browser','convoy-browser','performance','scope']]
if release=='v36':reports=[n+'-v36-results.json' for n in ['sampling','crop','capture','mechanics','timing','convoy','survival','ai','systems','art','features','release','persistence','wrecks','sampling-browser','convoy-browser','performance','scope']]
if release=='v35':reports=[n+'-v35-results.json' for n in ['mechanics','timing','convoy','survival','ai','systems','art','render-cache','features','release','persistence','wrecks','layout','convoy-browser','performance','wreck-browser','scope']]
if release=='v34':reports=[n+'-v34-results.json' for n in ['convoy','formations','survival','ai','systems','art','render-cache','features','release','convoy-browser','culling','performance','scope']]
if release=='v33':reports=[n+'-v33-results.json' for n in ['survival','ai','systems','art','convoy','movement','features','release','flows','survival-browser','dropdowns','zoom','performance','scope']]
if release=='v32':reports=['systems-v32-results.json','art-v32-results.json','convoy-v32-results.json','movement-v32-results.json','features-v32-results.json','release-v32-results.json','flows-v32-results.json','zoom-v32-results.json','performance-v32-results.json','scope-v32-results.json']
if release=='v31':reports=['systems-v31-results.json','convoy-v31-results.json','movement-v31-results.json','features-v31-results.json','release-v31-results.json','layout-v31-results.json','flows-v31-results.json','zoom-v31-results.json','scope-v31-results.json']
if release=='v30.1':
 scope=json.loads((ROOT/'tests/scope-v30-1-results.json').read_text())
 assert scope['passed'] and scope['runtimeJavaScriptByteExactApartFromReleaseMarker'] and scope['allExistingStylesheetsByteExact']
 for name in reports:
  historical=json.loads((ROOT/'tests'/name).read_text());assert historical['bundleSha256']==scope['baselineBundleSha256'],name+' is not v30 baseline evidence'
  if isinstance(historical.get('results'),list):assert historical['passed']==len(historical['results']) and all(r['status']=='passed' for r in historical['results'])
  else:assert historical['passed'] is True
 reports=['layout-v30-1-results.json','scope-v30-1-results.json']
for name in reports:
 d=json.loads((ROOT/'tests'/name).read_text());assert d['bundleSha256']==bundle,name+' is stale'
 if isinstance(d.get('results'),list):assert d['passed']==len(d['results']) and all(r['status']=='passed' for r in d['results']),name+' failed'
 else:assert d['passed'] is True,name
files=[ROOT/p for p in ['README.md','RECOVERY-v17.md','Iron-Front-v30-Developer-Handover.md','Iron-Front-v29-Developer-Handover.md','Iron-Front-v28-Developer-Handover.md','Iron-Front-v27-Developer-Handover.md','Iron-Front-v26-Developer-Handover.md','Iron-Front-v25-Developer-Handover.md','Iron-Front-v24-Developer-Handover.md','Iron-Front-v23-Developer-Handover.md','Iron-Front-v22-Developer-Handover.md','Iron-Front-v21-Developer-Handover.md','Iron-Front-v20-Developer-Handover.md','Iron-Front-v19-Developer-Handover.md','build.py','build_v3.py','package_browser.py','package.json','package-lock.json']]
if release=='v49':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,50)]
if release=='v48':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,49)]
if release=='v47':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,48)]
if release=='v46':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,47)]
if release=='v45':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,46)]
if release=='v44':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,45)]
if release=='v43':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,44)]
if release=='v42':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,43)]
if release=='v41':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,42)]
if release=='v40':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,41)]
if release=='v39':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,40)]
if release=='v38':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,39)]
if release=='v37':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,38)]
if release=='v36':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,37)]
if release=='v35':files += [ROOT/('Iron-Front-v'+str(n)+'-Developer-Handover.md') for n in range(31,36)]
if release=='v34':files += [ROOT/'Iron-Front-v34-Developer-Handover.md',ROOT/'Iron-Front-v33-Developer-Handover.md',ROOT/'Iron-Front-v32-Developer-Handover.md',ROOT/'Iron-Front-v31-Developer-Handover.md']
if release=='v33':files += [ROOT/'Iron-Front-v33-Developer-Handover.md',ROOT/'Iron-Front-v32-Developer-Handover.md',ROOT/'Iron-Front-v31-Developer-Handover.md']
if release=='v32':files += [ROOT/'Iron-Front-v32-Developer-Handover.md',ROOT/'Iron-Front-v31-Developer-Handover.md']
if release=='v31':files.append(ROOT/'Iron-Front-v31-Developer-Handover.md')
if release=='v30.1':files.append(ROOT/'Iron-Front-v30.1-Developer-Handover.md')
for folder in ['src','fonts','art-source','tests','rendered-assets/runtime-v17','rendered-assets/details-v21','rendered-assets/units-v26','rendered-assets/aviation-v27','rendered-assets/units-v30','rendered-assets/defenses-v46','rendered-assets/guns-v47','rendered-assets/research-previews-v47','rendered-assets/guns-v48','rendered-assets/research-previews-v48','rendered-assets/guns-v49','rendered-assets/research-previews-v49']:
 for p in (ROOT/folder).iterdir():
  if not p.is_file() or p.name.startswith('.'):continue
  if folder.endswith(('defenses-v46','guns-v47','research-previews-v47','guns-v48','research-previews-v48','guns-v49','research-previews-v49')) and p.suffix=='.png':continue
  if folder.endswith('details-v21') and p.suffix=='.png' and not p.name.endswith('-crop.png'):continue
  if (folder.endswith('units-v26') or folder.endswith('aviation-v27') or folder.endswith('units-v30')) and p.suffix=='.png':continue
  if p.suffix in ['.js','.cjs','.py','.json','.md','.css','.html','.woff','.txt','.webp','.png']:files.append(p)
files=sorted(set(files));manifest={str(p.relative_to(ROOT)):{'bytes':p.stat().st_size,'sha256':sha(p)} for p in files}
with tempfile.TemporaryDirectory(prefix='iron-front-'+release+'-rebuild-') as tmp:
 clean=Path(tmp)/'iron-front';clean.mkdir()
 for p in files:
  dest=clean/p.relative_to(ROOT);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,dest)
 subprocess.run(['python',str(clean/'build.py')],check=True,capture_output=True)
 assert sha(clean/'Iron-Front.html')==bundle,'Clean source rebuild differs'
output=ROOT.parent/('Iron-Front-'+release+'-Source.zip');(ROOT/'SOURCE-MANIFEST.json').write_text(json.dumps(manifest,indent=2)+'\n')
with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in files:z.write(p,'iron-front/'+str(p.relative_to(ROOT)))
 z.write(ROOT/'SOURCE-MANIFEST.json','iron-front/SOURCE-MANIFEST.json')
with zipfile.ZipFile(output) as z:assert z.testzip() is None
receipt={'archive':str(output),'files':len(files)+1,'bytes':output.stat().st_size,'bundleSha256':bundle,'cleanSourceRebuildByteIdentical':True,'currentReports':reports}
(ROOT/('qa/package-'+release+'.json')).write_text(json.dumps(receipt,indent=2)+'\n');print(json.dumps(receipt))
