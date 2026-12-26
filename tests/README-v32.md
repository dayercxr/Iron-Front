# Iron Front v32 verification

Final standalone HTML SHA-256: `d8afe97b90fdf82cab5395574392e057dc4e4ed6b6867fe05a0e228f43e6b7c8`.

95 named checks and one source/art audit passed in ten report groups. Every current report identifies this exact bundle. The verification stages completed sequentially. No runtime or stylesheet changed after the final run.

| Report | Result |
| --- | --- |
| systems-v32-results.json | 8 checks |
| art-v32-results.json | 6 checks |
| convoy-v32-results.json | 9 checks |
| movement-v32-results.json | 6 checks |
| features-v32-results.json | 13 checks |
| release-v32-results.json | 32 checks |
| flows-v32-results.json | 8 checks |
| zoom-v32-results.json | 6 checks |
| performance-v32-results.json | 7 checks |
| scope-v32-results.json | Source/art audit passed |

## Preserved mechanics and native art

All 50 campaign maps pass connectivity, starting-force and reachable-expansion checks in all three difficulties, giving 150 generated cases. Representative missions run AI/combat smoke scenarios. The current browser flows launch, pause, reload and resume both independent operation slots, retire Survival without clearing Campaign, restart operation 50, finish the final mission and exercise Arsenal hardware categories. Cold launch, resume and restart checks include both the first battlefield frame and the next frame after command-dock measurement; neither rebuilds the prepared backdrop.

All fifteen armored platforms retain native 1280-pixel cells, sixteen views per part, exact alpha and complete frame margins across 480 hull/turret frames. Placeholder roof serials and shadows are cleaned on the eleven affected older models. Newer models bypass this cleanup. See `art-source/REFERENCES-v32.md` for model decisions, primary references and access limitations. Native finishing is compared across worker and synchronous execution, including an intentional worker failure.

The scope audit confirms 356 encoded artwork/font files and 18 stylesheets remain exact to v31. Protected simulation, approved convoy/parking curves, AI, missiles, balance, save slots, research, base/terrain geometry and flags remain unchanged. The earlier 585-case v31 layout audit is historical evidence; v32 did not change CSS. Current browser flows still exercise the interfaces and layout transitions.

## Matched software-browser measurements

Chromium 158.0.8127.0, High quality, DPR 2, 1280 × 800 viewport. Both versions run on the same software renderer. These are draw/simulation costs, not native Mac GPU FPS. Warm-up is excluded.

The dense test uses 80 moving combined-arms convoys on operation 50. Each zoom frame applies four wheel-equivalent impulses and reverses direction every five frames. Simulation state hashes match exactly between v31 and v32 in both phases.

| Dense phase | v31 median / p95 / maximum | v32 median / p95 / maximum |
| --- | ---: | ---: |
| Combat | 130.0 / 261.1 / 398.9 ms | 100.4 / 131.8 / 222.2 ms |
| Zoom | 344.9 / 434.0 / 584.3 ms | 230.6 / 320.6 / 455.8 ms |

Sparse opening-map rapid zoom: v31 median / p95 / maximum 51.3 / 93.2 / 122.1 ms; v32 47.0 / 81.9 / 99.8 ms. Camera trajectories remain exact. Sparse rendering must remain within software timing tolerance; the dense moving test separately requires a measurable p95 improvement.

Native tank promotion main-thread finishing work: 142.2 → 0.9 ms. Observed maximum animation-frame heartbeat gap: 149.0 → 36.8 ms. Total promotion time is 795.1 → 588.9 ms; worker completion time and main-thread interruption are distinct measurements.

The caches retain native density and remain within their budgets: 20 Mi pixels for exact-pose views, 8 Mi for aircraft body shadows, 48 Mi for native backdrops and the existing material budgets. Continuous-turn tests require cleared backing-store reuse under cache pressure. No warmed rapid-zoom backdrop rebuild, unstable static pixels, full-screen black grid lines, unexpected worker failure or browser page error was detected in the checked scenarios. Older browsers retain faithful synchronous fallbacks; native GPU performance and every possible device/workload have not been measured.

## Reproduction and packaging

Run `npm ci`, then `python tests/verify-v32.py`, using a Chromium executable at `/tmp/chromium`. Historical comparisons require delivered v29/v31 HTML and the v31 source ZIP under `../../deliverables/`, or overrides documented in scripts. Build and play do not require historical bundles. Run `python build.py` for the standalone HTML. `python package_browser.py` checks report hashes, independently rebuilds the packaged source byte for byte and checks ZIP integrity. Intermediate screenshots and profiles are QA material, not game assets.
