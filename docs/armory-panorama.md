# Armory panorama art contract

The armory uses the canonical versioned WebP by default:

`https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/armory/v1/armory-panorama-v1.webp`

The object was uploaded by the maintainer to `art/armory/v1/armory-panorama-v1.webp`.
`VITE_DEPOT_ROOM_ART_URL` can override the URL or be set to `off` to use only the local SVG.
Keep large art binaries outside Git. Do not overwrite immutable versioned objects.

- Exact composition: 5:2 canvas (e.g. 2400 × 960), fixed camera, no crop.
- Left 7–37%, vertical 18–82%: weapon storage rack.
- Center 38–65%, vertical 23–87%: workbench and accessories.
- Right 68–93%, vertical 21–88%: ammunition crates and shelves.
- Upper right: optional consumables access; leave room for the label.
- No UI text, inventory quantities, specific owned gear, or people baked into the image.
- Grounded clandestine industrial room, warm task light, muted olive steel and worn concrete.
- The live inventory, labels and hit areas remain DOM controls.

The image must be visually checked against all three desktop interaction zones
and the 360/390/430px mobile presentation after deployment to staging.
An incorrect aspect ratio, failed image, or explicit disabled configuration leaves the local SVG active.
