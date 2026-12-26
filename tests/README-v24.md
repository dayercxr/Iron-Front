# v24 evidence

These five reports gate packaging. Each records the exact playable HTML hash; historical version reports do not count as current evidence.

| Report | Scope |
|---|---|
| `release-v24-results.json` | 32 behavioral checks: emergence and mid-road spacing, road bends, bounded final closing, per-figure center-only turning/fading, ordered fast domino, full-size silhouettes, current campaign and Survival saves/resume, pause cache invalidation, plus retained garrison/missile/research/AI regressions |
| `browser-v24-results.json` | 32 browser checks: actual startup and native loadout, distinct title, Research/Arsenal/Nation/Settings, responsive layouts, actual deployment, compact HUD, battlefield-visible Pause, restart cancellation, Survival resume/retire, real rendered parking sequence, campaign card and menu resume with exact resources/units/orders, actual page reload and campaign Continue |
| `performance-v24-results.json` | Same-executor High / DPR 2 v23/v24 active-combat comparison; covered Research and cached translucent Pause draw time; repeated full-screen transitions, simulation pause, material budget and page/worker errors |
| `art-v24-results.json` | All 314 original native atlas files / 1,234 frames remain exact; twelve unchanged native detail overlays; 2,048-pixel base cells and seven distinct stages per family |
| `scope-v24-results.json` | Explicit source changes against delivered v23; 28 protected motion/combat/AI/missile/art/terrain/save-validation modules remain byte-identical |

`npm test`, `npm run test:browser`, `npm run test:art` and `npm run test:scope` create the corresponding reports. Supply `IRON_FRONT_BASELINE_HTML=/path/to/Iron-Front-v23.html npm run test:performance` for the relative comparison. Set `CHROMIUM_PATH` if Chromium is not at `/tmp/chromium`.

Run memory-heavy tests serially. The browser suite uses test-only simulation freezing for precise layouts and arrival frames; actual UI actions, deployment, native decoding and terrain generation remain enabled. The active performance sample runs simulation normally. QA hooks and arrival fixtures are not in the delivered game. Screenshots are internal inspection artifacts, not production assets.

The v23 126-base/eleven-tank visual audit and six-biome edge-scenery audit remain historical evidence for the unchanged renderers and native assets. v24 does not claim to have rerendered that entire matrix. Current asset hashes and protected-source checks establish that those paths have not changed.

These checks do not establish native M3 Pro/Safari/Firefox GPU frame rates, universal absence of stutters, hour-long stability or human balance win rates. Software Chromium uses CPU rasterization. Performance figures compare versions in the same environment with High / DPR 2 retained. The handover records practical limits.

`python package_browser.py` requires all five current reports to pass for the current bundle, tests the source zip and rebuilds archived sources in a clean directory with byte-identical HTML output.
