# Stable authored headings

The eight directional idle/walk/aim atlases previously selected the nearest
45-degree sector on every rendered frame. Small changes around a 22.5-degree
boundary could alternate textures even without an intentional turn.

Keep one render-only sector per living actor (weakly keyed by actor
identity). Hold that sector until the angular error exceeds 26.5 degrees
(22.5 + 4 degrees). Then select the nearest sector directly, including
large turns and wraparound. Idle, walk and aim use the same sector and
weapon switches do not reset it. Downed/dead actors clear retained state.
New actor objects start with no retained sector.

The 4-degree hysteresis is a conservative initial design choice, not a
measured optimal threshold. It increases the possible heading discrepancy
of the directional art by at most 4 degrees versus nearest-sector
quantization. Actual targeting, visibility, angle interpolation, position,
walk distance and legacy sprite rotation are unchanged. No R2 changes.

Tests cover all eight sector boundaries in both directions, angular wrap,
large turns, independent actors, pose/weapon transitions and death/revival.
Browser/gameplay visual acceptance remains necessary.
