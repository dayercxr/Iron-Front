# Current v19 validation

All current reports below bind to the SHA-256 of the delivered HTML. Run heavy Canvas and Chromium suites serially. `package_browser.py` refuses stale or failing reports and verifies an independent source rebuild.

| Command | Current report | Coverage |
| --- | --- | --- |
| `npm test` | `validation-results.json`, `balance-validation-results.json`, `polish-validation-results.json` | Core game, economy, combat, AI, doctrine, saves, tutorial, native rendering |
| `npm run test:topology` | `topology-validation-results.json` | 400 seeded maps, roads, connectivity, bounds |
| `npm run test:command` | `command-v19-results.json` | Arrival continuity/deceleration, placement bounds, vertical graphs, UI save defaults, sound categories and PCM |
| `npm run test:art` | `art-v19-results.json` | All 314 original production atlas hashes and 1,234 crop anchors/frames |
| `npm run test:release` | `release-v19-results.json` | Retained campaign restart, survival retirement, silo launch alignment and saves |
| `CHROMIUM_PATH=... npm run test:browser` | `browser-v19-results.json` | Real UI interaction, DPR 2, desktop/compact/large text, audio context, research and pause flows |
| `npm run test:material` and release review | `material-v19-results.json`, `scope-v19-results.json` | Source-density material/noise evidence and unchanged gameplay-function audit |

Earlier versioned tests and reports are historical evidence. They are not current release gates. The old accent audit's assertion that almost all texture pixels stay unchanged predates the explicitly requested grain reduction and is not the current material criterion. Native source atlas identity, exact alpha, edge preservation and measured reduction in fine luminance noise are the current criteria.

Use a recent local Chromium and the `playwright-core` dev dependency for browser tests. The test fixture is temporary and test-only hooks never enter `build.py`. Browser screenshots are QA intermediates; reports retain their capture paths but do not claim they exist on another computer. Software rendering does not establish an M3 Pro frame rate. Audio waveform checks do not constitute a human listening test.
