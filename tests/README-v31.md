# Iron Front v31 verification

Final standalone HTML SHA-256: `327d61a710ea0810db0daf7493a26d52c5ff8f04a28aeff04d6a5dd98d3cf521`.

87 named checks and one source/art audit passed in nine report groups. Every current report identifies this exact final bundle. `verify-v31.py` completed all stages sequentially; no runtime or stylesheet changed after that run. Visual review covered Campaign Resume, both defense sections and the battlefield.

| Report | Result |
| --- | --- |
| systems-v31-results.json | 8 checks |
| convoy-v31-results.json | 9 checks |
| movement-v31-results.json | 6 checks |
| features-v31-results.json | 13 checks |
| release-v31-results.json | 32 checks |
| layout-v31-results.json | 6 checks |
| flows-v31-results.json | 7 checks |
| zoom-v31-results.json | 6 checks |
| scope-v31-results.json | Source/art audit passed |

The expanded layout matrix includes 585 cases at nine viewport sizes and three interface scales. It tests text and symbols against button boundaries and the mission grid columns, as well as the actual visible equipment-card viewport. Native artwork and fonts are byte exact to v30; approved convoy simulation and parking curves are also unchanged.

All 50 campaign maps pass road connectivity, starting-force limits and reachable-expansion checks in all three difficulties (150 generated cases). Operations 1/10/20/30/40/50 also pass AI/combat smoke scenarios. These are structural and automated checks, not a claim that human difficulty is perfectly ordered or that every mission was human-completed.

The real-browser mode-switching test launches Campaign and Survival, pauses both, reloads, resumes each saved battlefield, retires Survival without clearing Campaign, restarts operation 50 and finishes the final operation. Already-expired negative gun cooldowns are compared as zero because save validation normalizes both to the same ready-to-fire state.

## Rapid-zoom measurements

Same software Chromium, High quality, DPR 2, 1280 × 800 viewport, matched opening battlefield. Each of 90 measured frames receives four wheel-equivalent impulses; direction reverses every five frames. Both builds are warmed first. The native Mac GPU was not measured.

| Draw cost | Delivered v30 | v31 |
| --- | ---: | ---: |
| Median | 57.7 ms | 50.7 ms |
| 95th percentile | 105.7 ms | 94.0 ms |
| Maximum | 190.5 ms | 102.8 ms |

The v31 run rebuilt zero backdrops during warmed rapid zoom. The backdrop and material caches stayed within their budgets, full native terrain density remained 2.25, and material processing stayed off the UI thread in supported Chromium. Fractional static views were pixel stable; no full-screen black grid lines or browser errors were detected. Wide, narrow and phone aspect ratios, native atlas promotion and switching battlefield textures also passed.

## Reproduction

Run `python tests/verify-v31.py` after building and installing the exact Node dependencies. The default Chromium path is `/tmp/chromium`. Historical comparisons require the delivered v29/v30 HTML and v30 source ZIP under `../../deliverables/`, with overrides supported where documented in the test scripts. The game itself and a clean source build require none of these historical comparison files. Historical v30 reports remain historical evidence and are never counted as current checks.
