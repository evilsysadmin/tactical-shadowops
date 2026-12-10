# Enemy body art v1
Four transparent WebP assets, 400 × 880 px, consistent frontal pose, versioned in the Tactical public R2 bucket:
- art/enemies/v1/patrol.webp
- art/enemies/v1/security.webp
- art/enemies/v1/specialist.webp
- art/enemies/v1/veteran.webp

Publish the assets independently; never put the image binaries in Git. Optional VITE_ENEMY_BODY_ART_BASE overrides the directory. Missing/failed assets or unknown legacy profile IDs retain the existing schematic. Marker positions are profile-specific display coordinates in the 180×300 viewBox, not physical storage constraints. The uniforms include illustrated gear that is decorative until modeled as real recoverable objects. Only explicit available loot receives labels and markers.
