# Current validation

The current bundle is identified by SHA-256 in every v18 report. `package_browser.py` rejects missing, stale or failing current reports and verifies a clean source rebuild before creating the archive.

- `validation-results.json`: the full mechanics, save, UI, research, rendering and audio suite.
- `balance-validation-results.json` and `polish-validation-results.json`: small-army rules, fixed campaign openings, fortification, supply, immediate contact, arrival and ground-contact regressions.
- `topology-validation-results.json`: 400 seeded maps, every supported integer map population, connectivity, curves, spacing, bridges and saved-route continuity.
- `release-v18-results.json`: restart, retirement, tutorial isolation, stale confirmations, progression preservation, base material alpha/contrast, all native silo ports and in-flight continuity.
- `browser-v18-results.json`: real software Chromium at DPR 2, actual button flows, six launch phases for all three silo families, six biomes, sparse/dense maps and compact pause layout. Screenshot paths in the report refer to temporary QA outputs, not packaged deliverables.
- `art-v18-results.json`: 1,234 frames, original v17 atlas hashes, 18 base families, seven stages and crop anchors.
- `scope-v18-results.json` and `recovery-v17-results.json`: source reconciliation and the limited runtime change scope.

The source ZIP supplied alongside the v17 HTML was v16. Its legacy tests assumed 312 sheets, 1536px bases and a synchronous mip cache. The current suite checks 314 v17 sheets, 2048px base cells and the actual asynchronous Retina raster state. Pixel comparisons use decoded/source ratios, and native-resolution Armory tests await the needed sheets before opening the panel. The obsolete v11 manifest assertion now audits the recovered v17 manifest. These adaptations preserve the mechanical assertions and accommodate the already-shipped v17 renderer.

The large Native Canvas suite runs in isolated, serial processes. Run the browser scenes separately from it. `RESULTS_RESUME` can reuse completed groups only when their bundle hashes match. Actual M3 Pro GPU FPS, native Safari/Firefox hardware behavior and physical audio playback are outside this environment's measurements.

Other versioned reports and scripts in this folder are retained historical context. Their own version labels and hashes apply, and they are not evidence for the current bundle unless listed above.
