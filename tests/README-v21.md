# Current release checks

The package gates only the six current, bundle-bound reports below. Their counts are written by their actual runs, not copied from v20.

| Report | Purpose |
|---|---|
| `release-v21-results.json` | Constant-size parking, gradual approach, flags, layout reservations, restart/retire and title startup |
| `balance-v21-results.json` | Research DAG, genuine effects, model unlocks, missile stat bounds, hits, falloff, friendly-fire exclusion and interception |
| `browser-v21-results.json` | Real offline browser deployment, UI navigation, layout sizes, scalable text, pause, retirement, portrait decoding and material-worker budget |
| `art-v21-results.json` | All original native atlas bytes/frames/crops and all new base overlays |
| `visual-v21-results.json` | Contact-sheet rendering of 126 armed base views and 11 tanks; tank alpha, native dimensions and cached detail reuse |
| `scope-v21-results.json` | Explicit comparison with the delivered v20 module hashes |

Browser tests use a test-only simulation freeze for stable screenshots while retaining real deployment and terrain generation. They run in software Chromium at DPR 2. They are not native M3 Pro GPU, Safari or Firefox performance measurements. A standalone HTML may also be opened directly from disk.

`scope-baseline-v20.json` retains the independently recorded hashes from the delivered v20 ZIP. Its presence lets the scope audit run in a clean extraction without bundling the earlier 89 MB archive again. Baseline archive bytes are not modified.

v20 and earlier tests/reports remain for archaeology. Do not count them as current passing checks; some deliberately describe superseded behavior and balance numbers.
