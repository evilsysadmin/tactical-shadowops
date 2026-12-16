# Nexo interactive room artwork

Optional desktop contact-column illustration, not a replacement for the existing vendor portrait or merchandise panels. Until an approved image exists, native service navigation remains unchanged.

## Art contract

- 4:3 WebP, recommended 1600 × 1200, no text or baked-in UI. Keep the four stations clearly distinguishable at small sizes.
- Upper left: trade counter and merchant; upper right: inspection bench; lower left: maintenance workbench; lower right: contract files/archivist desk.
- Keep station objects within their quadrants; place the principal silhouettes above the bottom label strip of each quadrant.
- Use the established warm, worn industrial Nexo aesthetic. No painted stock counts or promises of availability.
- Publish approved art to R2 at a versioned key. Set the repository Actions variable `VITE_NEXO_STATION_ART_URL` to its exact public HTTPS URL (Settings → Secrets and variables → Actions → Variables). Prototype CI passes this variable into Vite at build time. An unset or empty variable keeps the existing navigation. Changing the variable requires a new validated build of main and the normal Infra staging promotion; it does not change an already deployed bundle. For local builds, set the same environment variable. No default URL until an asset is approved.

The existing buttons own mode selection, focus and pressed state. Artwork is decorative and does not intercept clicks. Missing, invalid or failed images retain the existing service navigation. Below 1000 px the existing mobile navigation is retained.

## Acceptance

Check all four service transitions using mouse and keyboard, ensure the selected label remains legible, and capture real artwork at 1280 and 1728 px. Check existing navigation at 360/390/430 px and the fallback with blocked image delivery. No trade or contract authorization changes.
