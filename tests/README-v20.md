# Current v20 validation

Current reports bind to the delivered HTML SHA-256. Historical reports are retained as history and do not establish the current release status. Packaging refuses stale or failing current reports. Run Canvas and browser checks serially to bound memory.

| Command | Current report | Coverage |
| --- | --- | --- |
| `npm test` | `validation-results.json`, `balance-validation-results.json`, `polish-validation-results.json` | Simulation, capture, combat, roads, economy, save validation, tutorials, native rendering |
| `npm run test:topology` | `topology-validation-results.json` | 400 seeded maps and road topology |
| `npm run test:command` | `command-v20-results.json` | Installation clearances, rendered muzzle origins, flag animation, vertical research, UI preferences, seven distinct bounded PCM cues |
| `npm run test:presentation` | `presentation-v20-results.json` | Reinforcement/capture merge continuity, sampled speed ceilings, returning-path history reset, pause, save separation, distant flags and isolated finish-cache retention |
| `npm run test:deck` | `deck-v20-results.json` | All 126 native beauty variants, exact alpha, no changes outside the retired-cover footprints or within native missile apertures; family/tier contact sheets |
| `npm run test:material` | `material-v20-results.json` | Retained edge-aware grain reduction on 18 real source families |
| `npm run test:art` | `art-v20-results.json` | All 314 original atlas hashes and 1,234 native crop anchors |
| `npm run test:release` | `release-v20-results.json` | Campaign reset, survival retirement, progression/save safety and silo alignment/effects |
| `CHROMIUM_PATH=... npm run test:browser` | `browser-v20-results.json` | Actual UI interactions, desktop/compact/130% layouts, equipment display, DPR 2, research and pause flows |
| `BASELINE_HTML=/path/to/v19.html CHROMIUM_PATH=... npm run test:performance` | `performance-v20-results.json` | Full-density compound cache pressure after a zoom tour, off-thread finish work, bounded caches and main-thread rebuild counts |
| `BASELINE_SRC=/path/to/v19/src python tests/scope-v20.py` | `scope-v20-results.json` | Protected rules and movement functions unchanged from delivered v19 |

The 720-pixel cloth and fixed 1.65/1.85-second total arrival cleanup assertions were deliberately updated. v20 uses 1440 × 960 cloth; followers now finish their full parking sequence before cleanup. Cosmetic merging must never delay or duplicate logical arrival.

The material noise comparison isolates the unchanged v19 smoothing pass; the separate deck audit covers v20's localized fixture removal. Software Chromium and Native Canvas do not establish an M3 Pro frame rate or Safari/Firefox hardware performance. Synthetic PCM checks do not establish a human listening assessment. Screenshots are QA intermediates and paths in reports need not exist on another computer.

The Native Canvas harness extracts only the script and does not load CSS. The final percentage-control correction changed CSS only: `style-validation-v20.json` verifies exact script/embedded-art identity, and Native reports retain their original input-bundle hash where reused. Browser checks run against the final whole HTML. This avoids repeating unchanged simulation checks solely because stylesheet bytes changed.

The final idle-menu cleanup is validated by `home-budget-v20-results.json` and `home-browser-v20-results.json`. `home-cleanup-proof-v20.json` verifies that removing this one guarded housekeeping addition restores the exact previously tested executable. Prior scenario reports explicitly retain their tested input-bundle hash and component-reuse note. Battle rendering, mechanics, flags, finishes, assets and styles did not change. Native tutorial cases are isolated to avoid accumulating multiple large terrain surfaces in a single verification process.

Run `npm run test:home` and `CHROMIUM_PATH=... npm run test:home-browser` for the final menu-cache checks. The release retains 518 earlier passing scenario checks for unchanged components, plus 7 final cleanup checks. Component reuse and original input hashes are explicit in the reports.
