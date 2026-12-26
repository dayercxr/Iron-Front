# Iron Front 40 verification

Final standalone HTML SHA-256: `a6cdff588a9a655062503161098692c684003c8cc908e2ed28582f1fc179acc2`. 192 named checks plus the source/art audit passed across 26 current groups. All current reports identify these exact HTML bytes.

| Group | Passed checks |
| --- | ---: |
| continuity | 8 |
| continuity-browser | 4 |
| settling | 3 |
| shallow-browser | 3 |
| jitter | 2 |
| jitter-browser | 7 |
| render | 6 |
| sampling | 5 |
| crop | 3 |
| capture | 4 |
| mechanics | 18 |
| timing | 3 |
| convoy | 9 |
| survival | 11 |
| ai | 12 |
| systems | 8 |
| art | 6 |
| features | 13 |
| release | 32 |
| persistence | 5 |
| wrecks | 4 |
| sampling-browser | 3 |
| presentation-browser | 4 |
| convoy-browser | 12 |
| performance | 7 |
| scope | audit passed |

## Fixed displayed formations

Dispatched figure count is now fixed until the convoy's relevant strength reaches the existing dead threshold. This explicitly supersedes the old tail-removal expectation. Tests retain all road poses through 384 partial-loss combinations, actual moving-render queues through 9→8→4→1→.01, and zero models at total destruction. Friendly, neutral and enemy admissions preserve all figures in 120 new scenarios. The 4,896 existing capture cases now assert dispatched figures rather than a reduced survivor-strength bucket. Strength, HP, capture costs, ownership, kill/supply credit and numeric labels remain authoritative and unchanged.

## Actual steering and capture continuity

The render-only critically damped hull/turret response retains exact road positions and bounds display bearing error to 1.5/.75 degrees. Gentle-road tests check all leader/turret/tail traces at 30/60/120Hz. Native textured gameplay checks 160 frames at DPR 2; hull angular-rate variation ratio 0.654815 and turret ratio 0.483735 versus the raw bearings in the same trace. These are fixture-specific measurements, not a promise about every road.

Parking inherits displayed bearings per figure with no heading reset. Actual nine-to-eight native capture still paints three full-size parking models. Ordered center-only fades, clocks, no-suction speed bounds, nominal parking/fade durations and depth/tie rules are preserved. Paused draws, angular wrap, re-entry, route replacement and stale native-view reset are covered. New side-by-side traces retain exact physical movement, targeting, health and supply across 960 frames. All simulation, combat, economy, balance, save, AI and map modules remain byte-exact to v39.

## Original graphic quality

All 391 original art/font/art-source files and 20 stylesheets are unchanged. Native 1280 tank cells, textures, mips, cell alignment, source filtering, physical-pixel composition, native-view selection, 55ms transitions, shadows, effects and budgets remain. There is no image blur or extra opaque render pass. The existing independent native texture/crop/opacity/quality checks remain; their frozen v37/v38 references are labeled by their true versions. The new native test checks real gameplay bearings, rather than forcing a constant authored view.

## Matched performance

158.0.8127.0, High/DPR 2, 1280×800, eighty combined-arms convoys / 240 figure slots. Two reversed-order frame-interleaved trials compare delivered v39 with v40. Both run the full existing preparation pipeline. All 120 draw samples/phase/build are retained. Physical battle states match exactly. Existing median ≤110% and p95 ≤115% gates remain.

| Workload | v39 median / p95 / maximum | v40 median / p95 / maximum |
| --- | ---: | ---: |
| Dense movement | 39.1 / 57.8 / 84.2 ms | 39.0 / 50.2 / 66.9 ms |
| Rapid zoom reversals | 157.7 / 250.9 / 291.0 ms | 159.8 / 216.8 / 313.2 ms |
| Panning | 172.9 / 220.1 / 256.3 ms | 170.1 / 210.5 / 284.3 ms |

Four zoom impulses/frame reverse every five frames. Panning reverses both axes at 2x. These are software draw timings, not native Mac GPU FPS. Paired intervals include the peer and harness. Actual combat is verified separately with the peer closed. Cold direct activation can bypass normal preparation. Raw samples/maxima remain in JSON; no device-independent zero-stutter guarantee is made.

## Reproduce

`npm ci`, `python tests/verify-v40.py`, `python package_browser.py`. Chromium is `/tmp/chromium`. Timing jobs run sequentially. Reuse requires a matching bundle hash and unchanged test timestamp. Differential tests need earlier delivered files under `../../deliverables/`; build/play are self-contained. Source packaging validates every current report, independently rebuilds the exact HTML and validates ZIP integrity. Test-only hooks never enter production.
