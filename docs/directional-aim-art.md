# Weapon-family directional aim v1

VEGA standing aim uses independently authored 4×2 transparent WebP sheets,
1024×512, under `sprites/aim-v1/`: `vega_aim_pistol_8.webp`,
`vega_aim_smg_8.webp`, `vega_aim_rifle_8.webp`. Direction order matches
idle (E, SE, S, SW / W, NW, N, NE). The renderer selects the actual
active weapon's catalog category, including secondary-slot switches.
The existing armory currently has pistols and SMGs only. Rifle art is
reserved for a future explicit rifles category, not a new gameplay feature.

Only the standing aim state for VEGA uses these sheets. Missing, invalid
or unavailable family art falls back to the legacy aim, never another
authored family. The legacy fallback is generic and not weapon-accurate.
Idle, walk, crouch aim, ECHO and guards are not yet weapon-specific.
No changes to weapon stats, fire modes, turn rules or hitboxes.
The existing combat effects still apply; muzzle origin and visual
transitions need separate real-game review. `VITE_AIM_SPRITE_BASE=off`
disables these assets; `VITE_SPRITE_BASE=off` disables premium art.

Upload all three assets to R2 and verify CORS; no visual acceptance is
implied by a passing unit test or the informational asset probe.
