# Iron Front 1.0.0

Iron Front is a single-player browser strategy game about capturing and defending connected bases with tank and aircraft convoys, tactical missiles, base weapons and researched upgrades. Campaign and endless Survival modes include rival factions, fog of war, fortifications, terrain and saved progress.

Open the included `Iron-Front.html` in a recent desktop browser. Press F for fullscreen. The game runs offline; it requires no account or service. This release preserves V49 gameplay, artwork, balance and save compatibility. The release version is 1.0.0; save format 9 and the `ironfront.reclamation.v9` storage key are unchanged. Export/import progress when moving between browser storage origins.

## Build

Run `python build.py` with Python 3. The build uses the included packed artwork and embedded fonts, with no external downloads or Node dependencies. It writes the standalone `Iron-Front.html`. The archive includes the ready-to-play `Iron-Front.html` alongside the source. Git ignores generated HTML, test captures, local save exports and caches.

## Verify and package

Install the pinned JavaScript test dependencies with `npm ci`. Python asset checks additionally require Pillow (`python -m pip install Pillow`). Run `npm test` or `npm run verify` for the current 1.0.0 native-renderer, UI lifecycle, gameplay, save and asset checks. The current suite is self-contained and uses the included V49 reference fingerprints. It needs no older HTML or private baseline archive. It is a software-rendering regression suite, not a browser GPU or target-Mac performance benchmark.

Run `python package_browser.py` after verification. It packages the explicit `SOURCE-FILES.json` inventory, checks a byte-identical clean build, regenerates `SOURCE-MANIFEST.json`, verifies ZIP integrity and normalizes archive metadata. Historical versioned tests and reports are retained; their original external-baseline requirements still apply. Only `*-1.0.0-results.json` reports describe this release.

## Artwork and source

The game retains all V49 original artwork, three gun tiers, sixteen gun directions and native 1024px gun views. Asset generation scripts and public visual-reference notes remain in `art-source`; the production atlases are under `rendered-assets`. Blender is required only to regenerate 3D artwork. Older generation scripts are historical; consult their corresponding manifests before overwriting production assets.

Font licenses, attribution and modification notices are included under `fonts`. Existing third-party notices and public reference links are retained. Handover documents are omitted from this release. Source comments and Python docstrings have been removed; executable game code is equivalent to V49 apart from the release identifier.
