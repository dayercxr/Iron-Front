# Supplied source reconciliation

The attached HTML reports 17.0.0 and contains 1,234 production frames. The supplied ZIP instead reports 16.0.0, contains 1,220 older frames, and lacks the v17 art-generation scripts and runtime modules mentioned in the handover.

The v17 physical WebP atlases and all frame metadata were extracted byte-for-byte from the supplied HTML. The v17 JavaScript functions were reconciled into their corresponding source modules. The added Retina, support, rotor and terrain functions are in src/retina-v17.js and src/terrain-v17.js. Source composition was checked against the supplied HTML: every runtime function is identical before v18 edits; CSS is identical. Declaration placement and whitespace differ.

The v17 Blender geometry scripts cannot be recovered from a browser bundle. Legacy art scripts are retained as historical source only. Do not run the v14 generators and overwrite the v17 runtime. This release builds from the recovered production pack and uses a cached Canvas material pass for stronger base definition. No provisional or replacement artwork has been introduced.
