# Directional idle art contract (v1)

The canonical R2 prefix `sprites/idle-v1` now requests `vega_idle_8.webp` and `echo_idle_8.webp` by default. Guards retain v3 art; ECHO uses its legacy fallback until its new sheet is accessible. An alternate `VITE_IDLE_SPRITE_BASE` can serve all three sheets for development; `VITE_IDLE_SPRITE_BASE=off` disables directional idle art. Existing v3 atlases remain the fallback per actor.
`VITE_SPRITE_BASE=off` disables all premium character art.

Each transparent WebP is a 4-column × 2-row atlas of square cells (recommended
256 px per cell, 1024 × 512 sheet). Reading order: E, SE, S, SW / W, NW, N, NE.
Each direction is separately authored, with the same screen-up body axis and
feet/contact anchor near the center, matching scale and lighting of existing
sprites. Neutral low-ready stance, not prone. Do not rotate a single oblique
source image into eight cells. No labels or baked large shadows. Validate each
pose at the 56 px runtime footprint and at mobile zoom.

Publish under a versioned R2 prefix with CORS, then explicitly enable the published identities and verify their eight headings with real browser screenshots. Missing
or invalid sheets never replace legacy textures. The renderer uses zero rotation
for directional idle frames; walking, aiming, crouch, falling and down remain
on the existing atlas, and simulation heading is not modified.

The integration does not include final art; publication and visual acceptance
are separate from code validation.
