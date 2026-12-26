# v29 verification

Run `python tests/verify-v29.py` after installing package-lock dependencies. Chromium defaults to /tmp/chromium or CHROMIUM_PATH. Set IRON_FRONT_BASELINE_HTML to delivered v28 for relative performance. Set IRON_FRONT_TERRAIN_BASELINE_HTML to delivered v27 for the historical seam reproduction (v28 already contains its repair). Scope manifests are included.

Fourteen current reports cover gameplay, 290 populated convoy routes/model combinations, native art, protected source, all existing nation/research/Arsenal/home-preview/save flows, retained terrain seams, home records, the 306-layout button containment matrix, and isolated High/DPR-2 performance. Report hashes must match final HTML before packaging.

Convoys use speed/size/route-dependent time headways and the actual remaining road distance. Tests check sequential emergence, long-road transit gaps, proportional short-road formations, monotonic and bounded road motion, continuous arrival handoff, coast/braking without added acceleration, center-only full-size parking, ordered alpha, variable platform cadence, helicopter landing populated timestep/quality consistency, and 1x/2x/Pause arrival-clock agreement. Calibrated peak is below 1.55 cruise, with no cosmetic-docking speed boost.

Button checks measure text ranges and SVG/symbol bounds rather than relying only on scrollWidth. The matrix covers Standard/Large/Largest at desktop, short desktop, tablet, mobile, landscape and 320-pixel width, all six research branches, reset confirmation, and in-operation controls. No reset is committed. Native preview and terrain quality remain independently checked.

Screenshots/contact sheets are internal QA. Run performance alone after other rendering; relative software measurements do not establish native Mac FPS or subjective animation quality on every device.
