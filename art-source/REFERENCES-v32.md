# v32 tank review and reference basis

18 December 2026. References inform proportion and visible fittings only. No photograph or manufacturer's artwork is copied into the game. These are original, stylized strategy-game models, not engineering replicas.

The supplied v17 production geometry source was missing from the original ZIP, as documented in RECOVERY-v17.md. Do not overwrite the recovered 1280-pixel models using older Blender generators. The original packed artwork remains byte exact. v32 performs targeted native-density finishing during decode, using the existing detail pass, and retains every alpha value and all sixteen views.

## Finding

The apparent `A11` was real, not a perception error: historical `render_hd.py` explicitly calls `stencil('A'+str(11+model), ...)`. The recovered Abrams textures contain that lettering. Related placeholder roof serials appear on the other older tanks. A known-plane, paint-sensitive cleanup removes the pale glyph pixels and their cast shadows, preserving hatches, blue optics, metal fittings and surrounding material. The recovered pack uses a 0.30 m projected vertical-anchor offset relative to the archived geometry, which is included in the cleanup coordinates. No arbitrary replacement words, symbols or identification codes are added.

All fifteen models were inspected in rendered contact sheets, with the affected sheets checked across sixteen original angles. The two Abrams engine decks receive grounded, louvered protective grilles in the existing geometric finish; the circular fan imagery is covered coherently. Native silhouettes, pivots, dimensions, chassis statistics and country availability remain unchanged. The newer Leopard 2SG, Hunter, Leopard 2A8 and Leclerc S2 sheets are not repainted by the stencil pass.

## Primary references

- [General Dynamics Land Systems: Abrams family](https://www.gdls.com/abrams/)
- [GDLS M1A2 photographic product sheet](https://international.gdls.com/english/products/ABRAMS/M1A2.pdf)
- [US Army: M1A1 turret maintenance photographs](https://www.army.mil/article/17811/armys-saed-m1-variant-built-at-anniston/)
- [US Army ARMOR: M8 Armored Gun System photograph and context](https://www.benning.army.mil/Armor/eARMOR/content/issues/2022/Fall/4Kichen-Hatfield22.pdf)
- [KNDS Leopard family and A7/A8 photographs](https://knds.com/en/products/leopard)
- [RBSL Challenger 3 comparison, including turret and sight imagery](https://rbsl.com/assets/news-images/RBSL-infographic---Challenger-2-vs-Challenger-3-%281%29-1620408197.pdf)
- [KNDS Leclerc XLR photographic product sheet](https://knds.com/media/Totem_LECLERC_fd6612224c.pdf)
- [KNDS Leclerc XLR](https://knds.com/en/products/systems/leclerc-xlr)
- [Hyundai Rotem K2, including official vehicle images](https://www.hyundai-rotem.co.kr/en/business/defense/details.do?productCt03=defense0101)
- [Singapore MINDEF: Hunter AFV fact sheet](https://www.mindef.gov.sg/news-and-events/latest-releases/11jun19_fs/)
- [Singapore MINDEF: Leopard 2SG exercise photographs](https://www.mindef.gov.sg/news-and-events/latest-releases/2013sep17-news-releases-02628/)

Some individual high-resolution image endpoints and embedded PDF viewers could not be opened. Available official product sheets, image descriptions and photographs were used alongside the source geometry and original renders. Do not claim a complete photographic or dimensional certification of every fitting.

## Model decisions

| Game model | Review basis and retained identity | v32 action |
| --- | --- | --- |
| M1A1 Abrams | Faceted turret, crew hatches, smoke banks, gunner sight, supported machine-gun mounting, turbine deck | Remove A11 and shadow; refine deck grille |
| M8 Lancer | Game-stylized M8-influenced light platform; compact hull and turret | Remove placeholder roof serial; retain light-platform silhouette |
| M1A2 SEP | Abrams family with separate observation equipment | Remove A13 and shadow; refine deck grille; retain variant fittings |
| XM-140 Vanguard | Fictional Coalition prototype | Remove placeholder serial; assess internal structural coherence |
| XM-220 Aegis | Fictional Coalition prototype | Remove placeholder serial; preserve gameplay and geometry |
| MX-340 Bastion | Fictional Coalition prototype | Remove placeholder serial; preserve gameplay and geometry |
| X-510 Obsidian | Fictional Coalition prototype | Remove placeholder serial; preserve gameplay and geometry |
| Leopard 2A7 | Leopard family proportions, angular turret and protected observation fittings | Remove placeholder roof serial; preserve existing silhouette |
| Challenger 3 | RBSL angular turret and observation-system reference | Remove placeholder roof serial; preserve existing silhouette |
| Leclerc XLR | Low turret, bustle and observation-system reference | Remove placeholder roof serial; preserve existing silhouette |
| K2 Black Panther | Hyundai Rotem proportions and observation fittings | Remove placeholder roof serial; preserve existing silhouette |
| Leopard 2SG | MINDEF and prior v26 review; original local model | Inspect; no label cleanup needed |
| Hunter AFV | MINDEF compact AFV/remote weapon station reference | Inspect; preserve AFV identity and native art |
| Leopard 2A8 | KNDS and prior v30 review; original local model | Inspect; preserve existing protection/sensor detailing |
| Leclerc S2 | Leclerc family and prior v30 review; original local model | Inspect; preserve conventional Leclerc identity |

Automated evidence is in `tests/art-v32-results.json`; it checks all 480 native hull/turret frames, exact alpha, native frame margins and bounded exact-angle caches. Browser tests compare worker and synchronous finishing, including the fallback path. Rendered review sheets are intermediate QA material rather than shipped game assets.
