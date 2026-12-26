# v25 evidence

Nine reports gate packaging and bind to the exact playable HTML hash.

| Report | Scope |
|---|---|
| `home-fit-v25-results.json` | 11 checks / 80 real native tank-layout combinations: all eleven tanks in seven windows at DPR 2, three representative chassis at DPR 3, native silhouette clearances, caption clearance, sufficient source pixels, real Arsenal entry and no page/worker errors. Reproduces the old clipping rule as a negative control. |
| `deck-v25-results.json` | Seven checks against v24: lower cover-rim contrast, preserved alpha/untouched architecture outside the repair masks, and intact landing paint across six native sheets. |
| `release-v25-results.json` | 32 behavior regressions covering road-relative convoys, center-only parking/domino, garrisons, missiles/neutral/silo/intel/scars, production/fortification/research/AI, current campaign and Survival saves/resume, and Pause cache lifecycle. |
| `browser-v25-results.json` | 32 browser checks: offline startup, native loadout, responsive title/workspaces, nation drafts, actual campaign loading, compact HUD, pause/restart/settings, rendered arrivals, Survival resume/retire, full-map scenery, model/timer, campaign resume and real reload. |
| `visual-v25-results.json` | 8 checks: fresh 126 armed base views covering six categories × three families × seven stages, eighteen airfield turret-heading views, and an actual native accent-weight check against the 12.5% coverage cap. |
| `terrain-v25-results.json` | Six biomes at 2.25 pixels/world unit, increased ground-source dimensions, immediate scratch-canvas release, intact props at all four world edges, seamless native surround material, bounded deterministic continuation. |
| `performance-v25-results.json` | Same-executor v24/v25 High / DPR 2 active-combat and camera pan/zoom comparisons, repeated Research/Arsenal transitions, cached visible Pause, frame/draw timings, page/worker errors and material budget. |
| `art-v25-results.json` | Byte-identical 314 original sheets / 1,234 frames plus twelve native detail overlays, 2,048-pixel base cells and distinct seven-stage families. |
| `scope-v25-results.json` | Source/asset comparison against delivered v24. Six changed generated/source files; 80 other modules and 335 asset/font files exact. Core combat/movement/AI/save/convoy and base geometry/mount/accents remain unchanged; only the local old-cover material reconstruction changes. |

Run the corresponding `npm run test:*` commands from README serially. For source comparison, provide `IRON_FRONT_BASELINE_SOURCE=/path/to/Iron-Front-v24-Source.zip`. For performance comparison, provide `IRON_FRONT_BASELINE_HTML=/path/to/Iron-Front-v24.html`. Set `CHROMIUM_PATH` when Chromium is not at `/tmp/chromium`.

`terrain-crop-v25.cjs /path/to/game.html /path/to/output.png` creates an internal fixed-road desert crop from the real terrain generator, records density/load time and asserts that baking leaves the battle unchanged. Running it against both releases gives a like-for-like visual comparison. Screenshots/contact sheets are scratch inspection artifacts, not shipping assets. QA hooks, readbacks, fixtures and forced-edge props are test-only.

Browser layout checks freeze simulation for precise inspection; the active performance sample runs normally. These checks do not prove every possible game state, hour-long stability, native M3 Pro/Safari/Firefox GPU FPS or universal absence of stutters. Higher terrain density increases the retained terrain bitmap area by about 26.6%; scratch canvases are explicitly released after baking. The steady battlefield still uses its existing cached background.

`python package_browser.py` requires all nine current reports, a byte-identical clean source rebuild and zip integrity. Historical reports do not count as current gates.
