# Iron Front v33 verification

Final HTML SHA-256: `74423a1219e3272447a8698e834e2148b7d8fc07402db4fad8a5e9afcbe7ba10`.

127 named checks and one source/art audit passed in fourteen report groups. All current reports identify this exact bundle. Verification ran sequentially; no runtime or stylesheet changed afterward. Historical reports remain historical evidence.

| Report | Result |
| --- | --- |
| survival-v33-results.json | 11 checks |
| ai-v33-results.json | 12 checks |
| systems-v33-results.json | 8 checks |
| art-v33-results.json | 6 checks |
| convoy-v33-results.json | 9 checks |
| movement-v33-results.json | 6 checks |
| features-v33-results.json | 13 checks |
| release-v33-results.json | 32 checks |
| flows-v33-results.json | 8 checks |
| survival-browser-v33-results.json | 6 checks |
| dropdowns-v33-results.json | 3 checks |
| zoom-v33-results.json | 6 checks |
| performance-v33-results.json | 7 checks |
| scope-v33-results.json | Source/art audit passed |

## Generation, progression and records

All 50 Campaign missions match the v32 generation fingerprints in all three difficulties: 150 exact matches, including starting nodes, world, roads, nation assignments and supply. Another Campaign map audit checks connectivity, bounded forces and reachable expansion. Representative missions run AI/combat smoke scenarios.

Survival setup sampling covers 4,096 seeded cases across levels 1–60, all six biomes, all six compositions and one to three rivals, with legal minimum expansion space. Rivals are unique within a frontier and exclude the player's nation. Resume preserves assignments. Consecutive actual transition tests confirm fresh generation rather than roster carryover. Repeated countries across independent levels remain possible.

| Eligible rival, with USA selected | Appearances in setup sample |
| --- | ---: |
| russia | 1021 |
| china | 981 |
| uk | 1026 |
| northkorea | 963 |
| singapore | 888 |
| vatican | 956 |
| germany | 970 |
| france | 941 |

The sample had 4020 roster changes. It is a deterministic regression sample, not a mathematical proof of a random distribution. Detailed counts remain in the JSON report.

72 additional Survival map instances span levels 1, 2, 4, 12, 30 and 60 across all three difficulties. They check two mobile footholds per faction, at least three neutral expansion sites, connected roads, legal coordinates and bounded starting defenses/forces. Sampled standard supply ranges from 50 to 87. The allocator separately varies with seed and authored starting pressure; existing research bonuses remain. Previous stockpiles of 0/1/150/500 produce the same next-frontier allocation when the next scenario is held fixed.

Records are checked at entry, save, Home, cold reload, failure, clearance, advancement and retirement. Unfinished or already finished/defeated runs cannot earn a new clear. Rival mobile forces and live weapons delay clearance; neutral sites do not. Clear rewards are idempotent. Recovery and reserves respect pause state, ownership and production limits. Current-level supply and roster survive save/import/reload; advancing resets them. Invalid import validation restores the active world's bounds. Format 9 uses its own browser key and does not migrate ambiguous older records.

The browser test uses real Campaign/Survival launch controls, debrief/advance buttons, Home/reload/resume, recovery countdown advancement and retirement, preserving the other mode's slot. Screens show a cleared-only Home record and current streak.

## AI and interfaces

Twelve AI checks cover small sufficient expansion forces, committed-force accounting, concealed garrison estimates, timely above-capacity relief, rejection of late relief, one-stock silo capture, above-capacity staging at a blocking missile site, short reversal cooldowns, paid/unlocked construction, strength conservation and legal direct road legs. Economy/combat rates, research effects, decision cadence and approved movement remain unchanged. These tests do not establish human win rates or competitive balance.

An 800-convoy decision workload measured median 0.328 ms, p95 0.631 ms and maximum 1.910 ms in the native Node test harness. The separate full-garrison/fortified-choke workload measured maximum 3.117 ms. These are CPU decision measurements, not GPU FPS.

Dropdown checks cover 90 menu/view/scale cases at six viewport sizes and three UI scales, including open disclosures. Indicators and controls stay within their geometry and retain native pointer/keyboard interaction. Manual review confirms the inset vector chevrons match the existing theme. The older 585-case v31 overall layout report remains historical; v33 adds only its contained-dropdown stylesheet.

All fifteen tanks retain native 1280-pixel cells, sixteen views per part, exact alpha and full margins across 480 hull/turret frames. The source audit verifies 356 encoded art/font files and all 18 existing stylesheets stay exact to v32. Render workers/caches, terrain/road geometry, convoy physics/parking, weapon balance, research and native graphics remain intact. Missile and other gameplay regression checks pass.

## Matched software performance

Chromium 158.0.8127.0; High quality, DPR 2, 1280 × 800. Matched v32 and v33 runs use 80 moving combined-arms convoys on operation 50. Two matched trials run per build in reversed order, retaining all 240 measured frames per phase/build. Warm-up is excluded. Each zoom frame receives four impulses, reversing every five frames. These are software-renderer draw/simulation costs, not native M3 Pro GPU FPS.

| Dense phase | v32 median / p95 / maximum | v33 median / p95 / maximum |
| --- | ---: | ---: |
| Combat | 91.0 / 134.7 / 184.2 ms | 96.2 / 137.0 / 193.0 ms |
| Zoom | 245.8 / 340.1 / 446.1 ms | 226.1 / 286.2 / 405.2 ms |

The dense rendering comparison requires performance to remain within software timing tolerance. The fixed-order battle states match exactly. Strategic AI clocks are held in this rendering fixture so approved decision changes cannot alter its workload; actual AI behavior and CPU costs are checked separately.

Sparse opening-map rapid zoom: v32 47.8 / 88.0 / 147.2 ms; v33 48.9 / 80.0 / 97.6 ms for median/p95/maximum. Native terrain density remains 2.25 and High/DPR 2 is retained. No warmed zoom backdrop rebuild, unstable static frames, black grid lines or unexpected browser/worker errors were detected in these scenarios. First and settled battlefield frames reuse prepared scenery. Exact-pose view, shadow, backdrop and material caches stay within their budgets. Worker output and both pre/post-transfer failure fallbacks preserve pixels and alpha.

Average per-trial native tank finishing main-thread work: 0.8 → 1.4 ms. Maximum promotion heartbeat gap: 194.5 → 81.0 ms. Native pipeline code is unchanged. The checked scenarios do not establish zero stutter on all devices.

## Reproduction and delivery

Run `npm ci`, then `python tests/verify-v33.py`, with Chromium at `/tmp/chromium`. Historical comparisons need delivered v29/v32 HTML and the v32 source ZIP under `../../deliverables/`, or documented overrides. Build/play need no historical artifacts. `python build.py` creates the standalone HTML. `python package_browser.py` gates report hashes, rebuilds the packaged source independently byte for byte and checks ZIP integrity. Intermediate screenshots and profiles are QA material, not production assets.
