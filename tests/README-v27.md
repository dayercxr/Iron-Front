# v27 verification

Run from the source root after `python build.py`; install package-lock dependencies for browser/native-canvas checks. Chromium defaults to /tmp/chromium, or set CHROMIUM_PATH. Tests run against the self-contained HTML, with test-only hooks; no hooks are shipped in production.

- npm test: 32 gameplay regression checks, including combat, missiles, AI, saves and UI state.
- npm run test:features: Singapore roles/doctrine/flag/unlocks, damage-sharing, motion, parking and all research layouts/connections.
- npm run test:browser: real Chromium interfaces and campaign/Survival resume/restart/retirement.
- npm run test:singapore: actual nation confirmation, paid research, origin filter, equipment and portrait decoding.
- npm run test:home: all thirteen armored previews in seven DPR-2 layouts and representative DPR 3; source-pixel retention and request-race/cache checks.
- npm run test:aircraft: four views of each aircraft for manual cockpit review.
- npm run test:art: native production hashes, new lossless sheets, 1280 cells and frame/crop bounds.
- npm run test:scope: source changes limited to intended modules and original assets/fonts byte-identical to v26.
- npm run test:performance: matched delivered-v26/current High/DPR-2 software Chromium comparison. Run alone after artwork rendering finishes. Set IRON_FRONT_BASELINE_HTML to the delivered v26 HTML path (default ../Iron-Front-v26.html).

The current package gate requires all twelve reports to have the final HTML SHA-256. It verifies a clean source rebuild and ZIP integrity. Historical v26 reports and tests are retained as history, not current-release evidence. Internal screenshots, draft renders and videos are outside the source package.

Performance results apply to this software-rendering executor, not native macOS/M3 Pro GPU FPS. Balance checks establish deliberate tradeoffs and preserved mechanics, not exhaustive competitive playtesting. All aircraft contact sheets require visual review, beyond merely running the generator.

New checks: test:convoy covers real speed traces, no-surge docking, ordered fades and landing continuity; test:nation covers Vatican doctrine/flags/saves; test:vatican covers real browser selection and default helicopter art.
