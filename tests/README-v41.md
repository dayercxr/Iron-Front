# V41 verification evidence

HTML SHA-256: `e74b7430a61c9d9d125a1b4259a7cf2184396a44fa4096f65e0b2006cb758c13`.

148 named checks and a source/art audit passed across 15 report groups.

| Report | Checks |
|---|---:|
| ai-v41-results.json | 12 |
| art-v41-results.json | 6 |
| continuity-v41-results.json | 8 |
| convoy-v41-results.json | 9 |
| features-v41-results.json | 13 |
| impact-motion-v41-results.json | 11 |
| mechanics-v41-results.json | 18 |
| persistence-v41-results.json | 5 |
| release-v41-results.json | 32 |
| render-v41-results.json | 6 |
| sampling-v41-results.json | 5 |
| scope-v41-results.json | source audit |
| survival-v41-results.json | 11 |
| systems-v41-results.json | 8 |
| wrecks-v41-results.json | 4 |

Native Canvas tests include exact v40 settled-image sampling, unchanged movement state, captures/parking, saves, 50 campaign maps, AI/survival and missile impact-time/leader checks. The source audit protects all 411 original art/font/style files.

The sampling baseline is supplied v40; pixel error must be identical, rather than requiring v36’s historical improvement over v35 again. The original historical test remains unchanged. The continuity baseline is supplied v40 even where inherited test labels mention an earlier release. New headline motion comparisons cover actual gentle-road traces at 30/60/120Hz; the separate chatter fixture includes a controlled small high-frequency steering perturbation.

A Chromium run was attempted and could not launch: this execution image has the launcher but lacks the browser binary. No new native browser results or M3 Pro GPU FPS are claimed. Earlier browser/performance reports are historical. Native Canvas tests are not a substitute for subjective Retina full-zoom checks. No artwork was regenerated, downscaled or simplified.
