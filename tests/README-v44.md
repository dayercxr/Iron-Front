# V44 verification evidence

HTML SHA-256: `ef98d16e7a28b655d3422ad8d3d6284fb75b84c515601b4c22c6e839325b0c9f`.

12 targeted armory-refresh checks and 32 release smoke checks passed, plus the source/art audit.

The new test loads the delivered v43 HTML and reproduces its cold-tier upgrade replacing the panel with “Loading weapon artwork”. The v44 function is exercised through the same delegated purchase handler with controlled atlas and image-decode promises. It verifies a retained panel, one decoded-only replacement, one charge, scroll/focus, maximum-tier focus, counter installations, cancellation, stale refresh rejection, failure preservation and cache pin lifetime. The fixture models connected panels and valid dialog tokens, including real open/close token progression.

The scope audit protects all 412 existing art/font/style files, all simulation/balance/save/AI sources and the complete original armory markup and portrait renderer. The only renderer change adds temporary armory keys to existing atlas pins; dialog cleanup clears them. Current reports carry the exact HTML hash.

These are instrumented DOM lifecycle and native Canvas/simulation smoke checks, not a live Chromium compositor trace. This environment lacks the actual local Chromium binary. No M3 Pro GPU frame-rate or every-browser paint guarantee is claimed. Historical reports remain historical.
