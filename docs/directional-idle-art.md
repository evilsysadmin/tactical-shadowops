# Directional idle art contract (v1)

The canonical R2 prefix `sprites/idle-v1` requests six independent sheets: `vega_idle_8.webp`, `echo_idle_8.webp`, `guard_idle_8.webp`, `guard_heavy_idle_8.webp`, `guard_technical_idle_8.webp`, and `guard_elite_idle_8.webp`. Existing encounter profile IDs map to guard art: patrol → basic, security → heavy, specialist → technical, veteran → elite (including reinforcements). These are cosmetic aliases, not new enemy classes or armor/weapon statistics. Missing variants fall back to basic directional guard art if available, then v3 legacy guard art. Unknown profiles use basic. An alternate `VITE_IDLE_SPRITE_BASE` can serve the same sheets for development; `VITE_IDLE_SPRITE_BASE=off` disables directional idle art. Operatives keep independent v3 fallback.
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

## Active weapon idle variants

The VEGA variants are `vega_idle_pistol_8.webp`, `vega_idle_smg_8.webp` and `vega_idle_rifle_8.webp` in the same R2 prefix. Rifle art is ready for an explicit rifles catalog category; this change adds no weapons or gameplay rules. Select the matching variant only for standing idle with the corresponding active weapon family, using the same category mapping as directional aim. Generic directional idle (then legacy art) remains the fallback when the exact variant is absent. ECHO pistol, SMG and rifle idle are enabled via `echo_idle_pistol_8.webp`, `echo_idle_smg_8.webp` and `echo_idle_rifle_8.webp`. Both operatives now support the same three weapon families. Guard profile mapping and all other poses are unchanged. CI's existing R2 probe automatically includes this target; actual visual acceptance requires a game capture.
