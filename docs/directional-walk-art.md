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

## Active weapon walk variants

The VEGA variants are `sprites/walk-v1/vega_walk_pistol_8x4.webp`, `sprites/walk-v1/vega_walk_smg_8x4.webp` and `sprites/walk-v1/vega_walk_rifle_8x4.webp`. Rifle art supports the explicit rifles category without introducing weapons into the catalog. The renderer selects the matching variant only for standing walk with the corresponding active weapon, using the same weapon-family mapping as idle and aim. If the exact sheet is unavailable, fall back to the same actor's generic directional walk, then the legacy art. Never select another authored weapon variant or actor's texture. Distance phase, orientation and movement simulation are unchanged. ECHO pistol, SMG and rifle walk use `sprites/walk-v1/echo_walk_pistol_8x4.webp`, `sprites/walk-v1/echo_walk_smg_8x4.webp` and `sprites/walk-v1/echo_walk_rifle_8x4.webp`. Both operatives now have the same three weapon families and 192 authored weapon-specific walk frames in total. The R2 health probe includes the additional URLs automatically. Visual acceptance (especially foot sliding, north/south variation and idle-to-walk continuity) requires a game capture.

Directional idle, walk and aim now share a fixed cell footprint, without legacy procedural scale bounce. Unchanged texture/frame pairs are not reassigned each render. Legacy motion and fall scaling remain intact. This stabilizes cell scale, not the artwork's internal body/foot registration; visual captures are still required.

## Selective walk loading

At scene creation, request the two generic walk fallback sheets and only the authored walk variants matching the current squad's equipped primary/secondary weapon families. Refresh the requested set as equipment changes, including in-mission loot; both slots are preloaded to avoid switching latency. Each target is attempted once per scene, including failed targets; generic/legacy fallback remains available while loading or on failure. Previously loaded textures stay resident for the session (no mid-combat eviction); a new page session starts a fresh request set. The CI target catalog still includes every published atlas. At 1024×2048 RGBA, two pistol-only operatives initially request four rather than eight walk textures (32 rather than 64 MiB of nominal decoded texture data). Actual GPU memory and frame times require device measurement. Idle/aim loading is unchanged.

## Shared directional loading

Idle, walk and aim use the same equipped-family selection and request lifecycle. Keep all six generic idle (including guards) and both generic walk fallbacks; aim retains its legacy fallback. A two-pistol squad requests 14 of 26 directional atlases, nominally 52 MiB instead of 100 MiB (assuming 1024×512 idle/aim and 1024×2048 walk RGBA textures). Full catalog health probes stay unchanged. No eviction, retry storm or simulation change; actual GPU residency and visual transitions still require device verification.
