# v28 verification

Run `python tests/verify-v28.py` after installing package-lock dependencies. Chromium defaults to /tmp/chromium (or CHROMIUM_PATH). For the prior-release reproduction and relative performance test, set IRON_FRONT_BASELINE_HTML to the delivered v27 HTML. Scope hashes are included; no older source ZIP is needed.

The thirteen reports cover gameplay, populated-convoy movement, Vatican flags/doctrine, all research/Arsenal/identity interfaces, actual campaign and Survival save/resume/retirement, current and lifetime Home records, native terrain joins across all six biomes and four zooms, all thirteen tank preview fits, protected art/fonts/source scope, and matched performance. Test-only hooks are never part of the delivered game.

Convoy tests exercise all 29 platforms on short/long/turning routes, continuous incoming visual velocity, no added acceleration during cosmetic docking, center-only turns/fades, an ordered leader-to-tail alpha sequence, full-size models, quality-independent leader timing and populated 30/60/120 Hz agreement. Compression begins only within the last 38% of a route. The maximum allowed follower approach speed is 1.75 times platform cruise; this is gradual closure along the road, not a docking velocity boost.

Terrain tests reproduce the actual v27 black seams before checking corrected generation. Five native pixels around each world edge are scanned in both axes; screenshots are internal QA. Decorative props are suppressed only in that pixel-isolation hook so legitimate dark structures cannot be mistaken for a seam. Native density remains 2.25; ground tiles remain 1024 square.

Record tests cover first launch, active level 7 versus lifetime 12, four layouts, reload, Survival resume, retirement, defeat, and campaign resume. Both displayed scores use the existing highest-level-reached convention, with explicit Level values. There is no new save migration.

Run the software-browser performance comparison alone after other render tasks. Results are relative to the delivered v27 build, High/DPR 2, 1280x800, with 24 scripted convoys plus AI. They do not measure native M3 Pro/Safari GPU FPS or guarantee zero stutter on every device. Current report hashes and all checks must match the final HTML before packaging.
