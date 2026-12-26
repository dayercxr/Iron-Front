# v23 evidence

The following seven current reports gate packaging. Each records the exact playable HTML hash; historical version reports do not count as current evidence.

| Report | Scope |
|---|---|
| `release-v23-results.json` | Convoy emergence/cruise/approach/turns/center-only parking, permanent native garrisons, current missile damage/cycles/silo rules/decals/intel, current saves and Survival resume, research DAG, slower silo fortification growth, AI overkill/intel, named selected model |
| `browser-v23-results.json` | Real offline startup, bold embedded typography, native actual-loadout portraits, full-screen Research/Arsenal/Choose Nation, branches/search/filters/zoom/links, draft cancel/confirm/custom color, 1512/1280/760/390px layouts, campaign loading, compact HUD/model/timer, dedicated Pause/Settings, 130% scale, Survival resume/retire and wide/tall fit-map surround |
| `visual-v23-results.json` | All 126 armed base views, all eleven tank variants, native source density/alpha, reusable detail bakes |
| `terrain-v23-results.json` | All six biomes at two pixels/world unit, complete forced prop silhouettes on all four world edges, padded scenery and a bounded native ground-material crop |
| `performance-v23-results.json` | Same-executor v22/v23 comparison at High / DPR 2 with test traffic and active simulation; actual frame intervals and game draw time, covered-screen draw avoidance, repeated menu transitions, page/worker errors and cache budget |
| `art-v23-results.json` | All 314 original atlas files and 1,234 frames remain exact; twelve unchanged 2048-cell detail overlays; seven distinct base stages |
| `scope-v23-results.json` | Explicit source changes against delivered v22, protected routing/movement/capture/effects systems and intentional module changes |

`npm test`, `npm run test:browser`, `npm run test:visual`, `npm run test:terrain`, `npm run test:art` and `npm run test:scope` create their corresponding reports. For the relative performance comparison, supply `IRON_FRONT_BASELINE_HTML=/path/to/Iron-Front-v22.html npm run test:performance`. The old playable HTML is deliberately not duplicated into the source archive. Set `CHROMIUM_PATH` when Chromium is not at `/tmp/chromium`; the performance check uses the same configured executable.

Run memory-heavy checks serially. Browser screenshots use test-only simulation freezing to inspect layouts; performance checks do not freeze the active sampled simulation. Deployment, native artwork, terrain and real UI actions remain enabled. Scratch contact sheets/screenshots are inspection artifacts, not production assets.

These checks do not establish native M3 Pro/Safari/Firefox GPU frame rates, universal absence of stutters, hour-long stability or human balance win rates. Software Chromium uses CPU rasterization. Performance figures are relative to v22 in that same environment, with High and DPR 2 retained. The handover records the remaining limits.

`python package_browser.py` requires all seven reports to pass for the current bundle, tests the source zip and rebuilds the archived sources in a clean directory with byte-identical HTML output.
