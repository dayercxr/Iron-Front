# V42 verification evidence

HTML SHA-256: `40889187d01762c7d9a4c39e99697651d821edbbe2965f2c43c8b2780c52513b`.

148 named checks plus a source/art audit passed across 17 current report groups.

| Report | Checks |
|---|---:|
| ai-v42-results.json | 12 |
| art-v42-results.json | 6 |
| bounds-v42-results.json | 1 |
| continuity-v42-results.json | 8 |
| convoy-v42-results.json | 9 |
| features-v42-results.json | 13 |
| impact-motion-v42-results.json | 11 |
| mechanics-v42-results.json | 18 |
| persistence-v42-results.json | 5 |
| release-v42-results.json | 32 |
| render-v42-results.json | 6 |
| road-depth-v42-results.json | 3 |
| road-images-v42-results.json | 1 |
| scope-v42-results.json | source audit |
| survival-v42-results.json | 11 |
| systems-v42-results.json | 8 |
| wrecks-v42-results.json | 4 |

Actual native-image measurements across all 15 tanks / 30 parts / 480 directional-view boundaries reduce aggregate squared centroid registration error to 0.01635 of v41. This measures image alignment, not perceived smoothness or FPS. Original authored bearings differ by at most 1.4 premultiplied color levels and one alpha level from v41 raster output, within the established raster-rounding tolerance. No original source image is modified.

The real render-queue approach/parking fixture reproduces three v41 local depth reversals and zero in v42. 108 independent full-viewport affine comparisons cover blend weights, edges and fade opacity (maximum premultiplied error 2.255 / alpha error 2). Existing global-interleaving, capture, Pause, saves, physical movement, AI and survival regressions pass. All 411 original art/font/style files are protected by byte-exact source comparison against the delivered v41 ZIP.

Historical test labels can mention earlier releases; v42 differential scripts explicitly load the delivered v41 baseline. Heading suspension is required to match v41, not to improve on it again: this release fixes directional image-plane registration. The prior v41 sampling-only equality test is replaced by authored-pose and independently composed elevated-plane checks because arbitrary-angle projection intentionally changes.

Image and depth suites run as separate native Canvas processes; model decode surfaces are released between models and the repeated-draw harness flushes its native command buffer. Production has no pixel readback or analysis work.

Chromium executable is absent in this environment. These are native Canvas and simulation tests, not a newly measured browser/M3 Pro GPU frame-rate or a guarantee of zero device-specific rendering artifacts. Prior browser/performance reports remain historical.
