from pathlib import Path
import json,hashlib,zipfile
r=Path(__file__).resolve().parents[1];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
old=json.loads((r/'tests/scope-baseline-v33.json').read_text());cur={p.name:sha(p) for p in (r/'src').iterdir() if p.is_file()}
changed={n for n,v in old.items() if cur.get(n)!=v};assert changed=={'assembled-game.js','arrivals-v9.js','model-renderer.js','index.html','render-pool-v32.js','presentation-v30.js'},changed
assert cur.keys()==old.keys()
with zipfile.ZipFile(r/'../../deliverables/Iron-Front-v33-Source.zip') as z:
 manifest=json.loads(z.read('iron-front/SOURCE-MANIFEST.json'));before=z.read('iron-front/src/arrivals-v9.js').decode();after=(r/'src/arrivals-v9.js').read_text()
 def without_motion(s):
  a=s.index('function convoyMotion(');b=s.index('function convoyTravelArc(',a);return s[:a]+'MOTION\n'+s[b:]
 after=after.replace('// Formation geometry uses dispatched strength so casualties cannot reposition\n// surviving figures. Drawing and docking share the live-strength count.\n','')
 a=after.index('function convoyFigureCount(');b=after.index('\n',a);after=after[:a]+after[b+1:]
 after=after.replace('drawCount=convoyFigureCount(g,count)',"drawCount=Math.min(f.count,Math.max(1,Math.ceil(count/(g.kind==='tank'?4:3))))")
 assert without_motion(after)==without_motion(before),'Existing path/arrival curves or timing changed'
 before=z.read('iron-front/src/model-renderer.js').decode();after=(r/'src/model-renderer.js').read_text()
 expected=before.replace("const count=Math.min(profile.settings.quality==='low'?2:4,Math.max(1,Math.ceil(g.n/(g.kind==='heli'?3:4))));", "const count=convoyFigureCount(g),v=VEHICLES[g.vehicle],radius=g.kind==='tank'?(112*.8+20)*v.size+8:130*.8*v.size+48;")
 expected=expected.replace("angle:q.angle,type:'tank'};", "angle:q.angle,type:'tank',paint:visible(q.x,q.y,radius)};",1).replace("a=g.turretAngle||0;drawTankModel(ctx,item.x", "a=g.turretAngle||0;if(item.paint)drawTankModel(ctx,item.x",1).replace("if(item.i===0&&g.flash>0)muzzleFlash(ctx,item.x+Math.cos(a)", "if(item.paint&&item.i===0&&g.flash>0)muzzleFlash(ctx,item.x+Math.cos(a)",1).replace("for(const item of air)drawAircraftModel(ctx,item.x", "for(const item of air)if(item.paint)drawAircraftModel(ctx,item.x",1).replace("for(const item of air){const g=item.g", "for(const item of air){if(!item.paint)continue;const g=item.g",1)
 expected=expected.replace("for(const g of groups){const p=onPath(g,g.p),y=p.y-(g.kind==='heli'?91:59);ctx.save();ctx.textAlign='center';ctx.font='700 '+Math.max(24,15/transform.s)+'px UIDisplay,Arial';", "for(const g of groups){const p=onPath(g,g.p),y=p.y-(g.kind==='heli'?91:59),label=String(Math.ceil(g.n)),fontSize=Math.max(24,15/transform.s);if(!visible(p.x,y,Math.max(fontSize*1.5,fontSize*label.length)+6))continue;ctx.save();ctx.textAlign='center';ctx.font='700 '+fontSize+'px UIDisplay,Arial';",1).replace("ctx.strokeText(Math.ceil(g.n),p.x,y)","ctx.strokeText(label,p.x,y)",1).replace("ctx.fillText(Math.ceil(g.n),p.x,y)","ctx.fillText(label,p.x,y)",1)
 assert expected==after,'Renderer changed beyond figure counting and offscreen painting guards'
 before=z.read('iron-front/src/render-pool-v32.js').decode();after=(r/'src/render-pool-v32.js').read_text()
 expected=before.replace('function acquireRenderSurface(', '// Cache identity ignores sub-pixel floating-point heading noise only. Actual\n// poses, paints and animation clocks retain their original continuous values.\nfunction renderAngleKey(a){return Math.round(a*1e12)/1e12}\nfunction acquireRenderSurface(',1).replace('key=[v.art,a,revision]', 'key=[v.art,renderAngleKey(a),revision]')
 assert after==expected,'Render surface cache changed beyond heading identity'
 before=z.read('iron-front/src/presentation-v30.js').decode();after=(r/'src/presentation-v30.js').read_text()
 expected=before.replace('code=[key,base,a,w,pivotY', 'code=[key,base,renderAngleKey(a),w,pivotY').replace('once at final placement; angle and time are never rounded for cache reuse.','once at final placement. Only cache identity removes 1e-12-radian numerical\n  // noise; painted angles, poses and animation time remain continuous.')
 assert after==expected,'Presentation changed beyond heading cache identity'
 before=z.read('iron-front/src/index.html').decode();assert before.replace('<span class="title-version">33</span>','<span class="title-version">34</span>')==(r/'src/index.html').read_text()
 before=z.read('iron-front/build.py').decode();assert before.replace("version:'33.0.0'","version:'34.0.0'").replace('FRONTLINE EDITION 33','FRONTLINE EDITION 34').replace('Built version 33:','Built version 34:')==(r/'build.py').read_text(),'Build changed beyond release marker'
 assets=0
 for name,d in manifest.items():
  if name.startswith(('rendered-assets/','fonts/','art-source/')):
   assert sha(r/name)==d['sha256'],name;assets+=1
styles=[n for n in old if n.endswith('.css')]
for n in styles:assert cur[n]==old[n],n
report={'version':'34.0.0','bundleSha256':sha(r/'Iron-Front.html'),'baselineBundleSha256':sha(r/'../../deliverables/Iron-Front-v33.html'),'passed':True,'changedSourceModules':sorted(changed),'unchangedStylesheets':len(styles),'unchangedArtSourceAssetAndFontFiles':assets,'unchangedSourceModules':len(old)-len(changed),'preservedArrivalCurvesAndTimings':True,'rendererChangesOnlyFigureCountAndOffscreenPainting':True,'cacheOnlyNormalizesHeadingIdentity':True,'note':'Only cosmetic formation capacity/spacing, shared visible figure counting, fully offscreen model/label painting guards and sub-1e-12-radian render-cache heading identities change. Offscreen particle lifecycle remains unchanged. Actual poses and painted angles stay continuous; pixel equivalence is checked separately. Leader physics, paths, combat, capture strength, production, AI, Survival generation/records, save format/key/slots, art, Retina quality, render workers/cache budgets/recycling, UI styling and generic center-only parking/turn/fade curves remain exact to v33. All one/two-figure poses and parking timelines are checked separately against v33.'}
(r/'tests/scope-v34-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
