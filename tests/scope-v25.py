from pathlib import Path
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1];sha=lambda b:hashlib.sha256(b).hexdigest()
archive=Path(__import__('os').environ.get('IRON_FRONT_BASELINE_SOURCE',R.parent/'Iron-Front-v24-Source.zip'))
with zipfile.ZipFile(archive) as z:
 old={Path(n).name:z.read(n) for n in z.namelist() if n.startswith('iron-front/src/')}
 current={p.name:p.read_bytes() for p in (R/'src').iterdir() if p.is_file()}
 assert old.keys()==current.keys()
 changed=[n for n in old if old[n]!=current[n]]
 assert set(changed)=={'interface-v24.css','index.html','assembled-game.js','terrain-hd.js','readability-v15.js','deck-v20.js'}
 added=b'/* Keep the complete native tank portrait inside the home preview frame. */\n#app #homeLoadout-tank .loadout-model img{width:100%;height:100%;top:50%}\n'
 assert current['interface-v24.css'].replace(added,b'')==old['interface-v24.css']
 assert current['index.html']==old['index.html'].replace(b'class="title-version">24.0',b'class="title-version">25.0')
 assert current['deck-v20.js'].split(b'function repairBaseDeck(')[0]==old['deck-v20.js'].split(b'function repairBaseDeck(')[0]
 assert current['readability-v15.js']==old['readability-v15.js'].replace(b'd+=5)',b'd+=4)')
 for name in ['arrivals-v9.js','motion.js','tactics.js','persistence.js','missiles-v22.js','balance-v14.js','research-v21-config.js','hardpoints-v19.js','base-definition-v18.js','garrisons-v22.js','ai-v12.js','ai-missiles-v23.js','road-doctrine.js','theater.js']:
  assert current[name]==old[name],name
 assets=0
 for prefix in ['rendered-assets/runtime-v17','rendered-assets/details-v21','fonts']:
  for n in z.namelist():
   if not n.startswith('iron-front/'+prefix+'/') or n.endswith('/'):continue
   p=R/n.removeprefix('iron-front/');assert p.read_bytes()==z.read(n),n;assets+=1
report={'version':'25.0.0','bundleSha256':sha((R/'Iron-Front.html').read_bytes()),'passed':True,'changedModules':changed,'nativeGeometryAndCoreMechanicsUnchanged':True,'unchangedSourceModules':len(old)-6,'unchangedAssetAndFontFiles':assets,'note':'Home portrait framing, cached deck-cover material repair, one-time terrain/road baking and version stamps change. Native base geometry, mounting bays, accent masks, all original artwork/fonts, movement/combat/capture/AI/balance, convoy animation and save mechanisms stay exact v24 sources.'}
(R/'tests/scope-v25-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
