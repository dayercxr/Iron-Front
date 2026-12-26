# Iron Front v35 verification

Final HTML SHA-256: `60ffba3d9c6d83c9710026dd4f9e17a8a2015264054aa46f187e72cf7882124c`.

150 named checks and one source/art audit passed in 17 report groups. Every current report identifies this exact HTML. Historical reports remain historical evidence.

| Report | Result |
| --- | --- |
| mechanics-v35-results.json | 18 checks |
| timing-v35-results.json | 3 checks |
| convoy-v35-results.json | 9 checks |
| survival-v35-results.json | 11 checks |
| ai-v35-results.json | 12 checks |
| systems-v35-results.json | 8 checks |
| art-v35-results.json | 6 checks |
| render-cache-v35-results.json | 4 checks |
| features-v35-results.json | 13 checks |
| release-v35-results.json | 32 checks |
| persistence-v35-results.json | 5 checks |
| wrecks-v35-results.json | 4 checks |
| layout-v35-results.json | 4 checks |
| convoy-browser-v35-results.json | 11 checks |
| performance-v35-results.json | 6 checks |
| wreck-browser-v35-results.json | 4 checks |
| scope-v35-results.json | Source/art audit passed |

## Combat and ownership

480 four-command storage permutations give invariant outcomes. Tests cover chronological crossings, simultaneous friendly reinforcements, hostile perimeters versus friendly centers, recapture cleanup, neutral sites, exact ties, survivors and mixed-type/silo returns. Only a command with surviving net strength takes a contested site; an exhausted or last-array convoy cannot take ownership. The existing weapon-before-arrival phase order remains.

All four faction treasuries are checked for one supply per whole moving-unit elimination and one per missile interception. Finishing-hit ownership, fractional chip damage, overkill, repeated interceptors, inherited gun projectiles, missile splash, the 500 cap and existing Salvage bonuses are covered. Capture/garrison damage earns no combat bounty. Manual and guided-training wording is verified.

100 first-clear/replay payout cases cover all 50 Campaign missions at three difficulties. Completion locks to the battle's difficulty. Campaign victory and Survival clears pay once, with correct cleared-only records; defeat grants remain unchanged.

## Preserved movement and saves

204 model/path/frame-rate cases compare every physical value and all three formation poses exactly against delivered v34 for eight seconds. The 612 full travel cases cover all 34 platforms on straight and turning routes from 60 to 3,000 world units, including formation spread/compression, center-only full-size parking, ordered fades and bounded approach speeds. `arrivals-v9.js`, the actual leader integrator and native model renderer remain byte-exact to v34.

Independent Campaign and Survival compact round trips retain exact deployed stats, motion, real strength, paths and all three poses. Invalid road references fail without changing the running world. Ground polylines and deployed stats are serialized once per operation rather than repeated per convoy. In the 800-convoy fixture, serialized bytes fall from 1,432,700 to 592,808 (58.6% smaller); median serialization time changes from 7.66 to 5.79 ms. This is an isolated CPU fixture, not an FPS claim.

Survival generation, records, fresh supply, arbitrary rosters, deterministic Campaign generation, AI rules, base/missile systems, native art and wider features are rerun. Real High / DPR 2 Chromium checks count native one/two/three model draw calls, complete the full parking/fade sequence, pause/2x behavior and a real Pause → Home → cold reload → Campaign Resume. Both save slots then coexist through a further cold reload and Survival resume. The same browser tests actual four-command resolution, player/rival combat supply and once-only locked Veteran rewards. No unexpected page errors occur in the checked flows.

## Interface and graphics

The layout audit checks 4,284 research node instances, 930 Arsenal card instances and 231 other screen/scale cases at five viewports and three UI scales. Actual title, subtitle, cost, status, button-text and symbol bounds stay contained without overlapping. Research topology is unchanged. Red one-pixel portrait placeholders are test-only substitutes for layout measurement; native production portraits are preserved and verified separately.

The source audit confirms 85 unchanged source modules, all 19 existing stylesheets and all 391 asset/font/art-source files. New CSS is scoped to text containment. No moving-model texture, DPR, terrain resolution, formation curve, worker preparation or cache budget is reduced. Wreck tiers always round upward to at least the previous requested raster resolution; 5,197 requirements and native cache-pressure/reuse cases are covered.

## Performance evidence and practical limits

Chromium 158.0.8127.0; software rendering, High / DPR 2, 1280 × 800. Eighty combined-arms convoys provide 240 figure slots. Two reversed-order pairs retain all 120 measured frames per phase/build after warm-up. Four zoom impulses per frame reverse every five frames. Only leader motion and painting are advanced for this matched comparison so intentionally changed combat outcomes cannot change the workload.

| Matched native workload | v34 median / p95 | v35 median / p95 |
| --- | ---: | ---: |
| Dense movement | 96.2 / 122.6 ms | 83.6 / 103.3 ms |
| Rapid zoom | 253.8 / 335.9 ms | 271.5 / 364.1 ms |

Both phases pass the fixed median ≤110% and p95 ≤115% baseline limits. An additional current-build dense scenario advances actual combat, AI, weapons, arrival ownership and native painting for 90 frames, checking state invariants and unexpected long freezes. Its raw samples are retained; it is not used as an identical-outcome baseline comparison.

Continuous native wreck zoom uses four poses, 100 frames per trial and two reversed-order pairs. Wreck rebakes per trial change from [92, 92] to [8, 8]. Median / p95 time changes from 0.30 / 40.70 ms to 0.20 / 0.70 ms, while retaining High / DPR 2 and the original 8 Mi-pixel budget. Cache, material and backdrop budgets remain bounded, with off-thread preparation and no page errors.

These controlled measurements support reduced repeat work and no measured regression within the fixed limits. They do not measure native Mac GPU FPS or guarantee zero stalls on every device. Full samples, maxima and frame intervals are retained in JSON for review.

## Reproduction and package

`npm ci`, `python build.py`, then `python tests/verify-v35.py` with Chromium at `/tmp/chromium`. Sequential verification can reuse only current passing reports with matching bundle hashes and test timestamps. Historical comparisons need delivered v33/v34 HTML, v34 source ZIP and the retained deterministic v32 generation JSON. Build/play need no historical artifacts. `python package_browser.py` gates all current reports, independently rebuilds packaged source byte-for-byte and checks ZIP integrity. The save version/key remain 9; no migration work was added.
