# Iron Front 37 verification

Final standalone HTML SHA-256: `bdf535cd194ed0c3d997106867e3d7de1201c3d86ae083bd3a3cb00277070c6f`. 165 named checks plus the source/art audit pass across 20 current report groups. All current JSON reports identify this exact bundle. Old release reports remain historical evidence.

## Current report groups

| Group | Passed checks |
| --- | ---: |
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

## Rendering and convoy evidence

The remaining overlap issue had two causes: whole-convoy parking blocks could not interleave with other convoys, and northbound coincident-center index ties reversed previous occlusion. Individual figures now share global depth passes. Original group identity and approach-consistent index order survive capture and exact center ties. Checks exercise both directions, multiple factions, live/parking mixtures and frames immediately before/at/after follower center arrival in the native browser and canvas harness.

Steady moving-unit views settle onto one native perspective instead of permanently blending different 3D silhouettes. Transitions use a 55ms visual-only clock, preserve premultiplied opacity through retarget/reversal and freeze under Pause. Source resolution and continuous residual heading transforms remain. Native browser visual comparisons were inspected. The new sharpness oracle uses a single native perspective at 4x resolution, avoiding the old oracle's permanently blurred reference. Both engines retain all 150 samples; native-browser gates require lower aggregate error for every model and improvement on all 60 strong-double-image samples. Isolated subpixel edge errors can favor a blur, so the test does not equate lower edge error in every sample with better focus. Source-filter, transition-crop, opacity and cache checks remain.

4,896 compatible neutral/hostile captures cover all four owners, all 34 platforms, one/two/three surviving figures and short/long/turning routes. In 72 detailed differential cases, approach records, moves, starts, center times, cadence, positions, full size and landing remain exact to v36. Only the authorized 10% shorter turn, slightly earlier rotation curve and earlier fade onset differ. Fade duration, travel, spread/compression, velocity and geometry remain. Failed captures create no parking record or combat supply.

The existing 612 full-travel cases, 204 exact movement/formation comparisons, four-command ownership, supply/rewards, Survival, AI, native tank art, saves and interfaces are rerun. Native browser capture and Pause → Home → cold Campaign/Survival Resume verify real rendered poses and independent slots. Pointer-burst testing sends 250 fractional moves: the latest position is retained, with zero battlefield layout reads in the pointer handlers and only per-frame clamping.

## Paired performance

158.0.8127.0, software Chromium, High / DPR 2, 1280×800. Eighty combined-arms convoys / 240 figure slots. Two reversed-order trials per build; 120 measured frames per phase/build after warm-up. Four zoom impulses/frame reverse every five frames. Panning uses repeated horizontal/vertical reversals at 2× zoom. Leader/render workloads have identical physical battle state in both builds. Actual combat is exercised separately; full raw samples, frame intervals, maxima and cache counters are retained.

| Matched workload | v36 median / p95 / max | v37 median / p95 / max | Median reduction |
| --- | ---: | ---: | ---: |
| Dense movement | 60.1 / 76.6 / 119.8 ms | 36.4 / 48.5 / 57.8 ms | 39.4% |
| Rapid zoom reversals | 197.9 / 274.1 / 405.3 ms | 136.2 / 188.3 / 254.9 ms | 31.2% |
| Map panning | 218.6 / 326.2 / 358.6 ms | 160.1 / 226.7 / 243.1 ms | 26.8% |

All phases meet unchanged median ≤110% and p95 ≤115% baseline limits. These are software-browser comparisons, not native Mac GPU FPS or a promise of zero device-specific stalls. Cold preparation and dense first-time effects can be more expensive than steady frames; raw data keeps those maxima. Test fixtures that directly activate a battle bypass the normal loading-screen warming, so their first combat frames include deliberately cold work.

The audit verifies all 391 native art/font/art-source files and all 20 stylesheets remain byte-exact. Terrain resolution, source model resolution, quality/DPR, shadows, effects, figure counts, game mechanics, AI, generation, balance, workers and save systems are preserved. View/shadow budgets remain 20/8 Mi-pixels; source-filter/tint budgets remain 16/16 Mi-pixels. A native background-crop experiment gave no material performance benefit and was excluded.

## Reproduce

Run `npm ci`, `python tests/verify-v37.py`, then `python package_browser.py`, with Chromium at `/tmp/chromium`. Run timing tests sequentially without competing heavy workloads. Report reuse requires matching final bundle hashes and test timestamps. Differential checks require historical delivered HTML/ZIP files under `../../deliverables/`; normal build/play does not. Test-only reference renderers and QA hooks never enter production. Packaging gates every current report, independently rebuilds the HTML byte-for-byte and verifies ZIP integrity.
