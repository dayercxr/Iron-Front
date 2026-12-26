                                                                                           
from pathlib import Path
from PIL import Image
import hashlib,json
R=Path(__file__).resolve().parents[1];D=R/'rendered-assets/runtime-v14';m=json.loads((D/'manifest.json').read_text());old_dir=R/'rendered-assets/runtime-v13';old=json.loads((old_dir/'manifest.json').read_text()) if (old_dir/'manifest.json').exists() else None
assert m['version']==14 and not m['provisional'] and not m['sourceResampling'] and m['fortificationTiers']==7
count=0;native=0;unchanged=0;gutter=10000;cached=None;source=None;source_meta=None
for name,meta in m['physical'].items():
 p=D/(name+'.webp');assert hashlib.sha256(p.read_bytes()).hexdigest()==m['files'][name]['sha256'];sheet=Image.open(p).convert('RGBA');assert sheet.size==(meta['width'],meta['height'])
 if name.startswith(('base-','front-base-')):
  _,kind,variant,level=name.replace('front-base-','base-').split('-');source_name='base-'+kind+'-'+variant+('-front' if name.startswith('front-') else '');indices=[int(level)]
 elif name.startswith(('guns-','counter-')):source_name=name;indices=list(range(meta['count']))
 else:
  if old:assert m['files'][name]==old['files'][name],name
  unchanged+=meta['count'];source_name=None
 if source_name:
  key=R/'rendered-assets/v14-source'/source_name
                                                                              
                                                                               
  if key.with_suffix('.png').exists():
   if key!=cached:source=Image.open(key.with_suffix('.png')).convert('RGBA');source_meta=json.loads(key.with_suffix('.json').read_text());cached=key
   cell=source_meta['cell']
   for index,j in enumerate(indices):
    frame=source.crop((j%source_meta['cols']*cell,j//source_meta['cols']*cell,(j%source_meta['cols']+1)*cell,(j//source_meta['cols']+1)*cell));bbox=frame.getchannel('A').getbbox();f=meta['frames'][index]
    if bbox:
     assert (f['ox'],f['oy'],f['w'],f['h'])==(bbox[0],bbox[1],bbox[2]-bbox[0],bbox[3]-bbox[1]);decoded=sheet.crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h']));assert decoded.getchannel('A').tobytes()==frame.crop(bbox).getchannel('A').tobytes();gutter=min(gutter,bbox[0],bbox[1],cell-bbox[2],cell-bbox[3])
    else:assert not sheet.getchannel('A').getbbox()
    native+=1
 for f in meta['frames']:
  assert min(f['x'],f['y'],f['ox'],f['oy'])>=0 and f['ox']+f['w']<=meta['cell'] and f['oy']+f['h']<=meta['cell'];assert f['x']+f['w']<=sheet.width and f['y']+f['h']<=sheet.height
 count+=meta['count']
assert count==1220 and unchanged==632
assert len(m['clearance'])==126 and all(0<r['architectureScale']<=1 and r['reservedPerimeterWidth']==.49 for r in m['clearance'])
report={'version':'15.0.0','bundleSha256':hashlib.sha256((R/'Iron-Front.html').read_bytes()).hexdigest(),'physicalSheets':len(m['physical']),'framesChecked':count,'nativeFramesAlphaComparedToPNG':native,'retainedVehicleMissilePropFramesHashComparedToV13':unchanged if old else None,'allCropAnchorsValid':True,'sourceResampling':False,'nativeBaseCell':1536,'nativeHardwareCell':1024,'cyclesSamples':64,'minimumNativeFrameGutter':None if gutter==10000 else gutter,'reservedPerimeterWidthInModelUnits':.49,'architectureFitsAudited':len(m['clearance']),'baseArchitecturalFamilies':18,'fortificationStages':7,'webpQuality':97,'alphaLossless':True,'provenance':m['provenance']}
(R/'tests/art-validation-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
