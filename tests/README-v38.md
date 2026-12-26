# Iron Front 38 verification

Final HTML SHA-256: `fc5b1bbeb046bd67c4a7097a465a7dfaf3eb78c9ee47a73122c7a70cd747f3a3`. 174 named checks plus a source/art audit pass across 22 current report groups. Every current report identifies this exact HTML. Historical release reports remain historical evidence.

## Current groups

| Group | Passed checks |
| --- | ---: |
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

## Unit rendering evidence

The new branch changes only active tank multi-view transitions and parking fades. Native frames are painted on the exact destination physical-pixel grid and copied 1:1. The source filtering/mip demand matches the settled direct path. Opaque steady tank rendering, aircraft, all source textures, high-quality filtering and Retina policies remain exact. There is no extra scale/rotation when a transition ends, no snapped vehicle coordinates and no new movement model.

Native boundary evidence: 216 cases; squared pixel-discontinuity error ratio 0.002782759 relative to v37; maximum premultiplied difference 2.988/255 and alpha difference 2/255. The fixed limit is under 1% of prior discontinuity error, maximum premultiplied difference 3.1/255 and alpha difference 2/255. Small remaining differences reflect RGBA8 compositing/rounding, rather than a shifted source grid. A separate canvas-harness test covers 216 configurations.

The native 4x reference checks 54 fractional-travel sequences / 648 frames. Spatial and temporal residual ratios are 1.000000 and 1.000000: the settled direct images remain the original rendering. Native moving-layer checks compare against an independent full-viewport blend, crossing physical layer boundaries. The cropped/uncropped oracle also protects 300 model/heading/scale/opacity cases. Five hundred continuously changing headings and a thousand fractional-position/opacity samples retain continuous placement. One hundred changing blend weights reuse a pair of physical-pixel layers rather than allocating a separate pose image for each weight.

The 4,896 capture cases, 72 differential approach/center schedules, 612 full travel cases, 204 exact motion/formation cases, ownership/shared supply/rewards, Survival generation/records, AI, native tank art, saves and interfaces are rerun. Native browser checks exercise strength buckets, center-only parking/fades, capture handoffs, pause/time scaling and actual Campaign/Survival cold reload/resume. All v37 speeds, spacing, approach/collapse, parking/fade schedules and per-figure depth ordering remain unchanged.

## Paired performance

158.0.8127.0, software rendering, High / DPR 2, 1280×800; eighty combined-arms convoys / 240 figure slots. Two reversed-order, frame-interleaved trials/build retain all 120 measured frames/phase after matched warm-up. Both versions run the complete existing deployment preparation: ensure art, warm views, prepare scenery and adopt prepared terrain. This corrects an earlier benchmark omission; production loading code is unchanged. Loading preparation milliseconds by build/trial: `{"baseline": [5369.5, 4888.0999999996275], "current": [3979.100000000559, 5830.800000000745]}`. These durations are retained separately from live frame timing, and no simulation time advances during loading.

| Matched workload | v37 median / p95 / maximum | v38 median / p95 / maximum |
| --- | ---: | ---: |
| Dense movement | 44.5 / 68.7 / 82.3 ms | 44.0 / 66.3 / 156.5 ms |
| Rapid zoom reversals | 155.2 / 265.9 / 397.3 ms | 155.4 / 242.8 / 272.5 ms |
| Map panning | 190.7 / 264.2 / 348.7 ms | 187.8 / 260.2 / 350.8 ms |

Four zoom impulses per frame reverse every five frames; panning reverses both axes at 2x zoom. Corresponding frames alternate between builds to reduce software-host load drift, reversing the first build in trial two. Recorded intervals include the peer and harness scheduling and are not standalone frame intervals or FPS. Physical battle state is identical between builds. All phases meet unchanged median ≤110% and p95 ≤115% baseline limits. Actual combat is separately exercised; complete raw samples, intervals and maxima remain in JSON. These software-render figures are not native Mac GPU FPS or a promise of zero stalls on every device. Direct activation can bypass normal scenery preparation and cost more on its first frame.

## Protected scope and reproduce

Removing the single new tank-transition branch restores the complete v37 presentation module byte-for-byte. Every other runtime module remains exact apart from generated assembly/release markers. All 391 art/font/art-source files and all 20 stylesheets remain byte-exact. World positions, road/flight paths, integrators, speeds/yaw/acceleration, convoy geometry/counts, capture depth, combat/ownership/supply/rewards, balance, AI, generation, UI, loading, workers, save format and slots are unchanged. Original cache pools, backing-store reuse, resource release and 20/8 Mi-pixel view/shadow budgets remain; filtered/tint budgets stay 16/16 Mi-pixels. Screen layers use the existing pool and actual physical output density.

Run `npm ci`, `python tests/verify-v38.py`, then `python package_browser.py`, with Chromium at `/tmp/chromium`. Timing tests run sequentially. Reuse requires matching current hashes and test timestamps. Differential tests require prior delivered HTML/source under `../../deliverables/`; building and playing are self-contained. Test-only renderers/hooks never enter production. Packaging gates every current result, independently rebuilds the exact HTML and validates ZIP integrity.
