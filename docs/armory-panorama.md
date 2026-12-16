# Armory panorama art contract

The armory uses a local SVG until a reviewed WebP is published and configured with
`VITE_DEPOT_ROOM_ART_URL`. Use a versioned public R2 object URL, as with the hideout;
do not commit large art binaries. No URL is configured by this change.

- Exact composition: 5:2 canvas (e.g. 2400 × 960), fixed camera, no crop.
- Left 7–37%, vertical 18–82%: weapon storage rack.
- Center 38–65%, vertical 23–87%: workbench and accessories.
- Right 68–93%, vertical 21–88%: ammunition crates and shelves.
- Upper right: optional consumables access; leave room for the label.
- No UI text, inventory quantities, specific owned gear, or people baked into the image.
- Grounded clandestine industrial room, warm task light, muted olive steel and worn concrete.
- The live inventory, labels and hit areas remain DOM controls.

The image must be visually checked against all three desktop interaction zones
and the 360/390/430px mobile presentation before setting the staging build URL.
An incorrect aspect ratio, failed image, or unset configuration leaves the local SVG active.
