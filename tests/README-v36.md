# Iron Front v36 verification

Final HTML SHA-256: `3b01060f6d50aeedb2047661bb5a6f5fc4444884609f3cadab094f40b918fd91`.

154 named checks and one source/art audit passed in 18 report groups. Every current report identifies this exact final HTML. Historical reports remain historical evidence.

| Report | Result |
| --- | --- |
| sampling-v36-results.json | 5 checks |
| crop-v36-results.json | 3 checks |
| capture-v36-results.json | 4 checks |
| mechanics-v36-results.json | 18 checks |
| timing-v36-results.json | 3 checks |
| convoy-v36-results.json | 9 checks |
| survival-v36-results.json | 11 checks |
| ai-v36-results.json | 12 checks |
| systems-v36-results.json | 8 checks |
| art-v36-results.json | 6 checks |
| features-v36-results.json | 13 checks |
| release-v36-results.json | 32 checks |
| persistence-v36-results.json | 5 checks |
| wrecks-v36-results.json | 4 checks |
| sampling-browser-v36-results.json | 3 checks |
| convoy-browser-v36-results.json | 12 checks |
| performance-v36-results.json | 6 checks |
| scope-v36-results.json | Source/art audit passed |

## Clearer, stable sampling

The canvas-engine comparison covers 150 tank/helicopter cases: five representative models, three zoom scales, five headings and two subpixel positions. The reference renders original native art at four times the target density, then downsamples with high-quality filtering. New summed RGB squared error is 0.536 of v35, with 143 cases closer to the reference. Every sampled model improves in aggregate. Native source files are unchanged.

Real Chromium repeats all 150 cases through the actual browser canvas implementation, including source filtering and immutable bitmap transfer. New error is 0.310 of the reference comparison's v35 error, with 149 cases improved. Source images retain their native dimensions; filtered source and tint caches remain within 16 Mi-pixels each. No browser errors occur. This measures raster sampling against a supersampled reference, not a change to model geometry or an external artwork redesign.

Stable density tiers meet physical pixel demand up to the native source limit in 48,000 checks. A continuous 140-step zoom sweep of a fixed hull view needs only four new working tiers rather than v35's 23 raster sizes. Filtered source crops retain their source-density margin and bounded memory. Continuous heading differences and source revisions still invalidate the correct cache entry; no coarse angle or position snapping is introduced.

## Conservative rectangular bounds

300 cropped/uncropped native render cases compare full and faded tanks/helicopters across scale and view boundaries. Across 176,947,200 compared channels, 605 differ from raster rounding. Maximum alpha difference is 1; maximum premultiplied color difference is 1.765/255. Raw unpremultiplied RGB near zero alpha is not a visible-error measure. No silhouette geometry or opacity schedule is removed.

6,272 metadata envelope cases cover all 34 platforms, including hull/turret pivots and residual isometric rotations. Rectangles use integer sampling-grid offsets and interpolation guards. Their summed raster area is 9.16% of the previous padded squares across this sweep. This is a transparent-padding footprint comparison, not a claim of the same percentage FPS increase. The original 20 Mi-pixel view and 8 Mi-pixel aircraft-shadow budgets remain; rectangular accounting/recycling and cache-pressure cleanup are checked.

## Capture continuity and preserved timing

4,896 neutral/hostile capture cases cover all four commands, all 34 platforms, one/two/three surviving figures, short/long and straight/turning routes. Survivors keep their first incoming poses, coast/brake to the center, retain full size, turn and fade in order, and disappear completely. Failed assaults create no parking record or combat supply. In 72 detailed cases, public capture records and 31 samples of each parking timeline/pose match delivered v35 exactly.

Native Chromium checks 24 successful captures, including both approach directions and all survivor counts for tanks and helicopters. Actual draw calls preserve position, recoil, hover, bank matrix and rotor phase at admission. Northbound tank parking now shares the moving models' world-Y depth order, removing an occlusion pop. Model positions and all movement/turn/fade timings remain unchanged. Parking still freezes under Pause and respects 2× simulation speed. Native independent Campaign/Survival cold reload/resume, four-command ownership, shared combat supply and locked-difficulty rewards are exercised in the same browser without page errors.

The existing 612 full-travel cases, 204 exact movement/formation cases, ownership/supply/reward checks, Survival generation/records, AI, systems, native tank art, wider features and release checks are rerun on this bundle. Save round trips retain both slots, exact deployed stats, routes and poses. Serialization output matches v35 exactly and is compared directly with v35 for CPU regression; compact snapshot construction is not assumed to beat raw JSON serialization on every engine. No save or economy implementation changed.

## Performance evidence

Chromium 158.0.8127.0; software rendering, High / DPR 2, 1280 × 800. Eighty combined-arms convoys provide 240 formation slots. Two reversed-order pairs retain all 120 measured frames per phase/build after warm-up. Four zoom impulses per frame reverse every five frames. Identical leader/render workloads keep comparison state exact. A separate 90-frame scenario advances actual combat, AI, weapons and arrival resolution, checking state invariants and recording full timings.

| Matched workload | v35 median / p95 / maximum | v36 median / p95 / maximum |
| --- | ---: | ---: |
| Dense movement | 84.5 / 103.3 / 134.9 ms | 59.3 / 75.5 / 98.0 ms |
| Rapid zoom | 260.1 / 348.4 / 402.0 ms | 194.5 / 275.0 / 313.7 ms |

Both workloads pass the unchanged median ≤110% and p95 ≤115% baseline limits. Raw render samples, frame intervals, cache counters and maximum timings remain in JSON. Native display density, source art, material workers and existing view/shadow/backdrop budgets remain intact. Source filtering adds a separately bounded 16 Mi-pixel sample cache and shares the old tint cache.

These are controlled software-browser measurements, not native Mac GPU FPS. Cold preparation and dense first-time effects can cost more than steady frames; the JSON retains those maxima. The tests do not promise zero stalls on every machine. The optimization removes wasted raster/transfer work rather than reducing graphical quality, effects, figures, world resolution or mechanics.

## Source scope and reproduction

The audit verifies 94 unchanged source modules, all 20 existing stylesheets and all 391 native asset/font/art-source files. Convoy geometry and complete movement/turn/fade clocks remain byte-exact after excluding the explicitly changed visual handoff/drawing function. Model geometry and the scene lifecycle are unchanged. Combat, ownership, supply, rewards, AI, generation, research/balance values and independent saves are protected.

Install exact dependencies with `npm ci`, run `python build.py`, then `python tests/verify-v36.py` with Chromium at `/tmp/chromium`. Historical comparisons need the delivered v33/v34/v35 HTML, v35 source ZIP and retained golden generation JSON. Build/play need no historical files. `python package_browser.py` checks current report hashes, independently rebuilds source byte-for-byte and verifies ZIP integrity. Test-only references/hooks never enter production HTML.
