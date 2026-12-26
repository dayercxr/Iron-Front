# v30 verification

Final HTML SHA-256: `2aee78ae45488ec89983caedf6e1539bc27576a6df70604937a2b5b6869b178f`.

160 named checks and 2 source/art audits passed in 18 report groups. All reports identify this exact final bundle. The final runner completed every stage in `verify-v30.py` sequentially. No runtime source changed after that run.

## Evidence

| Report | Result |
| --- | --- |
| art-v30-results.json | audit passed |
| browser-v30-results.json | 32 |
| buttons-v30-results.json | 2 |
| convoy-v30-results.json | 9 |
| europe-browser-v30-results.json | 5 |
| features-v30-results.json | 13 |
| home-fit-v30-results.json | 14 |
| home-records-v30-results.json | 8 |
| movement-v30-results.json | 6 |
| nation-v30-results.json | 4 |
| performance-v30-results.json | 6 |
| release-v30-results.json | 32 |
| roster-v30-results.json | 6 |
| scope-v30-results.json | audit passed |
| singapore-browser-v30-results.json | 6 |
| terrain-v30-results.json | 8 |
| vatican-browser-v30-results.json | 4 |
| zoom-browser-v30-results.json | 5 |

Movement tests render both sides of every 16-view boundary for tanks and helicopters (32 cases), at ±0.0001 radians in a 320×320 test raster. Mean absolute pixel-channel change fell from 1.875771 in the delivered v29 baseline to 0.026784 in v30 (98.57% lower). These are silhouette continuity measurements, not an FPS claim. All 29 pre-existing platforms retain exact movement trajectories and convoy poses in the comparison.

The new roster has 15 armored platforms and 19 aircraft. Kinematic/collapse tests cover all 34 across 340 platform/route combinations. Research checks cover 119 programs. Home framing checks cover all 15 tanks in seven DPR 2 layouts and selected DPR 3 cases. The button audit covers 306 layout cases and found zero overflows. Nine-country UI checks include flag/abbreviation separation, preservation of the flag element across 50 routine refreshes, origin filters, research purchases and equipment controls. Seven contact sheets and enlarged views were visually inspected for all 112 original new render frames, including a final 16-view A8 roof-clearance review.

## Matched browser measurements

Software Chromium 158.0.8127.0, High / DPR 2, 1280×800 browser viewport. The game canvas is 2560×1514 physical pixels after the header. Native image resolution and quality settings are retained in both runs. Comparative baseline: delivered v29.

| Measurement | v29 | v30 |
| --- | ---: | ---: |
| Continuous zoom median draw | 141.0 ms | 106.4 ms |
| Continuous zoom p95 draw | 205.0 ms | 136.3 ms |
| Warm combat median draw | 40.4 ms | 40.8 ms |
| Warm combat p95 draw | 78.7 ms | 88.3 ms |
| Scripted camera p95 draw | 155.9 ms | 116.7 ms |

The continuous-zoom comparison sends the same 120 small wheel steps through a paused scene, measures actual game draw work, and repeats after warm-up. The warmed current run generated 0 new terrain tiles and stayed within its world-tile budget. All six biomes were then checked for black horizontal/vertical seams at four zooms. The combat test creates 24 scripted convoys plus AI, samples after warm-up, and checks full-screen navigation, pause, material budgets and errors. Its normal-view cache preserves the exact output resolution.

These are relative executor software-rendering measurements, not native Mac/Safari GPU FPS. Initial deployment, native artwork decode and first-view tile preparation are excluded from the warmed samples. Real-device playtesting remains useful; these results do not promise zero stutter on every device or perfect multiplayer-style competitive balance.

## Run

```sh
npm ci
python tests/verify-v30.py
python package_browser.py
```

Set `CHROMIUM_PATH` (default `/tmp/chromium`). `IRON_FRONT_BASELINE_HTML` points to delivered v29 for movement/performance comparisons. `IRON_FRONT_TERRAIN_BASELINE_HTML` points to delivered v27 for the historical black-seam reproduction. Those comparison HTML files are separate inputs, not duplicated in the source ZIP. Native art and scope audits use included hashes and do not need older ZIPs. Ordinary source builds require only Python and the packed artwork; Blender is needed only to regenerate the new original meshes/renders.

Every individual check command is in `package.json`; test hooks are excluded from the production HTML. The packager also verifies a byte-identical isolated rebuild and ZIP integrity.
