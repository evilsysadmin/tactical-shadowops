# Directional walk v1

VEGA and ECHO: `sprites/walk-v1/vega_walk_8x4.webp` and
`sprites/walk-v1/echo_walk_8x4.webp` (each 1024×2048, transparent).
Four columns of gait phases; eight rows E, SE, S, SW, W, NW, N, NE.
Cells are 256×256. Render at the same footprint as idle; no whole-body
rotation or procedural scale bounce on authored walk frames. Phase is
computed from actual cumulative distance, four steps per 0.5 tile cycle.
Simulation, movement speed, noise, combat and hitboxes are unchanged.

`VITE_WALK_SPRITE_BASE=off` disables the new atlas, or use an alternate
directory URL. `VITE_SPRITE_BASE=off` disables premium art altogether.
Missing, malformed or timed-out walk art falls back to the existing walk independently per operative.
Idle, aim, crouch, falling and down remain independent. Other characters
keep their existing walk until separately authored atlases are approved.

Verify R2/CORS and compare real browser captures of idle/walk transitions,
eight directions, mobile scale and foot sliding. The gait cycle is an initial
visual calibration, not proof of natural motion; north/south art has less
pose variation and requires visual review.
