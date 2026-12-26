# v21 art direction and reference

The existing military silhouette, natural metal/concrete, subdued paint and lighting remain the basis of the work. No manufacturer photography was imported into the playable game.

Public primary references consulted on 16 December 2026:

- [KNDS Leopard 2 A7](https://knds.com/en/products/systems/leopard/leopard-2-a7), including the product photograph: segmented side protection, restrained stowage and optics.
- [General Dynamics Abrams](https://www.gdls.com/abrams/): protected fittings, armor modules, remote equipment and maintainable exterior details.
- [KNDS Leclerc XLR](https://knds.com/en/products/systems/leclerc-xlr): compact turret equipment, modular protection and sighting systems.
- [British Army Challenger 3](https://www.army.mod.uk/learn-and-explore/equipment/combat-vehicles/challenger-3/), including the published vehicle image: turret protection, optics and practical armored fittings.

These references inform an original stylized treatment, not a dimensional engineering replica. `src/tank-details-v21.js` describes original 3D boxes/panels/louvers/retaining straps and projects them at the source camera's 60-degree elevation and 16 source headings. Fittings are composited at decode time, at the requested native source density. Original alpha and animation headings remain intact. This does not reconstruct the missing v17 tank meshes.

The base additions are separately rendered original Blender geometry: cabinet plinths, cooling louvers, junctions, telemetry heads and restrained late-tier arrays. `render_details_v21.py` contains their source and the original 17.5-unit base camera. The original base silhouette, structures, fortified tiers, foreground masks, launch ports and hardpoint locations remain intact.

`title-v21.png` is original generated title art, created with the built-in image tool: a grounded Abrams-style tank on the right of a muted dawn military landscape, open dark space on the left for the game title and a short menu. It is a single scene, with no text, collage, floating inspection model or copied game assets. The title is not used as battlefield art.
