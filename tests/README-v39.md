# Iron Front 39 verification

Final standalone HTML SHA-256: `a91d852e39c9dcff314eb8448b80ee89fe5a782fee7d9a30b4c6d69baa1228c8`. 180 named checks plus a source/art audit passed across 24 current groups. Every current report identifies these exact HTML bytes. Historical reports remain historical evidence.

| Current group | Passed checks |
| --- | ---: |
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

## Captures and visual time

New short/long-arrival coverage checks 600 figures, with maximum measured center-heading discontinuity 1.30749297e-06 radians and artificial center wait 0.0 seconds. Centers equal actual travel durations, turn/scale stay continuous and fades remain ordered. Fade cadence contracts on tight links so every fade begins within 120ms of its own center arrival. A 72-record case verifies unfinished animations are not discarded by the old 48-record limit.

Actual simulation/render checks cover capture birth, no double aging, 1x/2x, ordinary Pause, and completion. Campaign results and Survival clears finish their presentation. The existing 4,896 captures, 72 normal travel comparisons, 612 full travel cases and 204 exact integration/formation cases are retained. New continuity/cadence assertions replace obsolete expectations of a delayed center or draw-driven animation time. Physical unit motion, speeds, routes, spread/compression, ownership, combat, supplies/rewards, AI, balance, map generation, independent saves and UI remain unchanged. Full-size figures, the no-suction speed envelope, depth/tie ordering and incoming identities are preserved.

## Shallow-turn rendering

All 15 tanks × four factions × three detail thresholds = 180 native configurations previously switched source detail during a small arc. Current demand stays constant with heading. Original power-of-two levels retain at least twice the fixed caller-matrix demand, including its 4.08% native-view margin. The calibrated margin avoids unnecessary whole-level promotions; non-tank sampling and the v38 direct/layered paths remain unchanged. Exact mip scaling and full-cell grid alignment prevent cropped-frame rounding from stretching/repositioning detail. Weak layout metadata preserves placement through bitmap transfer; transparent padding does not enlarge the model.

Six native full-vehicle arc sequences / 186 frames use a 4x reference. Squared spatial error ratio versus delivered v38: 0.696182. Temporal residual ratio: 0.636754. Both meet unchanged ≤1.05 limits. This is sampled diagnostic evidence, not a guarantee of identical pixels on every engine. The original opaque direct path and transient physical-pixel blend/fade compositor remain, with no redundant opaque pass. The original boundary limits, including one alpha level in the software check, remain. The existing native boundary, fractional-travel, full-viewport crop/opacity and cache-pressure checks also pass. Source artwork/native texture dimensions, source filtering quality, all figures/effects/shadows and original cache budgets remain. All 391 art/font/art-source files and all 20 stylesheets are byte-exact.

## Matched software performance

158.0.8127.0, High / DPR 2, 1280×800; 80 combined-arms convoys / 240 figure slots. Two reversed-order frame-interleaved trials retain all 120 measured draw samples/phase/build. Both versions run the complete existing preparation pipeline, with loading durations separate. Corresponding frames alternate to reduce host-load drift. Physical battle states match exactly. Original median ≤110% and p95 ≤115% baseline limits remain.

| Matched workload | Delivered v38 median / p95 / maximum | v39 median / p95 / maximum |
| --- | ---: | ---: |
| Dense movement | 40.4 / 54.9 / 140.7 ms | 40.1 / 58.0 / 93.9 ms |
| Rapid zoom reversals | 138.5 / 212.8 / 324.4 ms | 149.3 / 215.8 / 322.5 ms |
| Map panning | 164.9 / 215.0 / 307.8 ms | 168.9 / 211.9 / 325.7 ms |

Four zoom impulses/frame reverse every five frames; panning reverses both axes at 2x. Paired-harness intervals include the peer and scheduling and are not standalone FPS. Raw draw samples/maxima remain in JSON. Actual combat is verified separately with the peer closed. These software timings do not measure native Mac GPU FPS or promise zero device-specific stalls. Cold direct activation can bypass preparation and cost more on its first frame.

## Reproduce and package

Run `npm ci`, `python tests/verify-v39.py`, then `python package_browser.py`, with Chromium at `/tmp/chromium`. Timing jobs run sequentially. Reuse requires matching hashes and test timestamps. Differential tests need previous delivered files under `../../deliverables/`; building/playing are self-contained. Test-only hooks and frozen references never enter production. Source audit protects all other runtime code and binding art rules. Packaging gates every current report, independently rebuilds the exact HTML from packaged source and validates ZIP integrity.
