# Iron Front v34 verification

Final HTML SHA-256: `90b20efa40930c94166091b238ee339517b8f3b860b69bee1fe7aad632b462e5`.

118 named checks and one source/art audit passed in 13 report groups. Every current report identifies this exact final HTML. Verification ran sequentially; historical reports remain historical evidence. No production code changed after verification.

| Report | Result |
| --- | --- |
| convoy-v34-results.json | 9 checks |
| formations-v34-results.json | 8 checks |
| survival-v34-results.json | 11 checks |
| ai-v34-results.json | 12 checks |
| systems-v34-results.json | 8 checks |
| art-v34-results.json | 6 checks |
| render-cache-v34-results.json | 4 checks |
| features-v34-results.json | 13 checks |
| release-v34-results.json | 32 checks |
| convoy-browser-v34-results.json | 7 checks |
| culling-v34-results.json | 3 checks |
| performance-v34-results.json | 5 checks |
| scope-v34-results.json | Source/art audit passed |

## Three-figure behavior

Strength thresholds retain the existing buckets: tanks 1–4 / 5–8 / 9+ and helicopters 1–3 / 4–6 / 7+ map to one / two / three visible figures. 300 quality, route and integer/fractional threshold cases check the shared count. Formation geometry remains tied to dispatched strength; live drawing/docking uses actual remaining strength.

1020 cases compare complete one/two-figure road poses, arrival records and parking timelines exactly against delivered v33, across all 34 models, all three quality settings and five curved route lengths. These comparisons protect the approved existing behavior.

544 additional three-figure cases cover ordered departure, distance-sensitive spread/compression, short/long paths and bends. 408 docking cases check exact center arrivals, full-size models, ordered turn/fade timing and complete cleanup. Captures, failed attacks, friendly delivery and silo returns match v33's actual gameplay results in 10 scenarios. Casualties remove tail figures without repositioning survivors. Independent Campaign and Survival slot reloads retain real strength and all three poses. Quality changes do not alter formations.

The convoy sweep covers 612 full travel cases: 34 platforms, nine lengths from 60 to 3,000 world units, straight and turning roads. Every visible follower stays on the authored road, travels monotonically and remains within the established 1.55× cruise approach-speed ceiling. Maximum measured ratio: 1.483664. Approach/docking position and velocity handoffs stay continuous. Moving arrivals do not gain speed while docking. Leader physics remains independent of figure count/quality and agrees at 30/60/120 Hz. Pause/1x/2x and helicopter landing are checked.

## Native browser rendering and wider mechanics

Real Chromium at High / DPR 2, 1280 × 800, records actual native model draw calls for one/two/three buckets and all quality settings. It checks sequential appearance, all three spread/approach figures, full-size ordered fades, Pause/2x timing and a real Pause → Home → cold reload → Campaign Resume. Native artwork is retained; no new vehicle images or reduced-resolution assets are used. Internal screenshots are visually reviewed. No page errors were detected in the checked scenarios.

Survival, AI, systems, native tank artwork, gameplay features and release mechanics are rerun on this bundle. This includes 150 exact deterministic Campaign generation cases, 4,096 Survival setup cases, fresh field supply, cleared-only records and independent saves. All protected production modules remain exact to v33. The source audit verifies 92 unchanged source modules, all 19 stylesheets and 391 native asset/font/art-source files. Existing motion paths, combat, AI, generation, saves, native graphics and worker preparation are preserved. Render caches retain their existing budgets/recycling; only their heading keys suppress floating-point numerical noise. Generic parking movement/turn/fade curves and timings are exact to v33; moving rendering changes its count call and fully offscreen painting guards. Viewport pixel comparisons verify that tighter guards preserve the visible battlefield.

The tighter painting guards are compared with the previous drawing path using the same native three-figure scene at twenty zoom/pan combinations. All 45,849,600 checked battlefield pixels match, with 161 fully offscreen native model calls skipped across the sample. The original dust/particle lifecycle remains intact.

## Matched software performance

Chromium 158.0.8127.0; High / DPR 2, 1280 × 800. Eighty 12-strength combined-arms convoys on operation 50, with 240 formation slots in v34. Two pairs run in reverse order; all 180 measured frames per phase/build remain in the JSON report. Warm-up is excluded. Zoom receives four impulses per frame, reversing every five frames. Strategic clocks are held to retain the exact same physical battle states; the requested cosmetic formations differ.

| Dense phase | v33 median / p95 / maximum | v34 median / p95 / maximum |
| --- | ---: | ---: |
| Combat | 84.9 / 114.0 / 156.1 ms | 83.8 / 127.2 / 158.9 ms |
| Zoom | 240.3 / 307.2 / 388.0 ms | 244.1 / 306.6 / 354.3 ms |

Both phases pass the unchanged comparison limits of median ≤110% and p95 ≤115% of baseline. View, shadow, backdrop and material caches remain within existing budgets. Native DPR, density, off-thread materials and artwork stay intact. Cache keys discard only sub-1e-12-radian floating-point heading noise; actual pose/paint angles and clocks remain continuous. Native pixel/fade comparisons and revision invalidation checks cover this optimization. Neither dense movement nor rapid zoom produces unexpected browser errors. This is a software Chromium comparison, not a native Mac GPU FPS measurement or a guarantee of zero stalls across every device/workload.

## Reproduction and package

Install exact dependencies using `npm ci`; run `python tests/verify-v34.py` with Chromium at `/tmp/chromium`. Historical comparisons require delivered v32/v33 HTML and the v33 source ZIP under `../../deliverables/`. Build/play need no historical files. `python build.py` creates the standalone HTML; `python package_browser.py` gates current reports, independently rebuilds the packaged source byte for byte and checks ZIP integrity. Save format 9/key/slots remain unchanged; no migration code was added. Intermediate QA screenshots and probes are not production assets.
