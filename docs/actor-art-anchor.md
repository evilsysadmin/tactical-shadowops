# Directional actor horizontal anchor calibration

The canonical local WebP exports (256×256 cells) were measured for both
operatives. For each frame, take alpha >128, find top/bottom of the
silhouette, and calculate the median x of opaque pixels in the band
12–35% down from its top. Use the median of all four walk phases for each
heading. Compare against the same actor and heading in its generic idle.
Ignore absolute differences below 3 source pixels, round to integer pixels
(ties to even), clamp to ±12. Use that offset as a normalized origin shift
(delta/256) rather than changing the simulation position.

Across 160 actor/atlas/heading comparisons (20 calibrated atlases × 8),
the mean absolute horizontal proxy deviation was 4.81 source pixels
(maximum 30); after the bounded correction the calculated residual is
1.14 (maximum 18). 89 entries have a nonzero adjustment. These are
measurements of the local export silhouettes and computed residuals, not
in-game measurements or proof of anatomical registration. The maximum
visual correction at the current 56px cell footprint is 2.625 world-render
pixels before camera zoom. The upper-body proxy is affected by pose,
perspective, equipment and silhouette composition.

Walk phases share one origin for each heading, so this change cannot add
phase-dependent offset. Vertical origin, actor position, collision,
targeting, fog, scale, fall effects and guard art are unchanged. Legacy
fallback resets the origin to center. Alternate art served under the
canonical texture names should be calibrated separately.

Visual acceptance in a real browser/game is still required: particularly
rifle aim, changes of heading, feet sliding and cross-atlas perspective.
Do not infer that this solves those issues. No R2 asset changes.
